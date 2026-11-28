
import Stripe from "stripe";

import { prisma } from "../../config/database.js";
import { getStripeClient } from "../../config/stripe.js";
import { AppError } from "../../shared/errors/app-error.js";

type CreateRefundInput = {
  amount?: number;
  reason?: string;
};

async function withSerializableRetry<T>(
  operation: () => Promise<T>,
): Promise<T> {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      const conflict =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2034";

      if (!conflict || attempt === 3) throw error;
    }
  }

  throw new Error("Transaction retry limit exceeded");
}

export async function createPaymentRefund(
  paymentId: string,
  input: CreateRefundInput,
) {
  // Reserve the refundable amount before making the external API call.
  const refund = await withSerializableRetry(() =>
    prisma.$transaction(
      async (tx) => {
        await tx.$queryRaw`
          SELECT "id"
          FROM "Payment"
          WHERE "id" = ${paymentId}
          FOR UPDATE
        `;

        const payment = await tx.payment.findUnique({
          where: { id: paymentId },
          select: {
            id: true,
            orderId: true,
            provider: true,
            status: true,
            amount: true,
            refundedAmount: true,
            currency: true,
            providerPaymentId: true,
          },
        });

        if (!payment) {
          throw new AppError(404, "Payment not found", "PAYMENT_NOT_FOUND");
        }

        if (payment.provider !== "STRIPE") {
          throw new AppError(
            409,
            "Only Stripe payments can be refunded through this endpoint",
            "UNSUPPORTED_REFUND_PROVIDER",
          );
        }

        if (
          payment.status !== "SUCCEEDED" &&
          payment.status !== "PARTIALLY_REFUNDED"
        ) {
          throw new AppError(
            409,
            "Only successful payments can be refunded",
            "PAYMENT_NOT_REFUNDABLE",
          );
        }

        if (!payment.providerPaymentId) {
          throw new AppError(
            409,
            "Stripe Checkout Session ID is missing",
            "STRIPE_SESSION_NOT_FOUND",
          );
        }

        const pendingRefunds = await tx.paymentRefund.aggregate({
          where: {
            paymentId,
            status: "PENDING",
          },
          _sum: { amount: true },
        });

        const alreadyReserved = pendingRefunds._sum.amount ?? 0;
        const refundable =
          payment.amount - payment.refundedAmount - alreadyReserved;

        const refundAmount = input.amount ?? refundable;

        if (
          !Number.isSafeInteger(refundAmount) ||
          refundAmount <= 0 ||
          refundAmount > refundable
        ) {
          throw new AppError(
            400,
            `Refund amount must be between 1 and ${refundable} ${payment.currency}`,
            "INVALID_REFUND_AMOUNT",
          );
        }

        return tx.paymentRefund.create({
          data: {
            paymentId,
            amount: refundAmount,
            currency: payment.currency,
            reason: input.reason,
          },
        });
      },
      { isolationLevel: "Serializable" },
    ),
  );

  const stripe = getStripeClient();

  try {
    const session = await stripe.checkout.sessions.retrieve(
      (
        await prisma.payment.findUniqueOrThrow({
          where: { id: paymentId },
          select: { providerPaymentId: true },
        })
      ).providerPaymentId!,
    );

    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id;

    if (!paymentIntentId) {
      throw new Error("Stripe PaymentIntent was not found");
    }

    const stripeRefund = await stripe.refunds.create(
      {
        payment_intent: paymentIntentId,
        amount: refund.amount * 100,
        ...(input.reason
          ? {
              reason: "requested_by_customer" as const,
              metadata: { adminReason: input.reason },
            }
          : {}),
        metadata: {
          paymentId,
          refundId: refund.id,
        },
      },
      {
        idempotencyKey: `refund-${refund.id}`,
      },
    );

    return await prisma.$transaction(async (tx) => {
      const currentRefund = await tx.paymentRefund.findUniqueOrThrow({
        where: { id: refund.id },
      });

      if (currentRefund.status !== "PENDING") {
        return currentRefund;
      }

      const refundStatus =
        stripeRefund.status === "succeeded"
          ? "SUCCEEDED"
          : stripeRefund.status === "failed" ||
              stripeRefund.status === "canceled"
            ? "FAILED"
            : "PENDING";

      const updatedRefund = await tx.paymentRefund.update({
        where: { id: refund.id },
        data: {
          status: refundStatus,
          providerRefundId: stripeRefund.id,
          failureReason:
            refundStatus === "FAILED"
              ? "Stripe reported that the refund failed"
              : null,
        },
      });

      if (refundStatus !== "SUCCEEDED") {
        if (refundStatus === "FAILED") {
          return updatedRefund;
        }

        return updatedRefund;
      }

      const payment = await tx.payment.findUniqueOrThrow({
        where: { id: paymentId },
        select: {
          amount: true,
          refundedAmount: true,
          orderId: true,
        },
      });

      const newRefundedAmount =
        payment.refundedAmount + refund.amount;

      const fullyRefunded = newRefundedAmount === payment.amount;

      await tx.payment.update({
        where: { id: paymentId },
        data: {
          refundedAmount: newRefundedAmount,
          status: fullyRefunded ? "REFUNDED" : "PARTIALLY_REFUNDED",
        },
      });

      if (fullyRefunded) {
        const order = await tx.order.findUniqueOrThrow({
          where: { id: payment.orderId },
          select: { status: true },
        });

        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: "REFUNDED" },
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: payment.orderId,
            status: "REFUNDED",
            note: "Full Stripe payment refund completed",
          },
        });
      }

      return updatedRefund;
    });
  } catch (error) {
    // A network/API error may occur after Stripe has already accepted
    // the request. Keep the reservation PENDING to prevent double refunds.
    await prisma.paymentRefund.update({
      where: { id: refund.id },
      data: {
        failureReason:
          error instanceof Error
            ? error.message.slice(0, 500)
            : "Stripe refund outcome requires reconciliation",
      },
    });

    if (error instanceof AppError) throw error;

    throw new AppError(
      502,
      "Stripe refund could not be confirmed. Check Stripe before retrying.",
      "STRIPE_REFUND_UNCONFIRMED",
    );
  }
}

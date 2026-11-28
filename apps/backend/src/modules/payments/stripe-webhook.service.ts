
import Stripe from "stripe";
import type { Prisma } from "../../../generated/prisma/client.js";

import { prisma } from "../../config/database.js";
import {
  confirmOrderReservationsInTransaction,
  releaseOrderReservationsInTransaction,
} from "../inventory/reservation.service.js";

type Transaction = Prisma.TransactionClient;

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

async function processSuccessfulSession(
  tx: Transaction,
  session: Stripe.Checkout.Session,
) {
  const orderId = session.metadata?.orderId;
  const paymentId = session.metadata?.paymentId;

  if (!orderId || !paymentId) {
    throw new Error("Stripe session is missing order/payment metadata");
  }

  await tx.$queryRaw`
    SELECT "id" FROM "Order"
    WHERE "id" = ${orderId}
    FOR UPDATE
  `;

  const payment = await tx.payment.findFirst({
    where: {
      id: paymentId,
      orderId,
      provider: "STRIPE",
    },
    include: {
      order: {
        include: {
          reservations: true,
        },
      },
    },
  });

  if (!payment) {
    throw new Error("Stripe payment record was not found");
  }

  if (
    payment.providerPaymentId &&
    payment.providerPaymentId !== session.id
  ) {
    throw new Error("Stripe Checkout Session ID mismatch");
  }

  if (
    session.amount_total !== payment.amount * 100 ||
    session.currency?.toUpperCase() !== payment.currency.toUpperCase()
  ) {
    throw new Error("Stripe session amount or currency mismatch");
  }

  if (payment.status === "SUCCEEDED") {
    return;
  }

  await tx.payment.update({
    where: { id: payment.id },
    data: {
      status: "SUCCEEDED",
      providerPaymentId: session.id,
      paidAt: new Date(),
      failureReason: null,
    },
  });

  const order = payment.order;

  const reservationsAreValid =
    order.status === "PENDING" &&
    order.reservations.length > 0 &&
    order.reservations.every(
      (reservation) =>
        reservation.status === "ACTIVE" &&
        reservation.expiresAt.getTime() > Date.now(),
    );

  if (reservationsAreValid) {
    await confirmOrderReservationsInTransaction(tx, orderId);

    await tx.order.update({
      where: { id: orderId },
      data: {
        status: "CONFIRMED",
        paidAt: new Date(),
      },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: "CONFIRMED",
        note: "Stripe payment successfully verified",
      },
    });

    return;
  }

  // Payment succeeded, but the order can no longer safely consume stock.
  // Do not fulfil it. Manual refund handling is required.
  if (order.status === "PENDING") {
    await tx.order.update({
      where: { id: orderId },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
      },
    });

    await releaseOrderReservationsInTransaction(tx, orderId);

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: "CANCELLED",
        note:
          "Stripe payment received after stock reservation expired or became unavailable. Manual refund required.",
      },
    });
  } else {
    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: order.status,
        note:
          "Stripe payment received for an order that cannot be fulfilled. Manual refund required.",
      },
    });
  }
}

async function processFailedSession(
  tx: Transaction,
  session: Stripe.Checkout.Session,
  reason: string,
) {
  const orderId = session.metadata?.orderId;
  const paymentId = session.metadata?.paymentId;

  if (!orderId || !paymentId) {
    throw new Error("Stripe session is missing order/payment metadata");
  }

  await tx.$queryRaw`
    SELECT "id" FROM "Order"
    WHERE "id" = ${orderId}
    FOR UPDATE
  `;

  const payment = await tx.payment.findFirst({
    where: {
      id: paymentId,
      orderId,
      provider: "STRIPE",
    },
    select: {
      id: true,
      status: true,
      providerPaymentId: true,
    },
  });

  if (!payment) {
    throw new Error("Stripe payment record was not found");
  }

  if (
    payment.providerPaymentId &&
    payment.providerPaymentId !== session.id
  ) {
    throw new Error("Stripe Checkout Session ID mismatch");
  }

  if (payment.status === "SUCCEEDED") {
    return;
  }

  await tx.payment.update({
    where: { id: payment.id },
    data: {
      status: "FAILED",
      providerPaymentId: session.id,
      failureReason: reason,
    },
  });

  const order = await tx.order.findUnique({
    where: { id: orderId },
    select: { status: true },
  });

  if (!order || order.status !== "PENDING") {
    return;
  }

  await tx.order.update({
    where: { id: orderId },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
    },
  });

  await releaseOrderReservationsInTransaction(tx, orderId);

  await tx.orderStatusHistory.create({
    data: {
      orderId,
      status: "CANCELLED",
      note: reason,
    },
  });
}

export async function handleStripeWebhookEvent(event: Stripe.Event) {
  const isSupportedEvent = [
    "checkout.session.completed",
    "checkout.session.async_payment_succeeded",
    "checkout.session.async_payment_failed",
    "checkout.session.expired",
  ].includes(event.type);

  if (!isSupportedEvent) {
    return { received: true, ignored: true };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.paymentWebhookEvent.create({
        data: {
          providerEventId: event.id,
          eventType: event.type,
        },
      });

      const session = event.data.object as Stripe.Checkout.Session;

      switch (event.type) {
        case "checkout.session.completed":
        case "checkout.session.async_payment_succeeded":
          if (session.payment_status === "paid") {
            await processSuccessfulSession(tx, session);
          } else {
            const paymentId = session.metadata?.paymentId;

            if (paymentId) {
              await tx.payment.updateMany({
                where: {
                  id: paymentId,
                  provider: "STRIPE",
                  status: "PENDING",
                },
                data: {
                  status: "PROCESSING",
                  providerPaymentId: session.id,
                },
              });
            }
          }
          break;

        case "checkout.session.async_payment_failed":
          await processFailedSession(
            tx,
            session,
            "Stripe asynchronous payment failed",
          );
          break;

        case "checkout.session.expired":
          await processFailedSession(
            tx,
            session,
            "Stripe Checkout Session expired",
          );
          break;
      }

      await tx.paymentWebhookEvent.update({
        where: { providerEventId: event.id },
        data: { processedAt: new Date() },
      });
    });

    return { received: true, duplicate: false };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      const existing = await prisma.paymentWebhookEvent.findUnique({
        where: { providerEventId: event.id },
        select: { id: true },
      });

      if (existing) {
        return { received: true, duplicate: true };
      }
    }

    throw error;
  }
}

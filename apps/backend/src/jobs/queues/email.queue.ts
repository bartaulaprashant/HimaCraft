
import { Queue } from "bullmq";

import { redis } from "../../config/redis.js";
import { prisma } from "../../config/database.js";
import logger from "../../config/logger.js";

import type { OrderEmailJobPayload } from "../../services/email.service.js";

type OrderEmailDetails = Omit<
  OrderEmailJobPayload,
  "to" | "customerName"
>;

const QUEUE_NAME = "email";

let emailQueue: Queue | null = null;

export async function initializeEmailQueue() {
  emailQueue = new Queue(QUEUE_NAME, {
    connection: redis,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 5_000,
      },
      removeOnComplete: 100,
      removeOnFail: 500,
    },
  });

  await emailQueue.waitUntilReady();

  logger.info("Email queue initialized");
}

export async function enqueueOrderEmailToUser(
  userId: string,
  orderId: string,
  details: OrderEmailDetails,
): Promise<void> {
  if (!emailQueue) {
    logger.warn("Email queue is not initialized", {
      userId,
      orderId,
      event: details.event,
    });
    return;
  }

  try {
    const customer = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        email: true,
        firstName: true,
        lastName: true,
      },
    });

    if (!customer) {
      logger.warn("Order email skipped: customer not found", {
        userId,
        orderId,
      });
      return;
    }

    const payload: OrderEmailJobPayload = {
      ...details,
      to: customer.email,
      customerName: `${customer.firstName} ${customer.lastName}`.trim(),
    };

    await emailQueue.add("send-order-email", payload, {
      jobId: `order-email-${orderId}-${details.event}-${details.status}`,
    });

    logger.info("Order email queued", {
      orderId,
      orderNumber: details.orderNumber,
      event: details.event,
    });
  } catch (error) {
    logger.error("Could not enqueue order email", {
      orderId,
      userId,
      event: details.event,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

export async function closeEmailQueue() {
  if (emailQueue) {
    await emailQueue.close();
    emailQueue = null;

    logger.info("Email queue closed");
  }
}

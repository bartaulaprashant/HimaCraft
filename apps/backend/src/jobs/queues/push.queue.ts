import { Queue } from "bullmq";

import { redis } from "../../config/redis.js";
import logger from "../../config/logger.js";
import { prisma } from "../../config/database.js";

export type PushJobPayload = {
  title: string;
  body: string;
  data?: Record<string, string>;
};

const QUEUE_NAME = "push";

let pushQueue: Queue | null = null;

export async function initializePushQueue() {
  pushQueue = new Queue(QUEUE_NAME, {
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

  await pushQueue.waitUntilReady();

  logger.info("Push queue initialized");
}

export async function enqueuePushToUser(
  userId: string,
  payload: PushJobPayload,
) {
  if (!pushQueue) {
    logger.warn("Push queue is not initialized", { userId });
    return;
  }

  try {
    const subscriptions = await prisma.pushSubscription.findMany({
      where: { userId },
      select: { id: true },
    });

    const results = await Promise.allSettled(
      subscriptions.map((subscription) =>
        pushQueue!.add(
          "deliver-push",
          {
            subscriptionId: subscription.id,
            payload,
          },
          {
            jobId: `push_${subscription.id}_${payload.data?.orderId ?? "general"}_${payload.data?.status ?? "update"}`,
          },
        ),
      ),
    );

    const failed = results.filter(
      (result) => result.status === "rejected",
    ).length;

    if (failed > 0) {
      logger.warn("Some push jobs could not be queued", {
        userId,
        failed,
        total: subscriptions.length,
      });
    }
  } catch (error) {
    logger.error("Could not enqueue push notifications", {
      userId,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

export async function closePushQueue() {
  if (pushQueue) {
    await pushQueue.close();
    pushQueue = null;

    logger.info("Push queue closed");
  }
}
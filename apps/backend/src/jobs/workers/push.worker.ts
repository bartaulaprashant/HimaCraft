import { Worker } from "bullmq";

import { redis } from "../../config/redis.js";
import logger from "../../config/logger.js";

import { sendPushToSubscription } from "../../modules/notifications/push-delivery.service.js";
import type { PushPayload } from "../../modules/notifications/push-delivery.types.js";

const QUEUE_NAME = "push";

type PushJobData = {
  subscriptionId: string;
  payload: PushPayload;
};

let pushWorker: Worker | null = null;

export async function startPushWorker() {
  pushWorker = new Worker(
    QUEUE_NAME,
    async (job) => {
      if (job.name !== "deliver-push") {
        throw new Error(`Unknown push job: ${job.name}`);
      }

      const data = job.data as PushJobData;

      const result = await sendPushToSubscription(
        data.subscriptionId,
        data.payload,
      );

      logger.info("Push delivery job completed", {
        jobId: job.id,
        subscriptionId: data.subscriptionId,
        ...result,
      });

      return result;
    },
    {
      connection: redis,
      concurrency: 5,
    },
  );

  pushWorker.on("failed", (job, error) => {
    logger.error("Push background job failed", {
      jobId: job?.id,
      jobName: job?.name,
      error,
    });
  });

  pushWorker.on("error", (error) => {
    logger.error("Push worker error", { error });
  });

  await pushWorker.waitUntilReady();

  logger.info("Push worker started");
}

export async function stopPushWorker() {
  if (pushWorker) {
    await pushWorker.close();
    pushWorker = null;

    logger.info("Push worker stopped");
  }
}
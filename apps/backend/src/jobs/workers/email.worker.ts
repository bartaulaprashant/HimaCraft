
import { Worker } from "bullmq";

import { redis } from "../../config/redis.js";
import logger from "../../config/logger.js";

import { sendOrderEmail } from "../../services/email.service.js";
import type { OrderEmailJobPayload } from "../../services/email.service.js";

const QUEUE_NAME = "email";

let emailWorker: Worker | null = null;

export async function startEmailWorker() {
  emailWorker = new Worker(
    QUEUE_NAME,
    async (job) => {
      if (job.name !== "send-order-email") {
        throw new Error(`Unknown email job: ${job.name}`);
      }

      const payload = job.data as OrderEmailJobPayload;

      await sendOrderEmail(payload);

      logger.info("Order email delivery completed", {
        jobId: job.id,
        orderNumber: payload.orderNumber,
        event: payload.event,
      });

      return {
        delivered: true,
        orderNumber: payload.orderNumber,
        event: payload.event,
      };
    },
    {
      connection: redis,
      concurrency: 5,
    },
  );

  emailWorker.on("failed", (job, error) => {
    logger.error("Email background job failed", {
      jobId: job?.id,
      jobName: job?.name,
      error,
    });
  });

  emailWorker.on("error", (error) => {
    logger.error("Email worker error", { error });
  });

  await emailWorker.waitUntilReady();

  logger.info("Email worker started");
}

export async function stopEmailWorker() {
  if (emailWorker) {
    await emailWorker.close();
    emailWorker = null;

    logger.info("Email worker stopped");
  }
}

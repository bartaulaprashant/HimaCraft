
import { createServer } from "node:http";

import app from "./app.js";
import { env } from "./config/env.js";
import logger from "./config/logger.js";

import {
  connectDatabase,
  disconnectDatabase,
} from "./config/database.js";

import {
  connectRedis,
  disconnectRedis,
} from "./config/redis.js";

import {
  initializeInventoryQueue,
  closeInventoryQueue,
} from "./jobs/queues/inventory.queue.js";

import {
  startInventoryWorker,
  stopInventoryWorker,
} from "./jobs/workers/inventory.worker.js";

import {
  initializePushQueue,
  closePushQueue,
} from "./jobs/queues/push.queue.js";

import {
  initializeEmailQueue,
  closeEmailQueue,
} from "./jobs/queues/email.queue.js";

import {
  startEmailWorker,
  stopEmailWorker,
} from "./jobs/workers/email.worker.js";

import {
  startPushWorker,
  stopPushWorker,
} from "./jobs/workers/push.worker.js";

const server = createServer(app);

const SHUTDOWN_TIMEOUT_MS = 30_000;

let shuttingDown = false;

async function closeHttpServer(): Promise<void> {
  if (!server.listening) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}

async function settleCleanup(
  label: string,
  operations: Promise<unknown>[],
): Promise<boolean> {
  const results = await Promise.allSettled(operations);

  let failed = false;

  results.forEach((result, index) => {
    if (result.status === "rejected") {
      failed = true;

      logger.error(`${label} cleanup failed`, {
        operation: index + 1,
        error: result.reason,
      });
    }
  });

  return failed;
}

async function cleanupBackgroundServices(): Promise<boolean> {
  // Workers first: allow active jobs to finish.
  const workersFailed = await settleCleanup("Worker", [
    stopInventoryWorker(),
    stopPushWorker(),
    stopEmailWorker(),
  ]);

  // Close queue clients only after workers have stopped.
  const queuesFailed = await settleCleanup("Queue", [
    closeInventoryQueue(),
    closePushQueue(),
    closeEmailQueue(),
  ]);

  return workersFailed || queuesFailed;
}

async function cleanupInfrastructure(): Promise<boolean> {
  return settleCleanup("Infrastructure", [
    disconnectDatabase(),
    disconnectRedis(),
  ]);
}

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  logger.info(`Received ${signal}. Shutting down...`);

  const shutdownTimeout = setTimeout(() => {
    logger.error("Graceful shutdown timed out", {
      timeoutMs: SHUTDOWN_TIMEOUT_MS,
    });

    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);

  let failed = false;

  try {
    // Stop accepting requests and wait for active HTTP requests.
    await closeHttpServer();

    logger.info("HTTP server closed");

    // Drain workers and close their queues.
    if (await cleanupBackgroundServices()) {
      failed = true;
    }

    // Disconnect shared infrastructure last.
    if (await cleanupInfrastructure()) {
      failed = true;
    }

    if (failed) {
      logger.error("Shutdown completed with cleanup errors");
    } else {
      logger.info("Server shutdown complete");
    }
  } catch (error) {
    failed = true;

    logger.error("Graceful shutdown failed", { error });

    // Make a best effort to clean up remaining resources.
    if (await cleanupBackgroundServices()) {
      failed = true;
    }

    if (await cleanupInfrastructure()) {
      failed = true;
    }
  } finally {
    clearTimeout(shutdownTimeout);
    process.exit(failed ? 1 : 0);
  }
}

async function bootstrap(): Promise<void> {
  try {
    await connectDatabase();
    await connectRedis();

    await initializeInventoryQueue();
    await startInventoryWorker();

    await initializePushQueue();
    await startPushWorker();

    await initializeEmailQueue();
    await startEmailWorker();

    server.listen(env.PORT, () => {
      logger.info(`HimaCraft API listening on port ${env.PORT}`);
    });
  } catch (error) {
    logger.error("Application startup failed", { error });

    await cleanupBackgroundServices();
    await cleanupInfrastructure();

    process.exit(1);
  }
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

void bootstrap();

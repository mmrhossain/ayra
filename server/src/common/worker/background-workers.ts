import { prisma } from "../../lib/prisma.ts";
import { redis } from "../../lib/redis.ts";
import {
  startIdempotencyCleanupWorker,
  stopIdempotencyCleanupWorker,
} from "./idempotency-cleanup.worker.ts";
import {
  startReservationExpiryWorker,
  stopReservationExpiryWorker,
} from "../../modules/catalog/inventory/worker/reservation-expiry.worker.ts";
import {
  startProductMetricsWorker,
  stopProductMetricsWorker,
} from "../../modules/catalog/product/worker/product-metrics.worker.ts";
import { startMediaWorker, stopMediaWorker } from "../../modules/media/worker/media.worker.ts";
import {
  startNotificationWorker,
  stopNotificationWorker,
} from "../../modules/notification/worker/notification.worker.ts";

let workersStarted = false;

export const startBackgroundWorkers = async (): Promise<void> => {
  if (workersStarted) return;

  const maxRetries = 3;
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      console.log(`Waking up database for workers (attempt ${attempt}/${maxRetries})...`);
      await prisma.$executeRawUnsafe("SELECT 1");
      console.log("Database is awake and connected!");
      break;
    } catch (error) {
      console.warn(`Database wake-up failed (attempt ${attempt}):`, error);
      if (attempt === maxRetries) {
        console.error("Could not wake up database. Starting workers; they will retry...");
      } else {
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }
  }

  startNotificationWorker();
  startReservationExpiryWorker();
  startMediaWorker();
  startIdempotencyCleanupWorker();
  startProductMetricsWorker();
  workersStarted = true;
};

export const stopBackgroundWorkers = async (): Promise<void> => {
  if (!workersStarted) return;

  await Promise.all([
    stopNotificationWorker(),
    stopReservationExpiryWorker(),
    stopMediaWorker(),
    stopIdempotencyCleanupWorker(),
    stopProductMetricsWorker(),
  ]);
  workersStarted = false;
};

export const closeWorkerConnections = async (): Promise<void> => {
  await stopBackgroundWorkers();
  try {
    await prisma.$disconnect();
  } catch (error) {
    console.error("Prisma disconnect failed", error);
  }
  try {
    if (redis) await redis.quit();
  } catch (error) {
    console.error("Redis quit failed", error);
  }
};

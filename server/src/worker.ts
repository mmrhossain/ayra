import { assertCloudinaryConfigured } from "./lib/cloudinary.ts";
import {
  closeWorkerConnections,
  startBackgroundWorkers,
} from "./common/worker/background-workers.ts";

const isVercelRuntime = Boolean(
  process.env.VERCEL === "1" ||
    process.env.VERCEL_ENV ||
    process.env.VERCEL_PROJECT_ID,
);

if (isVercelRuntime) {
  throw new Error(
    "Background workers must run on one persistent worker instance, not a Vercel request-serving deployment.",
  );
}

assertCloudinaryConfigured();
void startBackgroundWorkers();

let shuttingDown = false;
const shutdown = async (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received; stopping background workers`);
  await closeWorkerConnections();
  process.exit(0);
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));

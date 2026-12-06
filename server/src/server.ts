import app from "./app.ts";
import { env } from "./config/env.ts";
import { assertCloudinaryConfigured } from "./lib/cloudinary.ts";
import {
  closeWorkerConnections,
  startBackgroundWorkers,
} from "./common/worker/background-workers.ts";

assertCloudinaryConfigured();

const isVercelRuntime = Boolean(
  process.env.VERCEL === "1" ||
    process.env.VERCEL_ENV ||
    process.env.VERCEL_PROJECT_ID,
);
const shouldStartBackgroundWorkers =
  process.env.RUN_BACKGROUND_WORKERS === "true" && !isVercelRuntime;

const server = app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});

if (shouldStartBackgroundWorkers) {
  void startBackgroundWorkers().catch((error) => {
    console.error("Background worker startup failed", error);
  });
} else {
  console.info(
    isVercelRuntime
      ? "Background workers are disabled in Vercel request-serving deployments. Run `npm run start:worker` on one persistent worker instance."
      : "Background workers are disabled. Set RUN_BACKGROUND_WORKERS=true to enable them.",
  );
}

const FORCE_EXIT_MS = 10_000;
let shuttingDown = false;

const shutdown = (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`${signal} received`);

  const forceTimer = setTimeout(() => {
    console.error("Forced shutdown after timeout");
    process.exit(1);
  }, FORCE_EXIT_MS);
  forceTimer.unref?.();

  server.close(async () => {
    await closeWorkerConnections().catch((error) => {
      console.error("Worker shutdown failed", error);
    });
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

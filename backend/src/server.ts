import app from "./app.js";
import { ENV } from "./config/env.js";
import { disposeOcrEngine } from "./container.js";

const server = app.listen(ENV.PORT, () => {
  console.log(`Server is Running on ${ENV.BASE_URL}`);
});

function shutdown(signal: string): void {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  server.close(() => {
    void disposeOcrEngine().catch((err: unknown) => {
      console.error("Failed to stop OCR worker:", err);
      process.exitCode = 1;
    });
  });
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
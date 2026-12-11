import express from "express";
import cors from "cors";
import { ENV } from "./config/env.js";
import { ApiResponse } from "./shared/ApiResponse.js";
import { errorHandler, notFound } from "./middleware/error.middleware.js";
const app = express();

const allowedOrigins = [ENV.CLIENT_URL].filter(Boolean) as string[];

app.use(cors({ origin: allowedOrigins }));

app.get("/health", (_req, res) => {
  res.json(
    ApiResponse.success(
      { status: "healthy", timestamp: new Date().toISOString() },
      "Server is healthy.",
    ),
  );
});

app.use(notFound);
app.use(errorHandler)

export default app;

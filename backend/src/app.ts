import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./infrastructure/config/env.js";
import { errorHandler, notFound } from "./presentation/http/middlewares/error.middleware.js";
import { apiRouter } from "./presentation/http/routes/index.js";
import { ApiResponse } from "./presentation/utils/ApiResponse.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL }));
app.use(express.json({ limit: "32kb" }));

app.get("/health", (_req, res) => {
  res.json(
    ApiResponse.success(
      {
        status: "healthy",
        timestamp: new Date().toISOString(),
      },
      "Server is healthy.",
    ),
  );
});

app.use("/api", apiRouter);

app.use(notFound);
app.use(errorHandler);

export default app;

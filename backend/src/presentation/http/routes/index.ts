import { Router } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ocrRouter } from "./ocr.routes.js";

const apiRouter = Router();

apiRouter.get("/", (_req, res) => {
  res.json(
    ApiResponse.success(
      {
        endpoints: {
          health: "GET /health",
          processOcr: "POST /api/ocr/process",
        },
      },
      "API is ready.",
    ),
  );
});

apiRouter.use("/ocr", ocrRouter);

export { apiRouter };

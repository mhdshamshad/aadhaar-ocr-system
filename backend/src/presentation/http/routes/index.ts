import { Router } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";

const apiRouter = Router();

apiRouter.get("/", (_req, res) => {
  res.json(
    ApiResponse.success(
      {
        endpoints: { health: "GET /health" },
      },
      "API is ready.",
    ),
  );
});

export { apiRouter };

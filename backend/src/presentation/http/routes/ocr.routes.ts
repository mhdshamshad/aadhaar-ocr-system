import { Router } from "express";
import { ocrController } from "../../../container.js";
import { aadhaarUploadMiddleware } from "../middlewares/upload.middleware.js";

const ocrRouter = Router();

ocrRouter.post("/process", aadhaarUploadMiddleware, ocrController.process);

export { ocrRouter };

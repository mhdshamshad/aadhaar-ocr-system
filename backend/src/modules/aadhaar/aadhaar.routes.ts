import { Router } from "express";
import { aadhaarController } from "../../container.js";
import { uploadMiddleware } from "../../middleware/upload.middleware.js";

const routes = Router();

const aadhaarUpload = uploadMiddleware([
  { name: "front", maxCount: 1 },
  { name: "back", maxCount: 1 },
]);

routes.post("/aadhaar/parse", aadhaarUpload, aadhaarController.processAadhaar);

export default routes;

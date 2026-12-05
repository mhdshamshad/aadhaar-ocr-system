import type { RequestHandler } from "express";
import multer from "multer";
import { env } from "../../../infrastructure/config/env.js";
import { BadRequestError } from "../../utils/AppError.js";
import { ALLOWED_IMAGE_MIME_TYPES } from "../validators/upload.schema.js";

/**
 * Creates a memory-only Multer upload middleware for `front` and `back` Aadhaar images.
 * Keeping images in RAM ensures sensitive identity documents are never persisted to disk.
 */
export function createAadhaarUploadMiddleware(maxFileSizeBytes: number): RequestHandler {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxFileSizeBytes,
      files: 2,
    },
    fileFilter: (_req, file, callback) => {
      if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
        callback(
          new BadRequestError("Unsupported file format. Only JPG, PNG, and WebP images are allowed.", [
            {
              field: file.fieldname,
              message: "Unsupported file format. Only JPG, PNG, and WebP images are allowed.",
            },
          ]),
        );
        return;
      }
      callback(null, true);
    },
  });

  return upload.fields([
    { name: "front", maxCount: 1 },
    { name: "back", maxCount: 1 },
  ]);
}

export const aadhaarUploadMiddleware = createAadhaarUploadMiddleware(
  env.MAX_FILE_SIZE_MB * 1024 * 1024,
);

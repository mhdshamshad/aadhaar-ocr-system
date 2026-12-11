import multer from "multer";
import { BadRequestError } from "../shared/errors.js";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface UploadField {
  name: string;
  maxCount: number;
}

export function uploadMiddleware(fields: readonly UploadField[]) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: MAX_FILE_SIZE_BYTES,
      files: fields.reduce((total, field) => total + field.maxCount, 0),
    },
    fileFilter: (_request, file, callback) => {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        callback(
          new BadRequestError("Only JPG, PNG, and WebP images are allowed."),
        );
        return;
      }

      callback(null, true);
    },
  });

  return upload.fields(
    fields.map(({ name, maxCount }) => ({ name, maxCount })),
  );
}

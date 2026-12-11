import multer from "multer";
import type { NextFunction, Request, Response } from "express";
import { AppError, NotFoundError } from "../shared/errors.js";
import { ApiResponse } from "../shared/ApiResponse.js";

function multerMessage(err: multer.MulterError): string {
  switch (err.code) {
    case "LIMIT_FILE_SIZE":
      return "Uploaded image exceeds the maximum allowed size of 5 MB.";
    case "LIMIT_UNEXPECTED_FILE":
      return "Unexpected image field or too many images for a field.";
    default:
      return "Invalid file upload.";
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json(ApiResponse.failure(err.message));
    return;
  }
  if (err instanceof multer.MulterError) {
    res.status(400).json(ApiResponse.failure(multerMessage(err)));
    return;
  }
  console.error("Request failed:", err);
  res.status(500).json(ApiResponse.failure("Internal server error."));
}

export function notFound(
  _req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next(new NotFoundError());
}

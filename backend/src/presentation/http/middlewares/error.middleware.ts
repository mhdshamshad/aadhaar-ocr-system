import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { DomainError, InvalidAadhaarInputError } from "../../../domain/errors/domain.error.js";
import { env } from "../../../infrastructure/config/env.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { AppError, BadRequestError, NotFoundError } from "../../utils/AppError.js";

function mapMulterError(err: multer.MulterError): { statusCode: number; message: string } {
  switch (err.code) {
    case "LIMIT_FILE_SIZE":
      return {
        statusCode: 400,
        message: `Uploaded image exceeds the maximum allowed size of ${env.MAX_FILE_SIZE_MB} MB.`,
      };
    case "LIMIT_UNEXPECTED_FILE":
      return {
        statusCode: 400,
        message: "Unexpected file field. Upload only 'front' and 'back' images.",
      };
    case "LIMIT_FILE_COUNT":
      return {
        statusCode: 400,
        message: "Too many files uploaded. Provide only front and back images.",
      };
    default:
      return {
        statusCode: 400,
        message: err.message || "Invalid file upload.",
      };
  }
}

export function errorHandler(
  err: unknown,
  _request: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    const errors = err instanceof BadRequestError ? err.errors : undefined;
    res.status(err.statusCode).json(ApiResponse.failure(err.message, errors));
    return;
  }

  if (err instanceof multer.MulterError) {
    const mapped = mapMulterError(err);
    const errors = err.field ? [{ field: err.field, message: mapped.message }] : undefined;
    res.status(mapped.statusCode).json(ApiResponse.failure(mapped.message, errors));
    return;
  }

  if (err instanceof DomainError) {
    const statusCode = err instanceof InvalidAadhaarInputError ? 400 : 422;
    res.status(statusCode).json(ApiResponse.failure(err.message));
    return;
  }

  console.error("Request failed:", err);
  res.status(500).json(ApiResponse.failure("Internal server error."));
}

export function notFound(
  _request: Request,
  _response: Response,
  next: NextFunction,
) {
  next(new NotFoundError());
}

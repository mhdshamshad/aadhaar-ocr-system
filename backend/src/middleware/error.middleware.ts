import type { NextFunction, Request, Response } from "express";
import { AppError, NotFoundError } from "../shared/errors.js";
import { ApiResponse } from "../shared/ApiResponse.js";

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

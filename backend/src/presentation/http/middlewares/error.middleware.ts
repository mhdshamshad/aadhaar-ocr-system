import type { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { AppError, BadRequestError, NotFoundError } from "../../utils/AppError.js";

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

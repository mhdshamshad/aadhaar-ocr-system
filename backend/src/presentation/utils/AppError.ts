export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = "Resource not found.") {
    super(message, 404);
  }
}

type ValidationError = {
  field: string;
  message: string;
};

export class BadRequestError extends AppError {
  public errors?: ValidationError[];

  constructor(message: string = "Bad request.", errors?: ValidationError[]) {
    super(message, 400);
    this.errors = errors;
  }
}

export class InternalServerError extends AppError {
  constructor(message: string = "Internal server error.") {
    super(message, 500);
  }
}

export class ApiResponse<T = unknown> {
  private constructor(
    public readonly success: boolean,
    public readonly message: string,
    public readonly data: T | null,
    public readonly errors?: unknown,
  ) {}

  static success<T>(data: T | null, message = "success") {
    return new ApiResponse<T>(true, message, data);
  }

  static failure(message: string, errors?: unknown) {
    return new ApiResponse<never>(false, message, null, errors);
  }
}

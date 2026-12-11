export class ApiResponse<T = unknown> {
  private constructor(
    public readonly success: boolean,
    public readonly message: string,
    public readonly data: T,
  ) {}

  static success<T>(data: T, message = "success") {
    return new ApiResponse<T>(true, message, data);
  }
  static failure(message: string) {
    return new ApiResponse<null>(false, message, null);
  }
}

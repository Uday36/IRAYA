export class ApiError extends Error {
  statusCode: number;
  errors: unknown[];
  success: boolean;

  constructor(
    statusCode: number,
    message: string = 'Something went wrong',
    errors: unknown[] = []
  ) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.errors = errors;
    Object.setPrototypeOf(this, ApiError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

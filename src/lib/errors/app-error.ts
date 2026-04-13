// CHG-0003: Application error base class
export class AppError extends Error {
  public readonly statusCode: number;

  public readonly code: string;

  public readonly details?: Record<string, unknown>;

  constructor({
    message,
    statusCode,
    code,
    details,
  }: {
    message: string;
    statusCode: number;
    code: string;
    details?: Record<string, unknown>;
  }) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

// CHG-0003: Map errors to HTTP responses
import { AppError } from './app-error';

const defaultErrorResponse = {
  statusCode: 500,
  body: {
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Unexpected error occurred',
  },
};

export type ErrorResponse = {
  statusCode: number;
  body: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
};

export function mapErrorToResponse(error: unknown): ErrorResponse {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      body: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    };
  }

  if (error instanceof Error) {
    return {
      statusCode: 500,
      body: {
        ...defaultErrorResponse.body,
        details: { name: error.name },
      },
    };
  }

  return defaultErrorResponse;
}

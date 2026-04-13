// CHG-0003: Route handler helpers with error mapping and logging
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { mapErrorToResponse } from '../errors/map-error';
import { logger } from '../logging/logger';
import { createRequestLoggerContext } from '../logging/request-context';

type Handler<T> = (request: NextRequest) => Promise<T> | T;

type ApiResponse<T> = NextResponse<T>;

export function createRouteHandler<T>(handler: Handler<T>) {
  return async (request: NextRequest): Promise<ApiResponse<T | { code: string; message: string }>> => {
    try {
      const payload = await handler(request);
      const response = NextResponse.json(payload as T);
      response.headers.set('x-request-id', createRequestLoggerContext(request).requestId);
      return response;
    } catch (error) {
      const mapped = mapErrorToResponse(error);
      const context = createRequestLoggerContext(request);
      logger.error({ err: error, ...context }, 'Route handler error');
      const response = NextResponse.json(mapped.body, { status: mapped.statusCode });
      response.headers.set('x-request-id', context.requestId);
      return response;
    }
  };
}

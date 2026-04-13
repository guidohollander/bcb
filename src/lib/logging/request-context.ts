// CHG-0061: Traceability header added during drift remediation
import { randomUUID } from 'node:crypto';

export function getRequestId(headers?: Headers) {
  return headers?.get('x-request-id') ?? randomUUID();
}

export function createRequestLoggerContext(request: { headers: Headers; method: string; url: string }) {
  return {
    requestId: getRequestId(request.headers),
    request: {
      method: request.method,
      url: request.url,
    },
  };
}

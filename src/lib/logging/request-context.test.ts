// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import { createRequestLoggerContext, getRequestId } from './request-context';

describe('request context', () => {
  it('uses incoming request id when available', () => {
    const headers = new Headers({ 'x-request-id': 'req-123' });
    expect(getRequestId(headers)).toBe('req-123');
  });

  it('creates a request logger context', () => {
    const context = createRequestLoggerContext({
      headers: new Headers(),
      method: 'POST',
      url: 'https://example.com/api/test',
    });

    expect(context.request.method).toBe('POST');
    expect(context.request.url).toContain('/api/test');
    expect(context.requestId).toBeTruthy();
  });
});

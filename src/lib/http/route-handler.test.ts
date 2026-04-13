// CHG-0003: Tests for createRouteHandler
import { describe, expect, it } from 'vitest';
import type { NextRequest } from 'next/server';
import { createRouteHandler } from './route-handler';
import { AppError } from '../errors/app-error';

const buildRequest = (overrides: Partial<NextRequest> = {}) =>
  ({
    url: 'http://localhost/api/test',
    method: 'GET',
    ...overrides,
  }) as NextRequest;

describe('createRouteHandler', () => {
  it('returns JSON payload on success', async () => {
    const handler = createRouteHandler(() => ({ ok: true }));

    const response = await handler(buildRequest());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it('maps AppError to response', async () => {
    const handler = createRouteHandler(() => {
      throw new AppError({
        message: 'bad request',
        statusCode: 400,
        code: 'BAD_REQUEST',
      });
    });

    const response = await handler(buildRequest());

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('maps generic error to 500', async () => {
    const handler = createRouteHandler(() => {
      throw new Error('boom');
    });

    const response = await handler(buildRequest());

    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ code: 'INTERNAL_SERVER_ERROR' });
  });
});

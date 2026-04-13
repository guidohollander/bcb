// CHG-0003: Tests for mapErrorToResponse
import { describe, expect, it } from 'vitest';
import { AppError } from './app-error';
import { mapErrorToResponse } from './map-error';

describe('mapErrorToResponse', () => {
  it('maps AppError with status and code', () => {
    const error = new AppError({
      message: 'Case not found',
      statusCode: 404,
      code: 'CASE_NOT_FOUND',
      details: { caseId: '123' },
    });

    expect(mapErrorToResponse(error)).toEqual({
      statusCode: 404,
      body: {
        code: 'CASE_NOT_FOUND',
        message: 'Case not found',
        details: { caseId: '123' },
      },
    });
  });

  it('maps generic Error to internal server error with details', () => {
    const error = new Error('Boom');

    expect(mapErrorToResponse(error)).toEqual({
      statusCode: 500,
      body: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Unexpected error occurred',
        details: { name: 'Error' },
      },
    });
  });

  it('maps unknown values to default internal server error', () => {
    expect(mapErrorToResponse('weird')).toEqual({
      statusCode: 500,
      body: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Unexpected error occurred',
      },
    });
  });
});

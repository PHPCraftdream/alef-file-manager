import { AlefError } from '@alef-runtime/api/core';

/** The code of a runtime failure. */
export function errorCode(error: unknown): string {
  return error instanceof AlefError ? error.code : 'UNKNOWN';
}

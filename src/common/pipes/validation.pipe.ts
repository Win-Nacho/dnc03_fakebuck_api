import { StandardSchemaValidationPipe } from '@nestjs/common';
import { validationExceptionFactory } from './validation-exception.factory.js';

/**
 * Validates `@Body({ schema })` / `@Param(..., { schema })` against any
 * Standard Schema (Zod here) and reports failures as `VALIDATION_FAILED`.
 */
export function createValidationPipe(): StandardSchemaValidationPipe {
  return new StandardSchemaValidationPipe({
    exceptionFactory: validationExceptionFactory,
  });
}

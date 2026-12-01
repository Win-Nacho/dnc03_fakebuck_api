import { HttpException, HttpStatus } from '@nestjs/common';
import type { ErrorBody, ErrorDetail } from '../types/error-response.js';

/**
 * An error with a stable machine-readable `code`, rendered by
 * `AllExceptionsFilter` as `{ error: { code, message, details? } }`.
 */
export class AppException extends HttpException {
  constructor(
    status: HttpStatus,
    readonly code: string,
    message: string,
    readonly details?: ErrorDetail[],
  ) {
    super(message, status);
  }

  toBody(): ErrorBody {
    return {
      code: this.code,
      message: this.message,
      ...(this.details && { details: this.details }),
    };
  }
}

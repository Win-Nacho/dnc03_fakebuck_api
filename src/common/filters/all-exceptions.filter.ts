import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { AppException } from '../exceptions/app.exception.js';
import { DomainError } from '../exceptions/domain.error.js';
import type { ErrorBody, ErrorResponse } from '../types/error-response.js';

/**
 * The HTTP status for each `DomainError` code. Add a line here with every new
 * domain error; one left out answers 400 and logs a warning.
 */
const DOMAIN_ERROR_STATUS: Record<string, HttpStatus> = {
  EMAIL_ALREADY_REGISTERED: HttpStatus.CONFLICT,
  INVALID_CREDENTIALS: HttpStatus.UNAUTHORIZED,
  UNAUTHENTICATED: HttpStatus.UNAUTHORIZED,
  INVALID_TOKEN: HttpStatus.UNAUTHORIZED,
  TOKEN_EXPIRED: HttpStatus.UNAUTHORIZED,
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const { httpAdapter } = this.adapterHost;
    const ctx = host.switchToHttp();

    const { status, body } = this.toResponse(exception);
    if (status >= 500) {
      this.logger.error(exception);
    }

    const response: ErrorResponse = { error: body };
    httpAdapter.reply(ctx.getResponse(), response, status);
  }

  private toResponse(exception: unknown): { status: number; body: ErrorBody } {
    if (exception instanceof AppException) {
      return { status: exception.getStatus(), body: exception.toBody() };
    }

    if (exception instanceof DomainError) {
      return {
        status: this.statusOf(exception),
        body: { code: exception.code, message: exception.message },
      };
    }

    if (this.isInvalidJson(exception)) {
      return {
        status: HttpStatus.BAD_REQUEST,
        body: {
          code: 'INVALID_JSON',
          message: 'Request body is not valid JSON',
        },
      };
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      if (status < 500) {
        return {
          status,
          body: {
            code: HttpStatus[status] ?? 'HTTP_ERROR',
            message: this.messageOf(exception),
          },
        };
      }
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      body: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
    };
  }

  private statusOf(error: DomainError): HttpStatus {
    const status = DOMAIN_ERROR_STATUS[error.code];
    if (status !== undefined) return status;
    this.logger.warn(
      `No HTTP status mapped for domain error code "${error.code}"; answering 400`,
    );
    return HttpStatus.BAD_REQUEST;
  }

  /**
   * The Express adapter wraps body-parser's parse failure in a
   * `BadRequestException`, keeping the original error (tagged
   * `entity.parse.failed`) as its `cause`.
   */
  private isInvalidJson(exception: unknown): boolean {
    if (!(exception instanceof HttpException)) return false;
    const cause = exception.cause as { type?: unknown } | undefined;
    return cause?.type === 'entity.parse.failed';
  }

  private messageOf(exception: HttpException): string {
    const response = exception.getResponse();
    if (typeof response === 'string') return response;
    const message = (response as { message?: unknown }).message;
    if (typeof message === 'string') return message;
    if (Array.isArray(message)) return message.join('; ');
    return exception.message;
  }
}

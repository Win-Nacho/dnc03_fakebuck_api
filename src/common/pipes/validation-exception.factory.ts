import {
  HttpStatus,
  type StandardSchemaValidationPipeOptions,
} from '@nestjs/common';
import { AppException } from '../exceptions/app.exception.js';
import type { ErrorDetail } from '../types/error-response.js';

type StandardIssue = Parameters<
  NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>
>[0][number];

type Issue = StandardIssue & { code?: string; keys?: string[] };

function toField(path: Issue['path'], extra?: PropertyKey): string | null {
  const segments = [...(path ?? []), ...(extra === undefined ? [] : [extra])];
  if (segments.length === 0) return null;
  return segments
    .map((s) => String(typeof s === 'object' ? s.key : s))
    .join('.');
}

function toDetails(issue: Issue): ErrorDetail[] {
  const code = issue.code ?? 'invalid';

  // Zod reports every unknown key in one issue; split it so each has a field.
  if (code === 'unrecognized_keys' && issue.keys?.length) {
    return issue.keys.map((key) => ({
      field: toField(issue.path, key),
      code,
      message: `Unrecognized key: "${key}"`,
    }));
  }

  return [{ field: toField(issue.path), code, message: issue.message }];
}

export function validationExceptionFactory(
  issues: readonly StandardIssue[],
): AppException {
  return new AppException(
    HttpStatus.BAD_REQUEST,
    'VALIDATION_FAILED',
    'Request validation failed',
    issues.flatMap((issue) => toDetails(issue)),
  );
}

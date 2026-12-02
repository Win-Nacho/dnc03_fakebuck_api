import { DomainError } from '../../common/exceptions/domain.error.js';

/**
 * An access token that can't be trusted: not a JWT, a bad signature, a
 * disallowed algorithm, a missing or malformed `sub`, or a user that no
 * longer exists. One error for all, so callers can't probe which check failed.
 */
export class InvalidTokenError extends DomainError {
  readonly code = 'INVALID_TOKEN';

  constructor(options?: ErrorOptions) {
    super('Access token is invalid', options);
  }
}

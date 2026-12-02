import { DomainError } from '../../common/exceptions/domain.error.js';

/** A correctly signed access token past its `exp`. */
export class TokenExpiredError extends DomainError {
  readonly code = 'TOKEN_EXPIRED';

  constructor(options?: ErrorOptions) {
    super('Access token has expired', options);
  }
}

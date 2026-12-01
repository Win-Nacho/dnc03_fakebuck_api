import { DomainError } from '../../common/exceptions/domain.error.js';

/**
 * Wrong email or wrong password. Deliberately one error for both, so a
 * caller can't learn which emails have accounts.
 */
export class InvalidCredentialsError extends DomainError {
  readonly code = 'INVALID_CREDENTIALS';

  constructor(options?: ErrorOptions) {
    super('Invalid email or password', options);
  }
}

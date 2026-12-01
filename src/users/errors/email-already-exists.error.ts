import { DomainError } from '../../common/exceptions/domain.error.js';

/** Another user already has this email (compared case-insensitively). */
export class EmailAlreadyExistsError extends DomainError {
  readonly code = 'EMAIL_ALREADY_REGISTERED';

  constructor(
    readonly email: string,
    options?: ErrorOptions,
  ) {
    super('Email is already registered', options);
  }
}

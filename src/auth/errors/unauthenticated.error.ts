import { DomainError } from '../../common/exceptions/domain.error.js';

/** No access token: no `Authorization` header, or not `Bearer <token>`. */
export class UnauthenticatedError extends DomainError {
  readonly code = 'UNAUTHENTICATED';

  constructor(options?: ErrorOptions) {
    super('Authentication required', options);
  }
}

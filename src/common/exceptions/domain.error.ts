/**
 * An error that breaks a business rule (email taken, wrong password, ...),
 * as opposed to a technical failure (database down).
 *
 * Knows nothing about HTTP: services, scripts and workers throw it alike.
 * `AllExceptionsFilter` turns it into a response, picking the status from
 * `code` (see `DOMAIN_ERROR_STATUS` there).
 */
export abstract class DomainError extends Error {
  /** Stable, machine-readable; sent to the client as `error.code`. */
  abstract readonly code: string;

  /** Pass `{ cause }` when translating a lower-level error, to keep it. */
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }
}

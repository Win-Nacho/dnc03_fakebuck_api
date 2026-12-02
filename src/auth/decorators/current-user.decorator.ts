import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { PublicUser } from '../../users/users.repository.js';
import type { AuthenticatedRequest } from '../guards/auth.guard.js';

/**
 * The signed-in user that the global `AuthGuard` loaded.
 *
 * @throws {Error} on a `@Public()` route, where the guard loads no user.
 * That's a bug in the route, not a signed-out caller (the guard answers
 * those with 401), so it surfaces as a 500 with this message in the log.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): PublicUser => {
    const request = context
      .switchToHttp()
      .getRequest<Partial<AuthenticatedRequest>>();
    if (!request.user) {
      throw new Error(
        // `path`, not `url`: the query string could hold secrets.
        `@CurrentUser() found no user on ${request.method} ${request.path}: remove @Public() from this route`,
      );
    }
    return request.user;
  },
);

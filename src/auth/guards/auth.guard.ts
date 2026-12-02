import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import { InvalidTokenError } from '../../token/errors/invalid-token.error.js';
import { TokenExpiredError } from '../../token/errors/token-expired.error.js';
import { TokenService } from '../../token/token.service.js';
import type { PublicUser } from '../../users/users.repository.js';
import { UsersService } from '../../users/users.service.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { UnauthenticatedError } from '../errors/unauthenticated.error.js';

/** A request that passed `AuthGuard`. */
export interface AuthenticatedRequest extends Request {
  user: PublicUser;
}

/** `Bearer <token>`: scheme in any case, one space, a token without spaces. */
const BEARER = /^Bearer ([^\s]+)$/i;

/**
 * Global guard (registered as `APP_GUARD` in `AuthModule`): every route
 * needs a valid `Authorization: Bearer` access token whose user still
 * exists, unless the route or its controller has `@Public()`. Puts the user
 * on `request.user` (read it with `@CurrentUser()`).
 *
 * Loads the user on every request instead of trusting the token, so a
 * deleted account is locked out at once.
 *
 * Failures answer 401 with `UNAUTHENTICATED`, `INVALID_TOKEN` or
 * `TOKEN_EXPIRED` (see docs/api/auth/me.md) and a `WWW-Authenticate: Bearer`
 * header. Every response gets `Cache-Control: no-store`.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokenService: TokenService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Handler first, then controller, so a handler can be public on its own.
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (isPublic) {
      return true;
    }

    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    // Set first so every response of a protected route carries it, 401s and
    // errors included: they are about one user and must not be cached. A
    // handler can still override it with `@Header()`.
    http.getResponse<Response>().setHeader('Cache-Control', 'no-store');
    try {
      const user = await this.authenticate(request);
      (request as AuthenticatedRequest).user = user;
      return true;
    } catch (error) {
      if (isUnauthorizedError(error)) {
        // Set here: AllExceptionsFilter only writes the status and body.
        http.getResponse<Response>().setHeader('WWW-Authenticate', 'Bearer');
      }
      throw error;
    }
  }

  private async authenticate(request: Request): Promise<PublicUser> {
    const token = BEARER.exec(request.headers.authorization ?? '')?.[1];
    if (!token) {
      throw new UnauthenticatedError();
    }
    const { sub } = await this.tokenService.verifyAccessToken(token);
    const user = await this.usersService.findById(sub);
    if (!user) {
      throw new InvalidTokenError();
    }
    return user;
  }
}

function isUnauthorizedError(error: unknown): boolean {
  return (
    error instanceof UnauthenticatedError ||
    error instanceof InvalidTokenError ||
    error instanceof TokenExpiredError
  );
}

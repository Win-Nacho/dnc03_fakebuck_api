import { Injectable } from '@nestjs/common';
import {
  JwtService,
  JsonWebTokenError,
  TokenExpiredError as JwtTokenExpiredError,
} from '@nestjs/jwt';
import { z } from 'zod';
import { AppConfigService } from '../config/app-config.service.js';
import { InvalidTokenError } from './errors/invalid-token.error.js';
import { TokenExpiredError } from './errors/token-expired.error.js';

/** Claims inside the access token. `sub` is the user id. */
export interface AccessTokenPayload {
  sub: string;
}

export interface AccessToken {
  accessToken: string;
  tokenType: 'Bearer';
  /** Seconds until `accessToken` expires. */
  expiresIn: number;
}

const accessTokenPayloadSchema = z.object({ sub: z.uuid() });

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: AppConfigService,
  ) {}

  /** Signs an HS256 access token for `userId`. */
  async signAccessToken(userId: string): Promise<AccessToken> {
    const payload: AccessTokenPayload = { sub: userId };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: 'Bearer',
      expiresIn: this.config.jwt.expiresIn,
    };
  }

  /**
   * The payload of a valid access token. Checks the signature (HS256 only,
   * set in `TokenModule`) before the expiry, so a forged expired token is
   * `InvalidTokenError`, never `TokenExpiredError`.
   *
   * @throws {TokenExpiredError} for a correctly signed token past its `exp`.
   * @throws {InvalidTokenError} for anything else wrong with the token.
   */
  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    let payload: unknown;
    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch (error) {
      if (error instanceof JwtTokenExpiredError) {
        throw new TokenExpiredError({ cause: error });
      }
      // Covers NotBeforeError too, which extends JsonWebTokenError.
      if (error instanceof JsonWebTokenError) {
        throw new InvalidTokenError({ cause: error });
      }
      throw error;
    }
    // `sub` is a UUID column; anything else would make the user lookup fail
    // with a database error (500) instead of a 401.
    const parsed = accessTokenPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      throw new InvalidTokenError({ cause: parsed.error });
    }
    return parsed.data;
  }
}

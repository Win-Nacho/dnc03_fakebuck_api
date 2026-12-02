import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppConfigService } from '../config/app-config.service.js';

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

  /** @throws when the token is malformed, tampered with, or expired. */
  verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    return this.jwtService.verifyAsync<AccessTokenPayload>(token);
  }
}

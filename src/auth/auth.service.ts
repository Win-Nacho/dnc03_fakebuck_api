import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppConfigService } from '../config/app-config.service.js';
import { HashService } from '../hash/hash.service.js';
import { UsersService } from '../users/users.service.js';
import type { PublicUser } from '../users/users.repository.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import { InvalidCredentialsError } from './errors/invalid-credentials.error.js';

/** Claims inside the access token. `sub` is the user id. */
export interface AccessTokenPayload {
  sub: string;
}

export interface LoginResult {
  accessToken: string;
  tokenType: 'Bearer';
  /** Seconds until `accessToken` expires. */
  expiresIn: number;
  user: PublicUser;
}

@Injectable()
export class AuthService {
  private dummyHashPromise?: Promise<string>;

  constructor(
    private readonly usersService: UsersService,
    private readonly hashService: HashService,
    private readonly jwtService: JwtService,
    private readonly config: AppConfigService,
  ) {}

  /** @throws {EmailAlreadyExistsError} → 409 via `AllExceptionsFilter`. */
  register(dto: RegisterDto): Promise<PublicUser> {
    return this.usersService.create(dto);
  }

  /** @throws {InvalidCredentialsError} → 401 via `AllExceptionsFilter`. */
  async login({ email, password }: LoginDto): Promise<LoginResult> {
    const user = await this.verifyCredentials(email, password);
    const payload: AccessTokenPayload = { sub: user.id };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: 'Bearer',
      expiresIn: this.config.jwt.expiresIn,
      user,
    };
  }

  /**
   * The user when `password` matches the account for `email`.
   * An unknown email still runs one hash check, so it takes about as long
   * as a wrong password and response time doesn't reveal which emails exist.
   *
   * @throws {InvalidCredentialsError} for an unknown email or a wrong password.
   */
  private async verifyCredentials(
    email: string,
    password: string,
  ): Promise<PublicUser> {
    const found = await this.usersService.findCredentialsByEmail(email);
    const matches = await this.hashService.verify(
      found?.passwordHash ?? (await this.dummyHash()),
      password,
    );
    if (!found || !matches) {
      throw new InvalidCredentialsError();
    }
    return found.user;
  }

  /** A real argon2 hash of a random value, made once, for unknown emails. */
  private dummyHash(): Promise<string> {
    this.dummyHashPromise ??= this.hashService.hash(crypto.randomUUID());
    return this.dummyHashPromise;
  }
}

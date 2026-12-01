import { HttpStatus, Injectable } from '@nestjs/common';
import { hash } from '@node-rs/argon2';
import { AppException } from '../common/exceptions/app.exception.js';
import { Prisma } from '../persistence/generated/prisma/client.js';
import { PrismaService } from '../persistence/prisma.service.js';
import type { RegisterInput } from './auth.schemas.js';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register({ email, password, displayName }: RegisterInput) {
    const passwordHash = await hash(password);

    try {
      return await this.prisma.user.create({
        data: { email, passwordHash, displayName },
        omit: { passwordHash: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new AppException(
          HttpStatus.CONFLICT,
          'EMAIL_ALREADY_REGISTERED',
          'Email is already registered',
        );
      }
      throw error;
    }
  }
}

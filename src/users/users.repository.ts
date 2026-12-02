import { Injectable } from '@nestjs/common';
import { Prisma, type User } from '../persistence/generated/prisma/client.js';
import { isUniqueConstraintError } from '../persistence/prisma-errors.js';
import { PrismaService } from '../persistence/prisma.service.js';
import { EmailAlreadyExistsError } from './errors/email-already-exists.error.js';

/**
 * The columns a user may leave the server with. Listed one by one so a new
 * column (a secret, say) stays out until someone adds it here.
 */
const publicUserSelect = {
  id: true,
  email: true,
  displayName: true,
  bio: true,
  profileImageUrl: true,
  coverImageUrl: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{
  select: typeof publicUserSelect;
}>;

export interface CreateUserData {
  email: string;
  passwordHash: string;
  displayName?: string;
}

/**
 * The only place that talks to Prisma about users. Callers get plain user
 * objects and domain errors, never Prisma types or error codes.
 */
@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** @throws {EmailAlreadyExistsError} when the email is already taken. */
  async create(data: CreateUserData): Promise<PublicUser> {
    try {
      return await this.prisma.user.create({
        data,
        select: publicUserSelect,
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new EmailAlreadyExistsError(data.email, { cause: error });
      }
      throw error;
    }
  }

  findById(id: string): Promise<PublicUser | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: publicUserSelect,
    });
  }

  /** Includes `passwordHash`, for checking credentials. */
  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  /**
   * The public user plus its `passwordHash`, kept apart so the hash can be
   * checked and then dropped without touching the public fields.
   */
  async findCredentialsByEmail(
    email: string,
  ): Promise<{ user: PublicUser; passwordHash: string } | null> {
    const row = await this.prisma.user.findUnique({
      where: { email },
      select: { ...publicUserSelect, passwordHash: true },
    });
    if (!row) return null;
    const { passwordHash, ...user } = row;
    return { user, passwordHash };
  }
}

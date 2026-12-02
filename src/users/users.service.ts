import { Injectable } from '@nestjs/common';
import { HashService } from '../hash/hash.service.js';
import { type PublicUser, UsersRepository } from './users.repository.js';

export interface CreateUserInput {
  email: string;
  /** Plain text; hashed here before it reaches the database. */
  password: string;
  displayName?: string;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly hashService: HashService,
  ) {}

  /** @throws {EmailAlreadyExistsError} when the email is already taken. */
  async create({
    email,
    password,
    displayName,
  }: CreateUserInput): Promise<PublicUser> {
    const passwordHash = await this.hashService.hash(password);
    return this.usersRepository.create({ email, passwordHash, displayName });
  }

  /** `id` must be a UUID: the column is `uuid`, so anything else throws. */
  findById(id: string): Promise<PublicUser | null> {
    return this.usersRepository.findById(id);
  }

  /** Includes `passwordHash`, kept apart from the public user. */
  findCredentialsByEmail(
    email: string,
  ): Promise<{ user: PublicUser; passwordHash: string } | null> {
    return this.usersRepository.findCredentialsByEmail(email);
  }
}

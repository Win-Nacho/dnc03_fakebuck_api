import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import type { PublicUser } from '../users/users.repository.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  /** @throws {EmailAlreadyExistsError} → 409 via `AllExceptionsFilter`. */
  register(dto: RegisterDto): Promise<PublicUser> {
    return this.usersService.create(dto);
  }
}

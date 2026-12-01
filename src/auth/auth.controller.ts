import { Body, Controller, Post } from '@nestjs/common';
import { registerSchema, type RegisterDto } from './dto/register.dto.js';
import type { PublicUser } from '../users/users.repository.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(
    @Body({ schema: registerSchema }) body: RegisterDto,
  ): Promise<PublicUser> {
    return this.authService.register(body);
  }
}

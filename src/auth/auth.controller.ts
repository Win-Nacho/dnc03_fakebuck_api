import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { loginSchema, type LoginDto } from './dto/login.dto.js';
import { registerSchema, type RegisterDto } from './dto/register.dto.js';
import type { PublicUser } from '../users/users.repository.js';
import { AuthService, type LoginResult } from './auth.service.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { Public } from './decorators/public.decorator.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  register(
    @Body({ schema: registerSchema }) body: RegisterDto,
  ): Promise<PublicUser> {
    return this.authService.register(body);
  }

  @Public()
  @Post('login')
  @HttpCode(200) // signs in, creates nothing
  login(@Body({ schema: loginSchema }) body: LoginDto): Promise<LoginResult> {
    return this.authService.login(body);
  }

  /** The token's owner, loaded fresh by the global `AuthGuard`. See docs/api/auth/me.md. */
  @Get('me')
  me(@CurrentUser() user: PublicUser): PublicUser {
    return user;
  }
}

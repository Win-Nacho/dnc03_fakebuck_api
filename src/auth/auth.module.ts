import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { HashModule } from '../hash/hash.module.js';
import { TokenModule } from '../token/token.module.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthGuard } from './guards/auth.guard.js';

@Module({
  imports: [UsersModule, HashModule, TokenModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    // Every route of the app needs an access token; opt out with @Public().
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
export class AuthModule {}

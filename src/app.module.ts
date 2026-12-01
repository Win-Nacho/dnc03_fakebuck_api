import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/app-config.module.js';
import { PersistenceModule } from './persistence/persistence.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { HashModule } from './hash/hash.module.js';

@Module({
  imports: [
    AppConfigModule,
    PersistenceModule,
    AuthModule,
    UsersModule,
    HashModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

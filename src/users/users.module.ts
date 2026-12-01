import { Module } from '@nestjs/common';
import { HashModule } from '../hash/hash.module.js';
import { PersistenceModule } from '../persistence/persistence.module.js';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [PersistenceModule, HashModule],
  providers: [UsersService, UsersRepository],
  exports: [UsersService],
})
export class UsersModule {}

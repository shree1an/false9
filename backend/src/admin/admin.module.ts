import { Module } from '@nestjs/common';
import { AdminService } from './admin.service.js';
import { AdminController } from './admin.controller.js';
import { UsersModule } from '../user/user.module.js';
import { ArenaModule } from '../arena/arena.module.js';

@Module({
  imports: [UsersModule, ArenaModule],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}
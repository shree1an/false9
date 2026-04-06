import { Module } from '@nestjs/common';
import { SquadService } from './squad.service.js';
import { SquadController } from './squad.controller.js';
import { UserModule } from '../user/user.module.js';
import { UserService } from '../user/user.service.js';

@Module({
  imports: [UserModule],
  controllers: [SquadController],
  providers: [SquadService, UserService],
  exports: [SquadService],
})
export class SquadModule {}
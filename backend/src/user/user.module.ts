import { Module } from '@nestjs/common';
import { UsersService } from './user.service.js';


@Module({
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {} 

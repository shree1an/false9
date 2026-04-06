import { Injectable } from '@nestjs/common';
import { ArenaService } from '../arena/arena.service.js';
import { UserService } from '../user/user.service.js';

@Injectable()
export class AdminService {
  constructor(
    private readonly userService: UserService,
    private readonly arenaService: ArenaService
  ) {}

  async getAllUsers() {
    return this.userService.getAllUsers();
  }

  async getAllArenas() {
    return this.arenaService.findAllArenas();
  }

  async verifyArena(arenaId: number) {
    return this.arenaService.verifyArena(arenaId);
  }
}
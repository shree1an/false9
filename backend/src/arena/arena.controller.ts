import { Controller, Post, Body, Param, UseGuards, Request, Get, Patch } from '@nestjs/common';
import { ArenaService } from './arena.service.js';
import { JwtAuthGuard } from '../auth/jwt.auth-guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../../generated/prisma/enums.js';

@Controller('arena')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ARENA_OWNER)
export class ArenaController {
  constructor(private readonly arenaService: ArenaService) {}

  @Get('profile')
  async getArenaProfile(@Request() req: any) {
    return this.arenaService.getArenaProfileByUserId(req.user.userId);
  }

  @Patch('profile')
  async updateArenaProfile(
    @Request() req: any,
    @Body() data: any,
  ) {
    return this.arenaService.updateArenaProfile(req.user.userId, data);
  }

  @Get(':arenaId')
  async getArenaById(@Param('arenaId') arenaId: string) {
    return this.arenaService.findArenaById(parseInt(arenaId));
  }
}
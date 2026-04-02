import { Controller, Post, Body, Param, UseGuards, Request, Get } from '@nestjs/common';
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
}
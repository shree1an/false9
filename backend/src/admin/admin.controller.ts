import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service.js';
import { JwtAuthGuard } from '../auth/jwt.auth-guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../../generated/prisma/enums.js';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // Super admin can see all users
  @Get('users')
  getAllUsers() {
    return this.adminService.getAllUsers();
  }

  // Super admin can see all arenas
  @Get('arenas')
  getAllArenas() {
    return this.adminService.getAllArenas();
  }

  // Admin can verify arena
  @Patch('arena/:id/verify')
  verifyArena(@Param('id') arenaId: string) {
    return this.adminService.verifyArena(Number(arenaId));
  }
}
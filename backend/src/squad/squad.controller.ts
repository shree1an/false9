import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  Body,
  Request,
  UseGuards,
  ParseIntPipe,
  Query
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/jwt.auth-guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../../generated/prisma/enums.js';

import { SquadService } from './squad.service.js';
import { SquadDto } from './dto/squad.dto.js';

@Controller('squad')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SquadController {

  constructor(private readonly squadService: SquadService) {}

  // CREATE SQUAD
  @Post()
  @Roles(Role.PLAYER)
  async createSquad(
    @Request() req,
    @Body() dto: SquadDto
  ) {
    return this.squadService.createSquad(
      req.user.userId,
      dto
    );
  }

  @Get('me')
  async getMySquad(@Request() req) {
    return this.squadService.getUserSquad(req.user.userId);
  }

  // JOIN SQUAD
  @Post('join/:squadId')
  @Roles(Role.PLAYER)
  async joinSquad(
    @Request() req,
    @Param('squadId', ParseIntPipe) squadId: number
  ) {
    return this.squadService.joinSquad(
      req.user.userId,
      squadId
    );
  }

  // ASSIGN VICE CAPTAIN
  @Patch(':squadId/assign-vice/:userId')
  @Roles(Role.PLAYER)
  async assignViceCaptain(
    @Request() req,
    @Param('squadId', ParseIntPipe) squadId: number,
    @Param('userId', ParseIntPipe) userId: number
  ) {
    return this.squadService.assignViceCaptain(
      squadId,
      req.user.userId,
      userId
    );
  }

  // ADD MEMBER
  @Patch(':squadId/add-member/:userId')
  @Roles(Role.PLAYER)
  async addMember(
    @Request() req,
    @Param('squadId', ParseIntPipe) squadId: number,
    @Param('userId', ParseIntPipe) userId: number
  ) {
    return this.squadService.addMember(
      squadId,
      req.user.userId,
      userId
    );
  }

  // REMOVE MEMBER
  @Patch(':squadId/remove-member/:userId')
  @Roles(Role.PLAYER)
  async removeMember(
    @Request() req,
    @Param('squadId', ParseIntPipe) squadId: number,
    @Param('userId', ParseIntPipe) userId: number
  ) {
    return this.squadService.removeMember(
      squadId,
      req.user.userId,
      userId
    );
  }

  // LEAVE SQUAD
  @Post('leave')
  @Roles(Role.PLAYER)
  async leaveSquad(@Request() req) {
    return this.squadService.leaveSquad(req.user.userId);
  }

  // LOCAL LEADERBOARD
  @Get('leaderboard/local/:location')
  async getLocalLeaderboard(
    @Param('location') location: string
  ) {
    return this.squadService.getLocalLeaderboard(location);
  }

  // NATIONAL LEADERBOARD
  @Get('leaderboard/national')
  async getNationalLeaderboard() {
    return this.squadService.getNationalLeaderboard();
  }

  // GET /squad?query=alpha
  @Get()
  async searchSquads(@Query('query') query: string) {
    if (!query) {
      return []; // or throw BadRequestException if you want
    }

    const results = await this.squadService.searchSquads(query);
    return results; // NestJS automatically serializes to JSON
  }

  @Get('top')
  async getTopSquads() {
    return this.squadService.getTopSquads();
  }
}
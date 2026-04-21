import {
  Controller,
  Post,
  Get,
  Delete,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { MatchService } from './match.service.js';
import { CreateMatchDto } from './dto/create-match.dto.js';
import { JoinMatchDto } from './dto/join-match.dto.js';
import { UpdateMatchResultDto } from './dto/update-match-result.dto.js';
import { JwtAuthGuard } from '../auth/jwt.auth-guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../../generated/prisma/enums.js';

@Controller('match')
@UseGuards(JwtAuthGuard)
export class MatchController {
  constructor(private readonly matchService: MatchService) {}

  /**
   * POST /match - Create a new match
   */
  @Post()
  async createMatch(@Body() dto: CreateMatchDto & { userId: number }) {
    return this.matchService.createMatch(dto.userId, dto);
  }

  /**
   * POST /match/join-by-code - Join match by code
   */
  @Post('join-by-code')
  async joinMatchByCode(
    @Req() req: any,
    @Body() body: { joinCode: string; team: string; position: number }
  ) {
    return this.matchService.joinMatchByCode(req.user.userId, body.joinCode, {
      team: body.team as any,
      position: body.position,
    });
  }

  /**
   * POST /match/:id/join - Join a match
   */
  @Post(':id/join')
  async joinMatch(
    @Req() req: any,
    @Param('id', ParseIntPipe) matchId: number,
    @Body() dto: JoinMatchDto
  ) {
    return this.matchService.joinMatch(req.user.userId, matchId, dto);
  }

  /**
   * DELETE /match/:id/leave - Leave a match
   */
  @Delete(':id/leave')
  async leaveMatch(
    @Req() req: any,
    @Param('id', ParseIntPipe) matchId: number
  ) {
    return this.matchService.leaveMatch(req.user.userId, matchId);
  }

  /**
   * PATCH /match/:id/result - Update match result (arena owner only)
   */
  @Patch(':id/result')
  async updateMatchResult(
    @Req() req: any,
    @Param('id', ParseIntPipe) matchId: number,
    @Body() dto: UpdateMatchResultDto
  ) {
    return this.matchService.updateMatchResult(req.user.userId, matchId, dto);
  }

  /**
   * PATCH /match/:id/winner - Update match winner (arena owner only)
   */
  @Patch(':id/winner')
  @UseGuards(RolesGuard)
  @Roles(Role.ARENA_OWNER)
  async updateMatchWinner(
    @Req() req: any,
    @Param('id', ParseIntPipe) matchId: number,
    @Body() body: { winnerSquadId: number }
  ) {
    return this.matchService.updateMatchWinner(req.user.userId, matchId, body.winnerSquadId);
  }

  /**
   * GET /match/arena - Get matches for arena owner
   */
  @Get('arena')
  @UseGuards(RolesGuard)
  @Roles(Role.ARENA_OWNER)
  async getArenaMatches(@Req() req: any) {
    return this.matchService.getArenaMatches(req.user.userId);
  }

  /**
   * GET /match/separated - Get matches separated by hosted and public
   */
  @Get('separated')
  async getMatchesSeparated(@Req() req: any) {
    return this.matchService.getMatchesSeparated(req.user.userId);
  }

  /**
   * GET /match/user/:userId - Get all matches for a user
   */
  @Get('user/me')
  async getMyMatches(@Req() req: any) {
    return this.matchService.getMatchesByUser(req.user.userId);
  }

  @Get('user/:userId')
  async getMatchesByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.matchService.getMatchesByUser(userId);
  }

  /**
   * GET /match/:id - Get match by ID
   */
  @Get(':id')
  async getMatch(@Param('id', ParseIntPipe) matchId: number) {
    return this.matchService.getMatch(matchId);
  }

  /**
   * GET /match - Get all matches
   */
  @Get()
  async getAllMatches() {
    return this.matchService.getAllMatches();
  }
}
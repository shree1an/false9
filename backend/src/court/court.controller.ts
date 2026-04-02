import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, ParseIntPipe,
} from '@nestjs/common';
import { CourtService } from './court.service.js';
import { CourtDto } from './dto/court.dto.js';

@Controller('courts')
export class CourtController {
  constructor(private readonly courtService: CourtService) {}

  @Get()
  getAllCourts() {
    return this.courtService.getAllCourts();
  }

  // GET /courts/arena/:arenaId
  @Get('arena/:arenaId')
  getAllCourtsByArena(@Param('arenaId', ParseIntPipe) arenaId: number) {
    return this.courtService.getAllCourtsByArena(arenaId);
  }

  // GET /courts/:courtId
  @Get(':courtId')
  getCourtById(@Param('courtId', ParseIntPipe) courtId: number) {
    return this.courtService.getCourtbyId(courtId);
  }

  // POST /courts/arena/:arenaId
  @Post('arena/:arenaId')
  createCourt(
    @Param('arenaId', ParseIntPipe) arenaId: number,
    @Body() dto: CourtDto,
  ) {
    return this.courtService.createCourt(arenaId, dto);
  }

  // PATCH /courts/:courtId
  @Patch(':courtId')
  updateCourt(
    @Param('courtId', ParseIntPipe) courtId: number,
    @Body() dto: Partial<CourtDto>,
  ) {
    return this.courtService.updateCourt(courtId, dto);
  }

  // DELETE /courts/:courtId
  @Delete(':courtId')
  removeCourt(@Param('courtId', ParseIntPipe) courtId: number) {
    return this.courtService.removeCourt(courtId);
  }
}
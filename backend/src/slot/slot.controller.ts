import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, ParseIntPipe, Query,
} from '@nestjs/common';
import { SlotService } from './slot.service.js';
import { SlotDto } from './dto/slot.dto.js';

@Controller('slots')
export class SlotController {
  constructor(private readonly slotService: SlotService) {}

  // GET /slots/court/:courtId?date=2025-01-15
  @Get('court/:courtId')
  getAllSlotsByCourt(
    @Param('courtId', ParseIntPipe) courtId: number,
    @Query('date') date?: string,
  ) {
    return this.slotService.getAllSlotsByCourt(courtId, date);
  }

  // GET /slots/:slotId
  @Get(':slotId')
  getSlotById(@Param('slotId', ParseIntPipe) slotId: number) {
    return this.slotService.getSlotById(slotId);
  }

  // POST /slots/court/:courtId
  @Post('court/:courtId')
  createSlot(
    @Param('courtId', ParseIntPipe) courtId: number,
    @Body() dto: SlotDto,
  ) {
    return this.slotService.createSlot(courtId, dto);
  }

  // PATCH /slots/:slotId
  @Patch(':slotId')
  updateSlot(
    @Param('slotId', ParseIntPipe) slotId: number,
    @Body() dto: Partial<SlotDto>,
  ) {
    return this.slotService.updateSlot(slotId, dto);
  }

  // DELETE /slots/:slotId
  @Delete(':slotId')
  removeSlot(@Param('slotId', ParseIntPipe) slotId: number) {
    return this.slotService.removeSlot(slotId);
  }
}
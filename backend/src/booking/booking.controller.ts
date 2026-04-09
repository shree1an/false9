import { Controller, Post, Patch, Get, Param, Body, Request, UseGuards } from '@nestjs/common';
import { BookingService } from './booking.service.js';
import { JwtAuthGuard } from '../auth/jwt.auth-guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role, BookingStatus } from '../../generated/prisma/enums.js';

@Controller('booking')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post('slot/:slotId')
  @Roles(Role.PLAYER)
  bookSlot(@Request() req, @Param('slotId') slotId: string) {
    return this.bookingService.bookSlot(req.user.userId, Number(slotId));
  }

  @Patch(':bookingId/status')
  updateBookingStatus(
    @Request() req,
    @Param('bookingId') bookingId: string,
    @Body('status') status: BookingStatus
  ) {
    return this.bookingService.updateBookingStatus(Number(bookingId), status, req.user.userId, req.user.role);
  }

  @Get('my-bookings')
  @Roles(Role.PLAYER)
  getMyBookings(@Request() req) {
    return this.bookingService.getMyBookings(req.user.userId);
  }

  @Get('arena-bookings')
  @Roles(Role.ARENA_OWNER)
  getArenaBookings(@Request() req) {
    return this.bookingService.getArenaBookings(req.user.userId);
  }

  @Post('manual/:slotId')
  @Roles(Role.ARENA_OWNER)
  manualBooking(
    @Param('slotId') slotId: string,
    @Body() body: { name: string; phone: string }
  ) {
    return this.bookingService.manualBooking(
      Number(slotId),
      body.name,
      body.phone
    );
  }
}
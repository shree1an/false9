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

  // POST /booking/slot/:slotId
  // Body: { bookingDate: "2025-01-20" }
  @Post('slot/:slotId')
  @Roles(Role.PLAYER)
  bookSlot(
    @Request() req,
    @Param('slotId') slotId: string,
    @Body('bookingDate') bookingDate: string,
  ) {
    return this.bookingService.bookSlot(req.user.userId, Number(slotId), bookingDate);
  }

  // PATCH /booking/:bookingId/status
  // Body: { status: "APPROVED" | "REJECTED" | "CANCELLED" }
  @Patch(':bookingId/status')
  updateBookingStatus(
    @Request() req,
    @Param('bookingId') bookingId: string,
    @Body('status') status: BookingStatus,
  ) {
    return this.bookingService.updateBookingStatus(
      Number(bookingId),
      status,
      req.user.userId,
      req.user.role,
    );
  }

  // GET /booking/my-bookings
  @Get('my-bookings')
  @Roles(Role.PLAYER)
  getMyBookings(@Request() req) {
    return this.bookingService.getMyBookings(req.user.userId);
  }

  // GET /booking/arena-bookings
  @Get('arena-bookings')
  @Roles(Role.ARENA_OWNER)
  getArenaBookings(@Request() req) {
    return this.bookingService.getArenaBookings(req.user.userId);
  }

  // POST /booking/manual/:slotId
  // Body: { bookingDate: "2025-01-20", name: "John", phone: "9800000000" }
  @Post('manual/:slotId')
  @Roles(Role.ARENA_OWNER)
  manualBooking(
    @Param('slotId') slotId: string,
    @Body() body: { bookingDate: string; name: string; phone: string },
  ) {
    return this.bookingService.manualBooking(
      Number(slotId),
      body.bookingDate,
      body.name,
      body.phone,
    );
  }

  // GET /booking/admin/arena/:arenaId
  @Get('admin/arena/:arenaId')
  @Roles(Role.ADMIN)
  getArenaBookingsAdmin(@Param('arenaId') arenaId: string) {
    return this.bookingService.getArenaBookingsForAdmin(Number(arenaId));
  }
}
import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { BookingStatus, Role } from '../../generated/prisma/enums.js';
import { NotificationService } from '../notification/notification.service.js';

@Injectable()
export class BookingService {
  constructor(private readonly notificationService: NotificationService) {}

  async bookSlot(userId: number, slotId: number, bookingDate: string) {
    // 1. Check slot exists
    const slot = await prisma.slot.findUnique({ where: { slotId } });
    if (!slot) throw new BadRequestException('Slot not found');

    // 2. Validate the requested date actually falls on the slot's dayOfWeek
    const date = new Date(bookingDate);
    const dayOfWeek = date.getDay() || 7; // JS Sunday=0 → 7
    if (slot.dayOfWeek !== dayOfWeek)
      throw new BadRequestException('Slot is not available on this day');

    // 3. Check the slot isn't already booked on this date
    const exists = await prisma.booking.findUnique({
      where: { slotId_bookingDate: { slotId, bookingDate: date } },
    });
    if (exists) throw new BadRequestException('Slot already booked for this date');

    const booking = await prisma.booking.create({
      data: {
        userId,
        slotId,
        bookingDate: date,
        status: BookingStatus.PENDING,
      },
      include: {
        slot: {
          include: {
            court: {
              include: {
                arena: { include: { users: true } },
              },
            },
          },
        },
      },
    });

    const courtName = booking?.slot?.court?.courtName ?? 'the court';
    await this.notificationService.createNotification(
      userId,
      'BOOKING_CONFIRMATION',
      'Booking request received',
      `Your booking for ${courtName} on ${new Date(booking.bookingDate).toLocaleDateString()} is pending approval.`,
    );

    const owners = (booking?.slot?.court?.arena?.users ?? []).filter((u) => u.role === Role.ARENA_OWNER);
    for (const owner of owners) {
      await this.notificationService.createNotification(
        owner.userId,
        'OWNER_ALERT',
        'New booking request',
        `A player requested a booking for ${courtName}.`,
      );
    }

    return booking;
  }

  async updateBookingStatus(bookingId: number, status: BookingStatus, userId: number, role: Role) {
    const booking = await prisma.booking.findUnique({
      where: { bookingId },
      include: { slot: { include: { court: true } } },
    });
    if (!booking) throw new BadRequestException('Booking not found');

    // Player can only cancel their own booking
    if (status === BookingStatus.CANCELLED && role === Role.PLAYER && booking.userId !== userId)
      throw new ForbiddenException("Cannot cancel someone else's booking");

    // Arena owner must own the arena this slot belongs to
    if (role === Role.ARENA_OWNER) {
      const isOwner = await prisma.arena.findFirst({
        where: {
          arenaId: booking.slot.court.arenaId,
          users: { some: { userId, role: Role.ARENA_OWNER } },
        },
      });
      if (!isOwner) throw new ForbiddenException('Not authorized for this booking');
    }

    // APPROVED / REJECTED only allowed on PENDING bookings
    if (
      ([BookingStatus.APPROVED, BookingStatus.REJECTED] as BookingStatus[]).includes(status) &&
      booking.status !== BookingStatus.PENDING
    )
      throw new BadRequestException('Booking already processed');

    // CANCELLED only allowed on PENDING or APPROVED bookings
    if (
      status === BookingStatus.CANCELLED &&
      !([BookingStatus.PENDING, BookingStatus.APPROVED] as BookingStatus[]).includes(booking.status)
    )
      throw new BadRequestException('Booking cannot be cancelled');

    const updated = await prisma.booking.update({
      where: { bookingId },
      data: { status },
      include: { slot: { include: { court: true } } },
    });

    const courtName = updated?.slot?.court?.courtName ?? 'the court';
    if (status === BookingStatus.CANCELLED && updated.userId) {
      await this.notificationService.createNotification(
        updated.userId,
        'BOOKING_CANCELLATION',
        'Booking cancelled',
        `Your booking for ${courtName} has been cancelled.`,
      );
    }
    if (status === BookingStatus.APPROVED && updated.userId) {
      await this.notificationService.createNotification(
        updated.userId,
        'BOOKING_CONFIRMATION',
        'Booking confirmed',
        `Your booking for ${courtName} is confirmed.`,
      );
    }

    return updated;
  }

  async getMyBookings(userId: number) {
    return prisma.booking.findMany({
      where: { userId },
      include: { slot: { include: { court: { include: { arena: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getArenaBookings(ownerId: number) {
    return prisma.booking.findMany({
      where: {
        slot: {
          court: {
            arena: { users: { some: { userId: ownerId, role: Role.ARENA_OWNER } } },
          },
        },
      },
      include: {
        user: true,
        slot: { include: { court: { include: { arena: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async manualBooking(slotId: number, bookingDate: string, name: string, phone: string) {
    // 1. Check slot exists
    const slot = await prisma.slot.findUnique({ where: { slotId } });
    if (!slot) throw new BadRequestException('Slot not found');

    // 2. Validate the date matches the slot's dayOfWeek
    const date = new Date(bookingDate);
    const dayOfWeek = date.getDay() || 7;
    if (slot.dayOfWeek !== dayOfWeek)
      throw new BadRequestException('Slot is not available on this day');

    // 3. Check the slot isn't already booked on this date
    const exists = await prisma.booking.findUnique({
      where: { slotId_bookingDate: { slotId, bookingDate: date } },
    });
    if (exists) throw new BadRequestException('Slot already booked for this date');

    return prisma.booking.create({
      data: {
        slotId,
        bookingDate: date,
        manualName: name,
        manualPhone: phone,
        status: BookingStatus.APPROVED,
      },
    });
  }

  async getArenaBookingsForAdmin(arenaId: number) {
    return prisma.booking.findMany({
      where: {
        slot: {
          court: {
            arenaId: arenaId,
          },
        },
        status: BookingStatus.APPROVED,
      },
      include: {
        slot: {
          include: {
            court: {
              select: { courtName: true, courtId: true },
            },
          },
        },
        user: {
          select: { userId: true, userName: true, phone: true },
        },
      },
      orderBy: { bookingDate: 'desc' },
    });
  }
}
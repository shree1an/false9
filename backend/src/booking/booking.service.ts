import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { BookingStatus, Role } from '../../generated/prisma/enums.js';

@Injectable()
export class BookingService {

  async bookSlot(userId: number, slotId: number) {
    const slot = await prisma.slot.findUnique({ where: { slotId } });
    if (!slot) throw new BadRequestException("Slot not found");

    const exists = await prisma.booking.findUnique({
      where: { userId_slotId: { userId, slotId } }
    });
    if (exists) throw new BadRequestException("Already requested this slot");

    return prisma.booking.create({
      data: { userId, slotId, status: BookingStatus.PENDING }
    });
  }

  async updateBookingStatus(bookingId: number, status: BookingStatus, userId: number, role: Role) {
    const booking = await prisma.booking.findUnique({
      where: { bookingId },
      include: { slot: { include: { court: true } } }
    });
    if (!booking) throw new BadRequestException("Booking not found");

    if (status === BookingStatus.CANCELLED && role === Role.PLAYER && booking.userId !== userId)
      throw new ForbiddenException("Cannot cancel someone else's booking");

    if (role === Role.ARENA_OWNER) {
      const isOwner = await prisma.arena.findFirst({
        where: {
          arenaId: booking.slot.court.arenaId,
          users: { some: { userId, role: Role.ARENA_OWNER } }
        }
      });
      if (!isOwner) throw new ForbiddenException("Not authorized for this booking");
    }

    if (([BookingStatus.APPROVED, BookingStatus.REJECTED] as BookingStatus[]).includes(status) && booking.status !== BookingStatus.PENDING)
      throw new BadRequestException("Booking already processed");

    if (status === BookingStatus.CANCELLED && !([BookingStatus.PENDING, BookingStatus.APPROVED] as BookingStatus[]).includes(booking.status))
      throw new BadRequestException("Booking cannot be cancelled");

    return prisma.booking.update({ where: { bookingId }, data: { status } });
  }

  async getMyBookings(userId: number) {
    return prisma.booking.findMany({
      where: { userId },
      include: { slot: { include: { court: { include: { arena: true } } } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getArenaBookings(ownerId: number) {
    return prisma.booking.findMany({
      where: { slot: { court: { arena: { users: { some: { userId: ownerId, role: Role.ARENA_OWNER } } } } } },
      include: { user: true, slot: { include: { court: { include: { arena: true } } } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async manualBooking(slotId: number, name: string, phone: string) {
  return prisma.booking.create({
    data: {
      slotId,
      manualName: name,
      manualPhone: phone,
      status: BookingStatus.APPROVED
    }
  });
}
}
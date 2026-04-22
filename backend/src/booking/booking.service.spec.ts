import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { BookingService } from './booking.service.js';
import { BookingStatus, Role } from '../../generated/prisma/enums.js';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

jest.mock('../lib/prisma.js', () => ({
  prisma: {
    slot: {
      findUnique: jest.fn(),
    },
    booking: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    arena: {
      findFirst: jest.fn(),
    },
  },
}));

import { prisma } from '../lib/prisma.js';

// ─── Test Suite ───────────────────────────────────────────────────────────────

describe('BookingService', () => {
  let bookingService: BookingService;
  const mockNotificationService = { createNotification: jest.fn() };

  beforeEach(() => {
    bookingService = new BookingService(mockNotificationService as any);
    jest.clearAllMocks();
  });

  // ─── bookSlot() ───────────────────────────────────────────────────────────

  describe('bookSlot()', () => {
    const slotId = 1;
    const userId = 10;
    const bookingDate = '2025-04-21'; // Monday

    const mockSlot = { slotId: 1, dayOfWeek: 1 }; // Monday = 1

    it('should create a booking successfully', async () => {
      const mockBooking = { bookingId: 1, userId, slotId, status: BookingStatus.PENDING } as any;
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(mockSlot);
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.booking.create as jest.Mock).mockResolvedValue(mockBooking);

      const result = await bookingService.bookSlot(userId, slotId, bookingDate);

      expect(prisma.slot.findUnique).toHaveBeenCalledWith({ where: { slotId } });
      expect(prisma.booking.create).toHaveBeenCalledTimes(1);
      expect(result.status).toBe(BookingStatus.PENDING);
    });

    it('should throw BadRequestException if slot not found', async () => {
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(bookingService.bookSlot(userId, slotId, bookingDate))
        .rejects.toThrow(new BadRequestException('Slot not found'));
    });

    it('should throw BadRequestException if date does not match slot dayOfWeek', async () => {
      // Slot is Tuesday (2) but date is Monday (1)
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue({ slotId: 1, dayOfWeek: 2 });

      await expect(bookingService.bookSlot(userId, slotId, bookingDate))
        .rejects.toThrow(new BadRequestException('Slot is not available on this day'));
    });

    it('should throw BadRequestException if slot is already booked on this date', async () => {
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(mockSlot);
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue({ bookingId: 99 });

      await expect(bookingService.bookSlot(userId, slotId, bookingDate))
        .rejects.toThrow(new BadRequestException('Slot already booked for this date'));
    });
  });

  // ─── updateBookingStatus() ────────────────────────────────────────────────

  describe('updateBookingStatus()', () => {
    const bookingId = 1;
    const userId = 10;

    const mockBooking = {
      bookingId: 1,
      userId: 10,
      status: BookingStatus.PENDING,
      slot: {
        court: { arenaId: 5 },
      },
    } as any;

    it('should update booking status successfully as ADMIN', async () => {
      const mockUpdated = { ...mockBooking, status: BookingStatus.APPROVED } as any;
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue(mockBooking);
      (prisma.booking.update as jest.Mock).mockResolvedValue(mockUpdated);

      const result = await bookingService.updateBookingStatus(
        bookingId, BookingStatus.APPROVED, userId, Role.ADMIN
      );

      expect(result.status).toBe(BookingStatus.APPROVED);
      expect(prisma.booking.update).toHaveBeenCalledWith({
        where: { bookingId },
        data: { status: BookingStatus.APPROVED },
        include: { slot: { include: { court: true } } },
      });
    });

    it('should throw BadRequestException if booking not found', async () => {
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        bookingService.updateBookingStatus(bookingId, BookingStatus.APPROVED, userId, Role.ADMIN)
      ).rejects.toThrow(new BadRequestException('Booking not found'));
    });

    it('should throw ForbiddenException if player tries to cancel someone else booking', async () => {
      const otherUserBooking = { ...mockBooking, userId: 999 } as any;
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue(otherUserBooking);

      await expect(
        bookingService.updateBookingStatus(bookingId, BookingStatus.CANCELLED, userId, Role.PLAYER)
      ).rejects.toThrow(new ForbiddenException("Cannot cancel someone else's booking"));
    });

    it('should allow player to cancel their own booking', async () => {
      const mockUpdated = { ...mockBooking, status: BookingStatus.CANCELLED } as any;
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue(mockBooking);
      (prisma.booking.update as jest.Mock).mockResolvedValue(mockUpdated);

      const result = await bookingService.updateBookingStatus(
        bookingId, BookingStatus.CANCELLED, userId, Role.PLAYER
      );

      expect(result.status).toBe(BookingStatus.CANCELLED);
    });

    it('should throw ForbiddenException if arena owner does not own the arena', async () => {
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue(mockBooking);
      (prisma.arena.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(
        bookingService.updateBookingStatus(bookingId, BookingStatus.APPROVED, userId, Role.ARENA_OWNER)
      ).rejects.toThrow(new ForbiddenException('Not authorized for this booking'));
    });

    it('should throw BadRequestException if approving an already processed booking', async () => {
      const processedBooking = { ...mockBooking, status: BookingStatus.APPROVED } as any;
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue(processedBooking);

      await expect(
        bookingService.updateBookingStatus(bookingId, BookingStatus.APPROVED, userId, Role.ADMIN)
      ).rejects.toThrow(new BadRequestException('Booking already processed'));
    });

    it('should throw BadRequestException if cancelling a rejected booking', async () => {
      const rejectedBooking = { ...mockBooking, status: BookingStatus.REJECTED } as any;
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue(rejectedBooking);

      await expect(
        bookingService.updateBookingStatus(bookingId, BookingStatus.CANCELLED, userId, Role.ADMIN)
      ).rejects.toThrow(new BadRequestException('Booking cannot be cancelled'));
    });
  });

  // ─── getMyBookings() ──────────────────────────────────────────────────────

  describe('getMyBookings()', () => {
    it('should return all bookings for a user', async () => {
      const mockBookings = [
        { bookingId: 1, userId: 10, status: BookingStatus.PENDING },
        { bookingId: 2, userId: 10, status: BookingStatus.APPROVED },
      ] as any;
      (prisma.booking.findMany as jest.Mock).mockResolvedValue(mockBookings);

      const result = await bookingService.getMyBookings(10);

      expect(prisma.booking.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 10 } })
      );
      expect(result).toBe(mockBookings);
    });

    it('should return empty array when user has no bookings', async () => {
      (prisma.booking.findMany as jest.Mock).mockResolvedValue([]);

      const result = await bookingService.getMyBookings(10);

      expect(result).toEqual([]);
    });
  });

  // ─── getArenaBookings() ───────────────────────────────────────────────────

  describe('getArenaBookings()', () => {
    it('should return all bookings for arenas owned by the owner', async () => {
      const mockBookings = [{ bookingId: 1, status: BookingStatus.APPROVED }] as any;
      (prisma.booking.findMany as jest.Mock).mockResolvedValue(mockBookings);

      const result = await bookingService.getArenaBookings(5);

      expect(prisma.booking.findMany).toHaveBeenCalledTimes(1);
      expect(result).toBe(mockBookings);
    });

    it('should return empty array when no bookings found', async () => {
      (prisma.booking.findMany as jest.Mock).mockResolvedValue([]);

      const result = await bookingService.getArenaBookings(5);

      expect(result).toEqual([]);
    });
  });

  // ─── manualBooking() ──────────────────────────────────────────────────────

  describe('manualBooking()', () => {
    const slotId = 1;
    const bookingDate = '2025-04-21'; // Monday
    const mockSlot = { slotId: 1, dayOfWeek: 1 };

    it('should create a manual booking with APPROVED status', async () => {
      const mockBooking = {
        bookingId: 1,
        slotId,
        manualName: 'John',
        manualPhone: '1234567890',
        status: BookingStatus.APPROVED,
      } as any;
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(mockSlot);
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.booking.create as jest.Mock).mockResolvedValue(mockBooking);

      const result = await bookingService.manualBooking(slotId, bookingDate, 'John', '1234567890');

      expect(result.status).toBe(BookingStatus.APPROVED);
      expect(result.manualName).toBe('John');
    });

    it('should throw BadRequestException if slot not found', async () => {
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        bookingService.manualBooking(slotId, bookingDate, 'John', '1234567890')
      ).rejects.toThrow(new BadRequestException('Slot not found'));
    });

    it('should throw BadRequestException if date does not match slot dayOfWeek', async () => {
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue({ slotId: 1, dayOfWeek: 3 });

      await expect(
        bookingService.manualBooking(slotId, bookingDate, 'John', '1234567890')
      ).rejects.toThrow(new BadRequestException('Slot is not available on this day'));
    });

    it('should throw BadRequestException if slot already booked', async () => {
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(mockSlot);
      (prisma.booking.findUnique as jest.Mock).mockResolvedValue({ bookingId: 99 });

      await expect(
        bookingService.manualBooking(slotId, bookingDate, 'John', '1234567890')
      ).rejects.toThrow(new BadRequestException('Slot already booked for this date'));
    });
  });

  // ─── getArenaBookingsForAdmin() ───────────────────────────────────────────

  describe('getArenaBookingsForAdmin()', () => {
    it('should return approved bookings for a specific arena', async () => {
      const mockBookings = [{ bookingId: 1, status: BookingStatus.APPROVED }] as any;
      (prisma.booking.findMany as jest.Mock).mockResolvedValue(mockBookings);

      const result = await bookingService.getArenaBookingsForAdmin(5);

      expect(prisma.booking.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: BookingStatus.APPROVED }),
        })
      );
      expect(result).toBe(mockBookings);
    });

    it('should return empty array when no approved bookings', async () => {
      (prisma.booking.findMany as jest.Mock).mockResolvedValue([]);

      const result = await bookingService.getArenaBookingsForAdmin(5);

      expect(result).toEqual([]);
    });
  });
});
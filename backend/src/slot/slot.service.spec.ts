import { Injectable, NotFoundException } from '@nestjs/common';
import { SlotService } from './slot.service.js';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

jest.mock('../lib/prisma.js', () => ({
  prisma: {
    slot: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

import { prisma } from '../lib/prisma.js';

// ─── Test Suite ───────────────────────────────────────────────────────────────

describe('SlotService', () => {
  let slotService: SlotService;

  const mockSlot = {
    slotId: 1,
    courtId: 5,
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '10:00',
    price: 1500,
  } as any;

  beforeEach(() => {
    slotService = new SlotService();
    jest.clearAllMocks();
    // Clear console.log mocks
    jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ─── getAvailableSlotsForDate() ───────────────────────────────────────────

  describe('getAvailableSlotsForDate()', () => {
    it('should return available slots for a specific date', async () => {
      const date = '2024-01-15'; // Monday
      const mockSlotsWithBookings = [
        {
          ...mockSlot,
          bookings: [],
        },
        {
          slotId: 2,
          courtId: 5,
          dayOfWeek: 1,
          startTime: '10:00',
          endTime: '11:00',
          price: 1500,
          bookings: [],
        },
      ] as any;

      (prisma.slot.findMany as jest.Mock).mockResolvedValue(mockSlotsWithBookings);

      const result = await slotService.getAvailableSlotsForDate(5, date);

      expect(prisma.slot.findMany).toHaveBeenCalledWith({
        where: {
          courtId: 5,
          dayOfWeek: 1, // Monday
        },
        include: {
          bookings: {
            where: {
              bookingDate: new Date(date),
              status: { notIn: ['CANCELLED', 'REJECTED'] },
            },
          },
        },
        orderBy: { startTime: 'asc' },
      });

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        slotId: 1,
        startTime: '09:00',
        endTime: '10:00',
        price: 1500,
        isBooked: false,
        booking: null,
      });
    });

    it('should mark slots as booked when bookings exist', async () => {
      const date = '2024-01-15';
      const mockBooking = {
        bookingId: 100,
        status: 'CONFIRMED',
        userId: 10,
      } as any;

      const mockSlotsWithBookings = [
        {
          ...mockSlot,
          bookings: [mockBooking],
        },
      ] as any;

      (prisma.slot.findMany as jest.Mock).mockResolvedValue(mockSlotsWithBookings);

      const result = await slotService.getAvailableSlotsForDate(5, date);

      expect(result[0].isBooked).toBe(true);
      expect(result[0].booking).toEqual(mockBooking);
    });

    it('should exclude cancelled and rejected bookings', async () => {
      const date = '2024-01-15';
      
      const mockSlotsWithCancelledBooking = [
        {
          ...mockSlot,
          bookings: [], // Cancelled/rejected bookings filtered out by Prisma
        },
      ] as any;

      (prisma.slot.findMany as jest.Mock).mockResolvedValue(mockSlotsWithCancelledBooking);

      const result = await slotService.getAvailableSlotsForDate(5, date);

      expect(result[0].isBooked).toBe(false);
      expect(prisma.slot.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: {
            bookings: {
              where: {
                bookingDate: expect.any(Date),
                status: { notIn: ['CANCELLED', 'REJECTED'] },
              },
            },
          },
        })
      );
    });

    it('should convert Sunday (0) to day 7', async () => {
      const sundayDate = '2024-01-14'; // Sunday
      (prisma.slot.findMany as jest.Mock).mockResolvedValue([]);

      await slotService.getAvailableSlotsForDate(5, sundayDate);

      expect(prisma.slot.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            dayOfWeek: 7, // Sunday converted to 7
          }),
        })
      );
    });

    it('should return empty array when no slots exist for the day', async () => {
      (prisma.slot.findMany as jest.Mock).mockResolvedValue([]);

      const result = await slotService.getAvailableSlotsForDate(5, '2024-01-15');

      expect(result).toEqual([]);
    });

    it('should order slots by startTime ascending', async () => {
      const mockSlots = [
        { ...mockSlot, slotId: 2, startTime: '14:00', endTime: '15:00', bookings: [] },
        { ...mockSlot, slotId: 1, startTime: '09:00', endTime: '10:00', bookings: [] },
      ] as any;

      (prisma.slot.findMany as jest.Mock).mockResolvedValue(mockSlots);

      const result = await slotService.getAvailableSlotsForDate(5, '2024-01-15');

      expect(prisma.slot.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { startTime: 'asc' },
        })
      );
    });
  });

  // ─── getAllSlotsByCourt() ─────────────────────────────────────────────────

  describe('getAllSlotsByCourt()', () => {
    it('should return all slots for a specific court', async () => {
      const mockSlots = [
        mockSlot,
        { ...mockSlot, slotId: 2, dayOfWeek: 2 },
      ] as any;
      (prisma.slot.findMany as jest.Mock).mockResolvedValue(mockSlots);

      const result = await slotService.getAllSlotsByCourt(5);

      expect(prisma.slot.findMany).toHaveBeenCalledWith({
        where: { courtId: 5 },
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
      });
      expect(result).toBe(mockSlots);
      expect(result).toHaveLength(2);
    });

    it('should return empty array when court has no slots', async () => {
      (prisma.slot.findMany as jest.Mock).mockResolvedValue([]);

      const result = await slotService.getAllSlotsByCourt(999);

      expect(result).toEqual([]);
    });

    it('should order by dayOfWeek then startTime', async () => {
      const mockSlots = [
        { ...mockSlot, slotId: 1, dayOfWeek: 1, startTime: '09:00' },
        { ...mockSlot, slotId: 2, dayOfWeek: 1, startTime: '14:00' },
        { ...mockSlot, slotId: 3, dayOfWeek: 2, startTime: '09:00' },
      ] as any;
      (prisma.slot.findMany as jest.Mock).mockResolvedValue(mockSlots);

      await slotService.getAllSlotsByCourt(5);

      expect(prisma.slot.findMany).toHaveBeenCalledWith({
        where: { courtId: 5 },
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
      });
    });
  });

  // ─── getSlotById() ────────────────────────────────────────────────────────

  describe('getSlotById()', () => {
    it('should return slot when found', async () => {
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(mockSlot);

      const result = await slotService.getSlotById(1);

      expect(prisma.slot.findUnique).toHaveBeenCalledWith({
        where: { slotId: 1 },
      });
      expect(result).toBe(mockSlot);
    });

    it('should throw NotFoundException when slot is not found', async () => {
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(slotService.getSlotById(999))
        .rejects.toThrow(new NotFoundException('Slot #999 not found'));
    });
  });

  // ─── createSlot() ─────────────────────────────────────────────────────────

  describe('createSlot()', () => {
    const slotDto = {
      dayOfWeek: 1,
      startTime: '09:00',
      endTime: '10:00',
      price: 1500,
    } as any;

    it('should create and return a new slot', async () => {
      (prisma.slot.create as jest.Mock).mockResolvedValue(mockSlot);

      const result = await slotService.createSlot(5, slotDto);

      expect(prisma.slot.create).toHaveBeenCalledWith({
        data: {
          courtId: 5,
          dayOfWeek: 1,
          startTime: '09:00',
          endTime: '10:00',
          price: 1500,
        },
      });
      expect(result).toBe(mockSlot);
    });

    it('should create slot with null price when not provided', async () => {
      const dtoWithoutPrice = {
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '10:00',
      } as any;

      const slotWithNullPrice = { ...mockSlot, price: null };
      (prisma.slot.create as jest.Mock).mockResolvedValue(slotWithNullPrice);

      const result = await slotService.createSlot(5, dtoWithoutPrice);

      expect(prisma.slot.create).toHaveBeenCalledWith({
        data: {
          courtId: 5,
          dayOfWeek: 1,
          startTime: '09:00',
          endTime: '10:00',
          price: null,
        },
      });
      expect(result.price).toBeNull();
    });
  });

  // ─── updateSlot() ─────────────────────────────────────────────────────────

  describe('updateSlot()', () => {
    it('should update and return the slot', async () => {
      const updateDto = {
        startTime: '10:00',
        endTime: '11:00',
        price: 2000,
      } as any;

      const updatedSlot = { ...mockSlot, startTime: '10:00', endTime: '11:00', price: 2000 } as any;
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(mockSlot);
      (prisma.slot.update as jest.Mock).mockResolvedValue(updatedSlot);

      const result = await slotService.updateSlot(1, updateDto);

      expect(prisma.slot.update).toHaveBeenCalledWith({
        where: { slotId: 1 },
        data: {
          startTime: '10:00',
          endTime: '11:00',
          price: 2000,
        },
      });
      expect(result).toBe(updatedSlot);
    });

    it('should throw NotFoundException if slot does not exist', async () => {
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(slotService.updateSlot(999, { price: 2000 }))
        .rejects.toThrow(new NotFoundException('Slot #999 not found'));

      expect(prisma.slot.update).not.toHaveBeenCalled();
    });

    it('should update only provided fields', async () => {
      const updatedSlot = { ...mockSlot, price: 2500 } as any;
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(mockSlot);
      (prisma.slot.update as jest.Mock).mockResolvedValue(updatedSlot);

      const result = await slotService.updateSlot(1, { price: 2500 });

      expect(prisma.slot.update).toHaveBeenCalledWith({
        where: { slotId: 1 },
        data: { price: 2500 },
      });
      expect(result.price).toBe(2500);
    });

    it('should handle updating dayOfWeek', async () => {
      const updatedSlot = { ...mockSlot, dayOfWeek: 3 } as any;
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(mockSlot);
      (prisma.slot.update as jest.Mock).mockResolvedValue(updatedSlot);

      const result = await slotService.updateSlot(1, { dayOfWeek: 3 });

      expect(prisma.slot.update).toHaveBeenCalledWith({
        where: { slotId: 1 },
        data: { dayOfWeek: 3 },
      });
      expect(result.dayOfWeek).toBe(3);
    });

    it('should ignore undefined fields in update', async () => {
      const updatedSlot = { ...mockSlot, price: 3000 } as any;
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(mockSlot);
      (prisma.slot.update as jest.Mock).mockResolvedValue(updatedSlot);

      await slotService.updateSlot(1, { price: 3000 });

      expect(prisma.slot.update).toHaveBeenCalledWith({
        where: { slotId: 1 },
        data: { price: 3000 },
      });
    });
  });

  // ─── removeSlot() ─────────────────────────────────────────────────────────

  describe('removeSlot()', () => {
    it('should delete and return the slot', async () => {
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(mockSlot);
      (prisma.slot.delete as jest.Mock).mockResolvedValue(mockSlot);

      const result = await slotService.removeSlot(1);

      expect(prisma.slot.findUnique).toHaveBeenCalledWith({
        where: { slotId: 1 },
      });
      expect(prisma.slot.delete).toHaveBeenCalledWith({
        where: { slotId: 1 },
      });
      expect(result).toBe(mockSlot);
    });

    it('should throw NotFoundException if slot does not exist', async () => {
      (prisma.slot.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(slotService.removeSlot(999))
        .rejects.toThrow(new NotFoundException('Slot #999 not found'));

      expect(prisma.slot.delete).not.toHaveBeenCalled();
    });
  });
});
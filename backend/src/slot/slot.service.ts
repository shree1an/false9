import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { SlotDto } from './dto/slot.dto.js';

@Injectable()
export class SlotService {

  // Get available slots for a specific date
  async getAvailableSlotsForDate(courtId: number, date: string) {
    const targetDate = new Date(date);
    const dayOfWeek = targetDate.getDay() || 7; // Convert Sunday from 0 to 7

    console.log('Getting slots for:', { courtId, date, dayOfWeek });

    // Get all slots for this court and day
    const slots = await prisma.slot.findMany({
      where: {
        courtId,
        dayOfWeek,
      },
      include: {
        bookings: {
          where: {
            bookingDate: targetDate,
            status: { notIn: ['CANCELLED', 'REJECTED'] }, // Exclude cancelled/rejected
          },
        },
      },
      orderBy: { startTime: 'asc' },
    });

    console.log('Found slots:', slots.length);

    // Return slots with booking status
    return slots.map(slot => ({
      slotId: slot.slotId,
      startTime: slot.startTime,
      endTime: slot.endTime,
      price: slot.price,
      isBooked: slot.bookings.length > 0,
      booking: slot.bookings[0] || null,
    }));
  }

  // GET /slots/court/:courtId  — all slots (for management/admin view)
  async getAllSlotsByCourt(courtId: number) {
    return prisma.slot.findMany({
      where: { courtId },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  async getSlotById(slotId: number) {
    const slot = await prisma.slot.findUnique({ where: { slotId } });
    if (!slot) throw new NotFoundException(`Slot #${slotId} not found`);
    return slot;
  }

  async createSlot(courtId: number, dto: SlotDto) {
    return prisma.slot.create({
      data: {
        courtId,
        dayOfWeek: dto.dayOfWeek,
        startTime: dto.startTime,
        endTime:   dto.endTime,
        price:     dto.price ?? null,
      },
    });
  }

  async updateSlot(slotId: number, dto: Partial<SlotDto>) {
    await this.getSlotById(slotId);

    return prisma.slot.update({
      where: { slotId },
      data: {
        ...(dto.dayOfWeek  !== undefined && { dayOfWeek:  dto.dayOfWeek }),
        ...(dto.startTime  !== undefined && { startTime:  dto.startTime }),
        ...(dto.endTime    !== undefined && { endTime:    dto.endTime }),
        ...(dto.price      !== undefined && { price:      dto.price }),
      },
    });
  }

  async removeSlot(slotId: number) {
    await this.getSlotById(slotId);
    return prisma.slot.delete({ where: { slotId } });
  }
}
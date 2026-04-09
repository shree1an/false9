import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { SlotDto } from './dto/slot.dto.js';

@Injectable()
export class SlotService {

  async getAllSlotsByCourt(courtId: number, date?: string) {
    if (date) {
      // Get all slots and filter by date string comparison
      const allSlots = await prisma.slot.findMany({
        where: { courtId },
        orderBy: { startTime: 'asc' },
      });

      // Filter by comparing just the date part (YYYY-MM-DD)
      const filtered = allSlots.filter(slot => {
        // Extract YYYY-MM-DD from the stored timestamp
        const slotDateStr = slot.startTime.toISOString().split('T')[0];
        return slotDateStr === date;
      });

      console.log('Date filter:', { 
        requestedDate: date, 
        totalSlots: allSlots.length, 
        filteredSlots: filtered.length 
      });

      return filtered;
    }

    return prisma.slot.findMany({
      where: { courtId },
      orderBy: { startTime: 'asc' },
    });
  }

  async getSlotById(slotId: number) {
    const slot = await prisma.slot.findUnique({
      where: { slotId },
    });
    if (!slot) throw new NotFoundException(`Slot #${slotId} not found`);
    return slot;
  }

  async createSlot(courtId: number, dto: SlotDto) {
    return prisma.slot.create({
      data: {
        courtId,
        startTime: new Date(dto.startTime),
        endTime:   new Date(dto.endTime),
        price:     dto.price ?? null,
      },
    });
  }

  async updateSlot(slotId: number, dto: Partial<SlotDto>) {
    await this.getSlotById(slotId);

    return prisma.slot.update({
      where: { slotId },
      data: {
        ...(dto.startTime && { startTime: new Date(dto.startTime) }),
        ...(dto.endTime   && { endTime:   new Date(dto.endTime) }),
        ...(dto.price !== undefined && { price: dto.price }),
      },
    });
  }

  async removeSlot(slotId: number) {
    await this.getSlotById(slotId);
    return prisma.slot.delete({ where: { slotId } });
  }
}
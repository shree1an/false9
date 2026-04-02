import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { SlotDto } from './dto/slot.dto.js';

@Injectable()
export class SlotService {

  async getAllSlotsByCourt(courtId: number) {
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
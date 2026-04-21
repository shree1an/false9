import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { CourtDto } from './dto/court.dto.js';

@Injectable()
export class CourtService {

  async getAllCourts() {
    return prisma.court.findMany({
      include: {
        arena: {
          include: { reviews: true },
        },
        slots: {
          include: {
            bookings: {
              where: {
                bookingDate: {
                  gte: new Date(new Date().setHours(0, 0, 0, 0)),
                  lte: new Date(new Date().setHours(23, 59, 59, 999)),
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getAllCourtsByArena(arenaId: number) {
    return prisma.court.findMany({
      where: { arenaId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getCourtbyId(courtId: number) {
    const court = await prisma.court.findUnique({
      where: { courtId },
      include: {
        arena: true,
      },
    });

    if (!court) throw new NotFoundException(`Court #${courtId} not found`);

    return court;
  }

  async createCourt(arenaId: number, dto: CourtDto) {
    return prisma.court.create({
      data: {
        courtName: dto.courtName,
        courtType: dto.courtType,
        arenaId,
      },
    });
  }

  async updateCourt(courtId: number, dto: Partial<CourtDto>) {
    await this.getCourtbyId(courtId);

    return prisma.court.update({
      where: { courtId },
      data: {
        ...(dto.courtName && { courtName: dto.courtName }),
        ...(dto.courtType && { courtType: dto.courtType }),
      },
    });
  }

  async removeCourt(courtId: number) {
    await this.getCourtbyId(courtId);

    return prisma.court.delete({
      where: { courtId },
    });
  }
}
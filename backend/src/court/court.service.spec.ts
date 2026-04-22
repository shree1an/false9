import { NotFoundException } from '@nestjs/common';
import { CourtService } from './court.service.js';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

jest.mock('../lib/prisma.js', () => ({
  prisma: {
    court: {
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

describe('CourtService', () => {
  let courtService: CourtService;

  const mockCourt = {
    courtId: 1,
    courtName: 'Court A',
    courtType: 'FUTSAL',
    arenaId: 5,
  } as any;

  beforeEach(() => {
    courtService = new CourtService();
    jest.clearAllMocks();
  });

  // ─── getAllCourts() ───────────────────────────────────────────────────────

  describe('getAllCourts()', () => {
    it('should return all courts with arena and slots', async () => {
      const mockCourts = [mockCourt, { ...mockCourt, courtId: 2, courtName: 'Court B' }] as any;
      (prisma.court.findMany as jest.Mock).mockResolvedValue(mockCourts);

      const result = await courtService.getAllCourts();

      expect(prisma.court.findMany).toHaveBeenCalledTimes(1);
      expect(result).toBe(mockCourts);
    });

    it('should return empty array when no courts exist', async () => {
      (prisma.court.findMany as jest.Mock).mockResolvedValue([]);

      const result = await courtService.getAllCourts();

      expect(result).toEqual([]);
    });
  });

  // ─── getAllCourtsByArena() ────────────────────────────────────────────────

  describe('getAllCourtsByArena()', () => {
    it('should return all courts for a specific arena', async () => {
      const mockCourts = [mockCourt] as any;
      (prisma.court.findMany as jest.Mock).mockResolvedValue(mockCourts);

      const result = await courtService.getAllCourtsByArena(5);

      expect(prisma.court.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { arenaId: 5 } })
      );
      expect(result).toBe(mockCourts);
    });

    it('should return empty array when arena has no courts', async () => {
      (prisma.court.findMany as jest.Mock).mockResolvedValue([]);

      const result = await courtService.getAllCourtsByArena(99);

      expect(result).toEqual([]);
    });
  });

  // ─── getCourtbyId() ──────────────────────────────────────────────────────
  describe('getCourtbyId()', () => {
    it('should return court when found', async () => {
      (prisma.court.findUnique as jest.Mock).mockResolvedValue(mockCourt);

      const result = await courtService.getCourtbyId(1);

      expect(prisma.court.findUnique).toHaveBeenCalledWith({ 
        where: { courtId: 1 },
        include: {
          arena: true,
        },
      });
      expect(result).toBe(mockCourt);
    });

    it('should throw NotFoundException when court is not found', async () => {
      (prisma.court.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(courtService.getCourtbyId(999))
        .rejects.toThrow(new NotFoundException('Court #999 not found'));
    });
  });

  // ─── createCourt() ───────────────────────────────────────────────────────

  describe('createCourt()', () => {
    const courtDto = { courtName: 'Court A', courtType: 'FUTSAL' } as any;

    it('should create and return a new court', async () => {
      (prisma.court.create as jest.Mock).mockResolvedValue(mockCourt);

      const result = await courtService.createCourt(5, courtDto);

      expect(prisma.court.create).toHaveBeenCalledWith({
        data: {
          courtName: courtDto.courtName,
          courtType: courtDto.courtType,
          arenaId: 5,
        },
      });
      expect(result).toBe(mockCourt);
    });
  });

  // ─── updateCourt() ───────────────────────────────────────────────────────

  describe('updateCourt()', () => {
    it('should update and return the court', async () => {
      const updatedCourt = { ...mockCourt, courtName: 'Court Updated' } as any;
      (prisma.court.findUnique as jest.Mock).mockResolvedValue(mockCourt);
      (prisma.court.update as jest.Mock).mockResolvedValue(updatedCourt);

      const result = await courtService.updateCourt(1, { courtName: 'Court Updated' });

      expect(prisma.court.update).toHaveBeenCalledWith({
        where: { courtId: 1 },
        data: { courtName: 'Court Updated' },
      });
      expect(result.courtName).toBe('Court Updated');
    });

    it('should throw NotFoundException if court does not exist', async () => {
      (prisma.court.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(courtService.updateCourt(999, { courtName: 'New Name' }))
        .rejects.toThrow(new NotFoundException('Court #999 not found'));

      expect(prisma.court.update).not.toHaveBeenCalled();
    });

    it('should ignore undefined fields in update', async () => {
      const updatedCourt = { ...mockCourt, courtType: 'CRICKET' } as any;
      (prisma.court.findUnique as jest.Mock).mockResolvedValue(mockCourt);
      (prisma.court.update as jest.Mock).mockResolvedValue(updatedCourt);

      // Only courtType provided — courtName should not appear in data
      const result = await courtService.updateCourt(1, { courtType: 'CRICKET' });

      expect(prisma.court.update).toHaveBeenCalledWith({
        where: { courtId: 1 },
        data: { courtType: 'CRICKET' },
      });
      expect(result.courtType).toBe('CRICKET');
    });
  });

  // ─── removeCourt() ───────────────────────────────────────────────────────

  describe('removeCourt()', () => {
    it('should delete and return the court', async () => {
      (prisma.court.findUnique as jest.Mock).mockResolvedValue(mockCourt);
      (prisma.court.delete as jest.Mock).mockResolvedValue(mockCourt);

      const result = await courtService.removeCourt(1);

      expect(prisma.court.delete).toHaveBeenCalledWith({ where: { courtId: 1 } });
      expect(result).toBe(mockCourt);
    });

    it('should throw NotFoundException if court does not exist', async () => {
      (prisma.court.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(courtService.removeCourt(999))
        .rejects.toThrow(new NotFoundException('Court #999 not found'));

      expect(prisma.court.delete).not.toHaveBeenCalled();
    });
  });
});
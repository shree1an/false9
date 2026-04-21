// arena.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ArenaService } from './arena.service.js';
import { prisma } from '../lib/prisma.js';

// Mock Prisma
jest.mock('../lib/prisma.js', () => ({
  prisma: {
    arena: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  },
}));

describe('ArenaService', () => {
  let service: ArenaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ArenaService],
    }).compile();

    service = module.get<ArenaService>(ArenaService);
    
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('findArenaById', () => {
    it('should find arena by ID with users', async () => {
      const mockArena = {
        arenaId: 1,
        arenaName: 'Test Arena',
        location: 'Test Location',
        users: [
          { userId: 1, userName: 'owner1' },
          { userId: 2, userName: 'owner2' },
        ],
      };

      (prisma.arena.findUnique as jest.Mock).mockResolvedValue(mockArena);

      const result = await service.findArenaById(1);

      expect(result).toEqual(mockArena);
      expect(prisma.arena.findUnique).toHaveBeenCalledWith({
        where: { arenaId: 1 },
        include: { users: true },
      });
      expect(prisma.arena.findUnique).toHaveBeenCalledTimes(1);
    });

    it('should return null if arena not found', async () => {
      (prisma.arena.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await service.findArenaById(999);

      expect(result).toBeNull();
      expect(prisma.arena.findUnique).toHaveBeenCalledWith({
        where: { arenaId: 999 },
        include: { users: true },
      });
    });

    it('should handle database errors', async () => {
      const error = new Error('Database connection failed');
      (prisma.arena.findUnique as jest.Mock).mockRejectedValue(error);

      await expect(service.findArenaById(1)).rejects.toThrow('Database connection failed');
    });
  });

  describe('findAllArenas', () => {
    it('should return all arenas with users', async () => {
      const mockArenas = [
        {
          arenaId: 1,
          arenaName: 'Arena 1',
          users: [{ userId: 1, userName: 'owner1' }],
        },
        {
          arenaId: 2,
          arenaName: 'Arena 2',
          users: [{ userId: 2, userName: 'owner2' }],
        },
      ];

      (prisma.arena.findMany as jest.Mock).mockResolvedValue(mockArenas);

      const result = await service.findAllArenas();

      expect(result).toEqual(mockArenas);
      expect(result).toHaveLength(2);
      expect(prisma.arena.findMany).toHaveBeenCalledWith({
        include: { users: true },
      });
    });

    it('should return empty array when no arenas exist', async () => {
      (prisma.arena.findMany as jest.Mock).mockResolvedValue([]);

      const result = await service.findAllArenas();

      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });
  });

  describe('verifyArena', () => {
    it('should verify an arena successfully', async () => {
      const mockArena = {
        arenaId: 1,
        arenaName: 'Test Arena',
        isVerified: true,
      };

      (prisma.arena.update as jest.Mock).mockResolvedValue(mockArena);

      const result = await service.verifyArena(1);

      expect(result).toEqual(mockArena);
      expect(result.isVerified).toBe(true);
      expect(prisma.arena.update).toHaveBeenCalledWith({
        where: { arenaId: 1 },
        data: { isVerified: true },
      });
    });

    it('should handle verification of non-existent arena', async () => {
      const error = new Error('Arena not found');
      (prisma.arena.update as jest.Mock).mockRejectedValue(error);

      await expect(service.verifyArena(999)).rejects.toThrow('Arena not found');
    });
  });

  describe('getArenaProfileByUserId', () => {
    it('should get arena profile for valid user', async () => {
      const mockUser = {
        userId: 1,
        userName: 'arenaOwner',
        arena: {
          arenaId: 1,
          arenaName: 'Test Arena',
          location: 'Test City',
          isVerified: true,
        },
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.getArenaProfileByUserId(1);

      expect(result).toEqual(mockUser.arena);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { userId: 1 },
        include: { arena: true },
      });
    });

    it('should throw error when user not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getArenaProfileByUserId(999)).rejects.toThrow(
        'Arena not found for this user'
      );
    });

    it('should throw error when user has no arena', async () => {
      const mockUser = {
        userId: 1,
        userName: 'regularUser',
        arena: null,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      await expect(service.getArenaProfileByUserId(1)).rejects.toThrow(
        'Arena not found for this user'
      );
    });
  });

  describe('updateArenaProfile', () => {
    const mockUser = {
      userId: 1,
      userName: 'arenaOwner',
      arena: {
        arenaId: 1,
        arenaName: 'Old Arena Name',
      },
    };

    beforeEach(() => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    });

    it('should update arena profile with all fields', async () => {
      const updateData = {
        arenaName: 'New Arena Name',
        location: 'New Location',
        address: '123 New St',
        email: 'new@arena.com',
        arenaPhone: 1234567890,
        description: 'Updated description',
        basePricing: '100.50',
        peakPricing: '150.75',
        isPeakPricingActive: true,
        cancellationRule: '24 hours notice',
        bannerImage: 'https://example.com/banner.jpg',
      };

      const expectedArena = {
        arenaId: 1,
        ...updateData,
        basePricing: 100.50,
        peakPricing: 150.75,
      };

      (prisma.arena.update as jest.Mock).mockResolvedValue(expectedArena);

      const result = await service.updateArenaProfile(1, updateData);

      expect(result).toEqual(expectedArena);
      expect(prisma.arena.update).toHaveBeenCalledWith({
        where: { arenaId: 1 },
        data: {
          arenaName: 'New Arena Name',
          location: 'New Location',
          address: '123 New St',
          email: 'new@arena.com',
          arenaPhone: 1234567890,
          description: 'Updated description',
          basePricing: 100.50,
          peakPricing: 150.75,
          isPeakPricingActive: true,
          cancellationRule: '24 hours notice',
          bannerImage: 'https://example.com/banner.jpg',
        },
      });
    });

    it('should update arena profile with partial fields', async () => {
      const updateData = {
        arenaName: 'Partially Updated Arena',
        location: 'New Location',
      };

      const expectedArena = {
        arenaId: 1,
        arenaName: 'Partially Updated Arena',
        location: 'New Location',
      };

      (prisma.arena.update as jest.Mock).mockResolvedValue(expectedArena);

      const result = await service.updateArenaProfile(1, updateData);

      expect(result).toEqual(expectedArena);
      expect(prisma.arena.update).toHaveBeenCalledWith({
        where: { arenaId: 1 },
        data: {
          arenaName: 'Partially Updated Arena',
          location: 'New Location',
          address: undefined,
          email: undefined,
          arenaPhone: undefined,
          description: undefined,
          basePricing: undefined,
          peakPricing: undefined,
          isPeakPricingActive: undefined,
          cancellationRule: undefined,
          bannerImage: undefined,
        },
      });
    });

    it('should convert string prices to floats', async () => {
      const updateData = {
        basePricing: '99.99',
        peakPricing: '149.99',
      };

      const expectedArena = {
        arenaId: 1,
        basePricing: 99.99,
        peakPricing: 149.99,
      };

      (prisma.arena.update as jest.Mock).mockResolvedValue(expectedArena);

      await service.updateArenaProfile(1, updateData);

      expect(prisma.arena.update).toHaveBeenCalledWith({
        where: { arenaId: 1 },
        data: expect.objectContaining({
          basePricing: 99.99,
          peakPricing: 149.99,
        }),
      });
    });

    it('should handle isPeakPricingActive boolean correctly', async () => {
      const updateDataTrue = { isPeakPricingActive: true };
      const updateDataFalse = { isPeakPricingActive: false };

      (prisma.arena.update as jest.Mock).mockResolvedValue({ arenaId: 1 });

      await service.updateArenaProfile(1, updateDataTrue);
      expect(prisma.arena.update).toHaveBeenCalledWith({
        where: { arenaId: 1 },
        data: expect.objectContaining({ isPeakPricingActive: true }),
      });

      await service.updateArenaProfile(1, updateDataFalse);
      expect(prisma.arena.update).toHaveBeenCalledWith({
        where: { arenaId: 1 },
        data: expect.objectContaining({ isPeakPricingActive: false }),
      });
    });

    it('should throw error when user not found during update', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.updateArenaProfile(999, { arenaName: 'Test' })
      ).rejects.toThrow('Arena not found for this user');
    });

    it('should throw error when user has no arena during update', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        userId: 1,
        arena: null,
      });

      await expect(
        service.updateArenaProfile(1, { arenaName: 'Test' })
      ).rejects.toThrow('Arena not found for this user');
    });
  });
});
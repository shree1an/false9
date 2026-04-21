import { NotFoundException } from '@nestjs/common';
import { UserService } from './user.service.js';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

jest.mock('../lib/prisma.js', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
  },
}));

import { prisma } from '../lib/prisma.js';

// ─── Test Suite ───────────────────────────────────────────────────────────────

describe('UserService', () => {
  let userService: UserService;

  const mockUser = {
    userId: 1,
    userName: 'johndoe',
    email: 'john@example.com',
    phone: '1234567890',
    firstName: 'John',
    lastName: 'Doe',
    role: 'PLAYER',
    isActive: true,
    arenaId: null,
    profileImage: null,
    position: 'FORWARD',
    skillTags: ['DRIBBLING'],
    squadRole: 'MEMBER',
    squad: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any;

  beforeEach(() => {
    userService = new UserService();
    jest.clearAllMocks();
  });

  // ─── getUserByUsername() ──────────────────────────────────────────────────

  describe('getUserByUsername()', () => {
    it('should return user when found by username', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await userService.getUserByUsername('johndoe');

      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { userName: 'johndoe' } });
      expect(result).toBe(mockUser);
    });

    it('should return null when username does not exist', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await userService.getUserByUsername('ghost');

      expect(result).toBeNull();
    });
  });

  // ─── getUserByEmail() ─────────────────────────────────────────────────────

  describe('getUserByEmail()', () => {
    it('should return user when found by email', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await userService.getUserByEmail('john@example.com');

      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'john@example.com' } });
      expect(result).toBe(mockUser);
    });

    it('should return null when email does not exist', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await userService.getUserByEmail('nobody@example.com');

      expect(result).toBeNull();
    });
  });

  // ─── getUserById() ────────────────────────────────────────────────────────

  describe('getUserById()', () => {
    it('should return user when found by id', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await userService.getUserById(1);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { userId: 1 } });
      expect(result).toBe(mockUser);
    });

    it('should return null when user id does not exist', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await userService.getUserById(999);

      expect(result).toBeNull();
    });
  });

  // ─── getUserByPhone() ─────────────────────────────────────────────────────

  describe('getUserByPhone()', () => {
    it('should return user when found by phone', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await userService.getUserByPhone('1234567890');

      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { phone: '1234567890' } });
      expect(result).toBe(mockUser);
    });

    it('should return null when phone does not exist', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await userService.getUserByPhone('0000000000');

      expect(result).toBeNull();
    });
  });

  // ─── getAllUsers() ────────────────────────────────────────────────────────

  describe('getAllUsers()', () => {
    it('should return all users with selected fields ordered by createdAt desc', async () => {
      const mockUsers = [mockUser, { ...mockUser, userId: 2, userName: 'janedoe' }] as any;
      (prisma.user.findMany as jest.Mock).mockResolvedValue(mockUsers);

      const result = await userService.getAllUsers();

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy: { createdAt: 'desc' } })
      );
      expect(result).toBe(mockUsers);
    });

    it('should return empty array when no users exist', async () => {
      (prisma.user.findMany as jest.Mock).mockResolvedValue([]);

      const result = await userService.getAllUsers();

      expect(result).toEqual([]);
    });
  });

  // ─── getMe() ─────────────────────────────────────────────────────────────

  describe('getMe()', () => {
    it('should return the user profile when found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await userService.getMe(1);

      expect(prisma.user.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 1 } })
      );
      expect(result).toBe(mockUser);
    });

    it('should throw NotFoundException when user is not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(userService.getMe(999))
        .rejects.toThrow(new NotFoundException('User not found'));
    });
  });

  // ─── updateMe() ──────────────────────────────────────────────────────────

  describe('updateMe()', () => {
    const updateDto = { firstName: 'Johnny', lastName: 'Doe' } as any;

    it('should update and return the updated user', async () => {
      const updatedUser = { ...mockUser, firstName: 'Johnny' } as any;
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue(updatedUser);

      const result = await userService.updateMe(1, updateDto);

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 1 },
          data: expect.objectContaining({ firstName: 'Johnny' }),
        })
      );
      expect(result.firstName).toBe('Johnny');
    });

    it('should throw NotFoundException when user is not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(userService.updateMe(999, updateDto))
        .rejects.toThrow(new NotFoundException('User not found'));

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should ignore undefined fields in update', async () => {
      const updatedUser = { ...mockUser, position: 'GOALKEEPER' } as any;
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue(updatedUser);

      // Only position provided — other fields should not appear in data
      const result = await userService.updateMe(1, { position: 'GOALKEEPER' } as any);

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 1 },
          data: { position: 'GOALKEEPER' },
        })
      );
      expect(result.position).toBe('GOALKEEPER');
    });

    it('should handle updating skillTags', async () => {
      const updatedUser = { ...mockUser, skillTags: ['PASSING', 'SHOOTING'] } as any;
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue(updatedUser);

      const result = await userService.updateMe(1, { skillTags: ['PASSING', 'SHOOTING'] } as any);

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { skillTags: ['PASSING', 'SHOOTING'] },
        })
      );
      expect(result.skillTags).toEqual(['PASSING', 'SHOOTING']);
    });
  });
});
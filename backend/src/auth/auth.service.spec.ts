import { ConflictException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';
import { UserService } from '../user/user.service.js';
import { Role } from '../../generated/prisma/enums.js';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('../lib/prisma.js', () => ({
  prisma: {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    arena: {
      create: jest.fn(),
    },
  },
}));

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

import { prisma } from '../lib/prisma.js';

// ─── Test Suite ───────────────────────────────────────────────────────────────

describe('AuthService', () => {
  let authService: AuthService;
  let jwtService: JwtService;
  let userService: UserService;
  let notificationService: { createNotification: jest.Mock };

  const mockUser = {
    userId: 1,
    email: 'test@example.com',
    userName: 'testuser',
    passwordHash: 'hashed_password',
    role: Role.PLAYER,
    arenaId: null,
  };

  const registerDto = {
    email: 'new@example.com',
    userName: 'newuser',
    password: 'password123',
    firstName: 'John',
    lastName: 'Doe',
    phone: '1234567890',
    role: Role.PLAYER,
  };

  const loginDto = {
    email: 'test@example.com',
    password: 'password123',
  };

  beforeEach(() => {
    jwtService = { sign: jest.fn().mockReturnValue('mock_token') } as any;
    userService = {
      getUserByEmail: jest.fn(),
      getUserByUsername: jest.fn(),
    } as any;
    notificationService = { createNotification: jest.fn() };

    authService = new AuthService(jwtService, userService, notificationService as any);
    jest.clearAllMocks();
  });

  // ─── register() ───────────────────────────────────────────────────────────

  describe('register()', () => {
    it('should register a user and return a token', async () => {
      (userService.getUserByEmail as jest.Mock).mockResolvedValue(null);
      (userService.getUserByUsername as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);

      const result = await authService.register(registerDto, Role.PLAYER);

      expect(result.message).toBe('Registered successfully');
      expect(result.access_token).toBe('mock_token');
      expect(result.user.email).toBe(mockUser.email);
      expect(prisma.user.create).toHaveBeenCalledTimes(1);
      expect(jwtService.sign).toHaveBeenCalledWith({
        userId: mockUser.userId,
        role: mockUser.role,
      });
    });

    it('should throw ConflictException if email already exists', async () => {
      (userService.getUserByEmail as jest.Mock).mockResolvedValue(mockUser);

      await expect(authService.register(registerDto, Role.PLAYER))
        .rejects.toThrow(new ConflictException('Email already exists'));

      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException if username already exists', async () => {
      (userService.getUserByEmail as jest.Mock).mockResolvedValue(null);
      (userService.getUserByUsername as jest.Mock).mockResolvedValue(mockUser);

      await expect(authService.register(registerDto, Role.PLAYER))
        .rejects.toThrow(new ConflictException('Username already exists'));
    });

    it('should throw ConflictException if password is missing', async () => {
      (userService.getUserByEmail as jest.Mock).mockResolvedValue(null);
      (userService.getUserByUsername as jest.Mock).mockResolvedValue(null);

      await expect(
        authService.register({ ...registerDto, password: '' }, Role.PLAYER),
      ).rejects.toThrow(new ConflictException('Password is required'));
    });

    it('should hash the password before saving', async () => {
      (userService.getUserByEmail as jest.Mock).mockResolvedValue(null);
      (userService.getUserByUsername as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);

      await authService.register(registerDto, Role.PLAYER);

      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
    });
  });

  // ─── login() ──────────────────────────────────────────────────────────────

  describe('login()', () => {
    it('should login and return a token', async () => {
      (userService.getUserByEmail as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await authService.login(loginDto);

      expect(result.access_token).toBe('mock_token');
      expect(result.user.email).toBe(mockUser.email);
      expect(jwtService.sign).toHaveBeenCalledWith({
        userId: mockUser.userId,
        role: mockUser.role,
      });
    });

    it('should throw UnauthorizedException if user not found', async () => {
      (userService.getUserByEmail as jest.Mock).mockResolvedValue(null);

      await expect(authService.login(loginDto))
        .rejects.toThrow(new UnauthorizedException('Invalid credentials'));
    });

    it('should throw UnauthorizedException if password is wrong', async () => {
      (userService.getUserByEmail as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.login(loginDto))
        .rejects.toThrow(new UnauthorizedException('Invalid credentials'));
    });

    it('should include arenaId in the response', async () => {
      const ownerUser = { ...mockUser, arenaId: 5 };
      (userService.getUserByEmail as jest.Mock).mockResolvedValue(ownerUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await authService.login(loginDto);

      expect(result.user.arenaId).toBe(5);
    });
  });

  // ─── registerArena() ──────────────────────────────────────────────────────

  describe('registerArena()', () => {
    const arenaDto = {
      arenaName: 'Test Arena',
      location: 'Downtown',
      address: '123 Main St',
      description: 'A great arena',
      arenaPhone: '9876543210',
      amenities: ['Parking'],
    };

    const arenaOwner = {
      userId: 2,
      role: Role.ARENA_OWNER,
      arenaId: null,
    };

    it('should register an arena and return arenaId', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(arenaOwner);
      (prisma.arena.create as jest.Mock).mockResolvedValue({ arenaId: 10, arenaName: 'Test Arena' });
      (prisma.user.update as jest.Mock).mockResolvedValue({});
      (prisma.user.findMany as jest.Mock).mockResolvedValue([]);

      const result = await authService.registerArena(2, arenaDto);

      expect(result.message).toBe('Arena registered successfully');
      expect(result.arenaId).toBe(10);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { userId: 2 },
        data: { arenaId: 10 },
      });
    });

    it('should throw UnauthorizedException if owner not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(authService.registerArena(99, arenaDto))
        .rejects.toThrow(new UnauthorizedException('User not found'));
    });

    it('should throw ForbiddenException if user is not ARENA_OWNER', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        ...arenaOwner,
        role: Role.PLAYER,
      });

      await expect(authService.registerArena(2, arenaDto))
        .rejects.toThrow(new ForbiddenException('Only arena owners can register arenas'));
    });

    it('should throw ConflictException if owner already has an arena', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        ...arenaOwner,
        arenaId: 5,
      });

      await expect(authService.registerArena(2, arenaDto))
        .rejects.toThrow(new ConflictException('Arena already registered for this owner'));
    });
  });
});
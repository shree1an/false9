import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { SquadService } from './squad.service.js';
import { UserService } from '../user/user.service.js';
import { SquadRole } from '../../generated/prisma/enums.js';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

jest.mock('../lib/prisma.js', () => ({
  prisma: {
    squad: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
  },
}));

import { prisma } from '../lib/prisma.js';

// ─── Mock UserService ─────────────────────────────────────────────────────────

const mockUserService = {
  getUserById: jest.fn(),
} as any;

// ─── Test Suite ───────────────────────────────────────────────────────────────

describe('SquadService', () => {
  let squadService: SquadService;
  const mockNotificationService = { createNotification: jest.fn() };

  const mockUser = {
    userId: 1,
    userName: 'John Doe',
    squadId: null,
    squadRole: null,
    position: 'STRIKER',
    location: 'Kathmandu',
  } as any;

  const mockCaptain = {
    userId: 2,
    userName: 'Captain',
    squadId: 10,
    squadRole: SquadRole.CAPTAIN,
    position: 'GOALKEEPER',
    location: 'Kathmandu',
  } as any;

  const mockViceCaptain = {
    userId: 3,
    userName: 'Vice Captain',
    squadId: 10,
    squadRole: SquadRole.VICE_CAPTAIN,
    position: 'DEFENDER',
    location: 'Kathmandu',
  } as any;

  const mockPlayer = {
    userId: 4,
    userName: 'Player',
    squadId: 10,
    squadRole: SquadRole.PLAYER,
    position: 'MIDFIELDER',
    location: 'Kathmandu',
  } as any;

  const mockSquad = {
    squadId: 10,
    squadName: 'Alpha Squad',
    squadLogo: 'logo.png',
    squadDescription: 'Best squad',
    location: 'Kathmandu',
    squadXP: 1000,
    users: [],
  } as any;

  beforeEach(() => {
    squadService = new SquadService(mockUserService, mockNotificationService as any);
    jest.clearAllMocks();
    (prisma.user.findMany as jest.Mock).mockResolvedValue([]);
  });

  // ─── createSquad() ────────────────────────────────────────────────────────

  describe('createSquad()', () => {
    const squadDto = {
      squadName: 'Alpha Squad',
      squadLogo: 'logo.png',
      squadDescription: 'Best squad',
      location: 'Kathmandu',
    } as any;

    it('should create squad and make creator captain', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.squad.create as jest.Mock).mockResolvedValue(mockSquad);
      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockUser,
        squadId: 10,
        squadRole: SquadRole.CAPTAIN,
      });

      const result = await squadService.createSquad(1, squadDto);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { userId: 1 },
      });
      expect(prisma.squad.create).toHaveBeenCalledWith({
        data: {
          squadName: squadDto.squadName,
          squadLogo: squadDto.squadLogo,
          squadDescription: squadDto.squadDescription,
          location: squadDto.location,
        },
      });
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { userId: 1 },
        data: {
          squadId: 10,
          squadRole: 'CAPTAIN',
        },
      });
      expect(result).toBe(mockSquad);
    });

    it('should throw NotFoundException if user does not exist', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(squadService.createSquad(999, squadDto))
        .rejects.toThrow(new NotFoundException('User not found'));

      expect(prisma.squad.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if user already in squad', async () => {
      const userInSquad = { ...mockUser, squadId: 5 };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(userInSquad);

      await expect(squadService.createSquad(1, squadDto))
        .rejects.toThrow(new BadRequestException('Already in squad'));

      expect(prisma.squad.create).not.toHaveBeenCalled();
    });
  });

  // ─── getUserSquad() ───────────────────────────────────────────────────────

  describe('getUserSquad()', () => {
    it('should return user squad with rank and tier', async () => {
      const mockSquadWithUsers = {
        ...mockSquad,
        users: [mockCaptain, mockPlayer],
      };

      const allSquads = [
        mockSquadWithUsers, // rank 1
        { ...mockSquad, squadId: 11, squadXP: 500, users: [] }, // rank 2
      ];

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(allSquads);

      const result = await squadService.getUserSquad(2);

      expect(result).toEqual({
        squadId: 10,
        squadName: 'Alpha Squad',
        squadLogo: 'logo.png',
        squadDescription: 'Best squad',
        location: 'Kathmandu',
        globalRank: 1,
        tier: 'Elite',
        squadXP: 1000,
        members: [
          {
            userId: 2,
            userName: 'Captain',
            role: SquadRole.CAPTAIN,
            position: 'GOALKEEPER',
          },
          {
            userId: 4,
            userName: 'Player',
            role: SquadRole.PLAYER,
            position: 'MIDFIELDER',
          },
        ],
      });
    });

    it('should return null if user is not in any squad', async () => {
      (prisma.squad.findMany as jest.Mock).mockResolvedValue([mockSquad]);

      const result = await squadService.getUserSquad(999);

      expect(result).toBeNull();
    });

    it('should assign correct tier based on rank - Diamond', async () => {
      const squads = Array.from({ length: 20 }, (_, i) => ({
        ...mockSquad,
        squadId: i + 1,
        squadXP: 1000 - i * 10,
        users: i === 15 ? [mockCaptain] : [],
      }));

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.getUserSquad(2);

      expect(result?.globalRank).toBe(16);
      expect(result?.tier).toBe('Diamond');
    });

    it('should assign correct tier based on rank - Gold', async () => {
      const squads = Array.from({ length: 80 }, (_, i) => ({
        ...mockSquad,
        squadId: i + 1,
        squadXP: 1000 - i * 5,
        users: i === 60 ? [mockCaptain] : [],
      }));

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.getUserSquad(2);

      expect(result?.globalRank).toBe(61);
      expect(result?.tier).toBe('Gold');
    });

    it('should assign correct tier based on rank - Silver', async () => {
      const squads = Array.from({ length: 150 }, (_, i) => ({
        ...mockSquad,
        squadId: i + 1,
        squadXP: 1000 - i * 2,
        users: i === 120 ? [mockCaptain] : [],
      }));

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.getUserSquad(2);

      expect(result?.globalRank).toBe(121);
      expect(result?.tier).toBe('Silver');
    });

    it('should assign Bronze tier for ranks beyond 200', async () => {
      const squads = Array.from({ length: 250 }, (_, i) => ({
        ...mockSquad,
        squadId: i + 1,
        squadXP: 1000 - i,
        users: i === 220 ? [mockCaptain] : [],
      }));

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.getUserSquad(2);

      expect(result?.globalRank).toBe(221);
      expect(result?.tier).toBe('Bronze');
    });
  });

  // ─── assignViceCaptain() ──────────────────────────────────────────────────

  describe('assignViceCaptain()', () => {
    it('should assign vice captain role successfully', async () => {
      mockUserService.getUserById.mockResolvedValue(mockCaptain);
      mockUserService.getUserById.mockResolvedValueOnce(mockCaptain); // for captain check
      mockUserService.getUserById.mockResolvedValueOnce(mockPlayer); // for user validation

      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockPlayer,
        squadRole: SquadRole.VICE_CAPTAIN,
      });

      const result = await squadService.assignViceCaptain(10, 2, 4);

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { userId: 4 },
        data: { squadRole: SquadRole.VICE_CAPTAIN },
      });
      expect(result.squadRole).toBe(SquadRole.VICE_CAPTAIN);
    });

    it('should throw ForbiddenException if caller is not captain', async () => {
      mockUserService.getUserById.mockResolvedValue(mockPlayer);

      await expect(squadService.assignViceCaptain(10, 4, 3))
        .rejects.toThrow(new ForbiddenException('Only captain can assign vice captain'));

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenException if captain not in correct squad', async () => {
      const captainWrongSquad = { ...mockCaptain, squadId: 99 };
      mockUserService.getUserById.mockResolvedValue(captainWrongSquad);

      await expect(squadService.assignViceCaptain(10, 2, 4))
        .rejects.toThrow(new ForbiddenException('Only captain can assign vice captain'));
    });

    it('should throw BadRequestException if user not in squad', async () => {
      mockUserService.getUserById.mockResolvedValueOnce(mockCaptain);
      mockUserService.getUserById.mockResolvedValueOnce({ ...mockPlayer, squadId: null });

      await expect(squadService.assignViceCaptain(10, 2, 4))
        .rejects.toThrow(new BadRequestException('User not in squad'));
    });
  });

  // ─── addMember() ──────────────────────────────────────────────────────────

  describe('addMember()', () => {
    it('should add member as player successfully', async () => {
      mockUserService.getUserById.mockResolvedValueOnce(mockCaptain); // admin
      mockUserService.getUserById.mockResolvedValueOnce(mockUser); // new member

      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockUser,
        squadId: 10,
        squadRole: SquadRole.PLAYER,
      });

      const result = await squadService.addMember(10, 2, 1);

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { userId: 1 },
        data: {
          squadId: 10,
          squadRole: SquadRole.PLAYER,
        },
      });
      expect(result.squadRole).toBe(SquadRole.PLAYER);
    });

    it('should throw ForbiddenException if admin not captain or vice captain', async () => {
      mockUserService.getUserById.mockResolvedValue(mockPlayer);

      await expect(squadService.addMember(10, 4, 1))
        .rejects.toThrow(new ForbiddenException('Only captain or vice captain allowed'));

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if user already in a squad', async () => {
      mockUserService.getUserById.mockResolvedValueOnce(mockCaptain);
      mockUserService.getUserById.mockResolvedValueOnce({ ...mockUser, squadId: 5 });

      await expect(squadService.addMember(10, 2, 1))
        .rejects.toThrow(new BadRequestException('User already in a squad'));
    });

    it('should allow vice captain to add members', async () => {
      mockUserService.getUserById.mockResolvedValueOnce(mockViceCaptain);
      mockUserService.getUserById.mockResolvedValueOnce(mockUser);

      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockUser,
        squadId: 10,
        squadRole: SquadRole.PLAYER,
      });

      const result = await squadService.addMember(10, 3, 1);

      expect(result.squadRole).toBe(SquadRole.PLAYER);
    });
  });

  // ─── removeMember() ───────────────────────────────────────────────────────

  describe('removeMember()', () => {
    it('should remove member successfully', async () => {
      mockUserService.getUserById.mockResolvedValueOnce(mockCaptain); // admin
      mockUserService.getUserById.mockResolvedValueOnce(mockPlayer); // member

      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockPlayer,
        squadId: null,
        squadRole: null,
      });

      const result = await squadService.removeMember(10, 2, 4);

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { userId: 4 },
        data: {
          squadId: null,
          squadRole: null,
        },
      });
      expect(result.squadId).toBeNull();
    });

    it('should throw BadRequestException when trying to remove captain', async () => {
      mockUserService.getUserById.mockResolvedValueOnce(mockCaptain);
      mockUserService.getUserById.mockResolvedValueOnce(mockCaptain);

      await expect(squadService.removeMember(10, 2, 2))
        .rejects.toThrow(new BadRequestException('Cannot remove captain or vice captain'));

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when trying to remove vice captain', async () => {
      mockUserService.getUserById.mockResolvedValueOnce(mockCaptain);
      mockUserService.getUserById.mockResolvedValueOnce(mockViceCaptain);

      await expect(squadService.removeMember(10, 2, 3))
        .rejects.toThrow(new BadRequestException('Cannot remove captain or vice captain'));
    });

    it('should throw ForbiddenException if admin not in squad', async () => {
      const adminNotInSquad = { ...mockCaptain, squadId: 99 };
      mockUserService.getUserById.mockResolvedValue(adminNotInSquad);

      await expect(squadService.removeMember(10, 2, 4))
        .rejects.toThrow(new ForbiddenException('You are not part of this squad'));
    });
  });

  // ─── leaveSquad() ─────────────────────────────────────────────────────────

  describe('leaveSquad()', () => {
    it('should allow player to leave squad', async () => {
      mockUserService.getUserById.mockResolvedValue(mockPlayer);

      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockPlayer,
        squadId: null,
        squadRole: null,
      });

      const result = await squadService.leaveSquad(4);

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { userId: 4 },
        data: {
          squadId: null,
          squadRole: null,
        },
      });
      expect(result.squadId).toBeNull();
    });

    it('should throw BadRequestException if user not in any squad', async () => {
      mockUserService.getUserById.mockResolvedValue(mockUser);

      await expect(squadService.leaveSquad(1))
        .rejects.toThrow(new BadRequestException('You are not in any squad'));

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if captain tries to leave', async () => {
      mockUserService.getUserById.mockResolvedValue(mockCaptain);

      await expect(squadService.leaveSquad(2))
        .rejects.toThrow(new BadRequestException('Captain or vice captain cannot leave squad'));
    });

    it('should throw BadRequestException if vice captain tries to leave', async () => {
      mockUserService.getUserById.mockResolvedValue(mockViceCaptain);

      await expect(squadService.leaveSquad(3))
        .rejects.toThrow(new BadRequestException('Captain or vice captain cannot leave squad'));
    });
  });

  // ─── getLocalLeaderboard() ────────────────────────────────────────────────

  describe('getLocalLeaderboard()', () => {
    it('should return squads with members in specified location', async () => {
      const squad1 = {
        ...mockSquad,
        squadId: 1,
        users: [
          { ...mockCaptain, location: 'Kathmandu' },
          { ...mockPlayer, location: 'Kathmandu' },
        ],
      };

      const squad2 = {
        ...mockSquad,
        squadId: 2,
        users: [
          { ...mockCaptain, userId: 10, location: 'Pokhara' },
        ],
      };

      const squad3 = {
        ...mockSquad,
        squadId: 3,
        squadName: 'Beta Squad',
        users: [
          { ...mockCaptain, userId: 20, location: 'Kathmandu' },
        ],
      };

      (prisma.squad.findMany as jest.Mock).mockResolvedValue([squad1, squad2, squad3]);

      const result = await squadService.getLocalLeaderboard('Kathmandu');

      expect(result).toHaveLength(2);
      expect(result[0].squadId).toBe(1);
      expect(result[0].memberCount).toBe(2);
      expect(result[1].squadId).toBe(3);
      expect(result[1].memberCount).toBe(1);
    });

    it('should sort squads by member count descending', async () => {
      const squads = [
        { ...mockSquad, squadId: 1, users: [mockPlayer] },
        { ...mockSquad, squadId: 2, users: [mockPlayer, mockCaptain, mockViceCaptain] },
        { ...mockSquad, squadId: 3, users: [mockPlayer, mockCaptain] },
      ].map(s => ({ ...s, users: s.users.map(u => ({ ...u, location: 'Kathmandu' })) }));

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.getLocalLeaderboard('Kathmandu');

      expect(result[0].memberCount).toBe(3);
      expect(result[1].memberCount).toBe(2);
      expect(result[2].memberCount).toBe(1);
    });

    it('should return empty array if no squads in location', async () => {
      (prisma.squad.findMany as jest.Mock).mockResolvedValue([
        { ...mockSquad, users: [{ ...mockPlayer, location: 'Pokhara' }] },
      ]);

      const result = await squadService.getLocalLeaderboard('Kathmandu');

      expect(result).toEqual([]);
    });
  });

  // ─── getNationalLeaderboard() ─────────────────────────────────────────────

  describe('getNationalLeaderboard()', () => {
    it('should return all squads sorted by member count', async () => {
      const squads = [
        { ...mockSquad, squadId: 1, users: [mockPlayer] },
        { ...mockSquad, squadId: 2, users: [mockPlayer, mockCaptain, mockViceCaptain] },
        { ...mockSquad, squadId: 3, users: [mockPlayer, mockCaptain] },
      ];

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.getNationalLeaderboard();

      expect(result).toHaveLength(3);
      expect(result[0].memberCount).toBe(3);
      expect(result[1].memberCount).toBe(2);
      expect(result[2].memberCount).toBe(1);
    });

    it('should return correct squad structure', async () => {
      (prisma.squad.findMany as jest.Mock).mockResolvedValue([
        { ...mockSquad, users: [mockPlayer, mockCaptain] },
      ]);

      const result = await squadService.getNationalLeaderboard();

      expect(result[0]).toEqual({
        squadId: 10,
        squadName: 'Alpha Squad',
        memberCount: 2,
        squadXP: 1000,
      });
    });

    it('should return empty array when no squads exist', async () => {
      (prisma.squad.findMany as jest.Mock).mockResolvedValue([]);

      const result = await squadService.getNationalLeaderboard();

      expect(result).toEqual([]);
    });
  });

  // ─── joinSquad() ──────────────────────────────────────────────────────────

  describe('joinSquad()', () => {
    it('should allow user to join squad successfully', async () => {
      mockUserService.getUserById.mockResolvedValue(mockUser);
      (prisma.squad.findUnique as jest.Mock).mockResolvedValue(mockSquad);
      (prisma.user.count as jest.Mock).mockResolvedValue(5);

      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockUser,
        squadId: 10,
        squadRole: SquadRole.PLAYER,
      });

      const result = await squadService.joinSquad(1, 10);

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { userId: 1 },
        data: {
          squadId: 10,
          squadRole: SquadRole.PLAYER,
        },
      });
      expect(result.squadId).toBe(10);
    });

    it('should throw BadRequestException if user already in squad', async () => {
      mockUserService.getUserById.mockResolvedValue({ ...mockUser, squadId: 5 });

      await expect(squadService.joinSquad(1, 10))
        .rejects.toThrow(new BadRequestException('You are already in a squad'));

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if squad does not exist', async () => {
      mockUserService.getUserById.mockResolvedValue(mockUser);
      (prisma.squad.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(squadService.joinSquad(1, 999))
        .rejects.toThrow(new BadRequestException('Squad not found'));
    });

    it('should throw BadRequestException if squad is full', async () => {
      mockUserService.getUserById.mockResolvedValue(mockUser);
      (prisma.squad.findUnique as jest.Mock).mockResolvedValue(mockSquad);
      (prisma.user.count as jest.Mock).mockResolvedValue(15);

      await expect(squadService.joinSquad(1, 10))
        .rejects.toThrow(new BadRequestException('Squad is full'));

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should allow joining when squad has 14 members', async () => {
      mockUserService.getUserById.mockResolvedValue(mockUser);
      (prisma.squad.findUnique as jest.Mock).mockResolvedValue(mockSquad);
      (prisma.user.count as jest.Mock).mockResolvedValue(14);

      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockUser,
        squadId: 10,
        squadRole: SquadRole.PLAYER,
      });

      const result = await squadService.joinSquad(1, 10);

      expect(result.squadId).toBe(10);
    });
  });

  // ─── searchSquads() ───────────────────────────────────────────────────────

  describe('searchSquads()', () => {
    it('should search squads by name', async () => {
      const squads = [
        {
          ...mockSquad,
          squadName: 'Alpha Squad',
          users: [mockPlayer, mockCaptain],
        },
      ];

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.searchSquads('alpha');

      expect(prisma.squad.findMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { squadName: { contains: 'alpha', mode: 'insensitive' } },
            { location: { contains: 'alpha', mode: 'insensitive' } },
          ],
        },
        include: { users: true },
        take: 10,
      });

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: '10',
        squadName: 'Alpha Squad',
        squadLogo: 'logo.png',
        members: 2,
        location: 'Kathmandu',
      });
    });

    it('should search squads by location', async () => {
      const squads = [
        {
          ...mockSquad,
          location: 'Kathmandu',
          users: [mockPlayer],
        },
      ];

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.searchSquads('Kathmandu');

      expect(result).toHaveLength(1);
      expect(result[0].location).toBe('Kathmandu');
    });

    it('should use default logo if squad has no logo', async () => {
      const squadWithoutLogo = {
        ...mockSquad,
        squadLogo: null,
        users: [mockPlayer],
      };

      (prisma.squad.findMany as jest.Mock).mockResolvedValue([squadWithoutLogo]);

      const result = await squadService.searchSquads('squad');

      expect(result[0].squadLogo).toBe('⚔️');
    });

    it('should limit results to 10', async () => {
      (prisma.squad.findMany as jest.Mock).mockResolvedValue([]);

      await squadService.searchSquads('test');

      expect(prisma.squad.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 10 })
      );
    });

    it('should use empty location if squad location is null', async () => {
      const squadNoLocation = {
        ...mockSquad,
        location: null,
        users: [mockPlayer],
      };

      (prisma.squad.findMany as jest.Mock).mockResolvedValue([squadNoLocation]);

      const result = await squadService.searchSquads('squad');

      expect(result[0].location).toBe('');
    });
  });

  // ─── getTopSquads() ───────────────────────────────────────────────────────

  describe('getTopSquads()', () => {
    it('should return top 10 squads by XP', async () => {
      const squads = Array.from({ length: 10 }, (_, i) => ({
        squadId: i + 1,
        squadName: `Squad ${i + 1}`,
        squadLogo: `logo${i + 1}.png`,
        location: 'Kathmandu',
        squadXP: 1000 - i * 100,
        users: [mockPlayer],
      }));

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.getTopSquads();

      expect(prisma.squad.findMany).toHaveBeenCalledWith({
        orderBy: { squadXP: 'desc' },
        take: 10,
        include: { users: true },
      });

      expect(result).toHaveLength(10);
      expect(result[0].rank).toBe(1);
      expect(result[0].squadXP).toBe(1000);
      expect(result[9].rank).toBe(10);
      expect(result[9].squadXP).toBe(100);
    });

    it('should format squad data correctly', async () => {
      const squads = [
        {
          squadId: 1,
          squadName: 'Elite Squad',
          squadLogo: 'elite.png',
          location: 'Kathmandu',
          squadXP: 5000,
          users: [mockPlayer, mockCaptain, mockViceCaptain],
        },
      ];

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.getTopSquads();

      expect(result[0]).toEqual({
        id: '1',
        rank: 1,
        squadName: 'Elite Squad',
        squadLogo: 'elite.png',
        members: 3,
        maxMembers: 15,
        location: 'Kathmandu',
        squadXP: 5000,
      });
    });

    it('should use default logo if not provided', async () => {
      const squads = [
        {
          ...mockSquad,
          squadLogo: null,
          users: [mockPlayer],
        },
      ];

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.getTopSquads();

      expect(result[0].squadLogo).toBe('shield');
    });

    it('should use empty location if not provided', async () => {
      const squads = [
        {
          ...mockSquad,
          location: null,
          users: [mockPlayer],
        },
      ];

      (prisma.squad.findMany as jest.Mock).mockResolvedValue(squads);

      const result = await squadService.getTopSquads();

      expect(result[0].location).toBe('');
    });

    it('should return empty array if no squads exist', async () => {
      (prisma.squad.findMany as jest.Mock).mockResolvedValue([]);

      const result = await squadService.getTopSquads();

      expect(result).toEqual([]);
    });
  });
});
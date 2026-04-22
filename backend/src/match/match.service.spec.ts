import {
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { MatchService } from './match.service.js';
import { Team, BookingStatus, MatchStatus } from '../../generated/prisma/enums.js';

// ─── Mock Prisma ──────────────────────────────────────────────────────────────

jest.mock('../lib/prisma.js', () => ({
  prisma: {
    user: { findUnique: jest.fn(), updateMany: jest.fn() },
    squad: { findUnique: jest.fn() },
    match: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    matchPlayer: {
      create: jest.fn(),
      delete: jest.fn(),
    },
    slot: { findUnique: jest.fn() },
    booking: { create: jest.fn() },
    arena: { findFirst: jest.fn() },
  },
}));

import { prisma } from '../lib/prisma.js';

// ─── Shared Mock Data ─────────────────────────────────────────────────────────

const mockUser = { userId: 1, userName: 'alice', arenaId: null, squadId: null } as any;

const mockMatch = {
  matchId: 1,
  hostId: 1,
  status: MatchStatus.WAITING,
  maxPlayers: 4,
  currentPlayers: 1,
  isPrivate: false,
  isSquadMatch: false,
  joinCode: 'ABC123',
  slotId: null,
  squadAId: null,
  squadBId: null,
  winnerTeam: null,
  scoreAlpha: null,
  scoreBravo: null,
  isResultUpdated: false,
  winnerSquadId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  players: [],
  host: { userId: 1, userName: 'alice' },
  slot: null,
} as any;

const mockMatchResponse = {
  ...mockMatch,
  hostName: 'alice',
  players: [],
  slot: null,
};

// ─── Test Suite ───────────────────────────────────────────────────────────────

describe('MatchService', () => {
  let matchService: MatchService;

  beforeEach(() => {
    matchService = new MatchService();
    jest.clearAllMocks();
  });

  // ─── createMatch() ────────────────────────────────────────────────────────

  describe('createMatch()', () => {
    const createDto = {
      maxPlayers: 4,
      slotId: null,
      isPrivate: false,
      isSquadMatch: false,
      squadAId: null,
      squadBId: null,
    } as any;

    it('should create a match and return match response', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.match.create as jest.Mock).mockResolvedValue(mockMatch);
      (prisma.matchPlayer.create as jest.Mock).mockResolvedValue({});
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(mockMatch);

      const result = await matchService.createMatch(1, createDto);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { userId: 1 } });
      expect(prisma.match.create).toHaveBeenCalledTimes(1);
      expect(prisma.matchPlayer.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ userId: 1, team: Team.ALPHA, position: 0 }) })
      );
      expect(result.matchId).toBe(1);
    });

    it('should throw NotFoundException if host not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(matchService.createMatch(99, createDto))
        .rejects.toThrow(new NotFoundException('User not found'));

      expect(prisma.match.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if squad match missing squad IDs', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      await expect(
        matchService.createMatch(1, { ...createDto, isSquadMatch: true, squadAId: null, squadBId: null })
      ).rejects.toThrow(new BadRequestException('Squad IDs required for squad match'));
    });

    it('should throw BadRequestException if squadA and squadB are the same', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      await expect(
        matchService.createMatch(1, { ...createDto, isSquadMatch: true, squadAId: 1, squadBId: 1 })
      ).rejects.toThrow(new BadRequestException('Squad A and B must be different'));
    });

    it('should throw NotFoundException if squadA not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.squad.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        matchService.createMatch(1, { ...createDto, isSquadMatch: true, squadAId: 1, squadBId: 2 })
      ).rejects.toThrow(new NotFoundException('Squad A not found'));
    });

    it('should throw ForbiddenException if host not in squadA', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.squad.findUnique as jest.Mock).mockResolvedValue({
        squadId: 1,
        users: [{ userId: 99 }], // host not in squad
      });

      await expect(
        matchService.createMatch(1, { ...createDto, isSquadMatch: true, squadAId: 1, squadBId: 2 })
      ).rejects.toThrow(new ForbiddenException('You must be in Squad A to create a squad match'));
    });
  });

  // ─── joinMatch() ──────────────────────────────────────────────────────────

  describe('joinMatch()', () => {
    const joinDto = { team: Team.BRAVO, position: 0 } as any;

    const matchWithPlayers = {
      ...mockMatch,
      players: [{ userId: 1, team: Team.ALPHA, position: 0 }],
    };

    it('should add player to match successfully', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ ...mockUser, userId: 2 });
      (prisma.match.findUnique as jest.Mock)
        .mockResolvedValueOnce(matchWithPlayers)   // first call — validate
        .mockResolvedValueOnce({ ...matchWithPlayers, currentPlayers: 2 }) // after update
        .mockResolvedValueOnce(mockMatch);          // getMatchResponse
      (prisma.matchPlayer.create as jest.Mock).mockResolvedValue({});
      (prisma.match.update as jest.Mock).mockResolvedValue({});

      const result = await matchService.joinMatch(2, 1, joinDto);

      expect(prisma.matchPlayer.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ userId: 2, team: Team.BRAVO, position: 0 }),
        })
      );
      expect(result.matchId).toBe(1);
    });

    it('should throw NotFoundException if user not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(matchService.joinMatch(99, 1, joinDto))
        .rejects.toThrow(new NotFoundException('User not found'));
    });

    it('should throw NotFoundException if match not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(matchService.joinMatch(1, 99, joinDto))
        .rejects.toThrow(new NotFoundException('Match not found'));
    });

    it('should throw BadRequestException if match is not WAITING', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.match.findUnique as jest.Mock).mockResolvedValue({
        ...mockMatch, status: MatchStatus.FULL, players: [],
      });

      await expect(matchService.joinMatch(2, 1, joinDto))
        .rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException if match is full', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.match.findUnique as jest.Mock).mockResolvedValue({
        ...mockMatch, currentPlayers: 4, maxPlayers: 4, players: [],
      });

      await expect(matchService.joinMatch(2, 1, joinDto))
        .rejects.toThrow(new ConflictException('Match is full'));
    });

    it('should throw ConflictException if user already in match', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.match.findUnique as jest.Mock).mockResolvedValue({
        ...mockMatch,
        players: [{ userId: 1, team: Team.ALPHA, position: 0 }],
      });

      await expect(matchService.joinMatch(1, 1, joinDto))
        .rejects.toThrow(new ConflictException('User already in match'));
    });

    it('should throw ConflictException if position already taken in team', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ ...mockUser, userId: 2 });
      (prisma.match.findUnique as jest.Mock).mockResolvedValue({
        ...mockMatch,
        players: [{ userId: 3, team: Team.BRAVO, position: 0 }], // position 0 BRAVO taken
      });

      await expect(matchService.joinMatch(2, 1, { team: Team.BRAVO, position: 0 }))
        .rejects.toThrow(ConflictException);
    });

    it('should throw ForbiddenException if squad match and user not in correct squad', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ ...mockUser, squadId: 99 });
      (prisma.match.findUnique as jest.Mock).mockResolvedValue({
        ...mockMatch,
        isSquadMatch: true,
        squadAId: 1,
        squadBId: 2,
        players: [],
      });

      await expect(matchService.joinMatch(2, 1, { team: Team.ALPHA, position: 0 }))
        .rejects.toThrow(ForbiddenException);
    });
  });

  // ─── leaveMatch() ─────────────────────────────────────────────────────────

  describe('leaveMatch()', () => {
    it('should remove player and return updated match', async () => {
      const matchWithPlayer = {
        ...mockMatch,
        players: [{ id: 10, userId: 2, team: Team.BRAVO, position: 0 }],
      };
      (prisma.match.findUnique as jest.Mock)
        .mockResolvedValueOnce(matchWithPlayer)
        .mockResolvedValueOnce(mockMatch);
      (prisma.matchPlayer.delete as jest.Mock).mockResolvedValue({});
      (prisma.match.update as jest.Mock).mockResolvedValue({});

      const result = await matchService.leaveMatch(2, 1);

      expect(prisma.matchPlayer.delete).toHaveBeenCalledWith({ where: { id: 10 } });
      expect(result.matchId).toBe(1);
    });

    it('should cancel match if host leaves', async () => {
      const matchWithHost = {
        ...mockMatch,
        hostId: 1,
        players: [{ id: 10, userId: 1, team: Team.ALPHA, position: 0 }],
      };
      (prisma.match.findUnique as jest.Mock)
        .mockResolvedValueOnce(matchWithHost)
        .mockResolvedValueOnce(mockMatch);
      (prisma.matchPlayer.delete as jest.Mock).mockResolvedValue({});
      (prisma.match.update as jest.Mock).mockResolvedValue({});

      await matchService.leaveMatch(1, 1);

      expect(prisma.match.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { status: MatchStatus.CANCELLED } })
      );
    });

    it('should throw NotFoundException if match not found', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(matchService.leaveMatch(1, 99))
        .rejects.toThrow(new NotFoundException('Match not found'));
    });

    it('should throw BadRequestException if user not in match', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue({
        ...mockMatch, players: [],
      });

      await expect(matchService.leaveMatch(99, 1))
        .rejects.toThrow(new BadRequestException('User not in match'));
    });
  });

  // ─── updateMatchResult() ──────────────────────────────────────────────────

  describe('updateMatchResult()', () => {
    const resultDto = { winnerTeam: Team.ALPHA, scoreAlpha: 3, scoreBravo: 1 } as any;

    const matchWithSlot = {
      ...mockMatch,
      slot: { court: { arenaId: 5, courtName: 'Court A' } },
      isSquadMatch: false,
      players: [{ userId: 1 }, { userId: 2 }],
    };

    it('should update match result successfully', async () => {
      (prisma.match.findUnique as jest.Mock)
        .mockResolvedValueOnce(matchWithSlot)
        .mockResolvedValueOnce(mockMatch);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ ...mockUser, arenaId: 5 });
      (prisma.match.update as jest.Mock).mockResolvedValue({});
      (prisma.user.updateMany as jest.Mock).mockResolvedValue({ count: 1 });

      const result = await matchService.updateMatchResult(1, 1, resultDto);

      expect(prisma.match.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ winnerTeam: Team.ALPHA }),
        })
      );
      expect(prisma.user.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            matchesPlayed: { increment: 1 },
            rankingPoints: { increment: 1 },
          }),
        })
      );
      expect(result.matchId).toBe(1);
    });

    it('should throw NotFoundException if match not found', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(matchService.updateMatchResult(1, 99, resultDto))
        .rejects.toThrow(new NotFoundException('Match not found'));
    });

    it('should throw ForbiddenException if user is not arena owner', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(matchWithSlot);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ ...mockUser, arenaId: 99 }); // wrong arena

      await expect(matchService.updateMatchResult(1, 1, resultDto))
        .rejects.toThrow(new ForbiddenException('Only arena owner can update result'));
    });

    it('should throw BadRequestException if match not linked to slot', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue({
        ...mockMatch, slot: null,
      });

      await expect(matchService.updateMatchResult(1, 1, resultDto))
        .rejects.toThrow(new BadRequestException('Match not linked to slot/arena'));
    });

    it('should throw BadRequestException if result already updated', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue({
        ...matchWithSlot,
        isResultUpdated: true,
      });

      await expect(matchService.updateMatchResult(1, 1, resultDto))
        .rejects.toThrow(new BadRequestException('Match result already updated'));
    });
  });

  // ─── getMatch() ───────────────────────────────────────────────────────────

  describe('getMatch()', () => {
    it('should return match by id', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(mockMatch);

      const result = await matchService.getMatch(1);

      expect(prisma.match.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { matchId: 1 } })
      );
      expect(result.matchId).toBe(1);
    });

    it('should throw NotFoundException if match not found', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(matchService.getMatch(99))
        .rejects.toThrow(new NotFoundException('Match not found'));
    });
  });

  // ─── getAllMatches() ───────────────────────────────────────────────────────

  describe('getAllMatches()', () => {
    it('should return all matches', async () => {
      (prisma.match.findMany as jest.Mock).mockResolvedValue([mockMatch]);

      const result = await matchService.getAllMatches();

      expect(prisma.match.findMany).toHaveBeenCalledTimes(1);
      expect(result).toHaveLength(1);
      expect(result[0].matchId).toBe(1);
    });

    it('should return empty array when no matches', async () => {
      (prisma.match.findMany as jest.Mock).mockResolvedValue([]);

      const result = await matchService.getAllMatches();

      expect(result).toEqual([]);
    });
  });

  // ─── getMatchesByUser() ───────────────────────────────────────────────────

  describe('getMatchesByUser()', () => {
    it('should return matches for a specific user', async () => {
      (prisma.match.findMany as jest.Mock).mockResolvedValue([mockMatch]);

      const result = await matchService.getMatchesByUser(1);

      expect(prisma.match.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ players: { some: { userId: 1 } } }) })
      );
      expect(result).toHaveLength(1);
    });

    it('should return empty array when user has no matches', async () => {
      (prisma.match.findMany as jest.Mock).mockResolvedValue([]);

      const result = await matchService.getMatchesByUser(99);

      expect(result).toEqual([]);
    });
  });

  // ─── joinMatchByCode() ────────────────────────────────────────────────────

  describe('joinMatchByCode()', () => {
    const joinDto = { team: Team.ALPHA, position: 0 } as any;

    it('should throw NotFoundException if join code is invalid', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(matchService.joinMatchByCode(1, 'INVALID', joinDto))
        .rejects.toThrow(new NotFoundException('Invalid join code'));
    });

    it('should throw ConflictException if match is full', async () => {
      // All positions taken
      const fullMatch = {
        ...mockMatch,
        maxPlayers: 2,
        players: [
          { userId: 2, team: Team.ALPHA, position: 0 },
          { userId: 3, team: Team.BRAVO, position: 0 },
        ],
      };
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(fullMatch);

      await expect(matchService.joinMatchByCode(1, 'ABC123', joinDto))
        .rejects.toThrow(new ConflictException('Match is full'));
    });
  });

  // ─── getArenaMatches() ────────────────────────────────────────────────────

  describe('getArenaMatches()', () => {
    it('should return confirmed matches for arena owner', async () => {
      const mockArenaUser = { userId: 1, arenaId: 5, arena: { arenaId: 5 } } as any;
      const mockArenaMatch = {
        ...mockMatch,
        status: MatchStatus.CONFIRMED,
        slot: { court: { courtName: 'Court A', courtId: 1 } },
        squadA: null,
        squadB: null,
        players: [],
        winnerSquadId: null,
      };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockArenaUser);
      (prisma.match.findMany as jest.Mock).mockResolvedValue([mockArenaMatch]);

      const result = await matchService.getArenaMatches(1);

      expect(result).toHaveLength(1);
      expect(result[0].matchId).toBe(1);
    });

    it('should throw NotFoundException if user has no arena', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ userId: 1, arenaId: null });

      await expect(matchService.getArenaMatches(1))
        .rejects.toThrow(new NotFoundException('Arena not found for this user'));
    });

    it('should throw NotFoundException if user not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(matchService.getArenaMatches(99))
        .rejects.toThrow(new NotFoundException('Arena not found for this user'));
    });
  });

  // ─── updateMatchWinner() ──────────────────────────────────────────────────

  describe('updateMatchWinner()', () => {
    const matchForWinner = {
      ...mockMatch,
      status: MatchStatus.CONFIRMED, // Add this line
      isSquadMatch: true,
      squadAId: 1,
      squadBId: 2,
      isResultUpdated: false,
      players: [{ userId: 1 }, { userId: 2 }],
      slot: {
        court: {
          arena: {
            users: [{ userId: 1, role: 'ARENA_OWNER' }],
          },
        },
      },
    };

    it('should update winner for squad match', async () => {
      (prisma.match.findUnique as jest.Mock)
        .mockResolvedValueOnce(matchForWinner)
        .mockResolvedValueOnce(mockMatch);
      (prisma.match.update as jest.Mock).mockResolvedValue({});
      (prisma.user.updateMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await matchService.updateMatchWinner(1, 1, 1);

      expect(prisma.match.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ winnerTeam: Team.ALPHA, winnerSquadId: 1 }),
        })
      );
      expect(prisma.user.updateMany).toHaveBeenCalled();
      expect(result.matchId).toBe(1);
    });

    it('should throw NotFoundException if match not found', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(matchService.updateMatchWinner(1, 99, 1))
        .rejects.toThrow(new NotFoundException('Match not found'));
    });

    it('should throw ForbiddenException if user is not arena owner', async () => {
      const notOwnerMatch = {
        ...matchForWinner,
        slot: { court: { arena: { users: [{ userId: 99, role: 'ARENA_OWNER' }] } } },
      };
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(notOwnerMatch);

      await expect(matchService.updateMatchWinner(1, 1, 1))
        .rejects.toThrow(new ForbiddenException('Only arena owner can update match results'));
    });

    it('should throw BadRequestException if result already updated', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue({
        ...matchForWinner, 
        isResultUpdated: true,
      });

      await expect(matchService.updateMatchWinner(1, 1, 1))
        .rejects.toThrow(new BadRequestException('Match result already updated'));
    });

    it('should throw BadRequestException if invalid winner squad ID', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue(matchForWinner);

      await expect(matchService.updateMatchWinner(1, 1, 999))
        .rejects.toThrow(new BadRequestException('Invalid winner squad ID'));
    });

    it('should throw BadRequestException if match is not a squad match', async () => {
      (prisma.match.findUnique as jest.Mock).mockResolvedValue({
        ...matchForWinner, 
        isSquadMatch: false,
      });

      await expect(matchService.updateMatchWinner(1, 1, 1))
        .rejects.toThrow(new BadRequestException('This match is not a squad match'));
    });
  });
});
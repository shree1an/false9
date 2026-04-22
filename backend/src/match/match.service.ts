import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { CreateMatchDto } from './dto/create-match.dto.js';
import { JoinMatchDto } from './dto/join-match.dto.js';
import { UpdateMatchResultDto } from './dto/update-match-result.dto.js';
import { MatchResponseDto, MatchPlayerResponseDto } from './dto/match-response.dto.js';
import { Team, BookingStatus, MatchStatus } from '../../generated/prisma/enums.js';

@Injectable()
export class MatchService {
  
  /**
   * Generate a unique join code (6-character alphanumeric)
   */
  private generateJoinCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  /**
   * Create a new match
   */
  async createMatch(
    hostId: number,
    dto: CreateMatchDto
  ): Promise<MatchResponseDto> {
    // Validate host exists
    const host = await prisma.user.findUnique({
      where: { userId: hostId },
    });
    if (!host) throw new NotFoundException('User not found');

    // Validate squad match requirements
    if (dto.isSquadMatch) {
      if (!dto.squadAId || !dto.squadBId) {
        throw new BadRequestException(
          'Squad IDs required for squad match'
        );
      }
      if (dto.squadAId === dto.squadBId) {
        throw new BadRequestException(
          'Squad A and B must be different'
        );
      }
      // Validate user is captain of squadA
      const squadA = await prisma.squad.findUnique({
        where: { squadId: dto.squadAId },
        include: { users: true },
      });
      if (!squadA) throw new NotFoundException('Squad A not found');
      const userInSquadA = squadA.users.find(u => u.userId === hostId);
      if (!userInSquadA) {
        throw new ForbiddenException('You must be in Squad A to create a squad match');
      }
    }

    // Create match
    const joinCode = this.generateJoinCode();
    const match = await prisma.match.create({
      data: {
        hostId,
        maxPlayers: dto.maxPlayers,
        currentPlayers: 1,
        slotId: dto.slotId,
        isPrivate: dto.isPrivate,
        joinCode,
        isSquadMatch: dto.isSquadMatch,
        squadAId: dto.squadAId,
        squadBId: dto.squadBId,
      },
      include: {
        players: {
          include: {
            user: {
              select: {
                userId: true,
                userName: true,
                firstName: true,
                lastName: true,
                profileImage: true,
              },
            },
          },
        },
        host: {
          select: {
            userId: true,
            userName: true,
          },
        },
        slot: {
          include: {
            bookings: {
              orderBy: { bookingDate: 'desc' },
              take: 1,
            },
            court: {
              include: {
                arena: {
                  select: {
                    arenaId: true,
                    arenaName: true,
                    location: true,
                    address: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Add host as first player on ALPHA team, position 0
    await prisma.matchPlayer.create({
      data: {
        matchId: match.matchId,
        userId: hostId,
        team: Team.ALPHA,
        position: 0,
      },
    });

    // Refresh match with players
    return this.getMatchResponse(match.matchId);
  }

  /**
   * Join a match
   */
  async joinMatch(
    userId: number,
    matchId: number,
    dto: JoinMatchDto
  ): Promise<MatchResponseDto> {
    // Validate user exists
    const user = await prisma.user.findUnique({
      where: { userId },
    });
    if (!user) throw new NotFoundException('User not found');

    // Get match
    const match = await prisma.match.findUnique({
      where: { matchId },
      include: { players: true },
    });
    if (!match) throw new NotFoundException('Match not found');

    // Validate match state
    if (match.status !== MatchStatus.WAITING) {
      throw new BadRequestException(`Cannot join match with status: ${match.status}`);
    }

    // Validate capacity
    if (match.currentPlayers >= match.maxPlayers) {
      throw new ConflictException('Match is full');
    }

    // Check if user already in match
    const existingPlayer = match.players.find(p => p.userId === userId);
    if (existingPlayer) {
      throw new ConflictException('User already in match');
    }

    // Check position uniqueness in same team
    const positionTaken = match.players.find(
      p => p.team === dto.team && p.position === dto.position
    );
    if (positionTaken) {
      throw new ConflictException(
        `Position ${dto.position} already taken in team ${dto.team}`
      );
    }

    // Validate squad match rules
    if (match.isSquadMatch) {
      // Determine which squad user should join based on team
      const targetSquadId = dto.team === Team.ALPHA ? match.squadAId : match.squadBId;
      if (!targetSquadId) {
        throw new BadRequestException('Squad not configured');
      }
      
      // Check if user is in the target squad
      if (user.squadId !== targetSquadId) {
        throw new ForbiddenException(
          `Only members of squad ${targetSquadId} can join this team`
        );
      }
    }

    // Add player to match
    await prisma.matchPlayer.create({
      data: {
        matchId,
        userId,
        team: dto.team,
        position: dto.position,
      },
    });

    // Update current players
    await prisma.match.update({
      where: { matchId },
      data: { currentPlayers: { increment: 1 } },
    });

    // Check if match is now full
    const updatedMatch = await prisma.match.findUnique({
      where: { matchId },
    });

    if (updatedMatch!.currentPlayers === updatedMatch!.maxPlayers) {
      await this.handleMatchFull(matchId);
    }

    return this.getMatchResponse(matchId);
  }

  /**
   * Leave a match
   */
  async leaveMatch(userId: number, matchId: number): Promise<MatchResponseDto> {
    // Get match
    const match = await prisma.match.findUnique({
      where: { matchId },
      include: { players: true },
    });
    if (!match) throw new NotFoundException('Match not found');

    // Find player
    const player = match.players.find(p => p.userId === userId);
    if (!player) {
      throw new BadRequestException('User not in match');
    }

    // Remove player
    await prisma.matchPlayer.delete({
      where: { id: player.id },
    });

    // Update current players
    await prisma.match.update({
      where: { matchId },
      data: { currentPlayers: { decrement: 1 } },
    });

    // If host left, cancel match
    if (userId === match.hostId) {
      await prisma.match.update({
        where: { matchId },
        data: { status: MatchStatus.CANCELLED },
      });
    }

    return this.getMatchResponse(matchId);
  }

  /**
   * Handle match full logic
   */
  private async handleMatchFull(matchId: number): Promise<void> {
    const match = await prisma.match.findUnique({
      where: { matchId },
    });
    if (!match) return;

    await prisma.match.update({
      where: { matchId },
      data: { status: MatchStatus.FULL },
    });

    if (match.slotId) {
      try {
        const slot = await prisma.slot.findUnique({
          where: { slotId: match.slotId },
        });
        if (!slot) {
          console.warn(`Slot ${match.slotId} not found`);
          return;
        }

        // Use today's date as the booking date
        // Ideally, match should store its own matchDate — add it to the schema
        const bookingDate = new Date();
        bookingDate.setHours(0, 0, 0, 0); // strip time, keep date only

        const booking = await prisma.booking.create({
          data: {
            userId: match.hostId,
            slotId: match.slotId,
            bookingDate,
            status: BookingStatus.APPROVED,
          },
        });

        await prisma.match.update({
          where: { matchId },
          data: { status: MatchStatus.CONFIRMED },
        });
      } catch (error) {
        console.error('Error creating booking:', error);
      }
    }
  }

  /**
   * Update match result (arena owner only)
   */
  async updateMatchResult(
    userId: number,
    matchId: number,
    dto: UpdateMatchResultDto
  ): Promise<MatchResponseDto> {
    // Get match
    const match = await prisma.match.findUnique({
      where: { matchId },
      include: { host: true, slot: { include: { court: true } }, players: true },
    });
    if (!match) throw new NotFoundException('Match not found');
    if (match.isResultUpdated) {
      throw new BadRequestException('Match result already updated');
    }

    // Validate arena owner
    if (match.slot?.court) {
      const court = match.slot.court;
      const user = await prisma.user.findUnique({
        where: { userId },
      });
      if (!user || user.arenaId !== court.arenaId) {
        throw new ForbiddenException('Only arena owner can update result');
      }
    } else {
      throw new BadRequestException('Match not linked to slot/arena');
    }

    // Update match result
    let winnerSquadId: number | null = null;
    if (match.isSquadMatch) {
      winnerSquadId = dto.winnerTeam === Team.ALPHA ? match.squadAId : match.squadBId;
    }

    await prisma.match.update({
      where: { matchId },
      data: {
        winnerTeam: dto.winnerTeam,
        scoreAlpha: dto.scoreAlpha,
        scoreBravo: dto.scoreBravo,
        isResultUpdated: true,
        status: MatchStatus.COMPLETED,
        winnerSquadId,
      },
    });

    await this.rewardCompletedMatchPlayers(matchId, match.players.map((p) => p.userId));
    return this.getMatchResponse(matchId);
  }

  /**
   * Get match by ID
   */
  async getMatch(matchId: number): Promise<MatchResponseDto> {
    return this.getMatchResponse(matchId);
  }

  /**
   * Get all matches
   */
  async getAllMatches(): Promise<MatchResponseDto[]> {
    const matches = await prisma.match.findMany({
      include: {
        players: {
          include: {
            user: {
              select: {
                userId: true,
                userName: true,
                firstName: true,
                lastName: true,
                profileImage: true,
              },
            },
          },
        },
        host: {
          select: {
            userId: true,
            userName: true,
          },
        },
        slot: {
          include: {
            bookings: {
              orderBy: { bookingDate: 'desc' },
              take: 1,
            },
            court: {
              include: {
                arena: {
                  select: {
                    arenaId: true,
                    arenaName: true,
                    location: true,
                    address: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return matches.map(match => this.mapMatchToResponse(match));
  }

  /**
   * Get matches by user
   */
  async getMatchesByUser(userId: number): Promise<MatchResponseDto[]> {
    const matches = await prisma.match.findMany({
      where: {
        players: {
          some: {
            userId,
          },
        },
      },
      include: {
        players: {
          include: {
            user: {
              select: {
                userId: true,
                userName: true,
                firstName: true,
                lastName: true,
                profileImage: true,
              },
            },
          },
        },
        host: {
          select: {
            userId: true,
            userName: true,
          },
        },
      },
    });

    return matches.map(match => this.mapMatchToResponse(match));
  }

  /**
   * Join match by code (for private matches)
   */
  async joinMatchByCode(
    userId: number,
    joinCode: string,
    dto: JoinMatchDto
  ): Promise<MatchResponseDto> {
    const match = await prisma.match.findUnique({
      where: { joinCode },
      include: { players: true },
    });
    if (!match) throw new NotFoundException('Invalid join code');

    // Auto-assign best available position
    const maxPerTeam = match.maxPlayers / 2;
    const takenAlpha = match.players
      .filter(p => p.team === Team.ALPHA)
      .map(p => p.position);
    const takenBravo = match.players
      .filter(p => p.team === Team.BRAVO)
      .map(p => p.position);

    let team = dto.team;
    let position = dto.position;

    // Try to find open slot in requested team
    const openInRequestedTeam = Array.from({ length: maxPerTeam }, (_, i) => i).find(
      (i) => !(team === Team.ALPHA ? takenAlpha : takenBravo).includes(i)
    );

    if (openInRequestedTeam !== undefined) {
      position = openInRequestedTeam;
    } else {
      // If requested team is full, try the other team
      const otherTeam = team === Team.ALPHA ? Team.BRAVO : Team.ALPHA;
      const openInOtherTeam = Array.from({ length: maxPerTeam }, (_, i) => i).find(
        (i) => !(otherTeam === Team.ALPHA ? takenAlpha : takenBravo).includes(i)
      );

      if (openInOtherTeam !== undefined) {
        team = otherTeam;
        position = openInOtherTeam;
      } else {
        throw new ConflictException('Match is full');
      }
    }

    // Call joinMatch with the auto-assigned position
    return this.joinMatch(userId, match.matchId, { team, position } as JoinMatchDto);
  }

  /**
   * Helper: Get match response DTO
   */
  private async getMatchResponse(matchId: number): Promise<MatchResponseDto> {
    const match = await prisma.match.findUnique({
      where: { matchId },
      include: {
        players: {
          include: {
            user: {
              select: {
                userId: true,
                userName: true,
                firstName: true,
                lastName: true,
                profileImage: true,
              },
            },
          },
        },
        host: {
          select: {
            userId: true,
            userName: true,
          },
        },
      },
    });
    if (!match) throw new NotFoundException('Match not found');

    return this.mapMatchToResponse(match);
  }

  /**
   * Helper: Map match to response DTO
   */
  private mapMatchToResponse(match: any): MatchResponseDto {
    const players: MatchPlayerResponseDto[] = match.players.map((p: any) => ({
      userId: p.user.userId,
      userName: p.user.userName,
      firstName: p.user.firstName,
      lastName: p.user.lastName,
      profileImage: p.user.profileImage,
      team: p.team,
      position: p.position,
    }));

    // Get booking date from the slot's bookings
    const bookingDate = match.slot?.bookings?.[0]?.bookingDate ?? null;

    return {
      matchId: match.matchId,
      hostId: match.hostId,
      hostName: match.host.userName,
      status: match.status,
      maxPlayers: match.maxPlayers,
      currentPlayers: match.currentPlayers,
      isPrivate: match.isPrivate,
      isSquadMatch: match.isSquadMatch,
      joinCode: match.joinCode,
      slotId: match.slotId,
      squadAId: match.squadAId,
      squadBId: match.squadBId,
      winnerTeam: match.winnerTeam,
      scoreAlpha: match.scoreAlpha,
      scoreBravo: match.scoreBravo,
      isResultUpdated: match.isResultUpdated,
      players,
      createdAt: match.createdAt,
      updatedAt: match.updatedAt,
      slot: match.slot ? {
        startTime: match.slot.startTime,
        endTime: match.slot.endTime,
        courtName: match.slot.court?.courtName ?? null,
        arenaName: match.slot.court?.arena?.arenaName ?? null,
        location: match.slot.court?.arena?.location ?? null,
        address: match.slot.court?.arena?.address ?? null,
        bookingDate,
      } : null,
    };
  }

  async getMatchesSeparated(userId: number): Promise<{
    hostedByMe: MatchResponseDto[];
    publicLobbies: MatchResponseDto[];
  }> {
    const matches = await prisma.match.findMany({
      where: {
        OR: [
            { hostId: userId },
            {
              players: {
                some: { userId },
              },
            },
            {
              AND: [
                { status: { in: [MatchStatus.WAITING, MatchStatus.FULL] } },
                { hostId: { not: userId } },
                { isPrivate: false },
              ],
          },
        ],
      },
      include: {
        players: {
          include: {
            user: {
              select: {
                userId: true,
                userName: true,
                firstName: true,
                lastName: true,
                profileImage: true,
              },
            },
          },
        },
        host: {
          select: {
            userId: true,
            userName: true,
          },
        },
        slot: {
          include: {
            bookings: {
              orderBy: { bookingDate: 'desc' },
              take: 1,
            },
            court: {
              include: {
                arena: {
                  select: {
                    arenaId: true,
                    arenaName: true,
                    location: true,
                    address: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const hostedByMe: MatchResponseDto[] = [];
    const publicLobbies: MatchResponseDto[] = [];

    matches.forEach(match => {
      const mappedMatch = this.mapMatchToResponse(match);
      if (match.hostId === userId) {
        hostedByMe.push(mappedMatch);
      } else {
        publicLobbies.push(mappedMatch);
      }
    });

    return { hostedByMe, publicLobbies };
  }

  /**
   * Get matches for arena owner
   */
  async getArenaMatches(ownerId: number): Promise<any[]> {
    // Get user's arena
    const user = await prisma.user.findUnique({
      where: { userId: ownerId },
      include: { arena: true },
    });

    if (!user || !user.arenaId) {
      throw new NotFoundException('Arena not found for this user');
    }

    // Get all confirmed matches for this arena's courts
    const matches = await prisma.match.findMany({
      where: {
        slot: {
          court: {
            arenaId: user.arenaId,
          },
        },
        status: MatchStatus.CONFIRMED,
        isResultUpdated: false, // Only show matches without results
        isSquadMatch: true,
      },
      include: {
        slot: {
          include: {
            court: true,
          },
        },
        squadA: {
          select: {
            squadId: true,
            squadName: true,
            squadLogo: true,
          },
        },
        squadB: {
          select: {
            squadId: true,
            squadName: true,
            squadLogo: true,
          },
        },
        players: {
          include: {
            user: {
              select: {
                userId: true,
                userName: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return matches.map(match => ({
      matchId: match.matchId,
      maxPlayers: match.maxPlayers,
      matchType: this.getMatchType(match.maxPlayers),
      courtName: match.slot?.court.courtName || 'TBD',
      status: match.status,
      isResultUpdated: match.isResultUpdated,
      squadA: match.squadA || this.getTeamFromPlayers(match.players, Team.ALPHA),
      squadB: match.squadB || this.getTeamFromPlayers(match.players, Team.BRAVO),
      winnerSquadId: match.winnerSquadId,
      scoreAlpha: match.scoreAlpha,
      scoreBravo: match.scoreBravo,
      createdAt: match.createdAt,
    }));
  }

  /**
   * Update match winner (simplified for arena owner)
   */
  async updateMatchWinner(
    ownerId: number,
    matchId: number,
    winnerSquadId: number
  ): Promise<MatchResponseDto> {
    // Get match with arena validation
    const match = await prisma.match.findUnique({
      where: { matchId },
      include: {
        players: true,
        slot: {
          include: {
            court: {
              include: {
                arena: {
                  include: {
                    users: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!match) {
      throw new NotFoundException('Match not found');
    }

    // Validate arena owner
    const isOwner = match.slot?.court.arena.users.some(
      u => u.userId === ownerId && u.role === 'ARENA_OWNER'
    );

    if (!isOwner) {
      throw new ForbiddenException('Only arena owner can update match results');
    }

    // Check if result already updated
    if (match.isResultUpdated) {
      throw new BadRequestException('Match result already updated');
    }

    if (match.status !== MatchStatus.CONFIRMED) {
      throw new BadRequestException('Winner can only be declared after match is confirmed');
    }

    // Determine winner team
    let winnerTeam: Team;
    if (match.isSquadMatch) {
      if (match.squadAId === winnerSquadId) {
        winnerTeam = Team.ALPHA;
      } else if (match.squadBId === winnerSquadId) {
        winnerTeam = Team.BRAVO;
      } else {
        throw new BadRequestException('Invalid winner squad ID');
      }
    } else {
      // For non-squad matches, determine by winnerSquadId (could be team-based)
      throw new BadRequestException('This match is not a squad match');
    }

    // Update match
    await prisma.match.update({
      where: { matchId },
      data: {
        winnerTeam,
        winnerSquadId,
        isResultUpdated: true,
        status: MatchStatus.COMPLETED,
      },
    });

    await this.rewardCompletedMatchPlayers(matchId, match.players.map((p) => p.userId));
    return this.getMatchResponse(matchId);
  }

  private async rewardCompletedMatchPlayers(matchId: number, playerIds: number[]): Promise<void> {
    const uniquePlayerIds = Array.from(new Set(playerIds));
    if (!uniquePlayerIds.length) return;

    await prisma.user.updateMany({
      where: { userId: { in: uniquePlayerIds } },
      data: {
        matchesPlayed: { increment: 1 },
        rankingPoints: { increment: 1 },
      },
    });
  }

  /**
   * Helper: Get match type string
   */
  private getMatchType(maxPlayers: number): string {
    const playersPerTeam = maxPlayers / 2;
    return `${playersPerTeam}V${playersPerTeam} MATCH`;
  }

  /**
   * Helper: Get team info from players (for non-squad matches)
   */
  private getTeamFromPlayers(players: any[], team: Team): any {
    const teamPlayers = players.filter(p => p.team === team);
    if (teamPlayers.length === 0) {
      return {
        squadId: null,
        squadName: team === Team.ALPHA ? 'Team Alpha' : 'Team Bravo',
      };
    }
    
    return {
      squadId: null,
      squadName: teamPlayers.map(p => p.user.userName).join(', '),
    };
  }

  
}

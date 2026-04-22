import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { Position, SquadRole } from '../../generated/prisma/enums.js';
import { UserService } from '../user/user.service.js';
import { SquadDto } from 'src/squad/dto/squad.dto.js';
import { NotificationService } from '../notification/notification.service.js';

@Injectable()
export class SquadService {
  constructor(
    private readonly userService: UserService,
    private readonly notificationService: NotificationService,
  ) {}

  private async notifySquadMembersExcept(squadId: number, excludeUserId: number, title: string, message: string) {
    const recipients = await prisma.user.findMany({
      where: { squadId, userId: { not: excludeUserId } },
      select: { userId: true },
    });
    for (const r of recipients) {
      await this.notificationService.createNotification(r.userId, 'SQUAD_UPDATE', title, message);
    }
  }

  // ---------- HELPERS ----------
  private async getUser(userId: number) {
    const user = await this.userService.getUserById(userId);
    if (!user) throw new BadRequestException("User not found");
    return user;
  }

  private async validateSquadAdmin(userId: number, squadId: number) {
    const user = await this.getUser(userId);

    if (user.squadId !== squadId) {
      throw new ForbiddenException("You are not part of this squad");
    }

    if (user.squadRole !== SquadRole.CAPTAIN && user.squadRole !== SquadRole.VICE_CAPTAIN) {
      throw new ForbiddenException("Only captain or vice captain allowed");
    }

    return user;
  }

  private async validateUserInSquad(userId: number, squadId: number) {
    const user = await this.getUser(userId);

    if (user.squadId !== squadId) {
      throw new BadRequestException("User not in squad");
    }

    return user;
  }

  // ---------- CREATE SQUAD ----------
  async createSquad(userId: number, dto: SquadDto) {

    const user = await prisma.user.findUnique({
      where: { userId }
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    if (user.squadId) {
      throw new BadRequestException("Already in squad");
    }

    // create squad
    const squad = await prisma.squad.create({
      data: {
        squadName: dto.squadName,
        squadLogo: dto.squadLogo,
        squadDescription: dto.squadDescription,
        location: dto.location
      }
    });

    // make creator captain
    await prisma.user.update({
      where: { userId },
      data: {
        squadId: squad.squadId,
        squadRole: "CAPTAIN"
      }
    });

    return squad;
  }

  async getUserSquad(userId: number) {
    // Fetch all squads sorted by squadXP descending
    const allSquads = await prisma.squad.findMany({
      orderBy: { squadXP: 'desc' },
      include: { users: true },
    });

    // Find the squad that contains the user
    const userSquad = allSquads.find(squad =>
      squad.users.some(u => u.userId === userId)
    );

    if (!userSquad) return null;

    // Calculate global rank
    const globalRank = allSquads.findIndex(squad => squad.squadId === userSquad.squadId) + 1;

    // Determine tier based on rank or XP (example logic)
    let tier = 'Bronze';
    if (globalRank <= 10) tier = 'Elite';
    else if (globalRank <= 50) tier = 'Diamond';
    else if (globalRank <= 100) tier = 'Gold';
    else if (globalRank <= 200) tier = 'Silver';

    return {
      squadId: userSquad.squadId,
      squadName: userSquad.squadName,
      squadLogo: userSquad.squadLogo,
      squadDescription: userSquad.squadDescription,
      location: userSquad.location,
      globalRank,
      tier,
      squadXP: userSquad.squadXP,
      members: userSquad.users.map(u => ({
        userId: u.userId,
        userName: u.userName,
        role: u.squadRole,
        position: u.position
      })),
    };
  }

  
  // ---------- ASSIGN VICE CAPTAIN ----------
  async assignViceCaptain(squadId: number, captainId: number, userId: number) {

    const captain = await this.getUser(captainId);

    if (captain.squadRole !== SquadRole.CAPTAIN || captain.squadId !== squadId) {
      throw new ForbiddenException("Only captain can assign vice captain");
    }

    await this.validateUserInSquad(userId, squadId);

    return prisma.user.update({
      where: { userId },
      data: { squadRole: SquadRole.VICE_CAPTAIN }
    });
  }

  // ---------- ADD MEMBER ----------

  async addMember(squadId: number, adminId: number, userId: number) {

    await this.validateSquadAdmin(adminId, squadId);

    const user = await this.getUser(userId);

    if (user.squadId) {
      throw new BadRequestException("User already in a squad");
    }

    const updated = await prisma.user.update({
      where: { userId },
      data: {
        squadId,
        squadRole: SquadRole.PLAYER
      }
    });
    await this.notifySquadMembersExcept(
      squadId,
      userId,
      'Squad update',
      `${updated.userName} joined your squad.`,
    );
    return updated;
  }

  // ---------- REMOVE MEMBER ----------

  async removeMember(squadId: number, adminId: number, userId: number) {

    await this.validateSquadAdmin(adminId, squadId);

    const user = await this.validateUserInSquad(userId, squadId);

    if (user.squadRole === SquadRole.CAPTAIN || user.squadRole === SquadRole.VICE_CAPTAIN) {
      throw new BadRequestException("Cannot remove captain or vice captain");
    }

    const updated = await prisma.user.update({
      where: { userId },
      data: {
        squadId: null,
        squadRole: null
      }
    });
    await this.notifySquadMembersExcept(
      squadId,
      userId,
      'Squad update',
      `${user.userName} was removed from your squad.`,
    );
    return updated;
  }

  // ---------- LEAVE SQUAD ----------

  async leaveSquad(userId: number) {

    const user = await this.getUser(userId);

    if (!user.squadId) {
      throw new BadRequestException("You are not in any squad");
    }

    if (user.squadRole === SquadRole.CAPTAIN || user.squadRole === SquadRole.VICE_CAPTAIN) {
      throw new BadRequestException("Captain or vice captain cannot leave squad");
    }

    const squadId = user.squadId;
    const updated = await prisma.user.update({
      where: { userId },
      data: {
        squadId: null,
        squadRole: null
      }
    });
    if (squadId) {
      await this.notifySquadMembersExcept(
        squadId,
        userId,
        'Squad update',
        `${user.userName} left the squad.`,
      );
    }
    return updated;
  }

  // ---------- LEADERBOARDS ----------

  async getLocalLeaderboard(location: string) {

    const squads = await prisma.squad.findMany({
      include: { users: true }
    });

    return squads
      .filter(s => s.users.some(u => u.location === location))
      .map(s => ({
        squadId: s.squadId,
        squadName: s.squadName,
        memberCount: s.users.length,
        squadXP: s.squadXP
      }))
      .sort((a, b) => b.squadXP - a.squadXP || b.memberCount - a.memberCount);
  }

  async getNationalLeaderboard() {

    const squads = await prisma.squad.findMany({
      include: { users: true }
    });

    return squads
      .map(s => ({
        squadId: s.squadId,
        squadName: s.squadName,
        memberCount: s.users.length,
        squadXP: s.squadXP
      }))
      .sort((a, b) => b.squadXP - a.squadXP || b.memberCount - a.memberCount);
  }


  async joinSquad(userId: number, squadId: number) {

    const user = await this.getUser(userId);

    if (user.squadId) {
      throw new BadRequestException("You are already in a squad");
    }

    const squad = await prisma.squad.findUnique({
      where: { squadId }
    });

    if (!squad) {
      throw new BadRequestException("Squad not found");
    }

    const memberCount = await prisma.user.count({
      where: { squadId }
    });

    if (memberCount >= 15) {
      throw new BadRequestException("Squad is full");
    }

    const updated = await prisma.user.update({
      where: { userId },
      data: {
        squadId,
        squadRole: SquadRole.PLAYER
      }
    });
    await this.notifySquadMembersExcept(
      squadId,
      userId,
      'Squad update',
      `${updated.userName} joined your squad.`,
    );
    return updated;
  }

  // GET /squads?query=alpha
  async searchSquads(query: string) {
    const squads = await prisma.squad.findMany({
      where: {
        OR: [
          { squadName: { contains: query, mode: 'insensitive' } },
          { location: { contains: query, mode: 'insensitive' } }
        ]
      },
      include: {
        users: true,
      },
      take: 10
    });

    return squads.map(s => ({
      id: s.squadId.toString(),
      squadName: s.squadName,
      squadLogo: s.squadLogo || '⚔️',
      members: s.users.length,
      location: s.location || ''
    }));
  }

  // ---------- TOP 10 SQUADS ----------

async getTopSquads() {
  const squads = await prisma.squad.findMany({
    orderBy: { squadXP: 'desc' },
    take: 10,
    include: {
      users: true,
    },
  });

  return squads.map((s, index) => ({
    id: s.squadId.toString(),
    rank: index + 1,
    squadName: s.squadName,
    squadLogo: s.squadLogo || 'shield',
    members: s.users.length,
    maxMembers: 15,
    location: s.location || '',
    squadXP: s.squadXP,
  }));
}
}
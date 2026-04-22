import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { UserDto } from './dto/user.dto.js';

@Injectable()
export class UserService {

  // ── Auth helpers ─────────────────────────────────────────────────
  async getUserByUsername(userName: string) {
    return prisma.user.findUnique({ where: { userName } });
  }

  async getUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async getUserById(userId: number) {
    return prisma.user.findUnique({ where: { userId } });
  }

  async getUserByPhone(phone: string) {
    return prisma.user.findUnique({ where: { phone } });
  }

  // ── Admin ─────────────────────────────────────────────────────────
  async getAllUsers() {
    return prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        userId: true,
        email: true,
        userName: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        arenaId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  // ── Player profile ────────────────────────────────────────────────
  async getMe(userId: number) {
    const user = await prisma.user.findUnique({
      where: { userId },
      select: {
        userId: true,
        firstName: true,
        lastName: true,
        userName: true,
        email: true,
        phone: true,
        profileImage: true,
        position: true,
        skillTags: true,
        matchesPlayed: true,
        rankingPoints: true,
        role: true,
        squadRole: true,
        squad: {
          select: {
            squadId: true,
            squadName: true,
            squadLogo: true,
            squadXP: true,
            squadPowerRating: true,
            users: { select: { userId: true } },
          },
        },
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateMe(userId: number, dto: UserDto) {
    const user = await prisma.user.findUnique({ where: { userId } });
    if (!user) throw new NotFoundException('User not found');

    return prisma.user.update({
      where: { userId },
      data: {
        ...(dto.firstName && { firstName: dto.firstName }),
        ...(dto.lastName  && { lastName:  dto.lastName  }),
        ...(dto.userName  && { userName:  dto.userName  }),
        ...(dto.email     && { email:     dto.email     }),
        ...(dto.position  && { position:  dto.position  }),
        ...(dto.skillTags && { skillTags: dto.skillTags }),
        ...(dto.profileImage !== undefined && { profileImage: dto.profileImage }),
      },
      select: {
        userId: true,
        firstName: true,
        lastName: true,
        userName: true,
        email: true,
        profileImage: true,
        position: true,
        skillTags: true,
      },
    });
  }
}
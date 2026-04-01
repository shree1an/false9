import { Injectable } from '@nestjs/common';
import { prisma } from '../lib/prisma.js'

@Injectable()
export class UsersService {
  async getUserByUsername(userName: string) {
    return prisma.user.findUnique({
      where: { userName },
    });
  }

  async getUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async getUserById(userId: number) {
    return prisma.user.findUnique({
      where: { userId },
    });
  }

  async getUserByPhone(phone: string) {
    return prisma.user.findUnique({
      where: { phone },
    });
  }

  async getAllUsers() {
    return prisma.user.findMany({
      orderBy: { createdAt: 'desc' }, // optional: newest first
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
}

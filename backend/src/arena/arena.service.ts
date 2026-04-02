import { Injectable } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';

@Injectable()
export class ArenaService {
    async findArenaById(arenaId: number) {
        return prisma.arena.findUnique({
            where: { arenaId },
            include: { users: true },
        });
    }

    async findAllArenas() {
        return prisma.arena.findMany({
            include: { users: true },
        });
    }

    async verifyArena(arenaId: number) {
        return prisma.arena.update({
            where: { arenaId },
            data: { isVerified: true },
        });
    }
}
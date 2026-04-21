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

    async getArenaProfileByUserId(userId: number) {
        const user = await prisma.user.findUnique({
            where: { userId },
            include: { arena: true },
        });

        if (!user || !user.arena) {
            throw new Error('Arena not found for this user');
        }

        return user.arena;
    }

    async updateArenaProfile(userId: number, data: any) {
        const user = await prisma.user.findUnique({
            where: { userId },
            include: { arena: true },
        });

        if (!user || !user.arena) {
            throw new Error('Arena not found for this user');
        }

        return prisma.arena.update({
            where: { arenaId: user.arena.arenaId },
            data: {
                arenaName: data.arenaName || undefined,
                location: data.location || undefined,
                address: data.address || undefined,
                email: data.email || undefined,
                arenaPhone: data.arenaPhone || undefined,
                description: data.description || undefined,
                amenities: Array.isArray(data.amenities)
                    ? data.amenities.filter((item: unknown) => typeof item === 'string' && item.trim().length > 0)
                    : undefined,
                basePricing: data.basePricing ? parseFloat(data.basePricing) : undefined,
                peakPricing: data.peakPricing ? parseFloat(data.peakPricing) : undefined,
                isPeakPricingActive: data.isPeakPricingActive !== undefined ? data.isPeakPricingActive : undefined,
                cancellationRule: data.cancellationRule || undefined,
                bannerImage: typeof data.bannerImage === 'string' ? data.bannerImage : undefined,
                arenaImages: Array.isArray(data.arenaImages)
                    ? data.arenaImages.filter((item: unknown) => typeof item === 'string' && item.trim().length > 0)
                    : undefined,
            },
        });
    }
}
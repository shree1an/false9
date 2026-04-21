import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { prisma } from '../lib/prisma.js';
import { MatchStatus } from '../../generated/prisma/enums.js';

@Injectable()
export class MatchSchedulerService {
  private readonly logger = new Logger(MatchSchedulerService.name);

  // Runs every minute
  @Cron(CronExpression.EVERY_MINUTE)
  async completeExpiredMatches() {
    try {
      const now = new Date();

      // Find all active matches that have a slot with an end time that has passed
      const expiredMatches = await prisma.match.findMany({
        where: {
          status: {
            in: [MatchStatus.WAITING, MatchStatus.FULL, MatchStatus.CONFIRMED],
          },
          slot: {
            isNot: null,
          },
        },
        select: {
          matchId: true,
          isPrivate: true,
          isSquadMatch: true,
          squadAId: true,
          squadBId: true,
          players: {
            select: {
              userId: true,
              user: {
                select: {
                  squadId: true,
                },
              },
            },
          },
          slot: {
            select: {
              endTime: true,
              bookings: {
                orderBy: { bookingDate: 'desc' },
                take: 1,
                select: {
                  bookingDate: true,
                },
              },
            },
          },
        },
      });

      const toComplete: number[] = [];

      for (const match of expiredMatches) {
        if (!match.slot) continue;

        const booking = match.slot.bookings?.[0];
        if (!booking?.bookingDate) continue;

        // Build full end datetime from bookingDate + slot endTime
        // endTime is stored as "HH:mm:ss"
        const [hours, minutes, seconds] = match.slot.endTime.split(':').map(Number);
        const endDateTime = new Date(booking.bookingDate);
        endDateTime.setHours(hours, minutes, seconds ?? 0, 0);

        if (now >= endDateTime) {
          toComplete.push(match.matchId);
        }
      }

      if (toComplete.length === 0) return;

      await prisma.$transaction(async (tx) => {
        // Mark matches as completed
        await tx.match.updateMany({
          where: {
            matchId: { in: toComplete },
          },
          data: {
            status: MatchStatus.COMPLETED,
          },
        });

        // Ranking rules:
        // 1) Public lobby completed => each participant gets +1 matchesPlayed, +1 rankingPoints
        // 2) If a squad member participated in any completed booked match => their squad gets +1 squadXP
        // 3) If completed squad challenge (accepted/with both squads) => each involved squad gets +3 squadXP
        const completedMatches = expiredMatches.filter((m) => toComplete.includes(m.matchId));

        for (const match of completedMatches) {
          if (!match.isPrivate) {
            const userIds = Array.from(new Set(match.players.map((p) => p.userId)));
            if (userIds.length > 0) {
              await tx.user.updateMany({
                where: { userId: { in: userIds } },
                data: {
                  matchesPlayed: { increment: 1 },
                  rankingPoints: { increment: 1 },
                },
              });
            }
          }

          if (match.isSquadMatch && match.squadAId && match.squadBId) {
            await tx.squad.updateMany({
              where: { squadId: { in: [match.squadAId, match.squadBId] } },
              data: { squadXP: { increment: 3 } },
            });
          } else {
            const squadIds = Array.from(
              new Set(
                match.players
                  .map((p) => p.user?.squadId)
                  .filter((id): id is number => typeof id === 'number')
              )
            );
            if (squadIds.length > 0) {
              await tx.squad.updateMany({
                where: { squadId: { in: squadIds } },
                data: { squadXP: { increment: 1 } },
              });
            }
          }
        }
      });

      this.logger.log(`Completed ${toComplete.length} expired match(es): ${toComplete.join(', ')}`);
    } catch (error) {
      this.logger.error('Error completing expired matches:', error);
    }
  }
}
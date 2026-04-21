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
        include: {
          slot: {
            include: {
              bookings: {
                orderBy: { bookingDate: 'desc' },
                take: 1,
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

      await prisma.match.updateMany({
        where: {
          matchId: { in: toComplete },
        },
        data: {
          status: MatchStatus.COMPLETED,
        },
      });

      this.logger.log(`Completed ${toComplete.length} expired match(es): ${toComplete.join(', ')}`);
    } catch (error) {
      this.logger.error('Error completing expired matches:', error);
    }
  }
}
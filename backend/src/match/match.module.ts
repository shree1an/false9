import { Module } from '@nestjs/common';
import { MatchService } from './match.service.js';
import { MatchController } from './match.controller.js';
import { MatchGateway } from './match.gateway.js';
import { JwtModule } from '@nestjs/jwt';
import { MatchSchedulerService } from './match-scheduler.service.js';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'test-secret',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  providers: [MatchService, MatchGateway, MatchSchedulerService],
  controllers: [MatchController],
  exports: [MatchService],
})
export class MatchModule {}

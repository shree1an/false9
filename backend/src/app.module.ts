import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { CourtModule } from './court/court.module.js';
import { ArenaModule } from './arena/arena.module.js';
import { SlotModule } from './slot/slot.module.js';
import { UserModule } from './user/user.module.js';
import { SquadModule } from './squad/squad.module.js';
import { BookingModule } from './booking/booking.module.js';
import { MatchModule } from './match/match.module.js';
import { AdminSeed } from './seeds/admin.seed.js';
import { AdminModule } from './admin/admin.module.js';
import { ReviewModule } from './review/review.module.js';
import { ScheduleModule } from '@nestjs/schedule/dist/index.js';
import { NotificationModule } from './notification/notification.module.js';
import { NotificationCoreModule } from './notification/notification-core.module.js';

@Module({
  imports: [
    ScheduleModule.forRoot(), 
    AuthModule,
    ArenaModule,
    AdminModule,
    CourtModule,
    SlotModule,
    UserModule,
    SquadModule,
    BookingModule,
    MatchModule,
    ReviewModule,
    NotificationCoreModule,
    NotificationModule,
  ],
  controllers: [AppController],
  providers: [AppService, AdminSeed],
})
export class AppModule {}
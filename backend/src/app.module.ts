import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { CourtModule } from './court/court.module.js';
import { ArenaModule } from './arena/arena.module.js';
import { SlotModule } from './slot/slot.module.js';
import { UserModule } from './user/user.module.js';

@Module({
  imports: [AuthModule,
            AuthModule,
            ArenaModule,
            CourtModule,
            SlotModule,
            UserModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

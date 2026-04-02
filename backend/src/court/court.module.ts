import { Module } from '@nestjs/common';
import { CourtService } from './court.service.js';
import { CourtController } from './court.controller.js';

@Module({
  controllers: [CourtController],
  providers: [CourtService],
  exports: [CourtService],
})
export class CourtModule {}
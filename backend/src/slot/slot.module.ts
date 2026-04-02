import { Module } from '@nestjs/common';
import { SlotService } from './slot.service.js';
import { SlotController } from './slot.controller.js';

@Module({
  controllers: [SlotController],
  providers: [SlotService],
  exports: [SlotService],
})
export class SlotModule {}
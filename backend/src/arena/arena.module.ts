import { Module } from '@nestjs/common';
import { ArenaService } from './arena.service.js';
import { ArenaController } from './arena.controller.js';

@Module({
    controllers: [ArenaController],
    providers: [ArenaService],
    exports: [ArenaService],
})
export class ArenaModule {}

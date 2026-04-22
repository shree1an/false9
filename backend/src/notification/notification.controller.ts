import {
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Request,
  UseGuards,
} from '@nestjs/common';
import { NotificationService } from './notification.service.js';
import { JwtAuthGuard } from '../auth/jwt.auth-guard.js';
import { Role } from '../../generated/prisma/enums.js';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get(':userId')
  getUserNotifications(@Request() req: any, @Param('userId', ParseIntPipe) userId: number) {
    if (req.user.role !== Role.ADMIN && req.user.userId !== userId) {
      throw new ForbiddenException('Cannot read another user notifications');
    }
    return this.notificationService.getUserNotifications(userId);
  }

  @Patch('read/:id')
  markAsRead(@Request() req: any, @Param('id') id: string) {
    return this.notificationService.markAsRead(id, req.user.userId);
  }

  @Delete(':id')
  deleteNotification(@Request() req: any, @Param('id') id: string) {
    return this.notificationService.deleteNotification(id, req.user.userId);
  }
}

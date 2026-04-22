import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '../lib/prisma.js';
import { NotificationTypeValue } from './dto/create-notification.dto.js';

@Injectable()
export class NotificationService {
  async createNotification(
    userId: number,
    type: NotificationTypeValue,
    title: string,
    message: string,
  ) {
    const safeTitle = title?.trim();
    const safeMessage = message?.trim();
    if (!safeTitle || !safeMessage) {
      throw new BadRequestException('Title and message are required');
    }

    const user = await prisma.user.findUnique({ where: { userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const duplicate = await prisma.notification.findFirst({
      where: {
        userId,
        type,
        title: safeTitle,
        message: safeMessage,
        isRead: false,
      },
    });
    if (duplicate) {
      return duplicate;
    }

    return prisma.notification.create({
      data: {
        userId,
        type,
        title: safeTitle,
        message: safeMessage,
      },
    });
  }

  async getUserNotifications(userId: number) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markAsRead(notificationId: string, requesterUserId: number) {
    const existing = await prisma.notification.findUnique({ where: { id: notificationId } });
    if (!existing) {
      throw new NotFoundException('Notification not found');
    }
    if (existing.userId !== requesterUserId) {
      throw new ForbiddenException('Not allowed to modify this notification');
    }
    return prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  async deleteNotification(notificationId: string, requesterUserId: number) {
    const existing = await prisma.notification.findUnique({ where: { id: notificationId } });
    if (!existing) {
      throw new NotFoundException('Notification not found');
    }
    if (existing.userId !== requesterUserId) {
      throw new ForbiddenException('Not allowed to delete this notification');
    }
    return prisma.notification.delete({ where: { id: notificationId } });
  }
}

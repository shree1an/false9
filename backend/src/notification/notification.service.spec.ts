import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { NotificationService } from './notification.service.js';

jest.mock('../lib/prisma.js', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    notification: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

import { prisma } from '../lib/prisma.js';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    service = new NotificationService();
    jest.clearAllMocks();
  });

  it('creates notification successfully', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({ userId: 1 });
    (prisma.notification.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.notification.create as jest.Mock).mockResolvedValue({ id: 'n1' });

    const result = await service.createNotification(1, 'BOOKING_CONFIRMATION', 'Title', 'Message');

    expect(prisma.notification.create).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ id: 'n1' });
  });

  it('fetches user notifications', async () => {
    (prisma.notification.findMany as jest.Mock).mockResolvedValue([{ id: 'n1' }]);
    const result = await service.getUserNotifications(1);
    expect(result).toEqual([{ id: 'n1' }]);
  });

  it('marks notification as read for owner', async () => {
    (prisma.notification.findUnique as jest.Mock).mockResolvedValue({ id: 'n1', userId: 1, isRead: false });
    (prisma.notification.update as jest.Mock).mockResolvedValue({ id: 'n1', isRead: true });
    const result = await service.markAsRead('n1', 1);
    expect(result.isRead).toBe(true);
  });

  it('rejects markAsRead for other user', async () => {
    (prisma.notification.findUnique as jest.Mock).mockResolvedValue({ id: 'n1', userId: 2 });
    await expect(service.markAsRead('n1', 1)).rejects.toThrow(ForbiddenException);
  });

  it('prevents duplicate unread notifications for same event', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({ userId: 1 });
    (prisma.notification.findFirst as jest.Mock).mockResolvedValue({ id: 'dup' });

    const result = await service.createNotification(1, 'SQUAD_UPDATE', 'Squad update', 'Someone joined');

    expect(result).toEqual({ id: 'dup' });
    expect(prisma.notification.create).not.toHaveBeenCalled();
  });

  it('throws for invalid user', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    await expect(service.createNotification(999, 'ADMIN_ALERT', 'A', 'B')).rejects.toThrow(
      new NotFoundException('User not found'),
    );
  });

  it('throws for empty title/message', async () => {
    await expect(service.createNotification(1, 'ADMIN_ALERT', '', 'B')).rejects.toThrow(
      new BadRequestException('Title and message are required'),
    );
  });
});

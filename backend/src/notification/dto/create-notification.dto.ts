import { IsEnum, IsInt, IsNotEmpty, IsString } from 'class-validator';

const notificationTypes = [
  'BOOKING_CONFIRMATION',
  'BOOKING_CANCELLATION',
  'SQUAD_UPDATE',
  'OWNER_ALERT',
  'ADMIN_ALERT',
] as const;

export type NotificationTypeValue = (typeof notificationTypes)[number];

export class CreateNotificationDto {
  @IsInt()
  userId!: number;

  @IsEnum(notificationTypes)
  type!: NotificationTypeValue;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  message!: string;
}

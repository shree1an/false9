import { api } from "./axios";

export interface NotificationItem {
  id: string;
  userId: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export const getNotificationsByUser = async (userId: number) => {
  const res = await api.get<NotificationItem[]>(`/notifications/${userId}`);
  return res.data;
};

export const markNotificationAsRead = async (notificationId: string) => {
  const res = await api.patch<NotificationItem>(`/notifications/read/${notificationId}`);
  return res.data;
};

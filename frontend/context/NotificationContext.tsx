import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import { getNotificationsByUser } from "@/api/notification.api";
import * as ExpoNotifications from "expo-notifications";

interface NotificationContextType {
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
  setUnreadCount: (count: number) => void;
}

export const NotificationContext = createContext<NotificationContextType>({
  unreadCount: 0,
  refreshUnreadCount: async () => {},
  setUnreadCount: () => {},
});

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useContext(AuthContext);
  const [unreadCount, setUnreadCountState] = useState(0);

  const setUnreadCount = useCallback((count: number) => {
    setUnreadCountState(Math.max(0, count));
  }, []);

  const refreshUnreadCount = useCallback(async () => {
    if (!user?.id) {
      setUnreadCountState(0);
      return;
    }

    try {
      const notifications = await getNotificationsByUser(user.id);
      const unread = notifications.filter((item) => !item.isRead).length;
      setUnreadCountState(unread);
    } catch {
      // Keep previous count on network/API failures.
    }
  }, [user?.id]);

  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount]);

  useEffect(() => {
    const listener = ExpoNotifications.addNotificationReceivedListener(() => {
      setUnreadCountState((prev) => prev + 1);
    });

    return () => {
      listener.remove();
    };
  }, []);

  const value = useMemo(
    () => ({ unreadCount, refreshUnreadCount, setUnreadCount }),
    [refreshUnreadCount, setUnreadCount, unreadCount]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

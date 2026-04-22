import { useContext, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import { AuthContext } from "@/context/AuthContext";
import { NotificationContext } from "@/context/NotificationContext";
import {
  getNotificationsByUser,
  markNotificationAsRead,
  NotificationItem,
} from "@/api/notification.api";
import { formatTimeAgo } from "@/utils/time-ago";
import * as ExpoNotifications from "expo-notifications";
import PageHeader from "@/components/layout/PageHeader";
import { router } from "expo-router";

export default function NotificationsScreen() {
  const C = useThemeColors();
  const { user } = useContext(AuthContext);
  const { setUnreadCount, refreshUnreadCount } = useContext(NotificationContext);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingIds, setMarkingIds] = useState<string[]>([]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  );

  const requestNotificationPermission = async () => {
    try {
      const existing = await ExpoNotifications.getPermissionsAsync();
      if (existing.status !== "granted") {
        await ExpoNotifications.requestPermissionsAsync();
      }
    } catch {
      // Keep the screen usable even if notification permission APIs fail.
    }
  };

  const applyUnreadBadgeCount = async (count: number) => {
    try {
      await ExpoNotifications.setBadgeCountAsync(count);
    } catch {
      // Badge support can differ by platform/device; ignore safely.
    }
  };

  const fetchNotifications = async (showRefresh = false) => {
    if (!user?.id) {
      setNotifications([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await getNotificationsByUser(user.id);
      setNotifications(data);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    requestNotificationPermission();
    fetchNotifications();
  }, [user?.id]);

  useEffect(() => {
    applyUnreadBadgeCount(unreadCount);
    setUnreadCount(unreadCount);
  }, [unreadCount, setUnreadCount]);

  const handleMarkAsRead = async (item: NotificationItem) => {
    const isAlreadyMarking = markingIds.includes(item.id);
    if (item.isRead || isAlreadyMarking) return;

    setMarkingIds((prev) => [...prev, item.id]);

    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
    );
    setUnreadCount(Math.max(0, unreadCount - 1));

    try {
      await markNotificationAsRead(item.id);
    } catch {
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: false } : n))
      );
      setUnreadCount(unreadCount);
    } finally {
      setMarkingIds((prev) => prev.filter((id) => id !== item.id));
    }
  };

  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount]);

  if (loading) {
    return (
      <View style={styles.container}>
        <PageHeader title="Notifications" onBack={() => router.back()} />
        <View style={[styles.centerState, { backgroundColor: "transparent" }]}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      </View>
    );
  }

  if (!notifications.length) {
    return (
      <View style={styles.container}>
        <PageHeader title="Notifications" onBack={() => router.back()} />
        <View style={[styles.centerState, { backgroundColor: "transparent" }]}>
          <Text style={[styles.emptyText, { color: C.textMuted }]}>No notifications</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PageHeader title="Notifications" onBack={() => router.back()} />
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchNotifications(true)}
            tintColor={C.primary}
          />
        }
        renderItem={({ item }) => {
          const unread = !item.isRead;
          const isMarking = markingIds.includes(item.id);
          return (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleMarkAsRead(item)}
              disabled={isMarking}
              style={[
                styles.card,
                {
                  backgroundColor: unread ? C.cardAlt : C.card,
                  borderColor: unread ? C.primary + "33" : C.border,
                },
              ]}
            >
              <View style={styles.titleRow}>
                <Text style={[styles.title, { color: C.text }]} numberOfLines={1}>
                  {item.title}
                </Text>
                {isMarking ? (
                  <ActivityIndicator size="small" color={C.primary} />
                ) : (
                  <View
                    style={[
                      styles.readIndicator,
                      { backgroundColor: unread ? C.primary : C.textMuted + "66" },
                    ]}
                  />
                )}
              </View>
              <Text style={[styles.message, { color: C.textMuted }]}>{item.message}</Text>
              <Text style={[styles.time, { color: C.textMuted }]}>
                {formatTimeAgo(item.createdAt)}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  centerState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: Fonts.medium,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 6,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontFamily: Fonts.semibold,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: Fonts.medium,
  },
  time: {
    marginTop: 10,
    fontSize: 12,
    fontFamily: Fonts.medium,
  },
  readIndicator: {
    width: 10,
    height: 10,
    borderRadius: 10,
  },
});

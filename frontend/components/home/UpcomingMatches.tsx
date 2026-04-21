import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { getMyBookings } from "@/api/booking.api";
import { getLocalSlotDateTime } from "@/utils/date";

export default function UpcomingMatches() {
  const C = useThemeColors();
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await getMyBookings();
        setBookings(res.data ?? []);
      } catch (e: any) {
        console.log("Upcoming matches error:", e.response?.data ?? e.message);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const upcoming = useMemo(() => {
    const now = new Date();
    return (bookings ?? [])
      .filter((b) => {
        if (!b?.bookingDate || !b?.slot?.startTime) return false;
        if (b.status === "REJECTED" || b.status === "CANCELLED") return false;
        const start = getLocalSlotDateTime(new Date(b.bookingDate), b.slot.startTime);
        return start > now;
      })
      .sort((a, b) => {
        const aStart = getLocalSlotDateTime(new Date(a.bookingDate), a.slot.startTime).getTime();
        const bStart = getLocalSlotDateTime(new Date(b.bookingDate), b.slot.startTime).getTime();
        return aStart - bStart;
      })
      // First upcoming item is reserved for NextMatchCard.
      .slice(1, 5);
  }, [bookings]);

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: C.textLabel }]}>UPCOMING MATCHES</Text>
      {loading ? (
        <ActivityIndicator color={C.primary} />
      ) : upcoming.length === 0 ? (
        <Text style={{ color: C.textMuted }}>No upcoming matches.</Text>
      ) : (
        upcoming.map((b) => {
          const start = getLocalSlotDateTime(new Date(b.bookingDate), b.slot.startTime);
          const day = start.toLocaleDateString([], { day: "2-digit" });
          const month = start.toLocaleDateString([], { month: "short" }).toUpperCase();
          const time = start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          const venue = b?.slot?.court?.courtName ?? "Court";
          const arena = b?.slot?.court?.arena?.arenaName ?? "Arena";
          const location = b?.slot?.court?.arena?.location ?? "Location";
          return (
            <View key={b.bookingId} style={[styles.row, { backgroundColor: C.card, borderColor: C.border }]}>
              <View style={[styles.dateBadge, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
                <Text style={[styles.month, { color: C.textMuted }]}>{month}</Text>
                <Text style={[styles.day, { color: C.text }]}>{day}</Text>
              </View>
              <View style={styles.details}>
                <Text style={[styles.opponent, { color: C.text }]} numberOfLines={1}>
                  {arena}
                </Text>
                <Text style={[styles.venueLine, { color: C.textMuted }]} numberOfLines={1}>
                  {time} • {venue} • {location}
                </Text>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 28 },
  sectionLabel: { fontSize: 11, letterSpacing: 2, fontWeight: "700", marginBottom: 14 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 14,
    borderWidth: 1,
  },
  dateBadge: {
    width: 44,
    height: 52,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  month: { fontSize: 9, fontWeight: "700", letterSpacing: 1 },
  day: { fontSize: 20, fontWeight: "800", lineHeight: 24 },
  details: { flex: 1 },
  opponent: { fontSize: 15, fontWeight: "700" },
  venueLine: { fontSize: 12, marginTop: 2 },
});
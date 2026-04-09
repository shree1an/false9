import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { getMyBookings } from "@/api/booking.api";

export default function NextMatchCard() {
  const C = useThemeColors();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyBookings()
      .then(res => {
        const next = res.data.find((b: any) =>
          new Date(b.slot.startTime) > new Date() &&
          ["PENDING", "APPROVED"].includes(b.status)
        );
        setBooking(next ?? null);
      })
      .catch(e => console.log("NextMatch error:", e.response?.data ?? e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator color={C.primary} style={{ marginBottom: 20 }} />;
  if (!booking) return null;

  const slot = booking.slot;
  const court = slot.court;
  const arena = court.arena;

  const startTime = new Date(slot.startTime);
  const msUntil = startTime.getTime() - Date.now();
  const hoursUntil = Math.floor(msUntil / 3600000);
  const minutesUntil = Math.floor((msUntil % 3600000) / 60000);

  const liveLabel = msUntil <= 0
  ? "LIVE NOW"
  : hoursUntil > 0
    ? `GAME IN ${hoursUntil}H ${minutesUntil}M`
    : `GAME IN ${minutesUntil}M`;

  const timeLabel = startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const dateLabel = startTime.toLocaleDateString([], { weekday: "long" });

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: C.textLabel }]}>YOUR NEXT MATCH</Text>
        <View style={[styles.liveBadge, { backgroundColor: hoursUntil <= 0 ? "#ef4444" : C.primary }]}>
          <Text style={[styles.liveText, { color: C.liveText }]}>{liveLabel}</Text>
        </View>
      </View>

      <Text style={[styles.venue, { color: C.text }]}>Arena: {arena.arenaName}</Text>

      <View style={styles.bottomRow}>
        <View>
          <Text style={[styles.matchTime, { color: C.text }]}>
            {dateLabel}, {timeLabel}
          </Text>
        </View>
        <View style={styles.matchInfo}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: booking.status === "APPROVED" ? "#22c55e22" : "#f59e0b22" }
          ]}>
            <Text style={{
              fontSize: 10, fontWeight: "800",
              color: booking.status === "APPROVED" ? "#22c55e" : "#f59e0b"
            }}>
              {booking.status}
            </Text>
          </View>
          <Text style={[styles.matchMeta, { color: C.textMuted }]}>
            {court.courtName} • {court.courtType ?? "5v5"}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 20,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  label: { fontSize: 11, letterSpacing: 1.5, fontWeight: "600" },
  liveBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  liveText: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  venue: { fontSize: 26, fontWeight: "800", marginBottom: 14 },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatarRow: { flexDirection: "row", alignItems: "center" },
  playerAvatar: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: "center", justifyContent: "center", borderWidth: 1.5,
  },
  matchInfo: { alignItems: "flex-end", gap: 4 },
  matchTime: { fontSize: 15, fontWeight: "700" },
  matchMeta: { fontSize: 12 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, alignSelf: "flex-end" },
});
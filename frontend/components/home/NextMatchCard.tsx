import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { getMyBookings } from "@/api/booking.api";
import { getLocalSlotDateTime } from "@/utils/date";

export default function NextMatchCard() {
  const C = useThemeColors();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await getMyBookings();
        setBookings(res.data ?? []);
      } catch (e: any) {
        console.log("NextMatch error:", e.response?.data ?? e.message);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const next = useMemo(() => {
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
      })[0] ?? null;
  }, [bookings]);

  if (loading) return <ActivityIndicator color={C.primary} style={{ marginBottom: 20 }} />;
  if (!next) return null;

  const startTime = getLocalSlotDateTime(new Date(next.bookingDate), next.slot.startTime);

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

      <Text style={[styles.venue, { color: C.text }]}>
        {next?.slot?.court?.arena?.arenaName ? `Arena: ${next.slot.court.arena.arenaName}` : "Your upcoming booking"}
      </Text>

      <View style={styles.bottomRow}>
        <View>
          <Text style={[styles.matchTime, { color: C.text }]}>
            {dateLabel}, {timeLabel}
          </Text>
        </View>
        <View style={styles.matchInfo}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: next.status === "APPROVED" ? "#22c55e22" : "#f59e0b22" }
          ]}>
            <Text style={{
              fontSize: 10, fontWeight: "800",
              color: next.status === "APPROVED" ? "#22c55e" : "#f59e0b"
            }}>
              {next.status}
            </Text>
          </View>
          <Text style={[styles.matchMeta, { color: C.textMuted }]}>
            {next?.slot?.court?.courtName ?? "Court"} • Booking #{next.bookingId ?? "-"}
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
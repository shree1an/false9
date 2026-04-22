import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { getMyBookings } from "@/api/booking.api";
import { matchAPI } from "@/api/match.api";
import { formatTimeAgo } from "@/utils/time-ago";

type Match = {
  id: string;
  title: string;
  time: string;
  type: string;
  score: string | null;
  result: "VICTORY" | "DEFEAT" | null;
  icon: "football-outline" | "shield-outline" | "timer-outline";
};

const RESULT_COLORS: Record<Exclude<Match["result"], null>, string> = {
  VICTORY: "#42cc62",
  DEFEAT:  "#ff4d4d",
};

type Props = { userId: number };

export default function RecentMatches({ userId }: Props) {
  const C = useThemeColors();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Match[]>([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [bookingsRes, myMatches] = await Promise.all([
          getMyBookings(),
          matchAPI.getMyMatches(),
        ]);

        const bookings = bookingsRes.data ?? [];

        const rows: Match[] = bookings
          .filter((booking: any) => booking?.status !== "PENDING")
          .map((booking: any) => {
          const bookingDate = booking.bookingDate ? new Date(booking.bookingDate) : new Date();
          const matchForBooking = myMatches.find((m) => {
            if (!m.slotId || !booking.slotId) return false;
            if (m.slotId !== booking.slotId) return false;
            const mDate = m.slot?.bookingDate ? new Date(m.slot.bookingDate).toDateString() : null;
            return mDate === bookingDate.toDateString();
          });

          let result: Match["result"] = null;
          let score: string | null = null;
          let type = "BOOKING";

          if (matchForBooking?.isSquadMatch && matchForBooking.status === "COMPLETED" && matchForBooking.winnerTeam) {
            const myPlayer = matchForBooking.players.find((p) => p.userId === userId);
            if (myPlayer) {
              result = myPlayer.team === matchForBooking.winnerTeam ? "VICTORY" : "DEFEAT";
              type = "SQUAD MATCH";
              if (matchForBooking.scoreAlpha != null && matchForBooking.scoreBravo != null) {
                score = `${matchForBooking.scoreAlpha} - ${matchForBooking.scoreBravo}`;
              }
            }
          }

          const status = booking.status === "APPROVED" ? "CONFIRMED" : booking.status;

          return {
            id: String(booking.bookingId),
            title: booking?.slot?.court?.courtName ?? "Court Booking",
            time: formatTimeAgo(bookingDate),
            type: type === "BOOKING" ? `BOOKING • ${status}` : `${type} • ${status}`,
            score,
            result,
            icon: type === "SQUAD MATCH" ? "football-outline" : "timer-outline",
          };
        });

        setItems(rows);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId]);

  const hasData = useMemo(() => items.length > 0, [items]);
  const visibleItems = useMemo(
    () => (showAll ? items : items.slice(0, 3)),
    [items, showAll]
  );

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: C.textLabel }]}>RECENT MATCHES</Text>
      {loading ? <ActivityIndicator color={C.primary} /> : null}
      {!loading && !hasData ? (
        <Text style={[styles.emptyText, { color: C.textMuted }]}>No recent bookings yet</Text>
      ) : null}
      {visibleItems.map((m) => (
        <View
          key={m.id}
          style={[styles.matchRow, { backgroundColor: C.card, borderColor: C.border }]}
        >
          <View style={[styles.matchIcon, { backgroundColor: C.cardAlt }]}>
            <Ionicons name={m.icon} size={18} color={C.text} />
          </View>
          <View style={styles.matchInfo}>
            <Text style={[styles.opponent, { color: C.text }]}>{m.title}</Text>
            <Text style={[styles.matchMeta, { color: C.textMuted }]}>
              {m.time} • {m.type}
            </Text>
          </View>
          <View style={styles.matchResult}>
            <Text style={[styles.score, { color: C.text }]}>{m.score ?? "-"}</Text>
            {m.result ? (
              <Text style={[styles.result, { color: RESULT_COLORS[m.result] }]}>
                {m.result}
              </Text>
            ) : null}
          </View>
        </View>
      ))}
      {!loading && items.length > 3 && !showAll ? (
        <TouchableOpacity onPress={() => setShowAll(true)} activeOpacity={0.8}>
          <Text style={[styles.seeMore, { color: C.primary }]}>See more</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  sectionLabel: { fontSize: 11, letterSpacing: 2, fontWeight: "700", marginBottom: 12 },
  matchRow: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, padding: 14,
    marginBottom: 10, borderWidth: 1, gap: 12,
  },
  matchIcon: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  matchInfo: { flex: 1 },
  opponent: { fontSize: 14, fontWeight: "700", marginBottom: 3 },
  matchMeta: { fontSize: 11, letterSpacing: 0.5 },
  matchResult: { alignItems: "flex-end" },
  score: { fontSize: 15, fontWeight: "800", marginBottom: 3 },
  result: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },
  emptyText: { fontSize: 13, marginTop: 4 },
  seeMore: { marginTop: 6, fontSize: 13, fontWeight: "700", textAlign: "center" },
});
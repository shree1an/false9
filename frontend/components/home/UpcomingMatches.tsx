import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

const MATCHES = [
  { id: "1", day: "OCT", date: "24", opponent: "Shadow Warriors", time: "19:00", venue: "WEST SIDE HUB" },
  { id: "2", day: "OCT", date: "28", opponent: "Elite 11",        time: "21:30", venue: "DOWNTOWN ARENA" },
];

export default function UpcomingMatches() {
  const C = useThemeColors();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: C.textLabel }]}>UPCOMING MATCHES</Text>
      {MATCHES.map((m) => (
        <View key={m.id} style={[styles.row, { backgroundColor: C.card, borderColor: C.border }]}>
          <View style={[styles.dateBadge, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
            <Text style={[styles.month, { color: C.textMuted }]}>{m.day}</Text>
            <Text style={[styles.day, { color: C.text }]}>{m.date}</Text>
          </View>
          <View style={styles.details}>
            <Text style={[styles.opponent, { color: C.text }]}>Vs {m.opponent}</Text>
            <Text style={[styles.venueLine, { color: C.textMuted }]}>{m.time} • {m.venue}</Text>
          </View>
          <Ionicons name="ellipsis-vertical" size={18} color={C.textMuted} />
        </View>
      ))}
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
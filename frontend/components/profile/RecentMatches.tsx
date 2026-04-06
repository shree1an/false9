import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

type Match = {
  id: string;
  opponent: string;
  time: string;
  type: string;
  score: string;
  result: "VICTORY" | "DEFEAT" | "DRAW";
  icon: "football-outline" | "shield-outline" | "timer-outline";
};

const MATCHES: Match[] = [
  { id: "1", opponent: "VS. Thunder Wolves", time: "2H AGO",     type: "RANKED MATCH", score: "3 - 1", result: "VICTORY", icon: "football-outline" },
  { id: "2", opponent: "VS. Neon Strikers",  time: "YESTERDAY",  type: "FRIENDLY",     score: "0 - 2", result: "DEFEAT",  icon: "shield-outline"   },
  { id: "3", opponent: "VS. Pixel Pirates",  time: "2 DAYS AGO", type: "RANKED MATCH", score: "2 - 2", result: "DRAW",    icon: "timer-outline"    },
];

const RESULT_COLORS: Record<Match["result"], string> = {
  VICTORY: "#42cc62",
  DEFEAT:  "#ff4d4d",
  DRAW:    "#9ca3af",
};

export default function RecentMatches() {
  const C = useThemeColors();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: C.textLabel }]}>RECENT MATCHES</Text>
      {MATCHES.map((m) => (
        <View
          key={m.id}
          style={[styles.matchRow, { backgroundColor: C.card, borderColor: C.border }]}
        >
          <View style={[styles.matchIcon, { backgroundColor: C.cardAlt }]}>
            <Ionicons name={m.icon} size={18} color={C.text} />
          </View>
          <View style={styles.matchInfo}>
            <Text style={[styles.opponent, { color: C.text }]}>{m.opponent}</Text>
            <Text style={[styles.matchMeta, { color: C.textMuted }]}>
              {m.time} • {m.type}
            </Text>
          </View>
          <View style={styles.matchResult}>
            <Text style={[styles.score, { color: C.text }]}>{m.score}</Text>
            <Text style={[styles.result, { color: RESULT_COLORS[m.result] }]}>
              {m.result}
            </Text>
          </View>
        </View>
      ))}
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
});
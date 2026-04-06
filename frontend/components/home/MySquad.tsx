import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

type Squad = {
  squadId: number;
  squadName: string;
  squadLogo: string | null;
  squadXP: number;
  users: { userId: number }[];
} | null;

type Props = { squad: Squad };

export default function MySquad({ squad }: Props) {
  const C = useThemeColors();

  if (!squad) return null;

  return (
    <View style={styles.section}>
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionLabel, { color: C.textLabel }]}>CURRENT SQUAD</Text>
        <Ionicons name="people" size={18} color={C.textMuted} />
      </View>
      <TouchableOpacity
        style={[styles.squadCard, { backgroundColor: C.card, borderColor: C.border }]}
        activeOpacity={0.8}
      >
        <View style={[styles.squadIconWrap, { backgroundColor: "#1a3a2a" }]}>
          <Ionicons name="shield" size={22} color={C.primary} />
        </View>
        <View style={styles.squadInfo}>
          <Text style={[styles.squadName, { color: C.text }]}>{squad.squadName}</Text>
          <Text style={[styles.squadMeta, { color: C.textMuted }]}>
            {squad.users.length} Active Players
          </Text>
        </View>
        <View style={[styles.chevronBtn, { backgroundColor: C.cardAlt }]}>
          <Ionicons name="chevron-forward" size={16} color={C.text} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  sectionRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 12,
  },
  sectionLabel: { fontSize: 11, letterSpacing: 2, fontWeight: "700" },
  squadCard: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 16, padding: 14, borderWidth: 1, gap: 14,
  },
  squadIconWrap: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
  },
  squadInfo: { flex: 1 },
  squadName: { fontSize: 16, fontWeight: "800", marginBottom: 4 },
  squadMeta: { fontSize: 12, lineHeight: 18 },
  chevronBtn: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
});
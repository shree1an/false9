import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = { total: number; available: number };

export default function ArenaStats({ total, available }: Props) {
  const C = useThemeColors();

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.title, { color: C.text }]}>Arena Courts</Text>
      <Text style={[styles.subtitle, { color: C.textMuted }]}>
        Manage your playing surfaces and availability.
      </Text>
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: C.primary }]}>{String(total).padStart(2, "0")}</Text>
          <Text style={[styles.statLabel, { color: C.textMuted }]}>TOTAL COURTS</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: C.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: C.text }]}>{String(available).padStart(2, "0")}</Text>
          <Text style={[styles.statLabel, { color: C.textMuted }]}>AVAILABLE</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 16, marginBottom: 16 },
  title: { fontSize: 26, fontWeight: "800", marginBottom: 4 },
  subtitle: { fontSize: 13, marginBottom: 16 },
  statsRow: { flexDirection: "row", alignItems: "center", gap: 24 },
  statItem: {},
  statValue: { fontSize: 32, fontWeight: "900" },
  statLabel: { fontSize: 10, letterSpacing: 1.5, fontWeight: "700", marginTop: 2 },
  divider: { width: 1, height: 40 },
});
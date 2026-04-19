import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, Fonts } from "@/constants/theme";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = {
  label: string;
  value: number | string;
  accent?: boolean;
};

export function StatCard({ label, value, accent = false }: Props) {
  const C = useThemeColors();
  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      <Text style={[styles.value, accent && { color: C.liveText }]}>{value}</Text>
      <Text style={[styles.label, { color: C.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    marginHorizontal: 4,
    borderWidth: 1,
  },
  value: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    marginBottom: 4,
  },
  label: {
    fontSize: 11,
    fontFamily: Fonts.medium,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, Fonts } from "@/constants/theme";

const C = Colors.dark;

type Props = {
  label: string;
  value: number | string;
  accent?: boolean;
};

export function StatCard({ label, value, accent = false }: Props) {
  return (
    <View style={styles.card}>
      <Text style={[styles.value, accent && { color: C.primary }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: C.border,
  },
  value: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    color: C.text,
    marginBottom: 4,
  },
  label: {
    fontSize: 11,
    fontFamily: Fonts.medium,
    color: C.textMuted,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
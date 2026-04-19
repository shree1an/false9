import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

export function SectionHeader({ title }: { title: string }) {
  const C = useThemeColors();
  return (
    <View style={styles.container}>
      <View style={[styles.accent, { backgroundColor: C.primary }]} />
      <Text style={[styles.title, { color: C.text }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    marginTop: 8,
  },
  accent: {
    width: 4,
    height: 20,
    borderRadius: 2,
    marginRight: 10,
  },
  title: {
    fontSize: 18,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
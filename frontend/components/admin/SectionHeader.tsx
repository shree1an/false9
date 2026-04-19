import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, Fonts } from "@/constants/theme";

const C = Colors.dark;

export function SectionHeader({ title }: { title: string }) {
  return (
    <View style={styles.container}>
      <View style={styles.accent} />
      <Text style={styles.title}>{title}</Text>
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
    backgroundColor: C.primary,
    marginRight: 10,
  },
  title: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    color: C.text,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
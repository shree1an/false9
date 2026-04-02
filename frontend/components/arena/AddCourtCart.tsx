import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = { onPress?: () => void };

export default function AddCourtCard({ onPress }: Props) {
  const C = useThemeColors();

  return (
    <TouchableOpacity
      style={[styles.card, { borderColor: C.border }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.iconCircle, { backgroundColor: C.card }]}>
        <Ionicons name="add" size={28} color={C.textMuted} />
      </View>
      <Text style={[styles.title, { color: C.text }]}>Add New Court</Text>
      <Text style={[styles.subtitle, { color: C.textMuted }]}>
        Configure a new playing surface for your arena.
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16, borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center", justifyContent: "center",
    paddingVertical: 32, paddingHorizontal: 20,
    marginBottom: 24,
    gap: 8,
  },
  iconCircle: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: "center", justifyContent: "center",
    marginBottom: 4,
  },
  title: { fontSize: 16, fontWeight: "700" },
  subtitle: { fontSize: 13, textAlign: "center", lineHeight: 18 },
});
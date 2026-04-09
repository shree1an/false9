import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = { name: string; location: string };

export default function BookingArenaInfo({ name, location }: Props) {
  const C = useThemeColors();

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.arenaName, { color: C.text }]}>{name}</Text>
      <View style={styles.locationRow}>
        <Ionicons name="location-sharp" size={13} color={C.primary} />
        <Text style={[styles.location, { color: C.primary }]}>{location}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 16, marginBottom: 24 },
  arenaName: {
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: 1,
    textTransform: "uppercase",
    lineHeight: 36,
    marginBottom: 8,
  },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  location: { fontSize: 12, fontWeight: "700", letterSpacing: 1.5 },
});
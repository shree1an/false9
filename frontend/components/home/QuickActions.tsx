import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { Href } from "expo-router";
import { useThemeColors } from "@/hooks/use-theme-color";

const { width } = Dimensions.get("window");

const ACTIONS = [
  { id: "join",  label: "Join Public Lobby", icon: "grid-outline" as const, route: "/match/LobbyScreen" as Href },
  { id: "squad", label: "Manage Squad",      icon: "people-outline" as const, route: "/squad" as Href },
  { id: "match", label: "Find Match",        icon: "football-outline" as const, route: "/match" as Href },
  { id: "court", label: "Book Court",        icon: "calendar-outline" as const, route: "/courts" as Href },
];

export default function QuickActions() {
  const C = useThemeColors();
  const router = useRouter();

  const handlePress = (route: Href) => {
    router.push(route);
  };

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: C.textLabel }]}>QUICK ACTIONS</Text>
      <View style={styles.grid}>
        {ACTIONS.map((a) => (
          <TouchableOpacity
            key={a.id}
            style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}
            activeOpacity={0.75}
            onPress={() => handlePress(a.route)}
          >
            <View style={[styles.iconWrap, { backgroundColor: "rgba(184,255,60,0.1)" }]}>
              <Ionicons name={a.icon} size={22} color={C.primary} />
            </View>
            <Text style={[styles.label, { color: C.text }]}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 28 },
  sectionLabel: { fontSize: 11, letterSpacing: 2, fontWeight: "700", marginBottom: 14 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: {
    width: (width - 32 - 12) / 2,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  label: { fontSize: 14, fontWeight: "700", lineHeight: 18 },
});
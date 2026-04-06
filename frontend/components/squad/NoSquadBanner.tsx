import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = {
  onSearch: () => void;
  onCreate: () => void;
};

export default function NoSquadBanner({ onSearch, onCreate }: Props) {
  const C = useThemeColors();

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.primary, borderLeftWidth: 3 }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: C.text }]}>CREATE OR JOIN A SQUAD!</Text>
        <Text style={[styles.subtitle, { color: C.textMuted }]}>
          Search for or create a new Squad{"\n"}and start your legacy.
        </Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <TouchableOpacity
            style={[styles.searchBtn, { backgroundColor: C.primary }]}
            onPress={onCreate}
            activeOpacity={0.85}
            >
            <Text style={[styles.searchText, { color: C.liveText }]}>CREATE</Text>
            <Ionicons name="create-outline" size={18} color={C.liveText} />
            </TouchableOpacity>
            <TouchableOpacity
            style={[styles.searchBtn, { backgroundColor: C.primary }]}
            onPress={onSearch}
            activeOpacity={0.85}
            >
            <Text style={[styles.searchText, { color: C.liveText }]}>SEARCH</Text>
            <Ionicons name="search" size={18} color={C.liveText} />
            </TouchableOpacity>
        </View>
      </View>

      {/* Trophy illustration */}
      <View style={styles.trophyWrap}>
        <Ionicons name="trophy" size={80} color="rgba(184,255,60,0.15)" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 24,
    flexDirection: "row",
    overflow: "hidden",

  },
  content: { flex: 1, justifyContent: "center"},
  title: {
    fontSize: 18,
    fontWeight: "900",
    fontStyle: "italic",
    lineHeight: 28,
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  subtitle: { fontSize: 13, lineHeight: 18, marginBottom: 20 },
  searchBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchText: { fontSize: 14, fontWeight: "900", letterSpacing: 1 },
  trophyWrap: {
    position: "absolute",
    right: -10,
    bottom: -10,
    opacity: 0.6,
  },
});
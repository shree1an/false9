import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

interface Props {
  squadName: string;
  squadLogo?: string;
  globalRank?: number;
  tier?: string;
  onChat?: () => void;
  onSearch?: () => void;
}

export default function UserSquadBanner({
  squadName,
  squadLogo,
  globalRank,
  tier,
  onChat,
  onSearch,
}: Props) {
  const C = useThemeColors();

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      <View style={styles.topRow}>
        <View style={[styles.squadLogo, { borderColor: C.primary }]}>
          <Text style={{ fontSize: 28 }}>{squadLogo || "🛡️"}</Text>
        </View>
        <View style={styles.squadInfo}>
          <Text style={[styles.squadName, { color: C.text }]}>{squadName}</Text>
        </View>
        <View style={styles.actionIcons}>
          <TouchableOpacity onPress={onChat} style={[styles.iconBtn, { backgroundColor: C.cardAlt }]}>
            <Ionicons name="chatbubble-outline" size={18} color={C.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onSearch} style={[styles.iconBtn, { backgroundColor: C.cardAlt }]}>
            <Ionicons name="search-outline" size={18} color={C.text} />
          </TouchableOpacity>
        </View>
      </View>
      {globalRank && tier && (
        <Text style={[styles.squadMeta, { color: C.textMuted }]}>
          GLOBAL RANK #{globalRank}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 16,
  },
  squadLogo: {
    width: 64,
    height: 64,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(184,255,60,0.08)",
  },
  squadInfo: { flex: 1 },
  squadName: { fontSize: 22, fontWeight: "800", lineHeight: 26, marginBottom: 4 },
  squadMeta: { fontSize: 11, letterSpacing: 0.5, fontWeight: "600" },
  actionIcons: { flexDirection: "row", gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
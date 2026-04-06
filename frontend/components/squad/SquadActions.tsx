import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = {
  onQuickMatch: () => void;
  onAddFriends: () => void;
};

export default function SquadActions({ onQuickMatch, onAddFriends }: Props) {
  const C = useThemeColors();

  return (
    <View style={styles.row}>
      {/* Quick Match */}
        <TouchableOpacity
            style={[styles.quickBtn, { backgroundColor: C.card, borderColor: C.border }]}
            onPress={onQuickMatch}
            activeOpacity={0.85}
        >
            <Text style={[styles.quickText, { color: C.text }]}>QUICK MATCH</Text>
        </TouchableOpacity>

        {/* Add Friends */}
        <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: C.primary }]}
            onPress={onAddFriends}
            activeOpacity={0.85}
        >
            <Ionicons name="person-add" size={18} color={C.liveText} />
            <Text style={[styles.addText, { color: C.liveText }]}>ADD{"\n"}FRIENDS</Text>
        </TouchableOpacity>

        {/* Camera */}
        <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: C.card, borderColor: C.border }]}
            activeOpacity={0.8}
        >
            <Ionicons name="camera-outline" size={22} color={C.text} />
        </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 10,
  },

  // Camera button — small square
  iconBtn: {
    width: 56,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  // Add Friends — neon pill, slightly taller
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    height: 50,
    borderRadius: 14,
  },
  addText: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.5,
    lineHeight: 17,
  },

  // Quick Match — dark pill, flex to fill remaining space
  quickBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  quickText: {
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1,
  },
});
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";

type Player = {
  id: string;
  username: string;
  avatar?: string;
};

type Props = {
  player: Player | null;
  onPress: () => void;
};

export default function PlayerSlot({ player, onPress }: Props) {
  const C = useThemeColors();

  if (!player) {
    // Empty slot - show + button
    return (
      <View style={styles.container}>
        <TouchableOpacity
          style={[styles.emptySlot, { borderColor: "rgba(255,255,255,0.2)" }]}
          onPress={onPress}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={32} color="rgba(255,255,255,0.3)" />
        </TouchableOpacity>
        <Text style={[styles.label, { color: C.textMuted }]}>INVITE</Text>
      </View>
    );
  }

  // Filled slot - show player
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.playerSlot, { borderColor: "#D4FF00" }]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {player.avatar ? (
          <Image source={{ uri: player.avatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatarPlaceholder, { backgroundColor: "#D4FF00" }]}>
            <Ionicons name="person" size={32} color="#000" />
          </View>
        )}
        <View style={[styles.removeIcon, { backgroundColor: "#D4FF00" }]}>
          <Ionicons name="close" size={14} color="#000" />
        </View>
      </TouchableOpacity>
      <Text style={[styles.username, { color: "#D4FF00" }]} numberOfLines={1}>
        {player.username}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: 80,
  },
  emptySlot: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  playerSlot: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    overflow: "hidden",
    position: "relative",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  avatarPlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  removeIcon: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 8,
    fontFamily: Fonts.bold,
  },
  username: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginTop: 8,
    fontFamily: Fonts.bold,
  },
});
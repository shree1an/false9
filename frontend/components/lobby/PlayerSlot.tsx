import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
 
const { width } = Dimensions.get("window");
 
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
    return (
      <View style={styles.container}>
        <TouchableOpacity
          style={[styles.emptySlot, { borderColor: "rgba(255, 255, 255, 0.8)" }]}
          onPress={onPress}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={18} color="rgb(255, 255, 255)" />
        </TouchableOpacity>
        <Text style={[styles.label, { color: C.textMuted }]}>INVITE</Text>
      </View>
    );
  }
 
return (
  <View style={styles.container}>
    {/* Outer wrapper: positions badge outside the circle */}
    <View style={styles.slotWrapper}>
      <TouchableOpacity
        style={[styles.playerSlot, { borderColor: "#d4ff001c" }]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {/* Inner clip: ensures avatar stays inside the circle */}
        <View style={styles.imageClip}>
          {player.avatar ? (
            <Image source={{ uri: player.avatar }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: "#D4FF00" }]}>
              <Ionicons name="person" size={12} color="#000" />
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* Badge sits outside playerSlot so it isn't clipped */}
      <View style={[styles.removeIcon, { backgroundColor: "#D4FF00" }]}>
        <Ionicons name="close" size={9} color="#000" />
      </View>
    </View>

    <Text style={[styles.username, { color: "#D4FF00" }]} numberOfLines={1}>
      {player.username}
    </Text>
  </View>
);
}
 
const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: 40,
  },
  emptySlot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  playerSlot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
  },
  imageClip: {
    width: "100%",
    height: "100%",
    borderRadius: 17,
    overflow: "hidden",
  },
  slotWrapper: {
    width: 40,
    height: 40,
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
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 6,
    fontFamily: Fonts.bold,
  },
  username: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginTop: 6,
    fontFamily: Fonts.bold,
  },
});
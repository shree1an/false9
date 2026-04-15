import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";

type Lobby = {
  id: string;
  name: string;
  gameMode: string;
  rank: string;
  currentPlayers: number;
  maxPlayers: number;
  status: "open" | "locked";
  hasGreenIndicator?: boolean;
};

type Props = {
  lobby: Lobby;
  onJoin: () => void;
  isJoined?: boolean;
};

export default function LobbyRoomCard({ lobby, onJoin, isJoined = false }: Props) {
  const C = useThemeColors();
  const isLocked = lobby.status === "locked";

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: C.card,
          borderColor: lobby.hasGreenIndicator ? "#D4FF00" : C.border,
          borderLeftWidth: lobby.hasGreenIndicator ? 4 : 1,
        },
      ]}
    >
      <View style={styles.info}>
        <Text style={[styles.name, { color: C.text }]}>{lobby.name}</Text>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Ionicons name="people-outline" size={14} color={C.textMuted} />
            <Text style={[styles.metaText, { color: C.textMuted }]}>{lobby.gameMode}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="trophy-outline" size={14} color={C.textMuted} />
            <Text style={[styles.metaText, { color: C.textMuted }]}>{lobby.rank}</Text>
          </View>
        </View>
      </View>

      <View style={styles.right}>
        <View style={styles.players}>
          <Text style={[styles.playerLabel, { color: C.textMuted }]}>PLAYERS</Text>
          <Text style={[styles.playerCount, { color: C.text }]}>
            {lobby.currentPlayers}/{lobby.maxPlayers}
          </Text>
        </View>

        {isLocked ? (
          <View style={[styles.lockedBtn, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
            <Text style={[styles.lockedText, { color: C.textMuted }]}>LOCKED</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.joinBtn, { backgroundColor: "#D4FF00" }]}
            onPress={onJoin}
            activeOpacity={0.8}
          >
            <Text style={[styles.joinText, { color: "#000" }]}>
              {isJoined ? "VIEW" : "JOIN"}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 8,
    fontFamily: Fonts.bold,
  },
  meta: {
    flexDirection: "row",
    gap: 16,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "600",
    fontFamily: Fonts.semibold,
  },
  right: {
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  players: {
    alignItems: "flex-end",
  },
  playerLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    fontFamily: Fonts.bold,
  },
  playerCount: {
    fontSize: 16,
    fontWeight: "900",
    marginTop: 2,
  },
  joinBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  joinText: {
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1,
  },
  lockedBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  lockedText: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1,
    fontFamily: Fonts.bold,
  },
});
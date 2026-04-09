import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import PlayerSlot from "./PlayerSlot";

type Player = {
  id: string;
  username: string;
  avatar?: string;
};

type Props = {
  teamName: string;
  players: (Player | null)[];
  teamIndex: number;
  onInvitePlayer: (teamIndex: number, slotIndex: number) => void;
  onRemovePlayer: (playerId: string) => void;
};

export default function TeamSection({
  teamName,
  players,
  teamIndex,
  onInvitePlayer,
  onRemovePlayer,
}: Props) {
  const C = useThemeColors();

  return (
    <View style={styles.container}>
      <Text style={[styles.teamName, { color: C.textMuted }]}>{teamName}</Text>
      <View style={styles.grid}>
        {players.map((player, index) => (
          <PlayerSlot
            key={index}
            player={player}
            onPress={() =>
              player
                ? onRemovePlayer(player.id)
                : onInvitePlayer(teamIndex, index)
            }
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  teamName: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 16,
    textAlign: "center",
    fontFamily: Fonts.bold,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "center",
  },
});
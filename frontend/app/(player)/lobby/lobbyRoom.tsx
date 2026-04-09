import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import TeamSection from "@/components/lobby/TeamSection";

type Player = {
  id: string;
  username: string;
  avatar?: string;
};

type Props = {
  lobbyName: string;
  teamAlphaPlayers: (Player | null)[];
  teamBravoPlayers: (Player | null)[];
  currentUser: Player;
  onInvitePlayer: (teamIndex: number, slotIndex: number) => void;
  onRemovePlayer: (playerId: string) => void;
  onStartMatchmaking: () => void;
  onLeaveLobby: () => void;
  isSearching: boolean;
};

export default function LobbyRoom({
  lobbyName,
  teamAlphaPlayers,
  teamBravoPlayers,
  currentUser,
  onInvitePlayer,
  onRemovePlayer,
  onStartMatchmaking,
  onLeaveLobby,
  isSearching,
}: Props) {
  const C = useThemeColors();

  return (
    <View style={[styles.container, { backgroundColor: "#0A0E1A" }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="football-outline" size={32} color="#D4FF00" />
          <Text style={[styles.title, { color: "#D4FF00" }]}>MATCHMAKING</Text>
        </View>
        <TouchableOpacity>
          <Ionicons name="settings-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Team Alpha */}
        <TeamSection
          teamName="TEAM ALPHA"
          players={teamAlphaPlayers}
          teamIndex={0}
          onInvitePlayer={onInvitePlayer}
          onRemovePlayer={onRemovePlayer}
        />

        {/* VS Divider */}
        <View style={styles.vsSection}>
          <Text style={[styles.vsText, { color: "#D4FF00" }]}>VS</Text>
        </View>

        {/* Searching Indicator */}
        {isSearching && (
          <View style={[styles.searchingBox, { backgroundColor: "rgba(212, 255, 0, 0.1)", borderColor: "#D4FF00" }]}>
            <Text style={[styles.searchingText, { color: "#D4FF00" }]}>SEARCHING FOR COMPETITION...</Text>
          </View>
        )}

        {/* Team Bravo */}
        <TeamSection
          teamName="TEAM BRAVO"
          players={teamBravoPlayers}
          teamIndex={1}
          onInvitePlayer={onInvitePlayer}
          onRemovePlayer={onRemovePlayer}
        />

        {/* Start Button */}
        <TouchableOpacity
          style={[styles.startBtn, { backgroundColor: "#D4FF00" }]}
          onPress={onStartMatchmaking}
          activeOpacity={0.85}
        >
          <Ionicons name="game-controller-outline" size={20} color="#000" />
          <Text style={[styles.startText, { color: "#000" }]}>START MATCHMAKING</Text>
        </TouchableOpacity>

        {/* Leave Lobby */}
        <TouchableOpacity style={styles.leaveBtn} onPress={onLeaveLobby}>
          <Ionicons name="exit-outline" size={18} color="#fff" />
          <Text style={[styles.leaveText, { color: "#fff" }]}>LEAVE LOBBY</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  vsSection: {
    alignItems: "center",
    marginVertical: 24,
  },
  vsText: {
    fontSize: 48,
    fontWeight: "900",
    fontStyle: "italic",
  },
  searchingBox: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    marginBottom: 24,
  },
  searchingText: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.2,
    fontFamily: Fonts.bold,
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 14,
    marginTop: 32,
  },
  startText: {
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  leaveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    paddingVertical: 12,
  },
  leaveText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1,
    fontFamily: Fonts.bold,
  },
});
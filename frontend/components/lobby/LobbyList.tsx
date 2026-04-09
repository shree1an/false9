import React from "react";
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import LobbyRoomCard from "./LobbyRoomCard";
import LobbyStats from "./LobbyStats";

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
  lobbies: Lobby[];
  onJoinLobby: (lobbyId: string) => void;
  onCreateLobby: () => void;
  onlineCount: number;
  queueCount: number;
  averageWait: string;
};

export default function LobbyList({
  lobbies,
  onJoinLobby,
  onCreateLobby,
  onlineCount,
  queueCount,
  averageWait,
}: Props) {
  const C = useThemeColors();
  const [search, setSearch] = React.useState("");

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: "#D4FF00" }]}>MATCHMAKING</Text>
        <TouchableOpacity>
          <Ionicons name="settings-outline" size={28} color={C.text} />
        </TouchableOpacity>
      </View>

      {/* Find Lobby Title */}
      <Text style={[styles.findTitle, { color: C.text }]}>FIND LOBBY</Text>

      {/* Search Bar */}
      <View style={styles.searchRow}>
        <View style={[styles.searchBox, { backgroundColor: C.card, borderColor: C.border }]}>
          <Ionicons name="search-outline" size={20} color={C.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="SEARCH ROOM NAME OR ID..."
            placeholderTextColor={C.textMuted}
            style={[styles.searchInput, { color: C.text, fontFamily: Fonts.medium }]}
          />
        </View>
        <TouchableOpacity style={[styles.filterBtn, { backgroundColor: C.card, borderColor: C.border }]}>
          <Ionicons name="options-outline" size={24} color={C.text} />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <LobbyStats
        onlineCount={onlineCount}
        queueCount={queueCount}
        averageWait={averageWait}
      />

      {/* Lobby Cards */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lobbyList}
      >
        {lobbies.map((lobby) => (
          <LobbyRoomCard
            key={lobby.id}
            lobby={lobby}
            onJoin={() => onJoinLobby(lobby.id)}
          />
        ))}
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
    paddingBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  findTitle: {
    fontSize: 32,
    fontWeight: "900",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  filterBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  lobbyList: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
});
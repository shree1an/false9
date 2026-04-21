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
  isPrivate?: boolean;
  joinCode?: string | null;
  currentPlayerIds?: number[];
  slotStartTime?: string | null;
  slotEndTime?: string | null;
  courtName?: string | null;
  arenaName?: string | null;
  arenaLocation?: string | null;
  bookingDate?: string | null;
};

type Props = {
  hostedLobbies: Lobby[];
  joinedLobbies?: Lobby[];
  publicLobbies: Lobby[];
  onJoinLobby: (lobbyId: string) => void;
  onJoinByCode: (code: string) => void;
  onCreateLobby: () => void;
  onlineCount: number;
  queueCount: number;
  averageWait: string;
  userId?: number;
};

export default function LobbyList({
  hostedLobbies,
  joinedLobbies = [],
  publicLobbies,
  onJoinLobby,
  onJoinByCode,
  onCreateLobby,
  onlineCount,
  queueCount,
  averageWait,
  userId,
}: Props) {
  const C = useThemeColors();
  const [search, setSearch] = React.useState("");
  const [joinCode, setJoinCode] = React.useState("");

  const filteredHosted = hostedLobbies.filter((l) =>
    l.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredJoined = joinedLobbies.filter((l) =>
    l.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredPublic = publicLobbies.filter((l) =>
    l.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: "#D4FF00" }]}>MATCHMAKING</Text>
        <TouchableOpacity>
          <Ionicons name="settings-outline" size={28} color={C.text} />
        </TouchableOpacity>
      </View>

      {/* Find Lobby Title */}
      <Text style={[styles.findTitle, { color: C.text }]}>FIND LOBBY</Text>

      {/* Join by Code */}
      <View style={styles.searchRow}>
        <View style={[styles.searchBox, { backgroundColor: C.card, borderColor: C.border }]}>
          <Ionicons name="key-outline" size={20} color={C.textMuted} />
          <TextInput
            value={joinCode}
            onChangeText={setJoinCode}
            placeholder="ENTER PRIVATE CODE..."
            placeholderTextColor={C.textMuted}
            style={[styles.searchInput, { color: C.text, fontFamily: Fonts.medium }]}
            autoCapitalize="characters"
          />
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, { backgroundColor: joinCode.trim() ? "#D4FF00" : C.card, borderColor: joinCode.trim() ? "#D4FF00" : C.border }]}
          onPress={() => {
            if (joinCode.trim()) {
              onJoinByCode(joinCode.trim());
              setJoinCode("");
            }
          }}
        >
          <Ionicons name="arrow-forward" size={24} color={joinCode.trim() ? "#000" : C.textMuted} />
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
        {/* Your Hosted Matches */}
        {filteredHosted.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: C.textMuted }]}>YOUR MATCHES</Text>
            {filteredHosted.map((lobby) => (
              <LobbyRoomCard
                key={lobby.id}
                lobby={lobby}
                onJoin={() => onJoinLobby(lobby.id)}
                isJoined={false}
              />
            ))}
          </>
        )}

        {/* Joined Matches */}
        {filteredJoined.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: C.textMuted }]}>JOINED MATCHES</Text>
            {filteredJoined.map((lobby) => (
              <LobbyRoomCard
                key={lobby.id}
                lobby={lobby}
                onJoin={() => onJoinLobby(lobby.id)}
                isJoined={true}
              />
            ))}
          </>
        )}

        {/* Public Lobbies */}
        <Text style={[styles.sectionTitle, { color: C.textMuted }]}>
          PUBLIC LOBBIES
        </Text>
        {filteredPublic.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="football-outline" size={40} color={C.textMuted} />
            <Text style={[styles.emptyText, { color: C.textMuted }]}>No open lobbies found</Text>
          </View>
        ) : (
          filteredPublic.map((lobby) => (
            <LobbyRoomCard
              key={lobby.id}
              lobby={lobby}
              onJoin={() => onJoinLobby(lobby.id)}
              isJoined={false}
            />
          ))
        )}

        {/* Create New Match Button */}
        <TouchableOpacity
          style={[styles.createBtn, { borderColor: "#D4FF00" }]}
          onPress={onCreateLobby}
        >
          <Ionicons name="add-circle-outline" size={22} color="#D4FF00" />
          <Text style={[styles.createBtnText, { color: "#D4FF00" }]}>CREATE NEW MATCH</Text>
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
    marginBottom: 12,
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
    paddingTop: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 10,
    marginTop: 8,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: "600",
  },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 20,
  },
  createBtnText: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 1,
  },
});
import React, { useState } from "react";
import { Alert } from "react-native";
import LobbyList from "@/components/lobby/LobbyList";
import FutsalField from "./FutsalField";

type Player = {
  id: string;
  username: string;
  avatar?: string;
};

const LOBBIES = [
  {
    id: "1",
    name: "Greenfield Turf A",
    gameMode: "5V5",
    rank: "SILVER+",
    currentPlayers: 6,
    maxPlayers: 10,
    status: "open" as const,
    hasGreenIndicator: true,
  },
  {
    id: "2",
    name: "Pro Stadium - East Wing",
    gameMode: "7V7",
    rank: "GOLD I",
    currentPlayers: 13,
    maxPlayers: 14,
    status: "open" as const,
    hasGreenIndicator: true,
  },
  {
    id: "3",
    name: "Midnight Street Cage",
    gameMode: "3V3",
    rank: "UNRANKED",
    currentPlayers: 2,
    maxPlayers: 6,
    status: "locked" as const,
  },
  {
    id: "4",
    name: "The Underground Arena",
    gameMode: "5V5",
    rank: "SILVER+",
    currentPlayers: 8,
    maxPlayers: 10,
    status: "open" as const,
    hasGreenIndicator: true,
  },
];

const CURRENT_USER: Player = {
  id: "user1",
  username: "STRIKER_07",
  avatar: undefined,
};

const EMPTY_TEAM: (Player | null)[] = [null, null, null, null, null];

export default function LobbyScreen() {
  const [currentView, setCurrentView] = useState<"list" | "room">("list");
  const [isSearching, setIsSearching] = useState(false);
  const [teamAlphaPlayers, setTeamAlphaPlayers] = useState<(Player | null)[]>([
    CURRENT_USER,
    ...EMPTY_TEAM.slice(1),
  ]);
  const [teamBravoPlayers, setTeamBravoPlayers] = useState<(Player | null)[]>([...EMPTY_TEAM]);

  const handleJoinLobby = (lobbyId: string) => {
    console.log("Joining lobby:", lobbyId);
    setCurrentView("room");
  };

  const handleCreateLobby = () => {
    Alert.alert("Create Lobby", "Feature coming soon!");
  };

  const handleInvitePlayer = (teamIndex: number, slotIndex: number) => {
    Alert.alert("Invite Player", `Team ${teamIndex}, Slot ${slotIndex}`);
  };

  const handleRemovePlayer = (playerId: string) => {
    Alert.alert("Remove Player", `Player ${playerId}`);
  };

  const handleStartMatchmaking = () => {
    setIsSearching(true);
    setTimeout(() => setIsSearching(false), 3000);
  };

  const handleLeaveLobby = () => {
    Alert.alert("Leave Lobby", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Leave", style: "destructive", onPress: () => setCurrentView("list") },
    ]);
  };

  if (currentView === "room") {
    return (
      <FutsalField
        lobbyName="Greenfield Turf A"
        teamAlphaPlayers={teamAlphaPlayers}
        teamBravoPlayers={teamBravoPlayers}
        currentUser={CURRENT_USER}
        onInvitePlayer={handleInvitePlayer}
        onRemovePlayer={handleRemovePlayer}
        onStartMatchmaking={handleStartMatchmaking}
        onLeaveLobby={handleLeaveLobby}
        isSearching={isSearching}
      />
    );
  }

  return (
    <LobbyList
      lobbies={LOBBIES}
      onJoinLobby={handleJoinLobby}
      onCreateLobby={handleCreateLobby}
      onlineCount={12402}
      queueCount={1694}
      averageWait="0:45"
    />
  );
}
import React, { useState, useEffect, useCallback, useContext } from "react";
import { Alert, ActivityIndicator, View } from "react-native";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthContext } from "@/context/AuthContext";
import LobbyList from "@/components/lobby/LobbyList";
import FutsalField from "./FutsalField";
import { matchAPI, Match, MatchPlayer } from "@/api/match.api";

type Player = {
  id: string;
  username: string;
  avatar?: string;
};

function mapMatchPlayerToPlayer(mp: MatchPlayer): Player {
  return {
    id: mp.userId.toString(),
    username: mp.userName,
    avatar: mp.profileImage ?? undefined,
  };
}

function buildTeamSlots(
  players: MatchPlayer[],
  team: "ALPHA" | "BRAVO",
  maxPerTeam: number
): (Player | null)[] {
  const slots: (Player | null)[] = Array(maxPerTeam).fill(null);
  players
    .filter((p) => p.team === team)
    .forEach((p) => {
      if (p.position < maxPerTeam) {
        slots[p.position] = mapMatchPlayerToPlayer(p);
      }
    });
  return slots;
}

function mapMatchToLobby(match: Match) {
  return {
    id: match.matchId.toString(),
    name: match.hostName ? `${match.hostName}'s Match` : `Match #${match.matchId}`,
    gameMode: `${match.maxPlayers / 2}V${match.maxPlayers / 2}`,
    rank: match.status === "CONFIRMED" ? "CONFIRMED" : "PENDING",
    currentPlayers: match.currentPlayers,
    maxPlayers: match.maxPlayers,
    status:
      match.status === "WAITING" || match.status === "FULL"
        ? ("open" as const)
        : ("locked" as const),
    hasGreenIndicator: match.status === "WAITING",
    isPrivate: match.isPrivate,
    joinCode: match.joinCode,
    currentPlayerIds: match.players.map((p) => p.userId),
    slotStartTime: match.slot?.startTime ?? null,
    slotEndTime: match.slot?.endTime ?? null,
    courtName: match.slot?.courtName ?? null,
    arenaName: match.slot?.arenaName ?? null,
    arenaLocation: match.slot?.location ?? null,
    bookingDate: match.slot?.bookingDate ?? null,  // ← add this
  };
}

export default function LobbyScreen() {
  const { user } = useContext(AuthContext);

  const currentUser: Player | null = user
    ? { id: user.id.toString(), username: user.email, avatar: undefined }
    : null;

  const [currentView, setCurrentView]           = useState<"list" | "room">("list");
  const [hostedMatches, setHostedMatches]       = useState<Match[]>([]);
  const [publicMatches, setPublicMatches]       = useState<Match[]>([]);
  const [joinedMatches, setJoinedMatches]       = useState<Match[]>([]);
  const [activeMatch, setActiveMatch]           = useState<Match | null>(null);
  const [isSearching, setIsSearching]           = useState(false);
  const [loading, setLoading]                   = useState(true);
  const [teamAlphaPlayers, setTeamAlphaPlayers] = useState<(Player | null)[]>([]);
  const [teamBravoPlayers, setTeamBravoPlayers] = useState<(Player | null)[]>([]);
  const [playerToken, setPlayerToken]           = useState<string | null>(null);

  // Get player token from AsyncStorage
  useEffect(() => {
    const getToken = async () => {
      const token = await AsyncStorage.getItem("token");
      setPlayerToken(token);
    };
    getToken();
  }, []);

  // ─── Load matches ─────────────────────────────────────────────────────────────

  const loadMatches = async () => {
    try {
      setLoading(true);
      const { hostedByMe, publicLobbies } = await matchAPI.getMatchesSeparated();

      const hosted: Match[] = [];
      const joined: Match[] = [];

      // Filter out CANCELLED and COMPLETED from hosted/joined
      hostedByMe
        .filter((match) => match.status !== "CANCELLED" && match.status !== "COMPLETED")
        .forEach((match) => {
          if (match.hostId === user?.id) {
            hosted.push(match);
          } else {
            joined.push(match);  // joined but not hosted
          }
        });

      // Filter public lobbies — exclude CANCELLED, COMPLETED, and matches user already hosts/joined
      const hostedAndJoinedIds = new Set([
        ...hosted.map((m) => m.matchId),
        ...joined.map((m) => m.matchId),
      ]);

      setHostedMatches(hosted);
      setJoinedMatches(joined);
      setPublicMatches(
        publicLobbies.filter(
          (m) =>
            (m.status === "WAITING" || m.status === "FULL") &&
            !hostedAndJoinedIds.has(m.matchId)  // ← don't show in public if already in hosted/joined
        )
      );
    } catch (e: any) {
      setHostedMatches([]);
      setJoinedMatches([]);
      setPublicMatches([]);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadMatches();
    }, [])
  );

  // ─── Sync team slots when activeMatch changes ─────────────────────────────────

  useEffect(() => {
    if (!activeMatch) return;
    const maxPerTeam = activeMatch.maxPlayers / 2;
    setTeamAlphaPlayers(buildTeamSlots(activeMatch.players, "ALPHA", maxPerTeam));
    setTeamBravoPlayers(buildTeamSlots(activeMatch.players, "BRAVO", maxPerTeam));
  }, [activeMatch]);

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const handleJoinLobby = async (lobbyId: string) => {
    try {
      // Look in both hosted and public matches
      const allMatches = [...hostedMatches, ...publicMatches];
      const match = allMatches.find((m) => m.matchId.toString() === lobbyId);
      
      if (!match) {
        Alert.alert("Error", "Match not found");
        return;
      }

      // Check if user is already in the match (hosted or already joined)
      const userAlreadyInMatch = match.players.some((p) => p.userId === user?.id);

      if (userAlreadyInMatch) {
        // Just view the match
        setActiveMatch(match);
        setCurrentView("room");
        return;
      }

      // User is not in the match, attempt to join
      const maxPerTeam = match.maxPlayers / 2;
      const takenAlpha = match.players.filter((p) => p.team === "ALPHA").map((p) => p.position);
      const takenBravo = match.players.filter((p) => p.team === "BRAVO").map((p) => p.position);

      let team: "ALPHA" | "BRAVO" = "ALPHA";
      let position = 0;

      const openAlpha = Array.from({ length: maxPerTeam }, (_, i) => i).find(
        (i) => !takenAlpha.includes(i)
      );

      if (openAlpha !== undefined) {
        team = "ALPHA";
        position = openAlpha;
      } else {
        const openBravo = Array.from({ length: maxPerTeam }, (_, i) => i).find(
          (i) => !takenBravo.includes(i)
        );
        if (openBravo !== undefined) {
          team = "BRAVO";
          position = openBravo;
        } else {
          Alert.alert("Match Full", "No open slots available.");
          return;
        }
      }

      const updated = await matchAPI.joinMatch(match.matchId, { team, position });
      setActiveMatch(updated);
      setCurrentView("room");
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.message ?? "Failed to join match");
    }
  };

  const handleJoinByCode = async (code: string) => {
    try {
      const updated = await matchAPI.joinMatchByCode(code, { team: "ALPHA", position: 0 });
      setActiveMatch(updated);
      setCurrentView("room");
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.message ?? "Invalid code");
    }
  };

  const handleCreateLobby = async () => {
    try {
      const created = await matchAPI.createMatch({
        maxPlayers: 10,
        isPrivate: false,
        isSquadMatch: false,
      });
      setActiveMatch(created);
      setCurrentView("room");
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.message ?? "Failed to create match");
    }
  };

  const handleSwapPosition = async (fromTeam: number, fromPosition: number, toTeam: number, toPosition: number) => {
    try {
      if (!activeMatch) return;

      // For now, just update local state
      // In a real app, this would be handled by WebSocket receiving the update from backend
      const newAlpha = [...teamAlphaPlayers];
      const newBravo = [...teamBravoPlayers];

      const fromArray = fromTeam === 0 ? newAlpha : newBravo;
      const toArray = toTeam === 0 ? newAlpha : newBravo;

      const tempPlayer = fromArray[fromPosition];
      fromArray[fromPosition] = toArray[toPosition];
      toArray[toPosition] = tempPlayer;

      setTeamAlphaPlayers(newAlpha);
      setTeamBravoPlayers(newBravo);
    } catch (error) {
      console.error("Swap position error:", error);
      Alert.alert("Error", "Failed to swap positions");
    }
  };

  const handlePositionSwapReceived = (data: any) => {
    // Update player positions when WebSocket receives a swap from another player
    const { fromTeam, fromPosition, toTeam, toPosition } = data;
    handleSwapPosition(fromTeam, fromPosition, toTeam, toPosition);
  };

  const handlePlayerJoined = async (data: any) => {
    // Refresh match data when a player joins
    if (!activeMatch) return;
    try {
      const updated = await matchAPI.getMatch(activeMatch.matchId);
      setActiveMatch(updated);
    } catch (e) {
      // Silent fail
    }
  };

  const handlePlayerLeft = async (data: any) => {
    // Refresh match data when a player leaves
    if (!activeMatch) return;
    try {
      const updated = await matchAPI.getMatch(activeMatch.matchId);
      setActiveMatch(updated);
    } catch (e) {
      // Silent fail
    }
  };

  const handleInvitePlayer = (teamIndex: number, slotIndex: number) => {
    Alert.alert("Invite Player", "Feature coming soon", [
      { text: "OK", style: "default" },
    ]);
  };

  const handleRemovePlayer = async (playerId: string) => {
    if (!activeMatch) return;
    Alert.alert("Remove Player", "Remove this player?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            const updated = await matchAPI.leaveMatch(activeMatch.matchId);
            setActiveMatch(updated);
          } catch (e: any) {
            Alert.alert("Error", e.response?.data?.message ?? "Failed to remove player");
          }
        },
      },
    ]);
  };

  const handleStartMatchmaking = () => {
    setIsSearching(true);
    setTimeout(() => setIsSearching(false), 3000);
  };

  const handleLeaveLobby = () => {
    Alert.alert("Leave Match", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Leave",
        style: "destructive",
        onPress: async () => {
          try {
            if (activeMatch) await matchAPI.leaveMatch(activeMatch.matchId);
            setActiveMatch(null);
            setCurrentView("list");
            loadMatches();
          } catch (e: any) {
            Alert.alert("Error", e.response?.data?.message ?? "Failed to leave match");
          }
        },
      },
    ]);
  };

  // ─── Render ──────────────────────────────────────────────────────────────────

  if (loading || !currentUser) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (currentView === "room" && activeMatch) {
    return (
      <FutsalField
        lobbyName={
          activeMatch.hostName
            ? `${activeMatch.hostName}'s Match`
            : `Match #${activeMatch.matchId}`
        }
        teamAlphaPlayers={teamAlphaPlayers}
        teamBravoPlayers={teamBravoPlayers}
        currentUser={currentUser}
        onInvitePlayer={handleInvitePlayer}
        onRemovePlayer={handleRemovePlayer}
        onStartMatchmaking={handleStartMatchmaking}
        onLeaveLobby={handleLeaveLobby}
        isSearching={isSearching}
        matchId={activeMatch.matchId}
        playerToken={playerToken ?? undefined}
        onPositionSwapReceived={handlePositionSwapReceived}
        onSwapPosition={handleSwapPosition}
        onPlayerJoined={handlePlayerJoined}
        onPlayerLeft={handlePlayerLeft}
        roomCode={activeMatch.joinCode ?? undefined}
      />
    );
  }

  const allMatches = [...hostedMatches, ...joinedMatches, ...publicMatches];

  return (
    <LobbyList
      hostedLobbies={hostedMatches.map(mapMatchToLobby)}
      joinedLobbies={joinedMatches.map(mapMatchToLobby)}
      publicLobbies={publicMatches.map(mapMatchToLobby)}
      onJoinLobby={handleJoinLobby}
      onJoinByCode={handleJoinByCode}
      onCreateLobby={handleCreateLobby}
      onlineCount={allMatches.reduce((acc, m) => acc + m.currentPlayers, 0)}
      queueCount={publicMatches.filter((m) => m.status === "WAITING").length}
      averageWait="0:45"
      userId={user?.id}
    />
  );
}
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
  lobby: Lobby;
  onJoin: () => void;
  isJoined?: boolean;
};

export default function LobbyRoomCard({ lobby, onJoin, isJoined = false }: Props) {
  const C = useThemeColors();
  const isLocked = lobby.status === "locked";

  const formatTime = (time: string) => {
    if (time.includes("T")) {
      return new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    return time.slice(0, 5); // "HH:mm:ss" → "HH:mm"
  };

  const hasSlotInfo = lobby.slotStartTime || lobby.arenaName;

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
      {/* Top row: info + players/join */}
      <View style={styles.topRow}>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: C.text }]}>{lobby.name}</Text>
            {lobby.isPrivate && (
              <View style={[styles.privateBadge, { backgroundColor: C.cardAlt }]}>
                <Ionicons name="lock-closed" size={10} color={C.textMuted} />
                <Text style={[styles.privateBadgeText, { color: C.textMuted }]}>PRIVATE</Text>
              </View>
            )}
          </View>
          <View style={styles.meta}>
            <View style={styles.metaItem}>
              <Ionicons name="people-outline" size={14} color={C.textMuted} />
              <Text style={[styles.metaText, { color: C.textMuted }]}>{lobby.gameMode}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="clipboard-outline" size={14} color={C.textMuted} />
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
                {isJoined ? "JOINED" : "JOIN"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Slot / Arena info row */}
      {hasSlotInfo && (
        <View style={[styles.slotRow, { borderTopColor: C.border }]}>
          {lobby.bookingDate && (
            <View style={styles.slotItem}>
              <Ionicons name="calendar-outline" size={13} color={C.primary} />
              <Text style={[styles.slotText, { color: C.text }]}>
                {new Date(lobby.bookingDate).toLocaleDateString([], {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </Text>
            </View>
          )}
          {lobby.slotStartTime && lobby.slotEndTime && (
            <View style={styles.slotItem}>
              <Ionicons name="time-outline" size={13} color={C.primary} />
              <Text style={[styles.slotText, { color: C.text }]}>
                {formatTime(lobby.slotStartTime)} – {formatTime(lobby.slotEndTime)}
              </Text>
            </View>
          )}
          {lobby.courtName && (
            <View style={styles.slotItem}>
              <Ionicons name="grid-outline" size={13} color={C.primary} />
              <Text style={[styles.slotText, { color: C.text }]}>{lobby.courtName}</Text>
            </View>
          )}
          {lobby.arenaName && (
            <View style={styles.slotItem}>
              <Ionicons name="business-outline" size={13} color={C.primary} />
              <Text style={[styles.slotText, { color: C.text }]}>{lobby.arenaName}</Text>
            </View>
          )}
          {lobby.arenaLocation && (
            <View style={styles.slotItem}>
              <Ionicons name="location-outline" size={13} color={C.primary} />
              <Text style={[styles.slotText, { color: C.textMuted }]}>{lobby.arenaLocation}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  topRow: {
    flexDirection: "row",
    padding: 16,
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
    flexWrap: "wrap",
  },
  name: {
    fontSize: 17,
    fontWeight: "800",
    fontFamily: Fonts.bold,
  },
  privateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  privateBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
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

  // Slot info
  slotRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  slotItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  slotText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
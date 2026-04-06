import React, { useEffect, useState } from "react";
import {
  View, Text, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import { getTopSquads, joinSquad } from "@/api/squad.api";

interface Squad {
  id: string;
  squadName: string;
  squadLogo: string;
  members: number;
  maxMembers: number;
  location?: string;
}

// Map squadLogo string → Ionicon name
const LOGO_ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  sword:  "flash-outline",
  shield: "shield-outline",
  trophy: "trophy-outline",
  bolt:   "thunderstorm-outline",
  fire:   "flame-outline",
  skull:  "skull-outline",
  eagle:  "navigate-outline",
  dragon: "fish-outline",
  moon:   "moon-outline",
  star:   "star-outline",
};

function SquadIcon({ logo, color }: { logo: string; color: string }) {
  const iconName = LOGO_ICON_MAP[logo] ?? "shield-outline";
  return <Ionicons name={iconName} size={20} color={color} />;
}

// Rank medal colors for top 3
const RANK_COLORS: Record<number, string> = {
  1: "#FFD700",
  2: "#C0C0C0",
  3: "#CD7F32",
};

interface Props {
  onJoined: () => void;
}

export default function SquadLeaderboard({ onJoined }: Props) {
  const C = useThemeColors();
  const [squads, setSquads] = useState<Squad[]>([]);
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const maxMembers = 15;

  useEffect(() => {
    const fetchTop = async () => {
      try {
        const res = await getTopSquads();
        setSquads(res.data?.slice(0, 10) || []);
      } catch (err: any) {
        console.log("Failed to fetch top squads:", err?.response?.data?.message || err);
      } finally {
        setLoading(false);
      }
    };
    fetchTop();
  }, []);

  const handleJoin = async (squad: Squad) => {
    try {
      setJoiningId(squad.id);
      await joinSquad(squad.id);
      Alert.alert("Success", `You joined ${squad.squadName}!`);
      onJoined();
    } catch (err: any) {
      Alert.alert("Error", err?.response?.data?.message || "Failed to join squad");
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <View style={styles.container}>
      {/* Section header */}
      <View style={styles.sectionHeader}>
        <Ionicons name="trophy-outline" size={14} color={C.primary} />
        <Text style={[styles.sectionTitle, { color: C.primary, fontFamily: Fonts.bold }]}>
          TOP SQUADS
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={C.primary} />
        </View>
      ) : squads.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="search-outline" size={28} color={C.textMuted} />
          <Text style={[styles.emptyText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
            No squads available
          </Text>
        </View>
      ) : (
        squads.map((squad, index) => {
          const rank      = index + 1;
          const isFull    = squad.members >= maxMembers;
          const isJoining = joiningId === squad.id;
          const rankColor = RANK_COLORS[rank] ?? C.textMuted;

          return (
            <View
              key={squad.id}
              style={[styles.row, { backgroundColor: C.card, borderColor: C.border }]}
            >
              {/* Rank */}
              <Text style={[styles.rank, { color: rankColor, fontFamily: Fonts.bold }]}>
                {rank <= 3
                  ? <Ionicons name="trophy" size={21} color={rankColor} />
                  : `#${rank}`}
              </Text>

              {/* Logo badge */}
              <View style={[styles.logoBadge, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
                <SquadIcon logo={squad.squadLogo} color={C.primary} />
              </View>

              {/* Info */}
              <View style={styles.info}>
                <Text style={[styles.squadName, { color: C.text, fontFamily: Fonts.bold }]} numberOfLines={1}>
                  {squad.squadName}
                </Text>
                <View style={styles.meta}>
                  <Ionicons name="people-outline" size={11} color={C.textMuted} />
                  <Text style={[styles.metaText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                    {squad.members}/{maxMembers}
                  </Text>
                  {squad.location ? (
                    <>
                      <Ionicons name="location-outline" size={11} color={C.textMuted} style={{ marginLeft: 6 }} />
                      <Text style={[styles.metaText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                        {squad.location}
                      </Text>
                    </>
                  ) : null}
                </View>
              </View>

              {/* Join button */}
              <TouchableOpacity
                style={[
                  styles.joinBtn,
                  { backgroundColor: isFull ? C.cardAlt : C.primary, opacity: isFull ? 0.5 : 1 },
                ]}
                onPress={() => !isFull && handleJoin(squad)}
                disabled={isFull || isJoining}
                activeOpacity={0.8}
              >
                {isJoining ? (
                  <ActivityIndicator size="small" color={C.liveText} />
                ) : (
                  <Text style={[styles.joinBtnText, { color: isFull ? C.textMuted : C.liveText, fontFamily: Fonts.bold }]}>
                    {isFull ? "FULL" : "JOIN"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 1.5,
  },
  loadingWrap: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyWrap: {
    paddingVertical: 40,
    alignItems: "center",
    gap: 10,
  },
  emptyText: { fontSize: 14 },

  // Row
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  rank: {
    width: 28,
    fontSize: 13,
    textAlign: "center",
  },
  logoBadge: {
    width: 44, height: 44, borderRadius: 13,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1,
  },
  info: { flex: 1 },
  squadName: { fontSize: 14, marginBottom: 3 },
  meta: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 11 },
  joinBtn: {
    borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8,
    minWidth: 56, alignItems: "center",
  },
  joinBtnText: { fontSize: 12, letterSpacing: 0.8 },
});
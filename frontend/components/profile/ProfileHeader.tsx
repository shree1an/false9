import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { UserProfile } from "@/app/(player)/profile/index";

type Props = { user: UserProfile };

export default function ProfileHeader({ user }: Props) {
  const C = useThemeColors();

  return (
    <View style={[styles.card]}>

      {/* Avatar */}
      <View style={styles.avatarWrap}>
        <View style={[styles.avatarRing, { borderColor: C.primary }]}>
          <View style={[styles.avatarInner, { backgroundColor: C.card }]}>
            {user.profileImage ? (
              <Image
                source={{ uri: user.profileImage }}
                style={{ width: "100%", height: "100%" }}
              />
            ) : (
              <Ionicons name="person" size={48} color={C.textMuted} />
            )}
          </View>
        </View>
      </View>

      {/* Name + position */}
      <Text style={[styles.username, { color: C.text }]}>{user.userName}</Text>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { borderColor: C.border, backgroundColor: C.card }]}>
          <Text style={[styles.statValue, { color: C.primary }]}>{user.matchesPlayed}</Text>
          <Text style={[styles.statLabel, { color: C.textMuted }]}>Matches Played</Text>
        </View>
        <View style={[styles.statCard, { borderColor: C.border, backgroundColor: C.card }]}>
          <Text style={[styles.statValue, { color: C.primary }]}>{user.rankingPoints}</Text>
          <Text style={[styles.statLabel, { color: C.textMuted }]}>Ranking Points</Text>
        </View>
      </View>

      {/* Position pills */}
      {user.position.length > 0 && (
        <View style={styles.positionRow}>
          {user.position.map((p) => (
            <View key={p} style={[styles.positionPill, { borderColor: C.primary }]}>
              <Text style={[styles.positionText, { color: C.primary }]}>{p}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    marginBottom: 14,
  },
  avatarWrap: { 
    alignItems: "center", 
    marginBottom: 12 
  },
  avatarRing: {
    width: 110, 
    height: 110, 
    borderRadius: 55,
    borderWidth: 3, 
    alignItems: "center", 
    justifyContent: "center",
  },
  avatarInner: {
    width: 100, 
    height: 100, 
    borderRadius: 50,
    alignItems: "center", 
    justifyContent: "center", 
    overflow: "hidden",
  },
  username: {
    fontSize: 28, fontWeight: "800",
    textAlign: "center", marginTop: 8, marginBottom: 10,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  statLabel: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: "600",
  },
  role: {
    fontSize: 12, fontWeight: "700", letterSpacing: 2,
    textAlign: "center", marginTop: 4, marginBottom: 16,
  },
    positionRow: {
    flexDirection: "row", justifyContent: "center",
    flexWrap: "wrap", gap: 8, marginBottom: 10,
  },
  positionPill: {
    paddingHorizontal: 14, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1.5,
  },
  positionText: { fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  xpRow: {
    flexDirection: "row", justifyContent: "space-between", marginBottom: 6,
  },
});
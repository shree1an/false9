import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import { leaveSquad } from "@/api/squad.api";

interface Member {
  userId: number;
  userName: string;
  role: string;
  position: string[];
}

interface Props {
  members: Member[];
  onLeft?: () => void;
}

export default function SquadMembersList({ members, onLeft }: Props) {
  const C = useThemeColors();

  const handleLeave = () => {
    Alert.alert(
      "Leave Squad",
      "Are you sure you want to leave this squad?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: async () => {
            try {
              await leaveSquad();
              onLeft?.();
            } catch (err: any) {
              Alert.alert("Error", err?.response?.data?.message || "Failed to leave squad");
            }
          },
        },
      ]
    );
  };

  if (!members || members.length === 0) {
    return <Text style={{ color: C.text }}>No squad members</Text>;
  }

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={[styles.header, { color: C.text, fontFamily: Fonts.bold }]}>
          SQUAD MEMBERS
        </Text>
        <TouchableOpacity
          style={styles.leaveBtn}
          onPress={handleLeave}
          activeOpacity={0.8}
        >
          <Ionicons name="exit-outline" size={14} color="#f5f5f5" />
          <Text style={[styles.leaveBtnText, { fontFamily: Fonts.bold }]}>
            LEAVE
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {members.map((m) => (
          <View
            key={m.userId}
            style={[styles.memberCard, { backgroundColor: C.card, borderColor: C.border }]}
          >
            <View>
              <Text style={[styles.userName, { color: C.text, fontFamily: Fonts.bold }]}>
                {m.userName}
              </Text>
              <Text style={[styles.userRole, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                {m.role}
              </Text>
            </View>
            <Text style={[styles.position, { color: C.primary, fontFamily: Fonts.bold }]}>
              {m.position?.join(", ")}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  header: { fontSize: 18 },
  leaveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#ff0000a9",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ef444440",
  },
  leaveBtnText: {
    color: "#ffffff",
    fontSize: 12,
    letterSpacing: 0.8,
  },
  list: { maxHeight: 300 },
  memberCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  userName: { fontSize: 16 },
  userRole: { fontSize: 12, marginTop: 2 },
  position: { fontSize: 16 },
});
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { matchAPI } from "@/api/match.api";
import MatchMenuSection from "@/components/match/MatchMenuSection";
import SquadMatchmakingSection from "@/components/match/SquadMatchmaking";
import SquadCard, { Squad } from "@/components/match/SquadCard";
import FindSquadButton from "@/components/match/FindSquadButton";
import CourtSelectModal from "./CourtSelectModal";

const SQUADS: Squad[] = [
  {
    id: 1,
    name: "APEX STRIKE",
    region: "REGION: EU WEST",
    skillRating: 2850,
    members: 4,
    maxMembers: 5,
    avatars: 4,
    action: "CHALLENGE",
  },
  {
    id: 2,
    name: "NEON VORTEX",
    region: "REGION: NA EAST",
    skillRating: 3120,
    members: 2,
    maxMembers: 5,
    avatars: 2,
    action: "JOIN SQUAD",
  },
  {
    id: 3,
    name: "GHOST NINE",
    region: "REGION: ASIA",
    skillRating: 2400,
    members: 4,
    maxMembers: 5,
    avatars: 4,
    action: "CHALLENGE",
  },
];

export default function MatchScreen() {
  const colors = useThemeColors();

  const handleEnterCode = async (code: string) => {
    if (!code.trim()) {
      Alert.alert("Error", "Please enter a valid access code");
      return;
    }

    try {
      // Call API to join match by code
      await matchAPI.joinMatchByCode(code.toUpperCase(), { team: "ALPHA", position: 0 });
      // Navigate to LobbyScreen
      router.push("/match/LobbyScreen");
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.message ?? "Failed to join lobby with this code");
      console.error("Join by code error:", e);
    }
  };

  const handleFindGame = () => {
    router.push("/match/LobbyScreen");
  };

  const handleFindSquad = () => {
    console.log("Find squad pressed");
  };

  const handleSquadAction = (squad: Squad) => {
    console.log(`${squad.action} pressed for`, squad.name);
  };

  const [courtModalVisible, setCourtModalVisible] = useState(false);

  const handleCreateGame = () => setCourtModalVisible(true);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={[styles.logo, { borderColor: colors.primary }]}>
            <Ionicons name="game-controller" size={20} color={colors.primary} />
          </View>
        </View>
        <Text style={[styles.headerTitle, { color: colors.primary, fontFamily: Fonts.bold }]}>
          KICK OFF
        </Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <MatchMenuSection
          onCreateGame={handleCreateGame}
          onEnterCode={handleEnterCode}
          onFindGame={handleFindGame}
        />

        <SquadMatchmakingSection />

        <FindSquadButton onPress={handleFindSquad} />

        {SQUADS.map((squad) => (
          <SquadCard key={squad.id} squad={squad} onAction={handleSquadAction} />
        ))}
      </ScrollView>

      <CourtSelectModal
        visible={courtModalVisible}
        onClose={() => setCourtModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  logoContainer: {
    width: 40,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 2,
  },
  settingsButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    paddingHorizontal: 12,
  },
});
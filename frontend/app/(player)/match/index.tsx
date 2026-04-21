import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { useState, useEffect, useContext } from "react";
import { router } from "expo-router";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { matchAPI } from "@/api/match.api";
import { getUserSquad } from "@/api/squad.api";
import { AuthContext } from "@/context/AuthContext";
import MatchMenuSection from "@/components/match/MatchMenuSection";
import ChallengeCard, { Challenge } from "@/components/match/ChallengeCard";
import CourtSelectModal from "./CourtSelectModal";
import LeaderboardModal from "./LeaderBoardModal";

export default function MatchScreen() {
  const colors = useThemeColors();
  const [leaderboardVisible, setLeaderboardVisible] = useState(false);
  const { user } = useContext(AuthContext);
  const [courtModalVisible, setCourtModalVisible] = useState(false);
  const [createChallengeMode, setCreateChallengeMode] = useState(false);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [myMatch, setMyMatch] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(false);

  const loadChallenges = async () => {
    try {
      setLoading(true);
      const res = await matchAPI.getMatchesSeparated();

      // FIX 3: Helper to map a raw match object to a Challenge,
      // including courtName and real memberCounts from the API response.
      const mapToChallenge = (m: any): Challenge => ({
        matchId: m.matchId,
        hostName: m.hostName,
        maxPlayers: m.maxPlayers,
        currentPlayers: m.currentPlayers,
        matchType: `${m.maxPlayers / 2}V${m.maxPlayers / 2}`,
        status: m.status,
        joinCode: m.joinCode,
        // FIX 3a: Map courtName from the API response
        courtName: m.courtName,
        isSquadMatch: m.isSquadMatch,
        players: m.players ?? [],
        squadA: m.squadAId
          ? {
              squadId: m.squadAId,
              // Use real squad names if the API provides them, fall back gracefully
              squadName: m.squadAName ?? 'Squad A',
              // FIX 3b: Use real member counts — do NOT hardcode 5
              memberCount: m.squadAMemberCount ?? 0,
            }
          : undefined,
        squadB: m.squadBId
          ? {
              squadId: m.squadBId,
              squadName: m.squadBName ?? 'Squad B',
              memberCount: m.squadBMemberCount ?? 0,
            }
          : undefined,
      });

      const allChallenges: Challenge[] = [
        ...res.hostedByMe.map(mapToChallenge),
        ...res.publicLobbies.map(mapToChallenge),
      ];

      const active5v5Challenges = allChallenges.filter(
        (m) =>
          m.isSquadMatch === true &&
          m.maxPlayers === 10 &&
          (m.status === 'WAITING' || m.status === 'FULL')
      );

      const pinned = active5v5Challenges.find((m: any) =>
        m.players?.some((p: any) => p.userId === user?.id)
      ) ?? null;

      setMyMatch(pinned);
      setChallenges(
        pinned
          ? active5v5Challenges.filter((m) => m.matchId !== pinned.matchId)
          : active5v5Challenges
      );
    } catch (e: any) {
      console.error('Load challenges error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadChallenges();
    }
  }, [user?.id]);

  const handleEnterCode = async (code: string) => {
    if (!code.trim()) {
      Alert.alert('Error', 'Please enter a valid access code');
      return;
    }

    try {
      await matchAPI.joinMatchByCode(code.toUpperCase(), { team: 'ALPHA', position: 0 });
      router.push('/match/LobbyScreen');
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message ?? 'Failed to join lobby with this code');
      console.error('Join by code error:', e);
    }
  };

  const handleFindGame = () => {
    router.push('/match/LobbyScreen');
  };

  const handleCreateGame = () => {
    setCreateChallengeMode(false);
    setCourtModalVisible(true);
  };

  const handleCreateChallenge = async () => {
    try {
      const squadRes = await getUserSquad();
      const members = squadRes?.data?.members ?? [];
      if (members.length < 5) {
        Alert.alert('Squad requirement', 'You need at least 5 squad members to create a challenge.');
        return;
      }
      setCreateChallengeMode(true);
      setCourtModalVisible(true);
    } catch {
      Alert.alert('Squad requirement', 'You need to be in a squad with at least 5 members to create a challenge.');
    }
  };

  const handleOpenChallenge = (challenge: Challenge) => {
    // Check squad requirements before proceeding
    if (challenge.isSquadMatch) {
      const squadAValid = (challenge.squadA?.memberCount ?? 0) >= 5;
      const squadBValid = (challenge.squadB?.memberCount ?? 0) >= 5;

      if (!squadAValid || !squadBValid) {
        Alert.alert(
          'Insufficient Squad Members',
          'Each squad must have at least 5 players to participate in this challenge.',
          [{ text: 'OK' }]
        );
        return;
      }
    }

    Alert.alert(
      `${challenge.matchType} Challenge`,
      `Host: ${challenge.hostName}\nPlayers: ${challenge.currentPlayers}/${challenge.maxPlayers}${
        challenge.courtName ? `\nCourt: ${challenge.courtName}` : ''
      }`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: challenge.isSquadMatch ? 'View Details' : 'Join Challenge',
          onPress: async () => {
            if (challenge.isSquadMatch) {
              router.push(`/match/LobbyScreen`);
            } else {
              try {
                await matchAPI.joinMatch(challenge.matchId, { team: 'ALPHA', position: 0 });
                router.push('/match/LobbyScreen');
              } catch (e: any) {
                Alert.alert('Error', e.response?.data?.message ?? 'Failed to join challenge');
              }
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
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
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => setLeaderboardVisible(true)}
        >
          <Ionicons name="trophy-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <MatchMenuSection
          onCreateGame={handleCreateGame}
          onEnterCode={handleEnterCode}
          onFindGame={handleFindGame}
        />

        {/* Create Challenge Section */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="trophy" size={20} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: Fonts.bold }]}>
              Challenges
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.createChallengeBtn, { backgroundColor: colors.primary }]}
            onPress={handleCreateChallenge}
          >
            <Ionicons name="add-circle" size={20} color={colors.liveText} />
            <Text
              style={[
                styles.createChallengeBtnText,
                { color: colors.liveText, fontFamily: Fonts.bold },
              ]}
            >
              CREATE CHALLENGE
            </Text>
          </TouchableOpacity>
          <Text
            style={[
              styles.createChallengeHint,
              { color: colors.textMuted, fontFamily: Fonts.medium },
            ]}
          >
            Book a court and challenge other players
          </Text>
        </View>

        {/* Active Challenges */}
        <View style={styles.challengesSection}>
          <Text style={[styles.challengesHeader, { color: colors.text, fontFamily: Fonts.bold }]}>
            Active Challenges
          </Text>
          <Text
            style={[
              styles.challengesSubheader,
              { color: colors.textMuted, fontFamily: Fonts.medium },
            ]}
          >
            {challenges.length + (myMatch ? 1 : 0)} open challenge{challenges.length + (myMatch ? 1 : 0) !== 1 ? 's' : ''}
          </Text>
        </View>

        {loading && (
          <Text style={[styles.loadingText, { color: colors.textMuted, fontFamily: Fonts.medium }]}>
            Loading challenges...
          </Text>
        )}

        {!loading && challenges.length === 0 && !myMatch && (
          <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
            <Ionicons name="trophy-outline" size={48} color={colors.textMuted} />
            <Text
              style={[styles.emptyStateText, { color: colors.textMuted, fontFamily: Fonts.semibold }]}
            >
              No active challenges
            </Text>
            <Text
              style={[
                styles.emptyStateSubtext,
                { color: colors.textMuted, fontFamily: Fonts.medium },
              ]}
            >
              Create a challenge to get started
            </Text>
          </View>
        )}

        {myMatch && (
          <ChallengeCard
            key={`your-match-${myMatch.matchId}`}
            challenge={myMatch}
            onPress={() => handleOpenChallenge(myMatch)}
            colors={colors}
            isYourMatch
          />
        )}

        {challenges.map((challenge) => (
          <ChallengeCard
            key={challenge.matchId}
            challenge={challenge}
            onPress={() => handleOpenChallenge(challenge)}
            colors={colors}
          />
        ))}
      </ScrollView>

      <CourtSelectModal
        visible={courtModalVisible}
        onClose={() => {
          setCourtModalVisible(false);
          loadChallenges();
        }}
        createChallengeMode={createChallengeMode}
      />

      {/* Leaderboard modal */}
      <LeaderboardModal
        visible={leaderboardVisible}
        onClose={() => setLeaderboardVisible(false)}
        colors={colors}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  logoContainer: { width: 40 },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, letterSpacing: 2 },
  settingsButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1, paddingHorizontal: 12 },

  // Create Challenge Section
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16 },
  createChallengeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  createChallengeBtnText: { fontSize: 13, letterSpacing: 0.5 },
  createChallengeHint: { fontSize: 11, textAlign: 'center' },

  // Challenges List
  challengesSection: { marginBottom: 16, paddingHorizontal: 4 },
  challengesHeader: { fontSize: 18, marginBottom: 4 },
  challengesSubheader: { fontSize: 13 },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    borderRadius: 16,
    marginBottom: 16,
  },
  emptyStateText: { fontSize: 16, marginTop: 16 },
  emptyStateSubtext: { fontSize: 13, marginTop: 4 },
});
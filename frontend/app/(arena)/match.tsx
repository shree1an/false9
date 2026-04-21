import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import HomeHeader from '@/components/home/HomeHeader';
import { matchAPI } from '@/api/match.api';

export default function MatchScreen() {
  const C = useThemeColors();
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await matchAPI.getArenaMatches();
      setMatches(res || []);
    } catch (e: any) {
      console.log('Match load error:', e.response?.data ?? e.message);
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleWinnerSelect = async (matchId: number, squadId: number, squadName: string) => {
    Alert.alert(
      'Confirm Winner',
      `Declare ${squadName} as the winner?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await matchAPI.updateMatchWinner(matchId, squadId);
              Alert.alert('Success', 'Match result updated!');
              load(); // Refresh
            } catch (e: any) {
              Alert.alert('Error', e?.response?.data?.message || 'Failed to update result');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color={C.primary} style={{ flex: 1 }} />;
  }

  return (
    <View style={[styles.container]}>
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: C.text, fontFamily: Fonts.bold }]}>
            Match Results
          </Text>
          <Text style={[styles.headerSubtitle, { color: C.textMuted, fontFamily: Fonts.medium }]}>
            Manage and update match outcomes
          </Text>
        </View>

        {/* Matches List */}
        {matches.length === 0 && (
          <Text style={[styles.emptyText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
            No pending match results
          </Text>
        )}

        {matches.map((match) => (
          <View key={match.matchId} style={[styles.matchCard, { backgroundColor: C.card }]}>
            {/* Match Header */}
            <View style={styles.matchHeader}>
              <View>
                <Text style={[styles.lobbyId, { color: C.primary, fontFamily: Fonts.bold }]}>
                  Lobby #{match.matchId}
                </Text>
                <Text style={[styles.matchTitle, { color: C.text, fontFamily: Fonts.bold }]}>
                  {match.matchType} - {match.courtName}
                </Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: C.cardAlt }]}>
                <Text style={[styles.statusText, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
                  {match.status}
                </Text>
              </View>
            </View>

            <Text style={[styles.declareTitle, { color: C.text, fontFamily: Fonts.semibold }]}>
              Declare Winner
            </Text>

            {/* Squads Section */}
            <View style={styles.squadsContainer}>
              {/* Squad A */}
              <View style={[styles.squadCard, { backgroundColor: C.cardAlt }]}>
                <Text style={[styles.squadLabel, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
                  SQUAD A
                </Text>
                <Text style={[styles.squadName, { color: C.text, fontFamily: Fonts.bold }]}>
                  {match.squadA?.squadName || 'Team Alpha'}
                </Text>
                <TouchableOpacity
                  style={[styles.winButton, { backgroundColor: C.background, borderColor: C.border }]}
                  onPress={() => handleWinnerSelect(
                    match.matchId, 
                    match.squadA?.squadId || 0,
                    match.squadA?.squadName || 'Team Alpha'
                  )}
                >
                  <Text style={[styles.winButtonText, { color: C.text, fontFamily: Fonts.bold }]}>
                    DECLARE WINNER
                  </Text>
                </TouchableOpacity>
              </View>

              {/* VS Divider */}
              <View style={styles.vsDivider}>
                <View style={[styles.vsCircle, { backgroundColor: C.primary }]}>
                  <Text style={[styles.vsText, { color: C.liveText, fontFamily: Fonts.bold }]}>
                    VS
                  </Text>
                </View>
              </View>

              {/* Squad B */}
              <View style={[styles.squadCard, { backgroundColor: C.cardAlt }]}>
                <Text style={[styles.squadLabel, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
                  SQUAD B
                </Text>
                <Text style={[styles.squadName, { color: C.text, fontFamily: Fonts.bold }]}>
                  {match.squadB?.squadName || 'Team Bravo'}
                </Text>
                <TouchableOpacity
                  style={[styles.winButton, { backgroundColor: C.background, borderColor: C.border }]}
                  onPress={() => handleWinnerSelect(
                    match.matchId,
                    match.squadB?.squadId || 0,
                    match.squadB?.squadName || 'Team Bravo'
                  )}
                >
                  <Text style={[styles.winButtonText, { color: C.text, fontFamily: Fonts.bold }]}>
                    DECLARE WINNER
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Match Info Footer */}
            <View style={[styles.matchFooter, { borderTopColor: C.border }]}>
              <View style={styles.infoItem}>
                <Ionicons name="people-outline" size={14} color={C.textMuted} />
                <Text style={[styles.infoText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                  {match.maxPlayers} Players
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="checkmark-circle-outline" size={14} color={C.textMuted} />
                <Text style={[styles.infoText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                  {match.status}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
  header: { marginTop: 8, marginBottom: 24 },
  headerTitle: { fontSize: 28, marginBottom: 4 },
  headerSubtitle: { fontSize: 14 },
  emptyText: { textAlign: 'center', marginTop: 40, fontSize: 14 },
  matchCard: { borderRadius: 20, padding: 20, marginBottom: 16 },
  matchHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  lobbyId: { fontSize: 13, letterSpacing: 0.5, marginBottom: 4 },
  matchTitle: { fontSize: 18, letterSpacing: -0.5 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusText: { fontSize: 10, letterSpacing: 0.8 },
  squadsContainer: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  declareTitle: { fontSize: 13, marginBottom: 12, letterSpacing: 0.2 },
  squadCard: { flex: 1, padding: 16, borderRadius: 16, alignItems: 'center' },
  squadLabel: { fontSize: 10, letterSpacing: 1, marginBottom: 8 },
  squadName: { fontSize: 16, textAlign: 'center', marginBottom: 16, minHeight: 44 },
  winButton: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, borderWidth: 1, width: '100%', alignItems: 'center' },
  winButtonText: { fontSize: 11, letterSpacing: 0.5 },
  vsDivider: { justifyContent: 'center', alignItems: 'center', width: 40 },
  vsCircle: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  vsText: { fontSize: 12, letterSpacing: 0.5 },
  matchFooter: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 16, borderTopWidth: 1 },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoText: { fontSize: 12 },
});
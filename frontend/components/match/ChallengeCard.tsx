// components/match/ChallengeCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';

export interface Challenge {
  matchId: number;
  hostName: string;
  maxPlayers: number;
  currentPlayers: number;
  matchType: string;
  courtName?: string;
  squadA?: {
    squadId: number;
    squadName: string;
    memberCount?: number;
  };
  squadB?: {
    squadId: number;
    squadName: string;
    memberCount?: number;
  };
  status: string;
  joinCode: string | null;
  isSquadMatch?: boolean;
  players?: { userId: number }[];
}

interface ChallengeCardProps {
  challenge: Challenge;
  onPress: () => void;
  colors: any;
  isYourMatch?: boolean;
}

export default function ChallengeCard({ challenge, onPress, colors, isYourMatch = false }: ChallengeCardProps) {
  const isFull = challenge.currentPlayers >= challenge.maxPlayers;
  const isWaiting = challenge.status === 'WAITING';

  // Check if squads have enough players (minimum 5 for squad matches)
  const squadAValid = !challenge.isSquadMatch || (challenge.squadA?.memberCount ?? 0) >= 5;
  const squadBValid = !challenge.isSquadMatch || (challenge.squadB?.memberCount ?? 0) >= 5;

  // FIX 1: canJoin must also account for squad validity
  const canJoin = !isFull && squadAValid && squadBValid;

  return (
    <TouchableOpacity
      style={[styles.challengeCard, { backgroundColor: colors.card }]}
      onPress={onPress}
      disabled={!canJoin}
      activeOpacity={0.7}
    >
      {/* Challenge Header */}
      <View style={styles.challengeHeader}>
        <View style={{ flex: 1 }}>
          {isYourMatch && (
            <View style={[styles.yourMatchBadge, { backgroundColor: `${colors.primary}22` }]}>
              <Text style={[styles.yourMatchBadgeText, { color: colors.primary, fontFamily: Fonts.bold }]}>
                YOUR MATCH
              </Text>
            </View>
          )}
          <Text style={[styles.challengeType, { color: colors.primary, fontFamily: Fonts.bold }]}>
            {challenge.matchType} MATCH
          </Text>
          <Text style={[styles.challengeHost, { color: colors.textMuted, fontFamily: Fonts.medium }]}>
            Hosted by {challenge.hostName}
          </Text>
          {challenge.courtName && (
            <View style={styles.courtInfo}>
              <Ionicons name="location" size={12} color={colors.textMuted} />
              <Text style={[styles.courtText, { color: colors.textMuted, fontFamily: Fonts.medium }]}>
                {challenge.courtName}
              </Text>
            </View>
          )}
        </View>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: isFull
                ? colors.cardAlt
                : isWaiting
                ? `${colors.primary}20`
                : colors.cardAlt,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color: isFull ? colors.textMuted : isWaiting ? colors.primary : colors.textMuted,
                fontFamily: Fonts.semibold,
              },
            ]}
          >
            {isFull ? 'FULL' : isWaiting ? 'WAITING' : challenge.status}
          </Text>
        </View>
      </View>

      {/* Players Progress */}
      <View style={styles.playersSection}>
        <View style={styles.playersInfo}>
          <Ionicons name="people" size={16} color={colors.textMuted} />
          <Text style={[styles.playersText, { color: colors.text, fontFamily: Fonts.semibold }]}>
            {challenge.currentPlayers}/{challenge.maxPlayers} Players
          </Text>
        </View>
        <View style={[styles.progressBar, { backgroundColor: colors.cardAlt }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${(challenge.currentPlayers / challenge.maxPlayers) * 100}%`,
                backgroundColor: colors.primary,
              },
            ]}
          />
        </View>
      </View>

      {/* Squad Info (if squad match) */}
      {challenge.isSquadMatch && (challenge.squadA || challenge.squadB) && (
        <View style={styles.squadInfoSection}>
          <View style={styles.squadRow}>
            {challenge.squadA && (
              <View style={[styles.squadCard, { backgroundColor: colors.cardAlt }]}>
                <Text style={[styles.squadLabel, { color: colors.textMuted, fontFamily: Fonts.semibold }]}>
                  SQUAD A
                </Text>
                <Text style={[styles.squadName, { color: colors.text, fontFamily: Fonts.bold }]}>
                  {challenge.squadA.squadName}
                </Text>
                <View style={styles.squadMembers}>
                  <Ionicons
                    name={squadAValid ? 'checkmark-circle' : 'alert-circle'}
                    size={14}
                    color={squadAValid ? '#42cc62' : '#ef4444'}
                  />
                  <Text
                    style={[
                      styles.memberCount,
                      {
                        color: squadAValid ? '#42cc62' : '#ef4444',
                        fontFamily: Fonts.medium,
                      },
                    ]}
                  >
                    {challenge.squadA.memberCount ?? 0}/5 Members
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.vsContainer}>
              <Text style={[styles.vsText, { color: colors.textMuted, fontFamily: Fonts.bold }]}>
                VS
              </Text>
            </View>

            {challenge.squadB && (
              <View style={[styles.squadCard, { backgroundColor: colors.cardAlt }]}>
                <Text style={[styles.squadLabel, { color: colors.textMuted, fontFamily: Fonts.semibold }]}>
                  SQUAD B
                </Text>
                <Text style={[styles.squadName, { color: colors.text, fontFamily: Fonts.bold }]}>
                  {challenge.squadB.squadName}
                </Text>
                <View style={styles.squadMembers}>
                  <Ionicons
                    name={squadBValid ? 'checkmark-circle' : 'alert-circle'}
                    size={14}
                    color={squadBValid ? '#42cc62' : '#ef4444'}
                  />
                  <Text
                    style={[
                      styles.memberCount,
                      {
                        color: squadBValid ? '#42cc62' : '#ef4444',
                        fontFamily: Fonts.medium,
                      },
                    ]}
                  >
                    {challenge.squadB.memberCount ?? 0}/5 Members
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* FIX 2: Wrap condition in parentheses to fix operator precedence */}
          {(!squadAValid || !squadBValid) && (
            <View style={[styles.warningBanner, { backgroundColor: `#ef444420` }]}>
              <Ionicons name="warning" size={14} color="#ef4444" />
              <Text style={[styles.warningText, { color: '#ef4444', fontFamily: Fonts.medium }]}>
                Each squad needs at least 5 players to participate
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Join Button */}
      {canJoin ? (
        <View style={styles.joinSection}>
          <TouchableOpacity
            style={[styles.joinBtn, { backgroundColor: colors.primary }]}
            onPress={onPress}
          >
            <Text style={[styles.joinBtnText, { color: colors.liveText, fontFamily: Fonts.bold }]}>
              {challenge.isSquadMatch ? 'VIEW CHALLENGE' : 'JOIN CHALLENGE'}
            </Text>
            <Ionicons name="arrow-forward" size={16} color={colors.liveText} />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.disabledSection, { backgroundColor: colors.cardAlt }]}>
          <Text style={[styles.disabledText, { color: colors.textMuted, fontFamily: Fonts.semibold }]}>
            {isFull
              ? 'MATCH FULL'
              : !squadAValid || !squadBValid
              ? 'INSUFFICIENT SQUAD MEMBERS'
              : 'UNAVAILABLE'}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  challengeCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  challengeType: { fontSize: 16, marginBottom: 4 },
  yourMatchBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  yourMatchBadgeText: { fontSize: 10, letterSpacing: 0.5 },
  challengeHost: { fontSize: 12, marginBottom: 4 },
  courtInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  courtText: { fontSize: 11 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: { fontSize: 10, letterSpacing: 0.5 },

  // Players Section
  playersSection: { marginBottom: 12 },
  playersInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  playersText: { fontSize: 13 },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },

  // Squad Info
  squadInfoSection: { marginBottom: 12 },
  squadRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  squadCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
  },
  squadLabel: {
    fontSize: 9,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  squadName: {
    fontSize: 13,
    marginBottom: 6,
  },
  squadMembers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  memberCount: { fontSize: 11 },
  vsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 32,
  },
  vsText: { fontSize: 11, letterSpacing: 0.5 },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: 8,
  },
  warningText: { fontSize: 11, flex: 1 },

  // Join Section
  joinSection: { marginTop: 4 },
  joinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  joinBtnText: { fontSize: 13, letterSpacing: 0.5 },
  disabledSection: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  disabledText: { fontSize: 11, letterSpacing: 0.5 },
});
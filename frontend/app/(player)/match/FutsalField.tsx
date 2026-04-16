import React from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ViewStyle, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';
import { useThemeColors } from '@/hooks/use-theme-color';
import { matchWebSocketService } from '@/services/websocket';

const { width } = Dimensions.get('window');

type Player = {
  id: string;
  username: string;
  avatar?: string;
};

type Props = {
  lobbyName: string;
  teamAlphaPlayers: (Player | null)[];
  teamBravoPlayers: (Player | null)[];
  currentUser: Player;
  onInvitePlayer: (teamIndex: number, slotIndex: number) => void;
  onRemovePlayer: (playerId: string) => void;
  onStartMatchmaking: () => void;
  onLeaveLobby: () => void;
  isSearching: boolean;
  onSwapPosition?: (fromTeam: number, fromPosition: number, toTeam: number, toPosition: number) => void;
  matchId?: number;
  playerToken?: string;
  onPositionSwapReceived?: (data: any) => void;
  onPlayerJoined?: (data: any) => void;
  onPlayerLeft?: (data: any) => void;
  roomCode?: string;
};

export default function FutsalField({
  lobbyName,
  teamAlphaPlayers,
  teamBravoPlayers,
  currentUser,
  onInvitePlayer,
  onRemovePlayer,
  onStartMatchmaking,
  onLeaveLobby,
  isSearching,
  onSwapPosition,
  matchId,
  playerToken,
  onPositionSwapReceived,
  onPlayerJoined,
  onPlayerLeft,
  roomCode,
}: Props) {
  const C = useThemeColors();
  const [isReady, setIsReady] = React.useState(false);

  // WebSocket connection on mount
  React.useEffect(() => {
    if (!matchId || !playerToken) return;

    const connectWebSocket = async () => {
      try {
        await matchWebSocketService.connect(matchId, playerToken);

        // Listen for position swap messages
        matchWebSocketService.on('POSITION_SWAP', (data) => {
          onPositionSwapReceived?.(data);
        });

        // Listen for ready status changes
        matchWebSocketService.on('READY_STATUS', (data) => {
          // Handle ready status
        });

        // Listen for player joined events
        matchWebSocketService.on('PLAYER_JOINED', (data) => {
          onPlayerJoined?.(data);
        });

        // Listen for player left events
        matchWebSocketService.on('PLAYER_LEFT', (data) => {
          onPlayerLeft?.(data);
        });
      } catch (error) {
        // WebSocket errors are non-fatal
      }
    };

    connectWebSocket();

    return () => {
      matchWebSocketService.disconnect();
    };
  }, [matchId, playerToken, onPositionSwapReceived, onPlayerJoined, onPlayerLeft]);

  const teamACount = teamAlphaPlayers.filter(Boolean).length;
  const teamBCount = teamBravoPlayers.filter(Boolean).length;
  const totalPlayers = teamACount + teamBCount;
  const totalSlots = teamAlphaPlayers.length + teamBravoPlayers.length;
  const matchReady = totalPlayers === totalSlots;

  // Find current user's position
  const findCurrentUserPosition = () => {
    for (let i = 0; i < teamAlphaPlayers.length; i++) {
      if (teamAlphaPlayers[i]?.id === currentUser.id) return { team: 0, position: i };
    }
    for (let i = 0; i < teamBravoPlayers.length; i++) {
      if (teamBravoPlayers[i]?.id === currentUser.id) return { team: 1, position: i };
    }
    return null;
  };

  const currentPosition = findCurrentUserPosition();

  const handleSwapWithPlayer = (targetTeam: number, targetPosition: number) => {
    if (!currentPosition) {
      Alert.alert('Error', 'Your position not found');
      return;
    }

    // Send WebSocket message
    if (matchId) {
      matchWebSocketService.sendPositionSwap(
        matchId,
        parseInt(currentUser.id),
        currentPosition.team,
        currentPosition.position,
        targetTeam,
        targetPosition
      );
    }

    onSwapPosition?.(currentPosition.team, currentPosition.position, targetTeam, targetPosition);
  };

  const handleReadyToggle = () => {
    const newReadyState = !isReady;
    setIsReady(newReadyState);

    // Send WebSocket message
    if (matchId) {
      matchWebSocketService.sendReadyStatus(matchId, parseInt(currentUser.id), newReadyState);
    }
  };

  const handleCopyRoomCode = () => {
    if (roomCode) {
      // Copy to clipboard
      Alert.alert('Copied!', `Room code ${roomCode} copied to clipboard`);
    }
  };

  const centerX = width * 0.5 - 17;
  const sideX = 40;

  const positions = {
    alpha: [
      { top: 10, left: centerX, transform: [{ translateX: -28 }] },
      { top: 75, left: centerX, transform: [{ translateX: -28 }] },
      { top: 120, right: sideX },
      { top: 120, left: sideX },
      { top: 145, left: centerX, transform: [{ translateX: -28 }] },
    ],
    bravo: [
      { bottom: 10, left: centerX, transform: [{ translateX: -28 }] },
      { bottom: 75, left: centerX, transform: [{ translateX: -28 }] },
      { bottom: 120, right: sideX },
      { bottom: 120, left: sideX },
      { bottom: 145, left: centerX, transform: [{ translateX: -28 }] },
    ],
  };

  const FIELD_COLORS = {
    bg: '#051014',
    grass: '#0f2920',
    line: '#91ffcf7d',
    accent: '#D4FF00',
  };

  const renderPlayer = (
    player: Player | null,
    teamIndex: number,
    slotIndex: number,
    position: ViewStyle
  ) => {
    const isCurrent = player?.id === currentUser.id;

    if (!player) {
      // Empty slot - allow current user to swap position here
      const canSwapToEmpty = currentPosition !== null;
      return (
        <TouchableOpacity
          key={`${teamIndex}-${slotIndex}`}
          style={[styles.playerSlot, styles.emptySlot, position]}
          onPress={() => {
            if (canSwapToEmpty) {
              handleSwapWithPlayer(teamIndex, slotIndex);
            }
          }}
          activeOpacity={0.8}
          disabled={!canSwapToEmpty}
        >
          <Ionicons 
            name="swap-horizontal-outline" 
            size={22} 
            color={canSwapToEmpty ? "#D4FF00" : "#6A6A6A"} 
          />
        </TouchableOpacity>
      );
    }

    return (
      <View key={`${teamIndex}-${slotIndex}`} style={[styles.playerSlot, position]}>
        <TouchableOpacity
          style={[
            styles.filledSlot,
            isCurrent && styles.currentPlayer,
          ]}
          activeOpacity={0.85}
        >
          <View style={styles.avatar}>
            <Ionicons name="person-circle" size={24} color="#061011" />
          </View>
          <Text numberOfLines={2} style={styles.username}>
            {player.username}
          </Text>
          {isCurrent && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>ME</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Swap Icon - Only show if not current user */}
        {!isCurrent && (
          <TouchableOpacity
            style={styles.swapIcon}
            onPress={() => handleSwapWithPlayer(teamIndex, slotIndex)}
            activeOpacity={0.7}
          >
            <Ionicons name="swap-horizontal-outline" size={16} color="#D4FF00" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.mainContainer}>
      <View style={styles.header}>
        <View style={styles.labelGroup}>
          <Text style={styles.lobbyName}>{lobbyName.toUpperCase()}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={styles.statusContainer}>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{matchReady ? 'MATCH READY' : 'ASSEMBLE SQUAD'}</Text>
              </View>
              {roomCode && (
                <TouchableOpacity 
                  style={styles.roomCodeButton}
                  onPress={handleCopyRoomCode}
                  activeOpacity={0.7}
                >
                  <Ionicons name="key" size={14} color="#D4FF00" />
                  <Text style={styles.roomCodeText}>{roomCode}</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.headerRight}>
              <View style={styles.statChip}>
                <Ionicons name="football" size={14} color="#D4FF00" />
                <Text style={styles.statText}>{totalPlayers}/{totalSlots}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Invite Button - Top Right */}
        <TouchableOpacity 
          style={styles.inviteTopBtn}
          onPress={() => onInvitePlayer(-1, -1)}
          activeOpacity={0.7}
        >
          <Ionicons name="person-add-outline" size={20} color="#D4FF00" />
          <Text style={styles.inviteTopBtnText}>INVITE</Text>
        </TouchableOpacity>
      </View>
        <View style={styles.scoreBoard}>
          <View style={styles.teamBadgeAlpha}>
            <Text style={styles.teamBadgeLabel}>ALPHA</Text>
            <Text style={styles.teamBadgeValue}>{teamACount}/5</Text>
          </View>
          <Text style={styles.scoreText}>VS</Text>
          <View style={styles.teamBadgeBravo}>
            <Text style={styles.teamBadgeLabel}>BRAVO</Text>
            <Text style={styles.teamBadgeValue}>{teamBCount}/5</Text>
          </View>
        </View>

      <View style={styles.fieldContainer}>
        <View style={styles.arenaGlow} />
        <View style={styles.goalBoxTop} />
        <View style={styles.goalBoxBottom} />
        <View style={styles.field}>
        
          <View style={styles.centerLine} />
          <View style={styles.centerCircle}>
            <View style={styles.centerDot} />
          </View>
          <View style={[styles.penaltyArc, styles.penaltyTop]} />
          <View style={[styles.penaltyArc, styles.penaltyBottom]} />
          <View style={[styles.dBoxTop]} />
          <View style={[styles.featureLine, { backgroundColor: FIELD_COLORS.line },{ top: '32%' }]} />
          <View style={[styles.dBoxBottom]} />
          <View style={[styles.featureLine, { backgroundColor: FIELD_COLORS.line, bottom: '32%' }]} />
        </View>

        {teamAlphaPlayers.map((player, index) => renderPlayer(player, 0, index, positions.alpha[index]))}
        {teamBravoPlayers.map((player, index) => renderPlayer(player, 1, index, positions.bravo[index]))}
      </View>

      <View style={styles.actionsContainer}>
        <View style={styles.actionColumn}>
          <Text style={styles.actionLabel}>MATCH STATUS</Text>
          <Text style={styles.actionValue}>
            {isSearching ? 'SEARCHING OPPONENTS' : matchReady ? 'READY TO GO' : 'WAITING FOR PLAYERS'}
          </Text>
        </View>

        <View style={styles.buttonsRow}>
          <TouchableOpacity style={styles.leaveBtn} onPress={onLeaveLobby} activeOpacity={0.85}>
            <Ionicons name="exit-outline" size={18} color="#fff" />
            <Text style={styles.leaveText}>LEAVE</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.startBtn, isSearching && styles.searchingBtn, {backgroundColor: C.primary}]}
            onPress={onStartMatchmaking}
            activeOpacity={0.85}
          >
            <Ionicons name={isSearching ? 'search' : 'play'} size={18} color="#061011" />
            <Text style={[styles.startText, isSearching && styles.searchingText]}>
              {isSearching ? 'MATCHMAKING' : matchReady ? 'START' : 'READY'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  labelGroup: {
    flex: 1,
    gap: 8,
  },
  inviteTopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(212,255,0,0.3)',
  },
  inviteTopBtnText: {
    color: '#D4FF00',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  lobbyName: {
    color: '#E9FFF5',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1.2,
    fontFamily: Fonts.bold,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#152A33',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#284B5A',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  roomCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#152A33',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#284B5A',
  },
  roomCodeText: {
    color: '#D4FF00',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  statusText: {
    color: '#8BF3A5',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 10,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(212,255,0,0.2)',
  },
  statText: {
    color: '#D4FF00',
    fontSize: 12,
    fontWeight: '700',
  },
  fieldContainer: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#051014',
  },
  arenaGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(106, 255, 0, 0.22)'
  },
  field: {
    flex: 1,
    margin: 5,
    borderRadius: 28,
    backgroundColor: '#0f2920',
    borderWidth: 1,
    borderColor: '#2d8249',
    overflow: 'hidden',
  },
  goalBoxTop: {
    position: 'absolute',
    top: '0%',
    left: '50%',
    width: '22%',
    height: '5%',
    borderWidth: 1.5,
    borderColor: '#01ffc0',
    borderRadius: 8,
    transform: [{ translateX: '-50%' }],
  },
  goalBoxBottom: {
    position: 'absolute',
    bottom: '0%',
    left: '50%',
    width: '22%',
    height: '10%',
    borderWidth: 1.5,
    borderColor: '#FF8383',
    borderRadius: 8,
    transform: [{ translateX: '-50%' }],
  },
  centerLine: {
    position: 'absolute',
    top: '50%',
    left: '5%',
    right: '5%',
    height: 1,
    backgroundColor: '#91ffcf7d',
    opacity: 0.8,
  },
  centerCircle: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1.8,
    borderColor: '#91ffcf80',
    transform: [{ translateX: -45 }],
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#91ffcf5d',
  },
  penaltyArc: {
    position: 'absolute',
    left: '50%',
    width: '36%',
    height: '16%',
    borderBottomWidth: 1.5,
    borderTopWidth: 1.5,
    borderColor: '#fff',
    transform: [{ translateX: '-50%' }],
    opacity: 0.55,
  },
  penaltyTop: {
    top: '8%',
    borderBottomLeftRadius: 70,
    borderBottomRightRadius: 70,
    borderTopWidth: 0,
  },
  penaltyBottom: {
    bottom: '8%',
    borderTopLeftRadius: 70,
    borderTopRightRadius: 70,
    borderBottomWidth: 0,
  },
  dBoxTop:{
    position: 'absolute',
    left: '25%',
    right: '25%',
    height: 80,
    borderColor: '#91ffcf7d',
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
  },
    dBoxBottom:{
    position: 'absolute',
    bottom: '0%',
    left: '25%',
    right: '25%',
    height: 80,
    borderColor: '#91ffcf7d',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
  },
  featureLine: {
    position: 'absolute',
    left: '20%',
    right: '20%',
    height: 1,
  },
  scoreBoard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'rgba(4, 12, 12, 0.8)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(220,255,0,0.18)',
  },
  teamBadgeAlpha: {
    alignItems: 'center',
  },
  teamBadgeBravo: {
    alignItems: 'center',
  },
  teamBadgeLabel: {
    color: '#E7FFF8',
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: '800',
  },
  teamBadgeValue: {
    marginTop: 4,
    color: '#D4FF00',
    fontSize: 16,
    fontWeight: '900',
  },
  scoreText: {
    color: '#E8FFBF',
    fontSize: 22,
    fontWeight: '900',
  },
  profileSection: {
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(4, 12, 12, 0.8)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(220,255,0,0.18)',
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(212,255,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    color: '#E9FFF5',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  profilePosition: {
    color: '#8BF3A5',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  readyBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(212,255,0,0.15)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D4FF00',
  },
  readyBtnActive: {
    backgroundColor: '#D4FF00',
  },
  readyBtnText: {
    color: '#D4FF00',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  readyBtnTextActive: {
    color: '#061011',
  },
  playerSlot: {
    position: 'absolute',
    width: width * 0.145,
    height: width * 0.145,
    borderRadius: width * 0.0725,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 15,
    padding: 5,
  },
  emptySlot: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1.5,
    borderColor: '#6A6A6A',
    borderStyle: 'dashed',
  },
  filledSlot: {
    borderWidth: 1.5,
    height: '90%',
    borderRadius: 100,
    borderColor: '#a9a34a77',
  },
  currentPlayer: {
    shadowColor: '#D4FF00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
  },
  swapIcon: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#051014',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D4FF00',
  },
  avatar: {
    width: width * 0.10,
    height: width * 0.10,
    borderRadius: width * 0.05,
    backgroundColor: '#D4FF00',
    justifyContent: 'center',
    alignItems: 'center',
  },
  username: {
    marginTop: 8,
    fontSize: 8,
    fontWeight: '800',
    color: '#e6e6e6',
    textAlign: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#061011',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    color: '#D4FF00',
    fontSize: 8,
    fontWeight: '900',
  },
  inviteText: {
    marginTop: 4,
    fontSize: 9,
    fontWeight: '700',
    color: '#D4FF00',
  },
  actionsContainer: {
    paddingBottom: 20,
  },
  actionColumn: {
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  actionLabel: {
    color: '#7BE4AE',
    fontSize: 11,
    letterSpacing: 1.2,
    fontWeight: '700',
    marginBottom: 4,
  },
  actionValue: {
    color: '#F6FFF8',
    fontSize: 14,
    fontWeight: '800',
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  startBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 16,
  },
  searchingBtn: {
    backgroundColor: '#E8F7D0',
  },
  startText: {
    color: '#061011',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  searchingText: {
    color: '#061011',
  },
  leaveBtn: {
    width: 120,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#FF3B3B',
  },
  leaveText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
    fontFamily: Fonts.bold,
  },
});

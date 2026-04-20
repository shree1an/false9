// components/match/LeaderboardModal.tsx
import React, { useState, useEffect, useContext } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';
import { AuthContext } from '@/context/AuthContext';
import {
  getNationalSquadLeaderboard,
  getLocalSquadLeaderboard,
} from '@/api/squad.api';

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab = 'players' | 'squads';
type Scope = 'global' | 'local';

interface SquadEntry {
  squadId: number;
  squadName: string;
  memberCount: number;
}

// Placeholder — wire up your real player leaderboard API when ready
interface PlayerEntry {
  userId: number;
  username: string;
  location?: string;
  trophies: number;
  rank: number;
}

// ─── Rank Medal ───────────────────────────────────────────────────────────────

function RankDisplay({ rank, colors }: { rank: number; colors: any }) {
  if (rank === 1)
    return (
      <View style={[styles.medalCircle, { backgroundColor: '#FFD70022', borderColor: '#FFD700' }]}>
        <Ionicons name="trophy" size={16} color="#FFD700" />
      </View>
    );
  if (rank === 2)
    return (
      <View style={[styles.medalCircle, { backgroundColor: '#C0C0C022', borderColor: '#C0C0C0' }]}>
        <Ionicons name="trophy" size={16} color="#C0C0C0" />
      </View>
    );
  if (rank === 3)
    return (
      <View style={[styles.medalCircle, { backgroundColor: '#CD7F3222', borderColor: '#CD7F32' }]}>
        <Ionicons name="trophy" size={16} color="#CD7F32" />
      </View>
    );
  return (
    <Text style={[styles.rankNum, { color: colors.textMuted, fontFamily: Fonts.bold }]}>
      {rank}
    </Text>
  );
}

// ─── Squad Row ────────────────────────────────────────────────────────────────

function SquadRow({
  entry,
  rank,
  colors,
}: {
  entry: SquadEntry;
  rank: number;
  colors: any;
}) {
  const isTop3 = rank <= 3;
  const accent = rank === 1 ? '#FFD700' : rank === 2 ? '#C0C0C0' : rank === 3 ? '#CD7F32' : colors.primary;

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: isTop3 ? `${accent}12` : colors.card,
          borderColor: isTop3 ? `${accent}40` : 'transparent',
          borderWidth: isTop3 ? 1 : 0,
        },
      ]}
    >
      {/* Rank */}
      <View style={styles.rankCol}>
        <RankDisplay rank={rank} colors={colors} />
      </View>

      {/* Avatar */}
      <View style={[styles.avatar, { backgroundColor: `${accent}20`, borderColor: `${accent}60` }]}>
        <Ionicons name="shield" size={16} color={accent} />
      </View>

      {/* Info */}
      <View style={styles.rowInfo}>
        <Text
          style={[styles.rowName, { color: colors.text, fontFamily: Fonts.bold }]}
          numberOfLines={1}
        >
          {entry.squadName}
        </Text>
        <View style={styles.rowMeta}>
          <Ionicons name="people" size={11} color={colors.textMuted} />
          <Text style={[styles.rowMetaText, { color: colors.textMuted, fontFamily: Fonts.medium }]}>
            {entry.memberCount} members
          </Text>
        </View>
      </View>

      {/* Score */}
      <View style={styles.scoreCol}>
        <View style={[styles.scorePill, { backgroundColor: `${accent}18` }]}>
          <Ionicons name="people" size={12} color={accent} />
          <Text style={[styles.scoreText, { color: accent, fontFamily: Fonts.bold }]}>
            {entry.memberCount}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ─── Player Row ───────────────────────────────────────────────────────────────

function PlayerRow({
  entry,
  rank,
  colors,
}: {
  entry: PlayerEntry;
  rank: number;
  colors: any;
}) {
  const isTop3 = rank <= 3;
  const accent = rank === 1 ? '#FFD700' : rank === 2 ? '#C0C0C0' : rank === 3 ? '#CD7F32' : colors.primary;

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: isTop3 ? `${accent}12` : colors.card,
          borderColor: isTop3 ? `${accent}40` : 'transparent',
          borderWidth: isTop3 ? 1 : 0,
        },
      ]}
    >
      <View style={styles.rankCol}>
        <RankDisplay rank={rank} colors={colors} />
      </View>

      <View style={[styles.avatar, { backgroundColor: `${accent}20`, borderColor: `${accent}60` }]}>
        <Text style={[styles.avatarInitials, { color: accent, fontFamily: Fonts.bold }]}>
          {entry.username.slice(0, 2).toUpperCase()}
        </Text>
      </View>

      <View style={styles.rowInfo}>
        <Text
          style={[styles.rowName, { color: colors.text, fontFamily: Fonts.bold }]}
          numberOfLines={1}
        >
          {entry.username}
        </Text>
        {entry.location && (
          <View style={styles.rowMeta}>
            <Ionicons name="location" size={11} color={colors.textMuted} />
            <Text style={[styles.rowMetaText, { color: colors.textMuted, fontFamily: Fonts.medium }]}>
              {entry.location}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.scoreCol}>
        <View style={[styles.scorePill, { backgroundColor: `${accent}18` }]}>
          <Ionicons name="trophy" size={12} color={accent} />
          <Text style={[styles.scoreText, { color: accent, fontFamily: Fonts.bold }]}>
            {entry.trophies.toLocaleString()}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

interface LeaderboardModalProps {
  visible: boolean;
  onClose: () => void;
  colors: any;
}

export default function LeaderboardModal({ visible, onClose, colors }: LeaderboardModalProps) {
  const { user } = useContext(AuthContext);

  const [tab, setTab] = useState<Tab>('players');
  const [scope, setScope] = useState<Scope>('global');
  const [squadData, setSquadData] = useState<SquadEntry[]>([]);
  const [playerData, setPlayerData] = useState<PlayerEntry[]>([]);
  const [loading, setLoading] = useState(false);

  // Derive user location from auth context — adjust field name to match your user model
  const userLocation: string = (user as any)?.location ?? 'Unknown';

  useEffect(() => {
    if (!visible) return;
    // Don't re-fetch if we already have data for the current tab
    if (tab === 'squads' && squadData.length > 0) return;
    if (tab === 'players' && playerData.length > 0) return;
    fetchData();
  }, [visible, tab, scope]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (tab === 'squads') {
        const res =
          scope === 'global'
            ? await getNationalSquadLeaderboard()
            : await getLocalSquadLeaderboard(userLocation);
        setSquadData(res.data ?? []);
      } else {
        // Player leaderboard — placeholder until you wire up your own endpoint.
        // Replace this with your real API call e.g. await getPlayerLeaderboard(scope, userLocation)
        setPlayerData([]);
      }
    } catch (e) {
      console.error('Leaderboard fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  // ── Tab pill ──
  const TabBtn = ({ id, label }: { id: Tab; label: string }) => (
    <TouchableOpacity
      style={[
        styles.tabBtn,
        tab === id && { backgroundColor: colors.primary },
      ]}
      onPress={() => setTab(id)}
    >
      <Text
        style={[
          styles.tabText,
          {
            color: tab === id ? colors.liveText : colors.textMuted,
            fontFamily: tab === id ? Fonts.bold : Fonts.medium,
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  // ── Scope pill ──
  const ScopeBtn = ({ id, label, icon }: { id: Scope; label: string; icon: any }) => (
    <TouchableOpacity
      style={[
        styles.scopeBtn,
        {
          backgroundColor: scope === id ? `${colors.primary}25` : colors.cardAlt,
          borderColor: scope === id ? colors.primary : 'transparent',
        },
      ]}
      onPress={() => setScope(id)}
    >
      <Ionicons name={icon} size={14} color={scope === id ? colors.primary : colors.textMuted} />
      <Text
        style={[
          styles.scopeText,
          {
            color: scope === id ? colors.primary : colors.textMuted,
            fontFamily: scope === id ? Fonts.bold : Fonts.medium,
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const isEmpty =
    !loading &&
    ((tab === 'squads' && squadData.length === 0) ||
      (tab === 'players' && playerData.length === 0));

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: colors.background }]}>

          {/* Handle bar */}
          <View style={[styles.handle, { backgroundColor: `${colors.textMuted}40` }]} />

          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.headerLeft}>
              <Ionicons name="trophy" size={22} color={colors.primary} />
              <Text style={[styles.sheetTitle, { color: colors.text, fontFamily: Fonts.bold }]}>
                Leaderboard
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.cardAlt }]}>
              <Ionicons name="close" size={18} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Tab switcher */}
          <View style={[styles.tabRow, { backgroundColor: colors.cardAlt }]}>
            <TabBtn id="players" label="Players" />
            <TabBtn id="squads" label="Squads" />
          </View>

          {/* Scope switcher */}
          <View style={styles.scopeRow}>
            <ScopeBtn id="global" label="Global" icon="globe-outline" />
            <ScopeBtn id="local" label="Local" icon="location-outline" />
          </View>

          {/* Local location hint */}
          {scope === 'local' && (
            <View style={[styles.locationHint, { backgroundColor: `${colors.primary}15` }]}>
              <Ionicons name="location" size={13} color={colors.primary} />
              <Text style={[styles.locationText, { color: colors.primary, fontFamily: Fonts.medium }]}>
                Showing results in your area
              </Text>
            </View>
          )}

          {/* List */}
          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator color={colors.primary} size="large" />
              <Text style={[styles.loadingText, { color: colors.textMuted, fontFamily: Fonts.medium }]}>
                Loading rankings...
              </Text>
            </View>
          ) : isEmpty ? (
            <View style={styles.center}>
              <Ionicons name="trophy-outline" size={48} color={`${colors.textMuted}60`} />
              <Text style={[styles.emptyText, { color: colors.textMuted, fontFamily: Fonts.semibold }]}>
                No data yet
              </Text>
              <Text style={[styles.emptySubtext, { color: `${colors.textMuted}80`, fontFamily: Fonts.medium }]}>
                {tab === 'players'
                  ? 'Player leaderboard coming soon'
                  : scope === 'local'
                  ? `No squads found near ${userLocation}`
                  : 'No squads ranked yet'}
              </Text>
            </View>
          ) : tab === 'squads' ? (
            <FlatList
              data={squadData}
              keyExtractor={(item) => String(item.squadId)}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <SquadRow entry={item} rank={index + 1} colors={colors} />
              )}
            />
          ) : (
            <FlatList
              data={playerData}
              keyExtractor={(item) => String(item.userId)}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <PlayerRow entry={item} rank={index + 1} colors={colors} />
              )}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    height: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },

  // Header
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sheetTitle: { fontSize: 20 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Tabs
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabText: { fontSize: 14 },

  // Scope
  scopeRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  scopeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  scopeText: { fontSize: 13 },

  // Location hint
  locationHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  locationText: { fontSize: 12 },

  // List
  list: { paddingHorizontal: 16, paddingBottom: 16, gap: 8 },

  // Row
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 12,
    gap: 12,
  },
  rankCol: { width: 32, alignItems: 'center' },
  medalCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNum: { fontSize: 15 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: { fontSize: 14 },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 14, marginBottom: 3 },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  rowMetaText: { fontSize: 11 },
  scoreCol: { alignItems: 'flex-end' },
  scorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  scoreText: { fontSize: 13 },

  // States
  center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
  loadingText: { fontSize: 13, marginTop: 4 },
  emptyText: { fontSize: 16, marginTop: 8 },
  emptySubtext: { fontSize: 13 },
});
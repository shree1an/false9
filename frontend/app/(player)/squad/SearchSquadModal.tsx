import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { searchSquads, joinSquad, getTopSquads } from '@/api/squad.api'; // ← added getTopSquads

interface Squad {
  id: string;
  squadName: string;
  squadLogo: string;
  members: number;
  maxMembers: number;
  location?: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onJoined?: () => void;
}

const LOGO_ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  sword:   'flash-outline',
  shield:  'shield-outline',
  trophy:  'trophy-outline',
  bolt:    'thunderstorm-outline',
  fire:    'flame-outline',
  skull:   'skull-outline',
  eagle:   'navigate-outline',
  dragon:  'fish-outline',
  moon:    'moon-outline',
  star:    'star-outline',
};

function SquadIcon({ logo, color }: { logo: string; color: string }) {
  const iconName = LOGO_ICON_MAP[logo] ?? 'shield-outline';
  return <Ionicons name={iconName} size={22} color={color} />;
}

export default function SearchSquadModal({ visible, onClose, onJoined }: Props) {
  const C = useThemeColors();

  const [query, setQuery]         = useState('');
  const [results, setResults]     = useState<Squad[]>([]);
  const [topSquads, setTopSquads] = useState<Squad[]>([]);
  const [searched, setSearched]   = useState(false);
  const [searching, setSearching] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const maxMembers = 15;

  // ← now uses getTopSquads() instead of searchSquads('')
  useEffect(() => {
    if (!visible) return;
    const fetchTopSquads = async () => {
      try {
        const res = await getTopSquads();
        setTopSquads(res.data?.slice(0, 5) || []);
      } catch (err: any) {
        console.log('Failed to fetch top squads:', err?.response?.data?.message || err);
      }
    };
    fetchTopSquads();
  }, [visible]);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) {
      Alert.alert('Error', 'Please enter a squad name or location.');
      return;
    }
    try {
      setSearching(true);
      setSearched(false);
      const res = await searchSquads(query);
      setResults(res.data || []);
      setSearched(true);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Search failed');
    } finally {
      setSearching(false);
    }
  }, [query]);

  const handleJoin = async (squad: Squad) => {
    try {
      setJoiningId(squad.id);
      await joinSquad(squad.id);
      Alert.alert('Success', `You joined ${squad.squadName}!`);
      onJoined?.();
      handleClose();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to join squad');
    } finally {
      setJoiningId(null);
    }
  };

  const handleClose = () => {
    setQuery('');
    setResults([]);
    setSearched(false);
    onClose();
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setSearched(false);
  };

  const displaySquads = searched ? results : topSquads;
  const listLabel = searched ? `Results for "${query}"` : 'Top Squads';

  const renderItem = ({ item }: { item: Squad }) => {
    const isFull    = item.members >= maxMembers;
    const isJoining = joiningId === item.id;

    return (
      <View style={[styles.row, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
        <View style={[styles.logoBadge, { backgroundColor: C.card, borderColor: C.border }]}>
          <SquadIcon logo={item.squadLogo} color={C.primary} />
        </View>
        <View style={styles.rowInfo}>
          <Text style={[styles.squadName, { color: C.text, fontFamily: Fonts.bold }]} numberOfLines={1}>
            {item.squadName}
          </Text>
          <View style={styles.rowMeta}>
            <Ionicons name="people-outline" size={12} color={C.text} />
            <Text style={[styles.metaText, { color: C.text, fontFamily: Fonts.medium }]}>
              {item.members}/{maxMembers}
            </Text>
            {item.location ? (
              <>
                <Ionicons name="location-outline" size={12} color={C.text} style={{ marginLeft: 6 }} />
                <Text style={[styles.metaText, { color: C.text, fontFamily: Fonts.medium }]}>
                  {item.location}
                </Text>
              </>
            ) : null}
          </View>
        </View>
        <TouchableOpacity
          style={[
            styles.joinBtn,
            { backgroundColor: isFull ? C.cardAlt : C.primary, opacity: isFull ? 0.5 : 1 },
          ]}
          onPress={() => !isFull && handleJoin(item)}
          disabled={isFull || isJoining}
          activeOpacity={0.8}
        >
          {isJoining ? (
            <ActivityIndicator size="small" color={C.liveText} />
          ) : (
            <Text style={[styles.joinBtnText, { color: isFull ? C.text : C.liveText, fontFamily: Fonts.bold }]}>
              {isFull ? 'FULL' : 'JOIN'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={[styles.modal, { backgroundColor: C.card, borderColor: C.border }]}>

          <View style={[styles.modalHeader, { borderBottomColor: C.border }]}>
            <Text style={[styles.modalTitle, { color: C.text, fontFamily: Fonts.bold }]}>
              Find a Squad
            </Text>
            <TouchableOpacity onPress={handleClose} style={[styles.closeBtn, { backgroundColor: C.cardAlt }]}>
              <Ionicons name="close" size={18} color={C.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <View style={[styles.searchInputWrap, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
              <Ionicons name="search-outline" size={16} color={C.text} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Squad name or location"
                placeholderTextColor={C.text}
                style={[styles.searchInput, { color: C.text, fontFamily: Fonts.medium }]}
                returnKeyType="search"
                onSubmitEditing={handleSearch}
                autoCorrect={false}
                autoCapitalize="none"
                maxLength={40}
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={handleClear} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="close-circle" size={16} color={C.text} />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity
              style={[styles.searchBtn, { backgroundColor: C.primary, opacity: searching ? 0.7 : 1 }]}
              onPress={handleSearch}
              disabled={searching}
              activeOpacity={0.85}
            >
              {searching ? (
                <ActivityIndicator color={C.liveText} size="small" />
              ) : (
                <Text style={[styles.searchBtnText, { color: C.liveText, fontFamily: Fonts.bold }]}>
                  SEARCH
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <Text style={[styles.modalSubtitle, { color: C.text, fontFamily: Fonts.medium }]}>
            Search by name or location
          </Text>

          {(displaySquads.length > 0 || searched) && (
            <Text style={[styles.listLabel, { color: C.text, fontFamily: Fonts.semibold }]}>
              {listLabel.toUpperCase()}
            </Text>
          )}

          <View style={styles.listContainer}>
            {displaySquads.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons
                  name={searched ? 'search-outline' : 'time-outline'}
                  size={36}
                  color={C.text}
                />
                <Text style={[styles.emptyText, { color: C.text, fontFamily: Fonts.medium }]}>
                  {searched ? `No squads found for "${query}"` : 'Search For the Squads!!'}
                </Text>
              </View>
            ) : (
              <FlatList
                data={displaySquads}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                contentContainerStyle={{ paddingBottom: 8 }}
              />
            )}
          </View>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modal: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  modalTitle: { fontSize: 18 },
  closeBtn: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  modalSubtitle: { fontSize: 13, marginBottom: 14 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  searchBtn: {
    width: 80,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBtnText: { fontSize: 12, letterSpacing: 1 },
  listLabel: { fontSize: 10, letterSpacing: 1.2, marginBottom: 10 },
  listContainer: { minHeight: 280 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  logoBadge: {
    width: 46, height: 46, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },
  rowInfo: { flex: 1 },
  squadName: { fontSize: 14, marginBottom: 3 },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12 },
  joinBtn: {
    borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8,
    minWidth: 58, alignItems: 'center',
  },
  joinBtnText: { fontSize: 12, letterSpacing: 0.8 },
  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyText: { fontSize: 14, textAlign: 'center' },
});
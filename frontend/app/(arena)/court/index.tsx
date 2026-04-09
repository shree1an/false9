import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useThemeColors } from '@/hooks/use-theme-color';
import { CourtCard, Court } from '../../../components/arena/ArenaCourtCard';
import { AuthContext } from '@/context/AuthContext';
import CreateCourtModal from './CreateCourtModal';
import { getAllCourtsByArena, createCourt } from '@/api/court.api';

export default function CourtsScreen() {
  const C = useThemeColors();
  const { arenaId } = useContext(AuthContext);

  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);


  console.log('arenaId from context:', arenaId); // Add this
  // Fetch all courts
  useEffect(() => {
    if (!arenaId) return;

    setLoading(true);
    getAllCourtsByArena(arenaId)
      .then(res => setCourts(res.data))
      .catch(err => {
        console.log('Error status:', err?.response?.status);
        console.log('Error data:', JSON.stringify(err?.response?.data));
        setError(err?.response?.data?.message || 'Failed to load courts');
      })
      .finally(() => setLoading(false));
  }, [arenaId]);
  
  console.log('Fetched courts:', courts);
  // Handle creating a new court
  const handleCreateCourt = async (data: { name: string; type?: string }) => {
    if (!arenaId) return;

    try {
      const res = await createCourt(arenaId, {
        courtName: data.name,
        courtType: data.type,
      });

      // Add new court to list
      setCourts(prev => [...prev, res.data]);
      setShowCreate(false);
    } catch (err: any) {
      console.log('Failed to create court:', err?.response?.data?.message || err.message);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Header */}
        <View style={styles.pageHeader}>
          <View>
            <Text style={[styles.sectionLabel, { color: C.textLabel }]}>
              ARENA MANAGEMENT
            </Text>
            <Text style={[styles.pageTitle, { color: C.text }]}>Courts</Text>
          </View>

          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: C.primary }]}
            activeOpacity={0.8}
            onPress={() => setShowCreate(true)}
          >
            <Text style={[styles.addBtnText, { color: C.liveText }]}>+</Text>
          </TouchableOpacity>
        </View>

        {/* States */}
        {/* Loading */}
{loading && (
  <ActivityIndicator
    size="large"
    color={C.primary}
    style={{ marginTop: 40 }}
  />
)}

{/* Error */}
{!loading && error && (
  <Text style={[styles.errorText, { color: 'red' }]}>
    {error}
  </Text>
)}

{/* Empty State */}
{!loading && !error && courts.length === 0 && (
  <View style={styles.emptyWrap}>
    <Text style={[styles.emptyTitle, { color: C.text }]}>
      No courts yet
    </Text>

    <Text style={[styles.emptyText, { color: C.textMuted }]}>
      Add your first court to start scheduling matches
    </Text>

    <TouchableOpacity
      style={[styles.emptyAddBtn, { backgroundColor: C.primary }]}
      onPress={() => setShowCreate(true)}
    >
      <Text style={[styles.emptyAddText, { color: C.liveText }]}>
        Add Court
      </Text>
    </TouchableOpacity>
  </View>
)}

        {/* Court Cards */}
        {!loading &&
          !error &&
          courts.map(court => <CourtCard key={court.courtId} court={court} />)}
      </ScrollView>

      {/* Create Court Modal */}
      <CreateCourtModal
        visible={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={handleCreateCourt}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 24,
    marginTop: 16,
  },
  sectionLabel: { fontSize: 11, letterSpacing: 1.2, marginBottom: 4 },
  pageTitle: { fontSize: 38, letterSpacing: -1, lineHeight: 42 },
  addBtn: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  addBtnText: { fontSize: 28, fontWeight: '300', lineHeight: 32, marginTop: -2 },
  errorText: { textAlign: 'center', marginTop: 40, fontSize: 14 },
  emptyText: { textAlign: 'center', marginTop: 40, fontSize: 14 },
  emptyWrap: {
  alignItems: 'center',
  marginTop: 60,
  gap: 10,
},

emptyTitle: {
  fontSize: 18,
  fontWeight: '600',
},

emptyAddBtn: {
  marginTop: 12,
  paddingHorizontal: 18,
  paddingVertical: 10,
  borderRadius: 10,
},

emptyAddText: {
  fontSize: 13,
  fontWeight: '600',
},
});
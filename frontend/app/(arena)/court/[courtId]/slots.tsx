import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useThemeColors } from '@/hooks/use-theme-color';
import { getAllSlotsByCourt, createSlot, deleteSlot, updateSlot } from '@/api/slot.api';
import { Fonts } from '@/constants/theme';

import SlotHeader from '../../../../components/slot/SlotHeader';
import CreateSlotForm from '../../../../components/slot/CreateSloteForm';
import SlotDaySelector from '../../../../components/slot/SlotDaySelector';
import SlotCard from '../../../../components/slot/SlotCard';

interface Slot {
  slotId: number;
  startTime: string;
  endTime: string;
  price: number | null;
}

export default function EditSlotsScreen() {
  const { courtId } = useLocalSearchParams<{ courtId: string }>();
  const C = useThemeColors();

  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState('MON');

  const fetchSlots = () => {
    setLoading(true);
    getAllSlotsByCourt(Number(courtId))
      .then(res => setSlots(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchSlots(); }, [courtId]);

  const handleAddSlot = async (data: {
    startTime: Date;
    endTime: Date;
    price: string;
    days: string[];
  }) => {
    try {
      await Promise.all(
        data.days.map(day => {
          const date = getNextDateForDay(day);

          const start = new Date(`${date}T00:00:00`);
          start.setHours(data.startTime.getHours(), data.startTime.getMinutes(), 0, 0);

          const end = new Date(`${date}T00:00:00`);
          end.setHours(data.endTime.getHours(), data.endTime.getMinutes(), 0, 0);

          return createSlot(Number(courtId), {
            startTime: start.toISOString(),
            endTime: end.toISOString(),
            price: data.price ? Number(data.price) : undefined,
          });
        })
      );
      fetchSlots();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to add slot');
    }
  };

  const handleEdit = async (slotId: number, data: {
    startTime: string;
    endTime: string;
    price: number | null;
  }) => {
    try {
      await updateSlot(slotId, {
        startTime: data.startTime,
        endTime: data.endTime,
        price: data.price ?? undefined,
      });
      fetchSlots();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to update slot');
    }
  };

  const handleDelete = (slotId: number) => {
    Alert.alert('Delete Slot', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSlot(slotId);
            fetchSlots();
          } catch {
            Alert.alert('Error', 'Failed to delete slot');
          }
        },
      },
    ]);
  };

  const filteredSlots = slots.filter(slot => {
    const day = new Date(slot.startTime)
      .toLocaleDateString('en-US', { weekday: 'short' })
      .toUpperCase();
    return day === selectedDay.slice(0, 3);
  });

  return (
    <View style={styles.container}>
      <SlotHeader courtId={courtId ?? ''} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Create New Session ── */}
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionAccent, { backgroundColor: C.primary }]} />
          <Text style={[styles.sectionTitle, { color: C.text, fontFamily: Fonts.bold }]}>
            Create New Session
          </Text>
        </View>

        <CreateSlotForm onAdd={handleAddSlot} />

        {/* ── Active Configurations ── */}
        <View style={[styles.sectionHeader, { marginTop: 28 }]}>
          <View style={[styles.sectionAccent, { backgroundColor: C.primary }]} />
          <Text style={[styles.sectionTitle, { color: C.text, fontFamily: Fonts.bold }]}>
            Active Configurations
          </Text>
          <Text style={[styles.slotCount, { color: C.textMuted, fontFamily: Fonts.medium }]}>
            {slots.length} SLOTS DEFINED
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator color={C.primary} style={{ marginTop: 20 }} />
        ) : (
          <>
            <SlotDaySelector
              slots={slots}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
            />

            {filteredSlots.length === 0 ? (
              <Text style={[styles.emptyText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                No slots on {selectedDay}. Add one above.
              </Text>
            ) : (
              filteredSlots.map(slot => (
                <SlotCard key={slot.slotId} slot={slot} onDelete={handleDelete} onEdit={handleEdit} />
              ))
            )}
          </>
        )}

      </ScrollView>
    </View>
  );
}

function getNextDateForDay(day: string): string {
  const dayMap: Record<string, number> = {
    MON: 2, TUE: 3, WED: 4, THU: 5, FRI: 6, SAT: 7, SUN: 1,
  };
  const target = dayMap[day];
  const today = new Date();
  const diff = (target - today.getDay() + 7) % 7 || 7;
  const result = new Date(today);
  result.setDate(today.getDate() + diff);
  return result.toISOString().split('T')[0];
}

const styles = StyleSheet.create({
  container:     { flex: 1 },
  scroll:        { paddingHorizontal: 20, paddingBottom: 60, paddingTop: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  sectionAccent: { width: 4, height: 20, borderRadius: 2 },
  sectionTitle:  { fontSize: 18, flex: 1 },
  slotCount:     { fontSize: 11, letterSpacing: 0.8 },
  emptyText:     { textAlign: 'center', marginTop: 16, fontSize: 14, marginBottom: 20 },
});
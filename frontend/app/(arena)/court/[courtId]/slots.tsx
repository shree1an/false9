import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Switch, StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { useThemeColors } from '@/hooks/use-theme-color';
import { getAllSlotsByCourt, createSlot, deleteSlot } from '@/api/slot.api';
import { Fonts } from '@/constants/theme';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

interface Slot {
  slotId: number;
  startTime: string;
  endTime: string;
  price: number | null;
}

export default function EditSlotsScreen() {
  const { courtId } = useLocalSearchParams<{ courtId: string }>();
  const C = useThemeColors();

  // form state
const [startTime, setStartTime] = useState(new Date());
const [endTime, setEndTime] = useState(new Date());
const [showStartPicker, setShowStartPicker] = useState(false);
const [showEndPicker, setShowEndPicker] = useState(false);
  const [price, setPrice] = useState('');
  const [repeatOn, setRepeatOn] = useState<string[]>(['MON']);
  const [isAllDays, setIsAllDays] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // slots list
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);

  // helper to format Date → "06:00 AM"
const formatTimeDisplay = (date: Date) =>
date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const fetchSlots = () => {
    setLoading(true);
    getAllSlotsByCourt(Number(courtId))
      .then(res => setSlots(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchSlots(); }, [courtId]);

  const toggleDay = (day: string) => {
    if (isAllDays) return;
    setRepeatOn(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

    const handleAddSlot = async () => {
        if (repeatOn.length === 0 && !isAllDays) {
            Alert.alert('Error', 'Please select at least one day.');
            return;
        }

        try {
            setSubmitting(true);
            const days = isAllDays ? DAYS : repeatOn;

            await Promise.all(
            days.map(day => {
                const date = getNextDateForDay(day);

                // apply selected time to the date
                const start = new Date(`${date}T00:00:00`);
                start.setHours(startTime.getHours(), startTime.getMinutes(), 0, 0);

                const end = new Date(`${date}T00:00:00`);
                end.setHours(endTime.getHours(), endTime.getMinutes(), 0, 0);

                return createSlot(Number(courtId), {
                startTime: start.toISOString(),
                endTime:   end.toISOString(),
                price:     price ? Number(price) : undefined,
                });
            })
            );

            // reset form
            setStartTime(new Date());
            setEndTime(new Date());
            setPrice('');
            setRepeatOn(['MON']);
            setIsAllDays(false);

            fetchSlots();
        } catch (err: any) {
            Alert.alert('Error', err?.response?.data?.message || 'Failed to add slot');
        } finally {
            setSubmitting(false);
        }
    };

  const handleDelete = (slotId: number) => {
    Alert.alert('Delete Slot', 'Are you sure you want to delete this slot?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSlot(slotId);
            fetchSlots();
          } catch (err) {
            Alert.alert('Error', 'Failed to delete slot');
          }
        },
      },
    ]);
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={[styles.container]}>

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: C.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backArrow, { color: C.text }]}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={[styles.headerTitle, { color: C.text }]}>
            Edit Court Slots
          </Text>
          <Text style={[styles.headerSub, { color: C.primary, fontFamily: Fonts.medium }]}>
            Court #{courtId}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Create New Session ── */}
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionAccent, { backgroundColor: C.primary }]} />
          <Text style={[styles.sectionTitle, { color: C.text, fontFamily: Fonts.bold }]}>
            Create New Session
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>

          {/* Time Row */}
        <View style={styles.timeRow}>
            {/* Start Time */}
            <View style={styles.timeField}>
                <Text style={[styles.fieldLabel, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
                START TIME
                </Text>
                <TouchableOpacity
                style={[styles.inputWrap, { backgroundColor: C.cardAlt, borderColor: C.border }]}
                onPress={() => setShowStartPicker(true)}
                >
                <Ionicons name="time-outline" size={16} color={C.text} />
                <Text style={[styles.inputText, { color: C.text, fontFamily: Fonts.medium }]}>
                    {formatTimeDisplay(startTime)}
                </Text>
                </TouchableOpacity>
                {showStartPicker && (
                <DateTimePicker
                    value={startTime}
                    mode="time"
                    is24Hour={false}
                    onChange={(event, selected) => {
                    setShowStartPicker(Platform.OS === 'ios');
                    if (selected) setStartTime(selected);
                    }}
                />
                )}
            </View>

            {/* End Time */}
            <View style={styles.timeField}>
                <Text style={[styles.fieldLabel, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
                END TIME
                </Text>
                <TouchableOpacity
                style={[styles.inputWrap, { backgroundColor: C.cardAlt, borderColor: C.border }]}
                onPress={() => setShowEndPicker(true)}
                >
                <Ionicons name="time-outline" size={16} color={C.text} />
                <Text style={[styles.inputText, { color: C.text, fontFamily: Fonts.medium }]}>
                    {formatTimeDisplay(endTime)}
                </Text>
                </TouchableOpacity>
                {showEndPicker && (
                <DateTimePicker
                    value={endTime}
                    mode="time"
                    is24Hour={false}
                    onChange={(event, selected) => {
                    setShowEndPicker(Platform.OS === 'ios');
                    if (selected) setEndTime(selected);
                    }}
                />
                )}
            </View>

        </View>

          {/* Price */}
          <Text style={[styles.fieldLabel, { color: C.textMuted, fontFamily: Fonts.semibold, marginTop: 16 }]}>
            PRICE (RS)
          </Text>
          <View style={[styles.inputWrap, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
        <Ionicons name="cash-outline" size={16} color={C.text} />
            <TextInput
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              style={[styles.inputText, { color: C.text, fontFamily: Fonts.medium }]}
              placeholder="1500"
              placeholderTextColor={C.textMuted}
            />
          </View>

          {/* Repeat On */}
          <Text style={[styles.fieldLabel, { color: C.textMuted, fontFamily: Fonts.semibold, marginTop: 16 }]}>
            REPEAT ON
          </Text>
          <View style={styles.daysRow}>
            {DAYS.map((day, i) => {
              const selected = isAllDays || repeatOn.includes(day);
              return (
                <TouchableOpacity
                  key={day}
                  onPress={() => toggleDay(day)}
                  style={[
                    styles.dayBtn,
                    {
                      backgroundColor: selected ? C.primary : C.cardAlt,
                      borderColor: C.border,
                    },
                  ]}
                >
                  <Text style={[
                    styles.dayText,
                    {
                      color: selected ? C.liveText : C.text,
                      fontFamily: Fonts.bold,
                    },
                  ]}>
                    {DAY_LABELS[i]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Apply to all days */}
          <View style={[styles.toggleRow, { borderTopColor: C.border }]}>
            <Text style={[styles.toggleLabel, { color: C.text, fontFamily: Fonts.medium }]}>
              Apply to all days
            </Text>
            <Switch
              value={isAllDays}
              onValueChange={val => {
                setIsAllDays(val);
                if (val) setRepeatOn(DAYS);
                else setRepeatOn(['MON']);
              }}
              trackColor={{ false: C.cardAlt, true: C.primaryDim }}
              thumbColor={isAllDays ? C.primary : C.textMuted}
            />
          </View>

          {/* Add Slot Button */}
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: C.primary, opacity: submitting ? 0.7 : 1 }]}
            onPress={handleAddSlot}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting
              ? <ActivityIndicator color={C.liveText} />
              : <Text style={[styles.addBtnText, { color: C.liveText, fontFamily: Fonts.bold }]}>
                  +  ADD SLOT
                </Text>
            }
          </TouchableOpacity>
        </View>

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

        {loading && (
          <ActivityIndicator color={C.primary} style={{ marginTop: 20 }} />
        )}

        {!loading && slots.length === 0 && (
          <Text style={[styles.emptyText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
            No slots yet. Add your first slot above.
          </Text>
        )}

        {!loading && slots.map(slot => (
          <View
            key={slot.slotId}
            style={[styles.slotCard, { backgroundColor: C.card, borderColor: C.border }]}
          >
            <View style={[styles.slotIcon, { backgroundColor: C.cardAlt }]}>
              <Text style={{ fontSize: 20 }}>slot</Text>
            </View>

            <View style={styles.slotInfo}>
              <Text style={[styles.slotTime, { color: C.text, fontFamily: Fonts.bold }]}>
                {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
              </Text>
              <View style={styles.slotMeta}>
                {slot.price != null && (
                  <Text style={[styles.slotPrice, { color: C.primary, fontFamily: Fonts.bold }]}>
                    Rs {slot.price}
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.slotActions}>
              <TouchableOpacity style={styles.actionBtn}>
                <Ionicons name="create-outline" size={18} color={C.text} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => handleDelete(slot.slotId)}
              >
                <Ionicons name="trash-outline" size={18} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))}

      </ScrollView>
    </View>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function to24(time: string): string {
  const [t, meridiem] = time.trim().split(' ');
  let [h, m] = t.split(':').map(Number);
  if (meridiem === 'PM' && h !== 12) h += 12;
  if (meridiem === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function getNextDateForDay(day: string): string {
  const dayMap: Record<string, number> = {
    MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6, SUN: 0,
  };
  const target = dayMap[day];
  const today = new Date();
  const diff = (target - today.getDay() + 7) % 7 || 7;
  const result = new Date(today);
  result.setDate(today.getDate() + diff);
  return result.toISOString().split('T')[0];
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container:     { flex: 1 },
  header:        { flexDirection: 'row', alignItems: 'center', gap: 14,
                   paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
  backBtn:       { padding: 4 },
  backArrow:     { fontSize: 22 },
  headerTitle:   { fontSize: 18 },
  headerSub:     { fontSize: 13, marginTop: 2 },

  scroll:        { paddingHorizontal: 20, paddingBottom: 60, paddingTop: 20 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  sectionAccent: { width: 4, height: 20, borderRadius: 2 },
  sectionTitle:  { fontSize: 18, flex: 1 },
  slotCount:     { fontSize: 11, letterSpacing: 0.8 },

  card:          { borderRadius: 18, padding: 18, borderWidth: 1 },

  timeRow:       { flexDirection: 'row', gap: 12 },
  timeField:     { flex: 1 },
  fieldLabel:    { fontSize: 10, letterSpacing: 1, marginBottom: 6 },
  inputWrap:     { flexDirection: 'row', alignItems: 'center', borderRadius: 12,
                   paddingHorizontal: 12, paddingVertical: 12, borderWidth: 1, gap: 8 },
  inputIcon:     { fontSize: 14 },
  inputText:     { fontSize: 14, flex: 1 },

  daysRow:       { flexDirection: 'row', gap: 8, marginTop: 8 },
  dayBtn:        { width: 36, height: 36, borderRadius: 10, alignItems: 'center',
                   justifyContent: 'center', borderWidth: 1 },
  dayText:       { fontSize: 12 },

  toggleRow:     { flexDirection: 'row', justifyContent: 'space-between',
                   alignItems: 'center', paddingVertical: 14, borderTopWidth: 1, marginTop: 16 },
  toggleLabel:   { fontSize: 15 },

  addBtn:        { borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  addBtnText:    { fontSize: 15, letterSpacing: 0.5 },

  slotCard:      { flexDirection: 'row', alignItems: 'center', borderRadius: 16,
                   padding: 14, borderWidth: 1, marginBottom: 10, gap: 12 },
  slotIcon:      { width: 44, height: 44, borderRadius: 12,
                   alignItems: 'center', justifyContent: 'center' },
  slotInfo:      { flex: 1 },
  slotTime:      { fontSize: 15 },
  slotMeta:      { flexDirection: 'row', alignItems: 'center', marginTop: 3, gap: 8 },
  slotPrice:     { fontSize: 12 },
  slotActions:   { flexDirection: 'row', gap: 12, alignItems: 'center' },
  actionBtn:     { padding: 4 },

  emptyText:     { textAlign: 'center', marginTop: 30, fontSize: 14 },
});
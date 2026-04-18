import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import ManualBookingModal from "./ManualBookingModal";
import { useLocalSearchParams, router } from 'expo-router';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import ScheduleCalendar from '@/components/arena/ScheduleCalendar';
import ScheduleSlotCard, { ScheduleSlot, SlotStatus } from '@/components/arena/ScheduleSlotCard';
import { getAllSlotsByCourt } from '@/api/slot.api';
import { getArenaBookings } from '@/api/booking.api';
import { manualBooking } from "@/api/booking.api";

import { Ionicons } from '@expo/vector-icons';

const WEEK_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

// derive 5-day strip starting from today
function getWeekStrip(anchor: Date): Date[] {
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(anchor);
    d.setDate(anchor.getDate() - 2 + i);
    return d;
  });
}

function isSameDay(a: Date, b: Date) {
  return a.getDate() === b.getDate() &&
         a.getMonth() === b.getMonth() &&
         a.getFullYear() === b.getFullYear();
}

export default function ScheduleScreen() {
  const { courtId } = useLocalSearchParams<{ courtId: string }>();
  const C = useThemeColors();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [bookings, setBookings] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [manualSlot, setManualSlot] = useState<number | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [playerPhone, setPlayerPhone] = useState('');

  const weekStrip = getWeekStrip(selectedDate);

  const fetchSlots = useCallback(async () => {
    setLoading(true);
    try {
      const [slotsRes, bookingsRes] = await Promise.all([
        getAllSlotsByCourt(Number(courtId)),
        getArenaBookings()
      ]);

      console.log('Fetched slots:', slotsRes.data);
      console.log('Fetched bookings:', bookingsRes.data);
      console.log('Slots dayOfWeek values:', slotsRes.data.map((s: any) => ({ slotId: s.slotId, dayOfWeek: s.dayOfWeek, type: typeof s.dayOfWeek })));

      setSlots(slotsRes.data);
      setBookings(bookingsRes.data);

    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [courtId]);

  const openManualBooking = (slotId: number) => {
    setManualSlot(slotId);
  };

  const confirmManualBooking = async () => {
    if (!playerName || !playerPhone) {
      Alert.alert("Error", "Please enter name and phone");
      return;
    }

    if (!manualSlot) return;

    try {
      // Format the selected date as YYYY-MM-DD
      const bookingDate = selectedDate.toISOString().split('T')[0];
      
      await manualBooking(manualSlot, bookingDate, playerName, playerPhone);

      setManualSlot(null);
      setPlayerName('');
      setPlayerPhone('');

      fetchSlots();
      Alert.alert("Success", "Manual booking created");
    } catch (e: any) {
      console.error(e);
      Alert.alert("Booking failed", e?.response?.data?.message || "Unknown error");
    }
  };

  useEffect(() => { fetchSlots(); }, [fetchSlots]);

  // Filter slots for selected date using dayOfWeek
  // Convert JavaScript's 0-6 (Sun-Sat) to schema's 1-7 (Mon-Sun, with Sun=7)
  const selectedDayOfWeek = selectedDate.getDay() === 0 ? 7 : selectedDate.getDay();

  console.log('🔍 FILTERING SLOTS - Selected Date:', {
    selectedDate: selectedDate.toISOString(),
    jsDayOfWeek: selectedDate.getDay(),
    convertedSelectedDayOfWeek: selectedDayOfWeek,
    totalSlotsAvailable: slots.length,
    allSlots: slots.map((s: any) => ({ id: s.slotId, day: s.dayOfWeek }))
  });

  const daySlots: ScheduleSlot[] = slots
    .filter(s => {
      // Convert both to numbers to handle any type mismatches (string vs number)
      const slotDayOfWeek = Number(s.dayOfWeek);
      const matches = slotDayOfWeek === selectedDayOfWeek;
      console.log(`  Slot #${s.slotId}: dayOfWeek=${s.dayOfWeek} (type: ${typeof s.dayOfWeek}, parsed: ${slotDayOfWeek}) vs selected=${selectedDayOfWeek} → ${matches ? '✅ MATCH' : '❌ NO MATCH'}`);
      return matches;
    })
    .map(s => {
      // Find booking for this slot on the selected date
      const selectedDateString = selectedDate.toISOString().split('T')[0];
      
      const booking = bookings.find(b => {
        if (b.slotId !== s.slotId) return false;
        if (b.status === 'REJECTED' || b.status === 'CANCELLED') return false;
        
        // Compare booking date with selected date
        const bookingDateString = new Date(b.bookingDate).toISOString().split('T')[0];
        return bookingDateString === selectedDateString;
      });

      let status: SlotStatus = 'OPEN';

      if (booking) {
        if (booking.status === 'PENDING') status = 'PENDING';
        if (booking.status === 'APPROVED') status = 'BOOKED';
      }

      return {
        slotId: s.slotId,
        time: `${s.startTime} - ${s.endTime}`,
        status,
        title: booking?.manualName || booking?.user?.userName || booking?.user?.firstName || 'Open Slot',
        subtitle: booking
          ? `${booking.status} • ${booking.manualPhone || booking.user?.phone || 'N/A'}`
          : s.price
          ? `Rs ${s.price}`
          : 'Available',
      };
    })
    .sort((a, b) => a.time.localeCompare(b.time)); // Sort by time

  console.log(`✅ FILTER RESULT: ${daySlots.length} slots matched for day ${selectedDayOfWeek}`, daySlots);

  // Calculate stats for the selected date
  const selectedDateString = selectedDate.toISOString().split('T')[0];
  
  const bookingsForDate = bookings.filter(b => {
    const bookingDateString = new Date(b.bookingDate).toISOString().split('T')[0];
    return bookingDateString === selectedDateString && 
           b.status !== 'REJECTED' && 
           b.status !== 'CANCELLED';
  });

  const totalBookings = bookingsForDate.filter(b => b.status === 'APPROVED').length;
  
  const totalRevenue = bookingsForDate
    .filter(b => b.status === 'APPROVED')
    .reduce((acc, b) => {
      const slot = slots.find(s => s.slotId === b.slotId);
      return acc + (slot?.price ?? 0);
    }, 0);

  const slotsForDay = slots.filter(s => s.dayOfWeek === selectedDayOfWeek);
  const capacity = slotsForDay.length > 0
    ? Math.round((totalBookings / slotsForDay.length) * 100)
    : 0;

  return (
    <View style={[styles.container]}>

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: C.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backArrow, { color: C.text }]}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerTitles}>
          <Text style={[styles.headerTitle, { color: C.text, fontFamily: Fonts.bold }]}>
            Schedule
          </Text>
          <Text style={[styles.headerSub, { color: C.primary, fontFamily: Fonts.bold }]}>
            Court #{courtId}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Subtitle */}
        <Text style={[styles.pageSubtitle, { color: C.textMuted, fontFamily: Fonts.medium }]}>
          Manage daily court rotations and player sessions.
        </Text>

        {/* Calendar toggle */}
        <TouchableOpacity
          onPress={() => setShowCalendar(v => !v)}
          style={[styles.calendarToggle, { backgroundColor: C.card, borderColor: C.border }]}
          activeOpacity={0.8}
        >
          <Ionicons name="calendar-outline" size={18} color={C.text} />
          <Text style={[styles.calendarToggleText, { color: C.text, fontFamily: Fonts.medium }]}>
            {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Text>
          <Text style={[{ color: C.textMuted, fontSize: 12 }]}>
            {showCalendar ? '▲' : '▼'}
          </Text>
        </TouchableOpacity>

        {/* Calendar */}
        {showCalendar && (
          <ScheduleCalendar
            selectedDate={selectedDate}
            onDateSelect={date => {
              setSelectedDate(date);
              setShowCalendar(false);
            }}
          />
        )}

        {/* 5-day strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.stripScroll}
          contentContainerStyle={styles.stripContent}
        >
          {weekStrip.map((date, i) => {
            const selected = isSameDay(date, selectedDate);
            const today    = isSameDay(date, new Date());
            return (
              <TouchableOpacity
                key={i}
                onPress={() => setSelectedDate(date)}
                style={[
                  styles.dayChip,
                  { backgroundColor: selected ? C.primary : C.card, borderColor: C.border },
                ]}
                activeOpacity={0.8}
              >
                <Text style={[
                  styles.dayChipLabel,
                  { color: selected ? C.liveText : C.textMuted, fontFamily: Fonts.semibold },
                ]}>
                  {WEEK_DAYS[date.getDay()]}
                </Text>
                <Text style={[
                  styles.dayChipDate,
                  { color: selected ? C.liveText : today ? C.primary : C.text,
                    fontFamily: Fonts.bold },
                ]}>
                  {date.getDate()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Slots */}
        {loading && (
          <ActivityIndicator color={C.primary} style={{ marginTop: 30 }} />
        )}

        {!loading && daySlots.length === 0 && (
          <Text style={[styles.emptyText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
            No slots defined for {WEEK_DAYS[selectedDayOfWeek === 7 ? 0 : selectedDayOfWeek]}.
          </Text>
        )}

        {!loading && daySlots.map((slot, i) => (
          <ScheduleSlotCard
            key={slot.slotId}
            slot={slot}
            isLive={false}
            onBook={() => openManualBooking(slot.slotId)}
            onApprove={() => Alert.alert('Approve', `Approving slot #${slot.slotId}`)}
          />
        ))}

        {/* Stats */}
        {!loading && (
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: C.primary }]}>
              <Text style={[styles.statLabel, { color: C.liveText, fontFamily: Fonts.semibold }]}>
                CAPACITY
              </Text>
              <Text style={[styles.statBig, { color: C.liveText, fontFamily: Fonts.bold }]}>
                {capacity}%
              </Text>
              <Text style={[styles.statSub, { color: C.liveText, fontFamily: Fonts.medium }]}>
                {totalBookings} of {slotsForDay.length} slots booked
              </Text>
            </View>

            <View style={styles.statsCol}>
              <View style={[styles.statCardSm, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={[styles.statBigSm, { color: C.text, fontFamily: Fonts.bold }]}>
                  {totalBookings}
                </Text>
                <Text style={[styles.statLabel, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
                  BOOKINGS
                </Text>
                <Ionicons
                    name="people-outline"
                    size={18}
                    color={C.textMuted}
                    style={{ position: 'absolute', right: 12, top: 12 }}
                />
              </View>

              <View style={[styles.statCardSm, { backgroundColor: C.background, borderColor: C.border }]}>
                <Text style={[styles.statBigSm, { color: C.text, fontFamily: Fonts.bold }]}>
                  Rs {totalRevenue >= 1000
                    ? `${(totalRevenue / 1000).toFixed(1)}k`
                    : totalRevenue}
                </Text>
                <Text style={[styles.statLabel, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
                  REVENUE
                </Text>
                <TouchableOpacity
                  style={[styles.revenueBtn, { backgroundColor: C.primary }]}
                >
                  <Text style={[{ color: C.liveText, fontSize: 18, fontWeight: '300' }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

      </ScrollView>

      <ManualBookingModal
        visible={!!manualSlot}
        playerName={playerName}
        playerPhone={playerPhone}
        setPlayerName={setPlayerName}
        setPlayerPhone={setPlayerPhone}
        onCancel={() => setManualSlot(null)}
        onConfirm={confirmManualBooking}
        C={C}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:         { flex: 1 },
  header:            { flexDirection: 'row', alignItems: 'center', gap: 14,
                       paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
  backBtn:           { padding: 4 },
  backArrow:         { fontSize: 22 },
  headerTitles:      { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  headerTitle:       { fontSize: 22 },
  headerSub:         { fontSize: 15 },

  scroll:            { paddingHorizontal: 20, paddingBottom: 60, paddingTop: 16 },
  pageSubtitle:      { fontSize: 13, lineHeight: 18, marginBottom: 16 },

  calendarToggle:    { flexDirection: 'row', alignItems: 'center', gap: 10,
                       borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
                       borderWidth: 1, marginBottom: 12 },
  calendarToggleText:{ flex: 1, fontSize: 14 },

  stripScroll:       { marginBottom: 20 },
  stripContent:      { gap: 10, paddingVertical: 4 },
  dayChip:           { alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10,
                       borderRadius: 16, borderWidth: 1, minWidth: 60 },
  dayChipLabel:      { fontSize: 10, letterSpacing: 0.8, marginBottom: 4 },
  dayChipDate:       { fontSize: 22 },

  emptyText:         { textAlign: 'center', marginTop: 40, fontSize: 14 },

  statsRow:          { flexDirection: 'row', gap: 12, marginTop: 28 },
  statCard:          { flex: 1, borderRadius: 20, padding: 16, justifyContent: 'flex-end', minHeight: 140 },
  statLabel:         { fontSize: 10, letterSpacing: 1 },
  statBig:           { fontSize: 38, lineHeight: 44 },
  statSub:           { fontSize: 11, marginTop: 4, lineHeight: 15 },
  statsCol:          { flex: 1, gap: 12 },
  statCardSm:        { borderRadius: 16, padding: 14, borderWidth: 1,
                       flex: 1, position: 'relative', overflow: 'hidden' },
  statBigSm:         { fontSize: 22 },
  revenueBtn:        { position: 'absolute', bottom: 12, right: 12,
                       width: 32, height: 32, borderRadius: 10,
                       alignItems: 'center', justifyContent: 'center' },
});
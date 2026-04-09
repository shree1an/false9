import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';


interface Props {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['January','February','March','April','May','June',
                 'July','August','September','October','November','December'];

export default function ScheduleCalendar({ selectedDate, onDateSelect }: Props) {
  const C = useThemeColors();
  const [viewDate, setViewDate] = useState(new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const isSelected = (day: number) =>
    selectedDate.getDate() === day &&
    selectedDate.getMonth() === month &&
    selectedDate.getFullYear() === year;

  const isToday = (day: number) => {
    const t = new Date();
    return t.getDate() === day && t.getMonth() === month && t.getFullYear() === year;
  };

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <View style={[styles.container, { backgroundColor: C.card, borderColor: C.border }]}>

      {/* Month Nav */}
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={prevMonth} style={[styles.navBtn, { backgroundColor: C.cardAlt }]}>
          <Text style={{ color: C.text, fontSize: 16 }}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.monthTitle, { color: C.text, fontFamily: Fonts.bold }]}>
          {MONTHS[month]} {year}
        </Text>
        <TouchableOpacity onPress={nextMonth} style={[styles.navBtn, { backgroundColor: C.cardAlt }]}>
          <Text style={{ color: C.text, fontSize: 16 }}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Day Labels */}
      <View style={styles.dayLabels}>
        {DAYS.map(d => (
          <Text key={d} style={[styles.dayLabel, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
            {d}
          </Text>
        ))}
      </View>

      {/* Grid */}
      <View style={styles.grid}>
        {cells.map((day, i) => {
          if (!day) return <View key={`empty-${i}`} style={styles.cell} />;
          const selected = isSelected(day);
          const today = isToday(day);
          return (
            <TouchableOpacity
              key={day}
              style={[
                styles.cell,
                selected && { backgroundColor: C.primary, borderRadius: 10 },
                !selected && today && { borderWidth: 1, borderColor: C.primary, borderRadius: 10 },
              ]}
              onPress={() => onDateSelect(new Date(year, month, day))}
            >
              <Text style={[
                styles.cellText,
                { color: selected ? C.liveText : today ? C.primary : C.text },
                { fontFamily: selected || today ? Fonts.bold : Fonts.medium },
              ]}>
                {day}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { borderRadius: 20, paddingTop: 16, paddingHorizontal: 16, borderWidth: 1, marginBottom: 12 },
  monthNav:   { flexDirection: 'row', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: 16 },
  monthTitle: { fontSize: 16 },
  navBtn:     { width: 32, height: 32, borderRadius: 10,
                alignItems: 'center', justifyContent: 'center' },
  dayLabels:  { flexDirection: 'row', marginBottom: 8 },
  dayLabel:   { flex: 1, textAlign: 'center', fontSize: 10, letterSpacing: 0.5 },
  grid:       { flexDirection: 'row', flexWrap: 'wrap' },
  cell:       { width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 10 },
  cellText:   { fontSize: 13 },
});
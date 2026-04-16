import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

interface Slot {
  slotId: number;
  dayOfWeek: number;  // 1=Monday, 2=Tuesday, ... 7=Sunday
  startTime: string;  // "09:00"
  endTime: string;    // "10:00"
  price: number | null;
}

interface Props {
  slots: Slot[];
  selectedDay: string;
  onSelectDay: (day: string) => void;
}

export default function SlotDaySelector({ slots, selectedDay, onSelectDay }: Props) {
  const C = useThemeColors();

  const dayMap: Record<string, number> = {
    MON: 1, TUE: 2, WED: 3, THU: 4, 
    FRI: 5, SAT: 6, SUN: 7,
  };

  const countForDay = (day: string) =>
    slots.filter(slot => slot.dayOfWeek === dayMap[day]).length;

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.strip}
      >
        {DAYS.map(day => {
          const isSelected = selectedDay === day;
          const count = countForDay(day);
          return (
            <TouchableOpacity
              key={day}
              onPress={() => onSelectDay(day)}
              style={[
                styles.dayBtn,
                {
                  backgroundColor: isSelected ? C.primary : C.cardAlt,
                  borderColor: isSelected ? C.primary : C.border,
                },
              ]}
            >
              <Text style={[
                styles.dayText,
                { color: isSelected ? C.liveText : C.text, fontFamily: Fonts.semibold },
              ]}>
                {day}
              </Text>
              {count > 0 && (
                <View style={[styles.badge, { backgroundColor: isSelected ? C.liveText : C.primary }]}>
                  <Text style={[styles.badgeText, { color: isSelected ? C.primary : C.liveText }]}>
                    {count}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Text style={[styles.label, { color: C.textMuted, fontFamily: Fonts.medium }]}>
        {selectedDay} — {countForDay(selectedDay)} slot(s)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  strip:     { gap: 8, paddingVertical: 4, paddingHorizontal: 2 },
  dayBtn:    { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12,
               borderWidth: 1, alignItems: 'center', gap: 4 },
  dayText:   { fontSize: 13 },
  badge:     { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 1 },
  badgeText: { fontSize: 10 },
  label:     { fontSize: 13, marginTop: 12, marginBottom: 12 },
});
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

interface Slot {
  slotId: number;
  startTime: string;
  endTime: string;
  price: number | null;
  isBooked: boolean;
  booking?: any;
}

interface Props {
  slots: Slot[];
  selectedSlotId: number | null;
  onSelect: (slotId: number, price: number, isBooked: boolean) => void;
}

export default function BookingSlotPicker({ slots, selectedSlotId, onSelect }: Props) {
  const C = useThemeColors();

  if (slots.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={[styles.emptyText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
          No slots available for this date
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: C.text, fontFamily: Fonts.bold }]}>
        Select Time Slot
      </Text>
      <View style={styles.grid}>
        {slots.map(slot => {
          const isSelected = selectedSlotId === slot.slotId;
          const isBooked = slot.isBooked;

          return (
            <TouchableOpacity
              key={slot.slotId}
              disabled={isBooked}
              onPress={() => onSelect(slot.slotId, slot.price ?? 0, isBooked)}
              style={[
                styles.slotButton,
                {
                  backgroundColor: isBooked 
                    ? C.cardAlt 
                    : isSelected 
                    ? C.primary 
                    : C.card,
                  borderColor: isBooked
                    ? C.border
                    : isSelected
                    ? C.primary
                    : C.border,
                  opacity: isBooked ? 0.5 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.timeText,
                  {
                    color: isBooked 
                      ? C.text
                      : isSelected 
                      ? C.liveText 
                      : C.text,
                    fontFamily: Fonts.semibold,
                  },
                ]}
              >
                {slot.startTime} - {slot.endTime}
              </Text>
              {isBooked && (
                <Text
                  style={[
                    styles.bookedText,
                    { color: C.text, fontFamily: Fonts.medium },
                  ]}
                >
                  Booked
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 18, marginBottom: 12 },
  emptyText: { textAlign: 'center', fontSize: 14, paddingVertical: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slotButton: {
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: '32%',
    alignItems: 'center',
  },
  timeText: { fontSize: 14 },
  priceText: { fontSize: 12, marginTop: 4 },
  bookedText: { fontSize: 11, marginTop: 2 },
});
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

type Slot = {
  slotId: number;
  startTime: string;
  endTime: string;
  price?: number;
};

type Props = {
  slots: Slot[];
  selectedSlotId?: number | null;
  onSelect?: (slotId: number, price: number) => void;
};

export default function BookingSlotPicker({ slots, selectedSlotId, onSelect }: Props) {
  const C = useThemeColors();

  const formatTime = (time: string) =>
    new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: C.text }]}>AVAILABLE SLOTS</Text>
      <View style={styles.grid}>
        {slots.map((slot) => {
          const active = slot.slotId === selectedSlotId;
          return (
            <TouchableOpacity
              key={slot.slotId}
              onPress={() => onSelect?.(slot.slotId, slot.price ?? 0)}
              style={[
                styles.slotBtn,
                {
                  backgroundColor: active ? C.primary : C.card,
                  borderColor: active ? C.primary : C.border,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.slotText, { color: active ? C.liveText : C.text }]}>
                {formatTime(slot.startTime)}
              </Text>
              {slot.price && (
                <Text style={[styles.priceText, { color: active ? C.liveText : C.textMuted }]}>
                  Rs {slot.price}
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
  section: { marginBottom: 24, paddingHorizontal: 16 },
  sectionLabel: { fontSize: 13, fontWeight: "800", letterSpacing: 1.5, marginBottom: 14 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  slotBtn: {
    width: "30%", paddingVertical: 14,
    borderRadius: 12, borderWidth: 1,
    alignItems: "center", gap: 4,
  },
  slotText: { fontSize: 14, fontWeight: "700" },
  priceText: { fontSize: 11, fontWeight: "600" },
});
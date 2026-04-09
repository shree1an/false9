import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = {
  selected: Date;
  onSelect: (date: Date) => void;
};

export default function BookingDatePicker({ selected, onSelect }: Props) {
  const C = useThemeColors();

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return {
      day: date.toLocaleDateString("en", { weekday: "short" }).toUpperCase(),
      date: date.getDate(),
      full: date,
    };
  });

  return (
    <View style={styles.section}>
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionLabel, { color: C.text }]}>SELECT DATE</Text>
        <Text style={[styles.monthLabel, { color: C.primary }]}>
          {selected.toLocaleDateString("en", { month: "long", year: "numeric" }).toUpperCase()}
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {days.map((d) => {
          const active = d.date === selected.getDate();
          return (
            <TouchableOpacity
              key={d.date}
              onPress={() => onSelect(d.full)}
              style={[
                styles.dateCard,
                {
                  backgroundColor: active ? C.primary : C.card,
                  borderColor: active ? C.primary : C.border,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.dayText, { color: active ? C.liveText : C.textMuted }]}>
                {d.day}
              </Text>
              <Text style={[styles.dateText, { color: active ? C.liveText : C.text }]}>
                {d.date}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24, paddingHorizontal: 16 },
  sectionRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 14,
  },
  sectionLabel: { fontSize: 13, fontWeight: "800", letterSpacing: 1.5 },
  monthLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  dateCard: {
    width: 56, height: 70,
    borderRadius: 14, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
    marginRight: 10, gap: 4,
  },
  dayText: { fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  dateText: { fontSize: 22, fontWeight: "900" },
});
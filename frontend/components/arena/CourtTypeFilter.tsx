import React from "react";
import { ScrollView, TouchableOpacity, Text, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

const FILTERS = ["All Courts", "5v5 Futsal", "7v7 Turf", "5v5 PVC"];

type Props = { selected: string; onSelect: (f: string) => void };

export default function CourtTypeFilter({ selected, onSelect }: Props) {
  const C = useThemeColors();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {FILTERS.map((f) => {
        const active = f === selected;
        return (
          <TouchableOpacity
            key={f}
            onPress={() => onSelect(f)}
            style={[
              styles.pill,
              {
                backgroundColor: active ? C.primary : C.card,
                borderColor: active ? C.primary : C.border,
              },
            ]}
          >
            <Text style={[styles.pillText, { color: active ? C.liveText : C.text }]}>
              {f}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { marginBottom: 16 },
  content: { paddingHorizontal: 16, gap: 8 },
  pill: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1,
  },
  pillText: { fontSize: 13, fontWeight: "700" },
});
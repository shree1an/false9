import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

const POSITIONS = ["FW", "WG", "LW", "RW", "DF", "FGK", "GK"];

type Props = { selected: string[]; onSelect: (p: string[]) => void };

export default function EditPositionPicker({ selected, onSelect }: Props) {
  const C = useThemeColors();

  const toggle = (p: string) => {
    selected.includes(p)
      ? onSelect(selected.filter((s) => s !== p))
      : onSelect([...selected, p]);
  };

  return (
    <View style={styles.wrap}>
      <Text style={[styles.sectionTitle, { color: C.text }]}>TACTICAL PROFILE</Text>
      <Text style={[styles.label, { color: C.textMuted }]}>PREFERRED POSITION</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.row}>
          {POSITIONS.map((p) => {
            const active = selected.includes(p);
            return (
              <TouchableOpacity
                key={p}
                onPress={() => toggle(p)}
                style={[
                  styles.pill,
                  { borderColor: active ? C.primary : C.border },
                ]}
                activeOpacity={0.8}
              >
                <Text style={[styles.pillText, { color: active ? C.primary : C.textMuted }]}>
                  {p}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "900", letterSpacing: 1.5, marginBottom: 20 },
  label: { fontSize: 10, letterSpacing: 1.5, fontWeight: "700", marginBottom: 12 },
  row: { flexDirection: "row", gap: 8 },
  pill: {
    paddingHorizontal: 16, paddingVertical: 9,
    borderRadius: 20, borderWidth: 1.5,
  },
  pillText: { fontSize: 12, fontWeight: "800", letterSpacing: 0.5 },
});
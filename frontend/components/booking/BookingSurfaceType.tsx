import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

const SURFACES = [
  { id: "5aside", icon: "people" as const, badge: "PRO LEAGUE", label: "5-A-SIDE" },
  { id: "7aside", icon: "business" as const, badge: "STADIUM",   label: "7-A-SIDE" },
];

type BookingSurfaceTypeProps = {
  type?: string; // optional, the court type
};

export default function BookingSurfaceType({ type }: BookingSurfaceTypeProps) {
  const C = useThemeColors();
  const [selected, setSelected] = useState(type || "5aside"); // default to 5aside

  useEffect(() => {
    if (type) setSelected(type);
  }, [type]);

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: C.text }]}>SURFACE TYPE</Text>
      <View style={styles.row}>
        {SURFACES.map((s) => {
          const active = s.id === selected;
          return (
            <TouchableOpacity
              key={s.id}
              onPress={() => setSelected(s.id)}
              style={[
                styles.card,
                {
                  backgroundColor: C.card,
                  borderColor: active ? C.primary : C.border,
                  borderWidth: active ? 2 : 1,
                },
              ]}
              activeOpacity={0.8}
            >
              <Ionicons name={s.icon} size={22} color={active ? C.primary : C.textMuted} />
              <Text style={[styles.badge, { color: active ? C.primary : C.textMuted }]}>
                {s.badge}
              </Text>
              <Text style={[styles.label, { color: active ? C.text : C.textMuted }]}>
                {s.label}
              </Text>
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
  row: { flexDirection: "row", gap: 12 },
  card: { flex: 1, borderRadius: 14, padding: 16, gap: 6 },
  badge: { fontSize: 10, fontWeight: "700", letterSpacing: 1.5 },
  label: { fontSize: 18, fontWeight: "900" },
});
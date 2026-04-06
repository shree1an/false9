import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

const DEFAULT_TAGS = ["FAST STRIKER", "SOLID WALL", "PLAYMAKER", "AGGRESSIVE", "TECHNICAL"];

type Props = { selected: string[]; onChange: (tags: string[]) => void };

export default function EditSkillTags({ selected, onChange }: Props) {
  const C = useThemeColors();

  const toggle = (tag: string) => {
    selected.includes(tag)
      ? onChange(selected.filter((t) => t !== tag))
      : onChange([...selected, tag]);
  };

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: C.textMuted }]}>SKILL TAGS</Text>
      <View style={styles.grid}>
        {DEFAULT_TAGS.map((tag) => {
          const active = selected.includes(tag);
          return (
            <TouchableOpacity
              key={tag}
              onPress={() => toggle(tag)}
              style={[
                styles.tag,
                {
                  backgroundColor: active ? "rgba(184,255,60,0.1)" : C.card,
                  borderColor: active ? C.primary : C.border,
                },
              ]}
              activeOpacity={0.8}
            >
              {active && <Ionicons name="flash" size={11} color={C.primary} />}
              <Text style={[styles.tagText, { color: active ? C.primary : C.textMuted }]}>
                {tag}
              </Text>
              {active && <Ionicons name="checkmark-circle" size={13} color={C.primary} />}
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity
          style={[styles.tag, styles.addTag, { borderColor: C.border, backgroundColor: C.card }]}
        >
          <Ionicons name="add" size={13} color={C.textMuted} />
          <Text style={[styles.tagText, { color: C.textMuted }]}>ADD NEW</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 32 },
  label: { fontSize: 10, letterSpacing: 1.5, fontWeight: "700", marginBottom: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 10, borderWidth: 1,
  },
  addTag: { borderStyle: "dashed" },
  tagText: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
});
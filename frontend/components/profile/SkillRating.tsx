import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { UserProfile } from "@/app/(player)/profile";

type Props = { user: UserProfile };

export default function SkillRating({ user }: Props) {
  const C = useThemeColors();

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      <Text style={[styles.label, { color: C.textMuted }]}>SKILL TAGS</Text>

      {user.skillTags.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.tagsRow}>
            {user.skillTags.map((tag) => (
              <View
                key={tag}
                style={[
                  styles.tag,
                  {
                    backgroundColor: "rgba(184,255,60,0.1)",
                    borderColor: C.primary,
                  },
                ]}
              >
                <Ionicons name="flash" size={11} color={C.primary} />
                <Text style={[styles.tagText, { color: C.primary }]}>{tag}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <Text style={[styles.empty, { color: C.textMuted }]}>
          No skill tags yet — add some in Edit Profile
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16, padding: 18,
    borderWidth: 1, marginBottom: 14,
  },
  label: { fontSize: 10, letterSpacing: 2, fontWeight: "700", marginBottom: 12 },
  tagsRow: { flexDirection: "row", gap: 8 },
  tag: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 10, borderWidth: 1,
  },
  tagText: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  empty: { fontSize: 13, fontStyle: "italic" },
});
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

type Review = {
  id: string;
  username: string;
  time: string;
  rating: number;
  comment: string;
};

const REVIEWS: Review[] = [
  {
    id: "1",
    username: "K.MBAPPE_99",
    time: "3 DAYS AGO",
    rating: 5,
    comment:
      "Pitch quality is elite. The turf responsiveness is perfect for quick pivots. Definitely the best arena in the city for high-intensity games.",
  },
  {
    id: "2",
    username: "STRIKER_VOLLEY",
    time: "1 WEEK AGO",
    rating: 5,
    comment:
      "Great lighting for night matches. Changing rooms are top-tier. Slot availability is tight, book early.",
  },
];

export default function BookingReviews({ total = 128 }: { total?: number }) {
  const C = useThemeColors();

  return (
    <View style={styles.section}>
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionLabel, { color: C.text }]}>TACTICAL REVIEWS</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color={C.primary} />
          <Text style={[styles.ratingText, { color: C.text }]}>4.9</Text>
          <Text style={[styles.ratingCount, { color: C.textMuted }]}>({total})</Text>
        </View>
      </View>

      {REVIEWS.map((r) => (
        <View
          key={r.id}
          style={[styles.reviewCard, { backgroundColor: C.card, borderColor: C.border, borderLeftColor: C.primary }]}
        >
          <View style={styles.reviewTop}>
            <View style={[styles.reviewAvatar, { backgroundColor: C.cardAlt }]}>
              <Ionicons name="person" size={16} color={C.textMuted} />
            </View>
            <View style={styles.reviewMeta}>
              <Text style={[styles.reviewName, { color: C.text }]}>{r.username}</Text>
              <Text style={[styles.reviewTime, { color: C.textMuted }]}>{r.time}</Text>
            </View>
            <View style={styles.stars}>
              {Array.from({ length: r.rating }).map((_, i) => (
                <Ionicons key={i} name="star" size={12} color={C.primary} />
              ))}
            </View>
          </View>
          <Text style={[styles.reviewComment, { color: C.textMuted }]}>{r.comment}</Text>
        </View>
      ))}

      <TouchableOpacity style={styles.viewAll}>
        <Text style={[styles.viewAllText, { color: C.textMuted }]}>
          VIEW ALL {total} REVIEWS
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, marginBottom: 40 },
  sectionRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 16,
  },
  sectionLabel: { fontSize: 13, fontWeight: "800", letterSpacing: 1.5 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontSize: 14, fontWeight: "800" },
  ratingCount: { fontSize: 12 },
  reviewCard: {
    borderRadius: 14, padding: 14, marginBottom: 12,
    borderWidth: 1, borderLeftWidth: 3,
  },
  reviewTop: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  reviewAvatar: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: "center", justifyContent: "center",
  },
  reviewMeta: { flex: 1 },
  reviewName: { fontSize: 13, fontWeight: "800" },
  reviewTime: { fontSize: 11, marginTop: 2 },
  stars: { flexDirection: "row", gap: 2 },
  reviewComment: { fontSize: 13, lineHeight: 20 },
  viewAll: { alignItems: "center", marginTop: 8 },
  viewAllText: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
});
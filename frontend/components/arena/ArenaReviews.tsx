import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { getReviewsByArena } from "@/api/review.api";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Review {
  reviewId: number;
  userId: number;
  user: { userName: string };
  rating: number;
  comment: string | null;
  createdAt: string;
}

interface Props {
  arenaId: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  const weeks = Math.floor(days / 7);
  return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ArenaReviews({ arenaId }: Props) {
  const C = useThemeColors();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!arenaId) return;
    fetchReviews();
  }, [arenaId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const data = await getReviewsByArena(arenaId);
      setReviews(data);
    } catch (e: any) {
      console.log("Reviews fetch error:", e.response?.data ?? e.message);
    } finally {
      setLoading(false);
    }
  };

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "—";

  const displayed = showAll ? reviews : reviews.slice(0, 3);

  if (!arenaId) return null;

  return (
    <View style={styles.section}>

      {/* Header */}
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionLabel, { color: C.text }]}>PLAYER REVIEWS</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color={C.primary} />
          <Text style={[styles.ratingText, { color: C.text }]}>{avgRating}</Text>
          <Text style={[styles.ratingCount, { color: C.textMuted }]}>({reviews.length})</Text>
        </View>
      </View>

      {/* Review list */}
      {loading ? (
        <ActivityIndicator size="small" color={C.primary} style={{ marginVertical: 20 }} />
      ) : reviews.length === 0 ? (
        <Text style={[styles.emptyText, { color: C.textMuted }]}>
          No reviews yet
        </Text>
      ) : (
        <>
          {displayed.map((r) => (
            <View
              key={r.reviewId}
              style={[
                styles.reviewCard,
                { backgroundColor: C.card, borderColor: C.border, borderLeftColor: C.primary },
              ]}
            >
              <View style={styles.reviewTop}>
                <View style={[styles.reviewAvatar, { backgroundColor: C.cardAlt }]}>
                  <Ionicons name="person" size={16} color={C.textMuted} />
                </View>
                <View style={styles.reviewMeta}>
                  <Text style={[styles.reviewName, { color: C.text }]}>
                    {r.user?.userName ?? "Player"}
                  </Text>
                  <Text style={[styles.reviewTime, { color: C.textMuted }]}>
                    {timeAgo(r.createdAt)}
                  </Text>
                </View>
                <View style={styles.stars}>
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Ionicons key={i} name="star" size={12} color={C.primary} />
                  ))}
                </View>
              </View>
              {r.comment && (
                <Text style={[styles.reviewComment, { color: C.textMuted }]}>{r.comment}</Text>
              )}
            </View>
          ))}

          {reviews.length > 3 && (
            <TouchableOpacity style={styles.viewAll} onPress={() => setShowAll((v) => !v)}>
              <Text style={[styles.viewAllText, { color: C.text }]}>
                {showAll ? "SHOW LESS" : `VIEW ALL ${reviews.length} REVIEWS`}
              </Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, marginVertical: 10 },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionLabel: { fontSize: 13, fontWeight: "800", letterSpacing: 1.5 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontSize: 14, fontWeight: "800" },
  ratingCount: { fontSize: 12 },
  reviewCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderLeftWidth: 3,
  },
  reviewTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  reviewAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewMeta: { flex: 1 },
  reviewName: { fontSize: 13, fontWeight: "800" },
  reviewTime: { fontSize: 11, marginTop: 2 },
  stars: { flexDirection: "row", gap: 2 },
  reviewComment: { fontSize: 13, lineHeight: 20 },
  emptyText: { fontSize: 13, textAlign: "center", marginVertical: 20 },
  viewAll: { alignItems: "center", marginTop: 8 },
  viewAllText: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
});
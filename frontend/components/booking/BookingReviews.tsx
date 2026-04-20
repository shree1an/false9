import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { AuthContext } from "@/context/AuthContext";
import { createReview, getReviewsByArena } from "@/api/review.api";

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

function StarPicker({
  value,
  onChange,
  color,
}: {
  value: number;
  onChange: (v: number) => void;
  color: string;
}) {
  return (
    <View style={{ flexDirection: "row", gap: 4 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onChange(star)} activeOpacity={0.7}>
          <Ionicons
            name={star <= value ? "star" : "star-outline"}
            size={22}
            color={star <= value ? color : "#888"}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function BookingReviews({ arenaId }: Props) {
  const C = useThemeColors();
  const { user } = useContext(AuthContext);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAll, setShowAll] = useState(false);

  // form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  // ── fetch ──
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

  // ── submit ──
  const handleSubmit = async () => {
    // Guard: arenaId must be a valid number
    if (!arenaId || isNaN(Number(arenaId))) {
      Alert.alert("Error", "Invalid arena. Please try again.");
      return;
    }

    if (!user?.id) {
      Alert.alert("Error", "You must be logged in to leave a review");
      return;
    }

    if (!comment.trim()) {
      Alert.alert("Error", "Please write a comment");
      return;
    }

    try {
      setSubmitting(true);
      await createReview({
        arenaId: Number(arenaId),
        userId: Number(user.id),
        rating,
        comment: comment.trim(),
      });
      setComment("");
      setRating(5);
      await fetchReviews();
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.message ?? "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  // ── derived ──
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "—";

  const displayed = showAll ? reviews : reviews.slice(0, 3);

  // Guard: don't render if arenaId is missing
  if (!arenaId) {
    return null;
  }

  return (
    <View style={styles.section}>

      {/* Header */}
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionLabel, { color: C.text }]}>TACTICAL REVIEWS</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color={C.primary} />
          <Text style={[styles.ratingText, { color: C.text }]}>{avgRating}</Text>
          <Text style={[styles.ratingCount, { color: C.textMuted }]}>({reviews.length})</Text>
        </View>
      </View>

      {/* ── Write a review ── */}
      <View style={[styles.inputCard, { backgroundColor: C.card, borderColor: C.border }]}>
        <Text style={[styles.inputLabel, { color: C.text }]}>LEAVE A REVIEW</Text>

        <StarPicker value={rating} onChange={setRating} color={C.primary} />

        <TextInput
          style={[styles.textInput, { backgroundColor: C.cardAlt, color: C.text, borderColor: C.border }]}
          placeholder="Share your experience..."
          placeholderTextColor={C.textMuted}
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={3}
          maxLength={500}
        />

        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: C.primary }, submitting && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.8}
        >
          {submitting ? (
            <ActivityIndicator size="small" style={{ color: C.text }} />
          ) : (
            <Text style={[styles.submitBtnText, { color: C.livetext }]}>POST REVIEW</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Review list ── */}
      {loading ? (
        <ActivityIndicator size="small" color={C.primary} style={{ marginVertical: 20 }} />
      ) : reviews.length === 0 ? (
        <Text style={[styles.emptyText, { color: C.textMuted }]}>
          No reviews yet. Be the first!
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
  section: { paddingHorizontal: 16, marginBottom: 40 },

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

  inputCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    gap: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  textInput: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    fontSize: 13,
    lineHeight: 20,
    minHeight: 80,
    textAlignVertical: "top",
  },
  submitBtn: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnText: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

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
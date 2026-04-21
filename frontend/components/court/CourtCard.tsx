import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, ImageSourcePropType } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

export type Court = {
  id: string;
  name: string;
  location: string;
  rating: number;
  reviewCount: number;
  price: string;
  image: ImageSourcePropType;
  imageUrl?: string;
  slots: {
    slotId: number;
    startTime: string;
    endTime: string;
    price?: number;
  }[];
};

export default function CourtCard({ court, onBook }: { court: Court; onBook?: () => void }) {
  const C = useThemeColors();
  const [selectedSlot, setSelectedSlot] = useState<number | null>(court.slots[0]?.slotId ?? null);

  const formatTime = (time: string) => {
    // Handle both "HH:mm:ss" and full ISO datetime strings
    if (time.includes("T")) {
      return new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    // "HH:mm:ss" → just take first 5 chars
    return time.slice(0, 5);
  };

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>

      {/* Image + Price Badge */}
      <View style={[styles.imageWrap, { borderBottomWidth: 1, borderColor: C.border }]}>
        <Image
          source={court.imageUrl ? { uri: court.imageUrl } : court.image}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={[styles.priceBadge, { backgroundColor: C.primary }]}>
          <Text style={[styles.priceText, { color: C.liveText }]}>{court.price}</Text>
        </View>
      </View>

      {/* Body */}
      <View style={styles.body}>

        {/* Name + Rating + Location */}
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.courtName, { color: C.text }]} numberOfLines={1}>
              {court.name}
            </Text>
            <View style={styles.locationRow}>
              <Ionicons name="location-sharp" size={11} color={C.textMuted} />
              <Text style={[styles.location, { color: C.textMuted }]} numberOfLines={1}>
                {court.location}
              </Text>
            </View>
          </View>

          {/* Rating pill with review count */}
          <View style={[styles.ratingPill, { backgroundColor: C.cardAlt }]}>
            <Ionicons name="star" size={11} color={C.primary} />
            <Text style={[styles.rating, { color: C.text }]}>
              {court.rating > 0 ? court.rating.toFixed(1) : "New"}
            </Text>
            {court.reviewCount > 0 && (
              <Text style={[styles.reviewCount, { color: C.textMuted }]}>
                ({court.reviewCount})
              </Text>
            )}
          </View>
        </View>

        {/* Slots section */}
        <View style={styles.slotSection}>
          <Text style={[styles.slotLabel, { color: C.textMuted }]}>AVAILABLE SLOTS</Text>
          {court.slots.length === 0 ? (
            <Text style={[styles.noSlots, { color: C.textMuted }]}>No slots available today</Text>
          ) : (
            <View style={styles.slotsRow}>
              {court.slots.slice(0, 4).map((slot) => {
                const active = slot.slotId === selectedSlot;
                return (
                  <TouchableOpacity
                    key={slot.slotId}
                    onPress={() => setSelectedSlot(slot.slotId)}
                    style={[
                      styles.slotBtn,
                      {
                        backgroundColor: active ? C.primary : C.cardAlt,
                        borderColor: active ? C.primary : C.border,
                      },
                    ]}
                  >
                    <Text style={[styles.slotText, { color: active ? C.liveText : C.text }]}>
                      {formatTime(slot.startTime)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              {court.slots.length > 4 && (
                <View style={[styles.moreSlotsBadge, { backgroundColor: C.cardAlt }]}>
                  <Text style={[styles.moreSlots, { color: C.textMuted }]}>
                    +{court.slots.length - 4} more
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Book Button */}
        <TouchableOpacity
          style={[styles.bookBtn, { backgroundColor: C.primary }]}
          activeOpacity={0.85}
          onPress={() => onBook?.()}
        >
          <Text style={[styles.bookText, { color: C.liveText }]}>BOOK NOW</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
  },
  imageWrap: {
    width: "100%",
    height: 150,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  priceBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  priceText: { fontSize: 12, fontWeight: "800" },

  body: { padding: 14, gap: 12 },

  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  courtName: { fontSize: 16, fontWeight: "800", marginBottom: 4 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  location: { fontSize: 11, fontWeight: "600" },

  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
  },
  rating: { fontSize: 13, fontWeight: "700" },
  reviewCount: { fontSize: 11 },

  slotSection: { gap: 8 },
  slotLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  noSlots: { fontSize: 12, fontStyle: "italic" },
  slotsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  slotBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  slotText: { fontSize: 11, fontWeight: "700" },
  moreSlotsBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    justifyContent: "center",
  },
  moreSlots: { fontSize: 11, fontWeight: "700" },

  bookBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  bookText: { fontSize: 13, fontWeight: "900", letterSpacing: 1 },
});
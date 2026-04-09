import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, ImageSourcePropType } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

export type Court = {
  id: string;
  name: string;
  location: string;
  rating: number;
  price: string;
  image: ImageSourcePropType;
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

  const formatTime = (time: string) =>
    new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>

      {/* Image + Price Badge */}
      <View style={[styles.imageWrap, { borderBottomWidth: 1, borderColor: C.border }]}>
        <Image source={court.image} style={styles.image} resizeMode="cover" />
        <View style={[styles.priceBadge, { backgroundColor: C.primary }]}>
          <Text style={[styles.priceText, { color: C.liveText }]}>{court.price}</Text>
        </View>
      </View>

      {/* Body */}
      <View style={styles.body}>

        {/* Name + Rating + Location in one row */}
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
          <View style={styles.ratingPill}>
            <Ionicons name="star" size={11} color={C.primary} />
            <Text style={[styles.rating, { color: C.text }]}>{court.rating}</Text>
          </View>
        </View>

        {/* Slots + Book in one row */}
        <View style={styles.bottomRow}>
          <View style={styles.slotsRow}>
            {court.slots.slice(0, 3).map((slot) => {
              const active = slot.slotId === selectedSlot;
              return (
                <TouchableOpacity
                  key={slot.slotId}
                  onPress={() => setSelectedSlot(slot.slotId)}
                  style={[
                    styles.slotBtn,
                    { backgroundColor: active ? C.primary : C.cardAlt, borderColor: active ? C.primary : C.border },
                  ]}
                >
                  <Text style={[styles.slotText, { color: active ? C.liveText : C.text }]}>
                    {formatTime(slot.startTime)}
                  </Text>
                </TouchableOpacity>
              );
            })}
            {court.slots.length > 3 && (
              <Text style={[styles.moreSlots, { color: C.textMuted }]}>+{court.slots.length - 3}</Text>
            )}
          </View>

          <TouchableOpacity
            style={[styles.bookBtn, { backgroundColor: C.primary }]}
            activeOpacity={0.85}
            onPress={() => onBook?.()}
          >
            <Text style={[styles.bookText, { color: C.liveText }]}>BOOK</Text>
          </TouchableOpacity>
        </View>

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
    height: 140,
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
  body: { padding: 12 },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  courtName: { fontSize: 16, fontWeight: "800", marginBottom: 2 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  location: { fontSize: 11, fontWeight: "600" },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  rating: { fontSize: 13, fontWeight: "700" },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  slotsRow: {
    flexDirection: "row",
    gap: 6,
    flex: 1,
    flexWrap: "wrap",
  },
  slotBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  slotText: { fontSize: 11, fontWeight: "700" },
  moreSlots: { fontSize: 11, fontWeight: "700", alignSelf: "center" },
  bookBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  bookText: { fontSize: 12, fontWeight: "900", letterSpacing: 1 },
});
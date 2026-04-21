import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions, ActivityIndicator, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { getAllCourts } from "@/api/court.api";
import { getAvailableSlots } from "@/api/slot.api";
import { formatLocalDateYYYYMMDD, getLocalSlotDateTime, isSameLocalDay } from "@/utils/date";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.65;

export default function NearbyCourts() {
  const C = useThemeColors();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [courts, setCourts] = useState<
    { id: string; name: string; arenaName: string; imageUrl: string; availableCount: number }[]
  >([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const today = formatLocalDateYYYYMMDD(new Date());
        const now = new Date();
        const res = await getAllCourts();

        const mapped = await Promise.all(
          (res.data ?? []).slice(0, 10).map(async (court: any) => {
            let availableCount = 0;
            try {
              const slotsRes = await getAvailableSlots(court.courtId, today);
              const slots = slotsRes.data ?? [];
              availableCount = slots.filter((s: any) => {
                if (s?.isBooked !== false) return false;
                const start = getLocalSlotDateTime(now, String(s.startTime ?? ""));
                return !(isSameLocalDay(now, start) && now >= start);
              }).length;
            } catch {
              availableCount = 0;
            }

            const imageUrl =
              court?.arena?.bannerImage ||
              court?.arena?.arenaImages?.[0] ||
              "https://via.placeholder.com/400";

            return {
              id: String(court.courtId),
              name: court.courtName,
              arenaName: court?.arena?.arenaName ?? "Arena",
              imageUrl,
              availableCount,
            };
          })
        );

        setCourts(mapped.filter((c) => c.availableCount > 0).slice(0, 6));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <View style={styles.section}>
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionLabel, { color: C.textLabel }]}>NEARBY AVAILABLE COURTS</Text>
        <TouchableOpacity onPress={() => router.push("/(player)/courts")}>
          <Text style={[styles.seeAll, { color: C.primary }]}>SEE ALL</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={C.primary} />
          </View>
        ) : courts.length === 0 ? (
          <View style={styles.loadingRow}>
            <Text style={{ color: C.textMuted }}>No courts with slots right now</Text>
          </View>
        ) : (
          courts.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => router.push(`/(player)/courts/${c.id}/booking`)}
            >
              <View style={[styles.courtImage, { backgroundColor: "#0f1f17" }]}>
                <Image source={{ uri: c.imageUrl }} style={styles.image} resizeMode="cover" />
              </View>
              <Text style={[styles.courtName, { color: C.text }]} numberOfLines={1}>
                {c.name}
              </Text>
              <Text style={[styles.arenaName, { color: C.textMuted }]} numberOfLines={1}>
                {c.arenaName}
              </Text>
              <View style={styles.slotsRow}>
                <Ionicons name="flash" size={12} color={C.slotGreen} />
                <Text style={[styles.slotsText, { color: C.slotGreen }]}>
                  {c.availableCount} Slot{c.availableCount !== 1 ? "s" : ""} available
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 28, },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionLabel: { fontSize: 11, letterSpacing: 2, fontWeight: "700" },
  seeAll: { fontSize: 12, fontWeight: "700", letterSpacing: 0.5 },
  scroll: { marginHorizontal: -16, paddingLeft: 16 },
  card: { width: CARD_WIDTH, marginRight: 12 },
  courtImage: {
    width: "100%",
    height: 160,
    borderRadius: 14,
    marginBottom: 10,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  loadingRow: { width: CARD_WIDTH, height: 200, justifyContent: "center", alignItems: "center" },
  distanceBadge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  distanceText: { fontSize: 11, color: "#fff", fontWeight: "700" },
  courtName: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
  arenaName: { fontSize: 12, fontWeight: "600", marginBottom: 6 },
  slotsRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  slotsText: { fontSize: 12, fontWeight: "600" },
});
import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import CourtCard, { Court } from "@/components/court/CourtCard";
import { getAllCourts } from "@/api/court.api";
import { getAvailableSlots } from "@/api/slot.api";
import { formatLocalDateYYYYMMDD, getLocalSlotDateTime, isSameLocalDay } from "@/utils/date";

export default function CourtsScreen() {
  const C = useThemeColors();
  const router = useRouter();

  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourts();
  }, []);

  const loadCourts = async () => {
    try {
      const res = await getAllCourts();
      const today = formatLocalDateYYYYMMDD(new Date()); // local date, avoids UTC offset issues
      const now = new Date();

      // Fetch available slots for each court in parallel
      const mapped = await Promise.all(
        res.data.map(async (court: any) => {
          const basePrice = court.arena?.basePricing ?? 0;

          const reviews: any[] = court.arena?.reviews ?? [];
          const avgRating =
            reviews.length > 0
              ? parseFloat(
                  (reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length).toFixed(1)
                )
              : 0;

          let availableSlots: any[] = [];
          try {
            const slotsRes = await getAvailableSlots(court.courtId, today);
            const allSlots = slotsRes.data ?? [];
            // Only unbooked slots for TODAY (already server-filtered by date)
            availableSlots = allSlots.filter((s: any) => {
              if (s?.isBooked !== false) return false;
              // For today only: hide slots whose start time already passed (local time)
              const start = getLocalSlotDateTime(now, String(s.startTime ?? ""));
              return !(isSameLocalDay(now, start) && now >= start);
            });
          } catch {
            availableSlots = [];
          }

          return {
            id: court.courtId.toString(),
            name: court.courtName,
            location: court.arena?.location ?? "Unknown",
            rating: avgRating,
            reviewCount: reviews.length,
            price: basePrice > 0 ? `Rs ${basePrice}/hr` : "Free",
            image: {
              uri:
                court.arena?.bannerImage ||
                court.arena?.arenaImages?.[0] ||
                "https://via.placeholder.com/400",
            },
            slots: availableSlots.map((s: any) => ({
              slotId: s.slotId,
              startTime: s.startTime,  // "09:00:00" format
              endTime: s.endTime,
              price: s.price,
            })),
          };
        })
      );

      setCourts(mapped);
    } catch (e: any) {
      console.log("Courts load error:", e.response?.data ?? e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = (court: Court) => {
    router.push(`/courts/${court.id}/booking`);
  };

  if (loading) {
    return <ActivityIndicator size="large" color={C.primary} style={{ flex: 1 }} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: "transparent" }}>
      <View style={styles.header}>
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: C.card }]}>
          <Ionicons name="arrow-back" size={20} color={C.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: C.primary }]}>Available Courts</Text>
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: C.card }]}>
          <Ionicons name="search" size={20} color={C.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {courts.length === 0 ? (
          <Text style={[styles.empty, { color: C.textMuted }]}>No courts available</Text>
        ) : (
          courts.map(court => (
            <CourtCard
              key={court.id}
              court={court}
              onBook={() => handleBook(court)}
            />
          ))
        )}
        <View style={{ height: 16 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    padding: 16,
    gap: 20,
  },
  empty: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 14,
  },
});
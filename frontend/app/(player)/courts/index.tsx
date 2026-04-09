import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import CourtCard, { Court } from "@/components/court/CourtCard";
import { getAllCourts } from "@/api/court.api";

export default function CourtsScreen() {
  const C = useThemeColors();
  const router = useRouter();

  const [courts, setCourts] = useState<Court[]>([]);

  const todayStr = new Date().toDateString();

  useEffect(() => {
    loadCourts();
  }, []);

  const loadCourts = async () => {
    try {
      const res = await getAllCourts(); // fetch all arenas
      console.log("API Response:", res.data);

      const mapped = res.data.map((court: any) => ({
        id: court.courtId.toString(),
        name: court.courtName,
        location: court.arena?.location || "Unknown",
        rating: court.arena?.rating || 0,
        price: court.slots?.[0]?.price ? `Rs ${court.slots[0].price}/hr` : "Rs 0/hr",
        image: { uri: "https://via.placeholder.com/400" },
        slots: court.slots?.filter((s: any) =>
        new Date(s.startTime).toDateString() === todayStr  // ← only today's slots
          ).map((s: any) => ({
            slotId: s.slotId,
            startTime: s.startTime,
            endTime: s.endTime,
            price: s.price,
        })) || [],
      }));

      console.log("Mapped Courts:", mapped);
      setCourts(mapped);
    } catch (e) {
      console.log(e);
    }
  };

  const handleBook = (court: Court) => {
      console.log("Navigating with court:", court.id); // ← add this

    router.push(`/courts/${court.id}/booking`);
  };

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
        {courts.map(court => (
          <CourtCard 
            key={court.id} 
            court={court} 
            onBook={() => handleBook(court)} 
          />
        ))}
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
});
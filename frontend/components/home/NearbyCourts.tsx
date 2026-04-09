import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.65;

const COURTS = [
  { id: "1", name: "Urban Kick Arena", slots: 3, distance: "2.4 KM", bg: "#1a2e1a" },
  { id: "2", name: "SkyRoof Sports",   slots: 1, distance: "4.8 KM", bg: "#1a2520" },
];

export default function NearbyCourts() {
  const C = useThemeColors();

  return (
    <View style={styles.section}>
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionLabel, { color: C.textLabel }]}>NEARBY AVAILABLE COURTS</Text>
        <TouchableOpacity>
          <Text style={[styles.seeAll, { color: C.primary }]}>SEE ALL</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
        {COURTS.map((c) => (
          <TouchableOpacity key={c.id} style={styles.card} activeOpacity={0.8}>
            <View style={[styles.courtImage, { backgroundColor: c.bg }]}>
              <Ionicons name="football-outline" size={36} color="rgba(255,255,255,0.15)" />
              <View style={styles.distanceBadge}>
                <Text style={styles.distanceText}>{c.distance}</Text>
              </View>
            </View>
            <Text style={[styles.courtName, { color: C.text }]}>{c.name}</Text>
            <View style={styles.slotsRow}>
              <Ionicons name="flash" size={12} color={C.slotGreen} />
              <Text style={[styles.slotsText, { color: C.slotGreen }]}>
                {c.slots} Slot{c.slots !== 1 ? "s" : ""} available
              </Text>
            </View>
          </TouchableOpacity>
        ))}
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
  slotsRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  slotsText: { fontSize: 12, fontWeight: "600" },
});
import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { getArenaBookings, updateBookingStatus } from "@/api/booking.api";

const TABS = ["TODAY", "UPCOMING", "PENDING", "APPROVED"];

export default function ArenaBookingsScreen() {
  const C = useThemeColors();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("TODAY");

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await getArenaBookings();
      setBookings(res.data);
    } catch (e: any) {
      console.log(e.response?.data ?? e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatus = async (bookingId: number, status: string) => {
    try {
      await updateBookingStatus(bookingId, status);
      Alert.alert("Success", `Booking ${status.toLowerCase()}`);
      load();
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.message ?? "Failed");
    }
  };

  const filterBookings = () => {
    const today = new Date().toDateString();
    const now = new Date();

    switch (activeTab) {
      case "TODAY":
        return bookings.filter(b =>
          new Date(b.bookingDate).toDateString() === today
        );
      case "UPCOMING":
        return bookings.filter(b => {
          const [hours, minutes] = b.slot.endTime.split(':').map(Number);
          const endDateTime = new Date(b.bookingDate);
          endDateTime.setHours(hours, minutes, 0);
          return endDateTime > now && ["PENDING", "APPROVED"].includes(b.status);
        });
      case "PENDING":
        return bookings.filter(b => b.status === "PENDING");
      case "APPROVED":
        return bookings.filter(b => b.status === "APPROVED");
      default:
        return bookings;
    }
  };

  const filtered = filterBookings();

  if (loading) return <ActivityIndicator size="large" color={C.primary} style={{ flex: 1 }} />;

  return (
    <View style={{ flex: 1, backgroundColor: "transparent" }}>
      {/* Page Header */}
      <View style={styles.pageHeader}>
        <View>
          <Text style={[styles.sectionLabel, { color: C.textLabel }]}>
            ARENA MANAGEMENT
          </Text>
          <Text style={[styles.pageTitle, { color: C.text }]}>Bookings</Text>
        </View>
      </View>

      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
      >
        {TABS.map(tab => {
          const active = tab === activeTab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                {
                  backgroundColor: active ? C.primary : C.card,
                  borderColor: active ? C.primary : C.border,
                },
              ]}
            >
              <Text style={[styles.tabText, { color: active ? C.liveText : C.textMuted }]}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Booking List */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 30 }}
      >
        {filtered.length === 0 && (
          <Text style={{ color: C.textMuted, textAlign: "center", marginTop: 40 }}>
            No bookings in this category
          </Text>
        )}
        {filtered.map((b: any) => (
          <View 
            key={b.bookingId} 
            style={[
              styles.card, 
              { 
                backgroundColor: C.card, 
                borderColor: C.border,
                marginBottom: 12
              }
            ]}
          >
            {/* User + Status */}
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.username, { color: C.text }]}>
                  {b.manualName || b.user?.userName || "Unknown"}
                </Text>
                <Text style={[styles.meta, { color: C.textMuted, marginTop: 2 }]}>
                  {b.manualPhone || b.user?.phone || "N/A"}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: statusColor(b.status) }]}>
                <Text style={styles.badgeText}>{b.status}</Text>
              </View>
            </View>

            {/* Court + Time */}
            <Text style={[styles.meta, { color: C.textMuted }]}>
              {b.slot.court.courtName} • {b.slot.court.arena.arenaName}
            </Text>
            <Text style={[styles.meta, { color: C.textMuted }]}>
              {new Date(b.bookingDate).toLocaleDateString()} • {b.slot.startTime} – {b.slot.endTime}
            </Text>
            {b.slot.price && (
              <Text style={[styles.price, { color: C.primary }]}>Rs {b.slot.price}</Text>
            )}

            {/* Approve / Reject for PENDING */}
            {b.status === "PENDING" && (
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: C.primary }]}
                  onPress={() => handleStatus(b.bookingId, "APPROVED")}
                >
                  <Text style={[styles.btnText, { color: C.liveText }]}>APPROVE</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, { backgroundColor: C.cardAlt, borderColor: C.border, borderWidth: 1 }]}
                  onPress={() => handleStatus(b.bookingId, "REJECTED")}
                >
                  <Text style={[styles.btnText, { color: C.text }]}>REJECT</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Cancel for APPROVED */}
            {b.status === "APPROVED" && (() => {
              const [hours, minutes] = b.slot.endTime.split(':').map(Number);
              const endDateTime = new Date(b.bookingDate);
              endDateTime.setHours(hours, minutes, 0);
              return endDateTime > new Date();
            })() && (
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: C.cardAlt, borderColor: C.border, borderWidth: 1, marginTop: 12 }]}
                onPress={() => handleStatus(b.bookingId, "CANCELLED")}
              >
                <Text style={[styles.btnText, { color: C.text }]}>CANCEL</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const statusColor = (status: string) => {
  switch (status) {
    case "APPROVED":  return "#22c55e";
    case "REJECTED":  return "#ef4444";
    case "CANCELLED": return "#6b7280";
    default:          return "#f59e0b";
  }
};

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: "900", paddingHorizontal: 16, paddingTop: 16, letterSpacing: 1 },
  tabsRow: { 
    paddingHorizontal: 16, 
    paddingTop: 12,
    gap: 8,
    alignItems: "flex-start",
  },
  tab: {
    paddingHorizontal: 18, 
    paddingTop: 5,
    paddingBottom: 7,
    borderRadius: 20, 
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  tabText: { fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  card: { 
    borderRadius: 16, 
    padding: 16, 
    borderWidth: 1,
    marginBottom: 12,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  username: { fontSize: 16, fontWeight: "800" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: "800", color: "#fff" },
  meta: { fontSize: 12, marginBottom: 4 },
  price: { fontSize: 16, fontWeight: "800", marginTop: 4 },
  actions: { flexDirection: "row", gap: 10, marginTop: 12 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  btnText: { fontSize: 13, fontWeight: "800", letterSpacing: 1 },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 16,
    paddingHorizontal: 16,
  },
  sectionLabel: { fontSize: 11, letterSpacing: 1.2, marginBottom: 4 },
  pageTitle: { fontSize: 38, letterSpacing: -1, lineHeight: 42 },
  addBtn: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  addBtnText: { fontSize: 28, fontWeight: '300', lineHeight: 32, marginTop: -2 },
});
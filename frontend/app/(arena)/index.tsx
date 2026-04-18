import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import HomeHeader from "@/components/home/HomeHeader";
import { getArenaBookings, updateBookingStatus } from "@/api/booking.api";

export default function ArenaDashboard() {
  const C = useThemeColors();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Weekly');

  const load = async () => {
    try {
      const res = await getArenaBookings();
      setBookings(res.data);
    } catch (e: any) {
      console.log("Dashboard error:", e.response?.data ?? e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleStatus = async (bookingId: number, status: string) => {
    try {
      await updateBookingStatus(bookingId, status);
      load(); // refresh
    } catch (e: any) {
      console.log("Status error:", e.response?.data ?? e.message);
    }
  };

  // Compute stats from real bookings
  const today = new Date().toDateString();
  const todayBookings = bookings.filter(b => {
    const bookingDate = new Date(b.bookingDate).toDateString();
    return bookingDate === today;
  });
  
  const pendingBookings = bookings.filter(b => b.status === "PENDING");
  const approvedToday = todayBookings.filter(b => b.status === "APPROVED");
  const revenueToday = approvedToday.reduce((sum, b) => sum + (b.slot?.price ?? 0), 0);
  const courtsActive = [...new Set(bookings.map(b => b.slot?.court?.courtId).filter(id => id))].length;

  // Weekly revenue calculation
  const getWeeklyRevenue = () => {
    const now = new Date();
    const weekDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    const revenueByDay: { [key: string]: number } = {
      MON: 0, TUE: 0, WED: 0, THU: 0, FRI: 0, SAT: 0, SUN: 0
    };

    // Get current week's start (Monday)
    const currentDay = now.getDay();
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);

    bookings
      .filter(b => b.status === 'APPROVED')
      .forEach(b => {
        const bookingDate = new Date(b.bookingDate);
        if (bookingDate >= monday && bookingDate <= now) {
          const dayIndex = bookingDate.getDay();
          const dayKey = dayIndex === 0 ? 'SUN' : weekDays[dayIndex - 1];
          revenueByDay[dayKey] += b.slot?.price ?? 0;
        }
      });

    return { weekDays, revenueByDay };
  };

  const { weekDays, revenueByDay } = getWeeklyRevenue();
  const maxRevenue = Math.max(...Object.values(revenueByDay), 1);
  const totalWeeklyRevenue = Object.values(revenueByDay).reduce((sum, val) => sum + val, 0);

  // Court revenue breakdown
  const courtRevenue = bookings
    .filter(b => b.status === 'APPROVED')
    .reduce((acc, b) => {
      const courtName = b.slot?.court?.courtName || 'Unknown Court';
      const courtId = b.slot?.court?.courtId || 0;
      if (!acc[courtId]) {
        acc[courtId] = { name: courtName, revenue: 0, bookings: 0 };
      }
      acc[courtId].revenue += b.slot?.price ?? 0;
      acc[courtId].bookings += 1;
      return acc;
    }, {} as { [key: string]: { name: string; revenue: number; bookings: number } });

  const topCourts = Object.values(courtRevenue)
    .sort((a: any, b: any) => b.revenue - a.revenue)
    .slice(0, 3);

  // Occupancy calculation
  const totalSlots = bookings.length;
  const bookedSlots = bookings.filter(b => b.status === 'APPROVED').length;
  const occupancyRate = totalSlots > 0 ? Math.round((bookedSlots / totalSlots) * 100) : 0;

  // Peak time calculation
  const peakHour = bookings
    .filter(b => b.status === 'APPROVED')
    .reduce((acc, b) => {
      const hour = b.slot?.startTime?.split(':')[0] || '18';
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

  const peakTime = Object.entries(peakHour).sort((a: any, b: any) => b[1] - a[1])[0]?.[0] || '18';

  // Average duration
  const avgDuration = bookings.length > 0 ? 60 : 0; // Placeholder - could calculate from slot times

  if (loading) return <ActivityIndicator size="large" color={C.primary} style={{ flex: 1 }} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <HomeHeader />

      {/* Alert Banner — only if pending */}
      {pendingBookings.length > 0 && (
        <View style={[styles.alertBox, { backgroundColor: C.cardAlt }]}>
          <Ionicons name="flash" size={18} color="#ffae00" />
          <Text style={[styles.alertText, { fontFamily: Fonts.medium }]}>
            {pendingBookings.length} booking{pendingBookings.length > 1 ? "s" : ""} awaiting approval
          </Text>
        </View>
      )}

      {/* Stats */}
      <View style={styles.grid}>
        <View style={[styles.card, { backgroundColor: C.card }]}>
          <Ionicons name="calendar" size={20} color="#42cc62" />
          <Text style={[styles.cardValue, { color: C.text, fontFamily: Fonts.bold }]}>
            {todayBookings.length}
          </Text>
          <Text style={[styles.cardLabel, { color: C.textMuted, fontFamily: Fonts.medium }]}>
            Bookings Today
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: C.card }]}>
          <Ionicons name="cash" size={20} color="#5ca8ff" />
          <Text style={[styles.cardValue, { color: C.text, fontFamily: Fonts.bold }]}>
            Rs {revenueToday}
          </Text>
          <Text style={[styles.cardLabel, { color: C.textMuted, fontFamily: Fonts.medium }]}>
            Revenue Today
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: C.card }]}>
          <Ionicons name="hourglass" size={20} color="#ffae00" />
          <Text style={[styles.cardValue, { color: C.text, fontFamily: Fonts.bold }]}>
            {pendingBookings.length}
          </Text>
          <Text style={[styles.cardLabel, { color: C.textMuted, fontFamily: Fonts.medium }]}>
            Pending Approval
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: C.card }]}>
          <Ionicons name="grid" size={20} color="#b48bff" />
          <Text style={[styles.cardValue, { color: C.text, fontFamily: Fonts.bold }]}>
            {courtsActive}
          </Text>
          <Text style={[styles.cardLabel, { color: C.textMuted, fontFamily: Fonts.medium }]}>
            Courts Active
          </Text>
        </View>
      </View>

      {/* Today's Bookings */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: C.text, fontFamily: Fonts.bold }]}>
          Today's Bookings
        </Text>
      </View>

      {todayBookings.length === 0 && (
        <Text style={[styles.emptyText, { color: C.textMuted, fontFamily: Fonts.medium }]}>
          No bookings today
        </Text>
      )}

      {todayBookings.map((b: any) => (
        <View key={b.bookingId} style={[styles.bookingCard, { backgroundColor: C.card }]}>
          <View style={{ flex: 1 }}>
            <View style={styles.bookingHeader}>
              <Text style={[styles.bookingName, { color: C.text, fontFamily: Fonts.semibold }]}>
                {b.manualName || b.user?.userName || 'Unknown User'}
              </Text>
              <Text style={[styles.bookingNumber, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                #{b.bookingId}
              </Text>
            </View>
            <Text style={[styles.bookingInfo, { color: C.textMuted, fontFamily: Fonts.medium }]}>
              {b.slot?.court?.courtName || 'Unknown Court'} • {b.slot?.startTime || '--'} - {b.slot?.endTime || '--'}
            </Text>
            <Text style={[styles.statusText, { color: statusColor(b.status), fontFamily: Fonts.bold }]}>
              {b.status}
            </Text>

            {/* Approve / Reject for PENDING */}
            {b.status === "PENDING" && (
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: "#42cc62" }]}
                  onPress={() => handleStatus(b.bookingId, "APPROVED")}
                >
                  <Text style={[styles.actionBtnText, { fontFamily: Fonts.bold }]}>APPROVE</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: "#ef4444" }]}
                  onPress={() => handleStatus(b.bookingId, "REJECTED")}
                >
                  <Text style={[styles.actionBtnText, { fontFamily: Fonts.bold }]}>REJECT</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.priceSection}>
            <Text style={[styles.price, { fontFamily: Fonts.bold }]}>
              Rs {b.slot?.price ? b.slot.price.toLocaleString() : '0'}
            </Text>
          </View>
        </View>
      ))}

      {/* Revenue & Analytics */}
      <View style={styles.analyticsSection}>
        <Text style={[styles.analyticsHeader, { color: C.text, fontFamily: Fonts.bold }]}>
          Revenue & Analytics
        </Text>

        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {(['Weekly', 'Monthly', 'Yearly'] as const).map(period => (
            <TouchableOpacity
              key={period}
              onPress={() => setSelectedPeriod(period)}
              style={[
                styles.periodBtn,
                selectedPeriod === period && { borderBottomWidth: 2, borderBottomColor: C.primary }
              ]}
            >
              <Text style={[
                styles.periodText,
                { color: selectedPeriod === period ? C.text : C.textMuted, fontFamily: Fonts.semibold }
              ]}>
                {period}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Total Revenue Card */}
        <View style={[styles.revenueCard, { backgroundColor: C.card }]}>
          <View style={styles.revenueHeader}>
            <View>
              <Text style={[styles.revenueLabel, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                TOTAL REVENUE
              </Text>
              <View style={styles.revenueAmount}>
                <Text style={[styles.revenueValue, { color: C.text, fontFamily: Fonts.bold }]}>
                  Rs {totalWeeklyRevenue.toLocaleString()}
                </Text>
                <View style={styles.changeIndicator}>
                  <Ionicons name="trending-up" size={14} color="#42cc62" />
                  <Text style={[styles.changeText, { fontFamily: Fonts.semibold }]}>+12.5%</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Bar Chart */}
          <View style={styles.chartContainer}>
            {weekDays.map((day, index) => (
              <View key={day} style={styles.barWrapper}>
                <View style={styles.barContainer}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${(revenueByDay[day] / maxRevenue) * 100}%`,
                        backgroundColor: day === 'WED' ? C.primary : C.border
                      }
                    ]}
                  />
                </View>
                <Text style={[styles.dayLabel, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                  {day}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Occupancy & Stats */}
        <View style={styles.statsGrid}>
          {/* Occupancy Circle */}
          <View style={[styles.occupancyCard, { backgroundColor: C.card }]}>
            <Text style={[styles.occupancyLabel, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
              ARENA OCCUPANCY
            </Text>
            <View style={styles.circleContainer}>
              <View style={[styles.circleBackground, { borderColor: C.border }]}>
                <View
                  style={[
                    styles.circleProgress,
                    {
                      borderColor: C.primary,
                      transform: [{ rotate: `${(occupancyRate / 100) * 360}deg` }]
                    }
                  ]}
                />
              </View>
              <View style={styles.circleContent}>
                <Text style={[styles.occupancyPercent, { color: C.text, fontFamily: Fonts.bold }]}>
                  {occupancyRate}%
                </Text>
                <Text style={[styles.occupancyTarget, { color: C.text, fontFamily: Fonts.medium }]}>
                  TARGET MET
                </Text>
              </View>
            </View>

            {/* Peak Time & Duration */}
            <View style={styles.miniStats}>
              <View style={[styles.miniStatCard, { backgroundColor: C.cardAlt }]}>
                <Text style={[styles.miniStatLabel, { color: C.text, fontFamily: Fonts.semibold }]}>
                  PEAK TIME
                </Text>
                <Text style={[styles.miniStatValue, { color: C.text, fontFamily: Fonts.bold }]}>
                  {peakTime}:00
                </Text>
              </View>
              <View style={[styles.miniStatCard, { backgroundColor: C.cardAlt }]}>
                <Text style={[styles.miniStatLabel, { color: C.text, fontFamily: Fonts.semibold }]}>
                  AVG DURATION
                </Text>
                <Text style={[styles.miniStatValue, { color: C.text, fontFamily: Fonts.bold }]}>
                  {avgDuration}m
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Revenue Per Court */}
        <View style={[styles.courtRevenueSection, { backgroundColor: C.card }]}>
          <Text style={[styles.courtRevenueTitle, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
            REVENUE PER COURT
          </Text>
          {topCourts.map((court: any, index) => (
            <View key={index} style={[styles.courtItem, { borderBottomColor: C.border }]}>
              <View style={[styles.courtIcon, { backgroundColor: index === 0 ? C.primary : C.cardAlt }]}>
                <Ionicons name="basketball" size={20} color={index === 0 ? C.liveText : C.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.courtName, { color: C.text, fontFamily: Fonts.semibold }]}>
                  {court.name || 'Unknown Court'}
                </Text>
                <Text style={[styles.courtType, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                  {court.bookings || 0} bookings
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.courtRevenue, { color: C.text, fontFamily: Fonts.bold }]}>
                  Rs {(court.revenue || 0).toLocaleString()}
                </Text>
                <Text style={[
                  styles.courtBadge,
                  {
                    color: index === 0 ? '#42cc62' : index === 1 ? C.textMuted : '#ef4444',
                    fontFamily: Fonts.bold
                  }
                ]}>
                  {index === 0 ? 'TOP PERFORMER' : index === 1 ? 'STABLE' : '-4% DROP'}
                </Text>
              </View>
            </View>
          ))}
        </View>

      </View>

    </ScrollView>
  );
}

const statusColor = (status: string) => {
  switch (status) {
    case "APPROVED":  return "#42cc62";
    case "REJECTED":  return "#ef4444";
    case "CANCELLED": return "#6b7280";
    default:          return "#ffae00";
  }
};

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 40 },
  alertBox: {
    flexDirection: "row", gap: 10, padding: 14,
    borderRadius: 16, marginBottom: 20,
  },
  alertText: { fontSize: 13 },
  grid: {
    flexDirection: "row", flexWrap: "wrap",
    justifyContent: "space-between", marginBottom: 20,
  },
  card: {
    width: "48%", padding: 18, borderRadius: 16, marginBottom: 15,
  },
  cardValue: { fontSize: 22, marginTop: 10 },
  cardLabel: { marginTop: 5, fontSize: 12 },
  sectionHeader: { marginBottom: 12, marginTop: 8 },
  sectionTitle: { fontSize: 18 },
  emptyText: { textAlign: "center", marginTop: 10, fontSize: 14 },
  bookingCard: {
    padding: 18, borderRadius: 16, flexDirection: "row",
    justifyContent: "space-between", marginBottom: 12,
  },
  bookingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  bookingName: { fontSize: 16 },
  bookingNumber: { fontSize: 12 },
  bookingInfo: { marginTop: 4, fontSize: 13 },
  statusText: { marginTop: 6, fontSize: 11, letterSpacing: 0.5 },
  actionRow: { flexDirection: "row", gap: 8, marginTop: 10 },
  actionBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  actionBtnText: { color: "#fff", fontSize: 11, letterSpacing: 0.5 },
  priceSection: { justifyContent: 'center', alignItems: 'flex-end' },
  price: { color: "#42cc62", fontSize: 16 },

  // Analytics Styles
  analyticsSection: { marginTop: 32 },
  analyticsHeader: { fontSize: 22, marginBottom: 16 },
  periodSelector: { flexDirection: 'row', gap: 24, marginBottom: 20 },
  periodBtn: { paddingBottom: 8 },
  periodText: { fontSize: 14 },
  revenueCard: { padding: 20, borderRadius: 20, marginBottom: 20 },
  revenueHeader: { marginBottom: 24 },
  revenueLabel: { fontSize: 11, letterSpacing: 1, marginBottom: 8 },
  revenueAmount: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  revenueValue: { fontSize: 32 },
  changeIndicator: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  changeText: { color: '#42cc62', fontSize: 12 },
  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', height: 140, alignItems: 'flex-end' },
  barWrapper: { alignItems: 'center', flex: 1 },
  barContainer: { height: 120, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: '60%', borderRadius: 8 },
  dayLabel: { fontSize: 10, marginTop: 8, letterSpacing: 0.5 },

  statsGrid: { marginBottom: 20 },
  occupancyCard: { padding: 20, borderRadius: 20 },
  occupancyLabel: { fontSize: 11, letterSpacing: 1, marginBottom: 20 },
  circleContainer: { alignItems: 'center', marginBottom: 20 },
  circleBackground: { width: 140, height: 140, borderRadius: 70, borderWidth: 12, position: 'relative' },
  circleProgress: { width: 140, height: 140, borderRadius: 70, borderWidth: 12, position: 'absolute', top: -12, left: -12 },
  circleContent: { position: 'absolute', alignItems: 'center', justifyContent: 'center', top: 0, bottom: 0 },
  occupancyPercent: { fontSize: 36 },
  occupancyTarget: { fontSize: 11, marginTop: 4, letterSpacing: 0.5 },
  miniStats: { flexDirection: 'row', gap: 12 },
  miniStatCard: { flex: 1, padding: 12, borderRadius: 12 },
  miniStatLabel: { fontSize: 10, letterSpacing: 0.8, marginBottom: 6 },
  miniStatValue: { fontSize: 18 },

  courtRevenueSection: { padding: 20, borderRadius: 20 },
  courtRevenueTitle: { fontSize: 11, letterSpacing: 1, marginBottom: 16 },
  courtItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, gap: 12 },
  courtIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  courtName: { fontSize: 15, marginBottom: 2 },
  courtType: { fontSize: 12 },
  courtRevenue: { fontSize: 16, marginBottom: 4 },
  courtBadge: { fontSize: 10, letterSpacing: 0.5 },
});
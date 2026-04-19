import React, { useEffect, useState, useMemo } from "react";
import {
  View, FlatList, StyleSheet, ActivityIndicator,
  Text, TextInput, TouchableOpacity, LayoutAnimation,
  UIManager, Platform,
} from "react-native";
import { getAllArenas, verifyArena, getArenaBookingsAdmin } from "../../api/admin.api";
import { getAllCourtsByArena } from "../../api/court.api";
import { SectionHeader } from "@/components/admin/SectionHeader";
import HomeHeader from "@/components/home/HomeHeader";
import { Colors, Fonts } from "@/constants/theme";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

const C = Colors.dark;

type Arena = {
  arenaId: number;
  arenaName: string;
  location: string;
  address: string;
  isVerified: boolean;
  rating: number | null;
  basePricing: number | null;
  peakPricing: number | null;
  isPeakPricingActive: boolean;
  description: string | null;
  cancellationRule: string | null;
};

type SlotRevenue = {
  courtCount: number;
  approvedBookings: number;
  monthlyRevenue: number;
  monthLabel: string;
  loading: boolean;
};

  // ── Revenue calculator ────────────────────────────────────────────
  // Fetches only APPROVED bookings within the last 30 days
  // and sums the slot price for each one
  async function calcMonthlyRevenue(arenaId: number): Promise<Omit<SlotRevenue, "loading">> {
    const [bookings, courts] = await Promise.all([
      getArenaBookingsAdmin(arenaId),
      getAllCourtsByArena(arenaId).then((r) => r.data),
    ]);

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0); // last day of month

    const thisMonth = bookings.filter((b: any) => {
      const date = new Date(b.bookingDate);
      return date >= monthStart && date <= monthEnd;
    });

    const monthlyRevenue = thisMonth.reduce((sum: number, b: any) => {
      const price = b.slot?.price ?? b.price ?? 0;
      return sum + price;
    }, 0);

    // At the top of calcMonthlyRevenue, return the month label too
    const monthLabel = now.toLocaleString("default", { month: "long", year: "numeric" });

    return {
      courtCount:       courts.length,
      approvedBookings: thisMonth.length,
      monthlyRevenue,
      monthLabel,                          // ← add this
    };
  }

// ── Detail row ────────────────────────────────────────────────────
function DetailRow({
  label, value, valueColor,
}: {
  label: string; value: string; valueColor?: string;
}) {
  return (
    <View style={detailStyles.row}>
      <Text style={detailStyles.label}>{label}</Text>
      <Text style={[detailStyles.value, valueColor ? { color: valueColor } : {}]}>
        {value}
      </Text>
    </View>
  );
}

const detailStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  label: { fontSize: 13, fontFamily: Fonts.sans,     color: C.textMuted },
  value: { fontSize: 13, fontFamily: Fonts.semibold, color: C.text },
});

// ── Arena card ────────────────────────────────────────────────────
function ArenaCard({
  arena, expanded, verifying, revenue, onPress, onVerify,
}: {
  arena: Arena;
  expanded: boolean;
  verifying: boolean;
  revenue: SlotRevenue | null;
  onPress: () => void;
  onVerify: () => void;
}) {
  const initials    = arena.arenaName.slice(0, 2).toUpperCase();
  const statusColor = arena.isVerified ? C.slotGreen : "#f59e0b";

  return (
    <TouchableOpacity
      style={[cardStyles.card, expanded && cardStyles.cardExpanded]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* ── Main row ── */}
      <View style={cardStyles.row}>
        <View style={[cardStyles.avatar, { backgroundColor: statusColor + "22" }]}>
          <Text style={[cardStyles.avatarText, { color: statusColor }]}>{initials}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <View style={cardStyles.nameRow}>
            <Text style={cardStyles.name} numberOfLines={1}>{arena.arenaName}</Text>
            <View style={[cardStyles.badge, { backgroundColor: statusColor + "22" }]}>
              <Text style={[cardStyles.badgeText, { color: statusColor }]}>
                {arena.isVerified ? "Verified" : "Pending"}
              </Text>
            </View>
          </View>
          <Text style={cardStyles.sub} numberOfLines={1}>{arena.location}</Text>
        </View>

        <Text style={[cardStyles.chevron, expanded && cardStyles.chevronUp]}>›</Text>
      </View>

      {/* ── Expanded detail ── */}
      {expanded && (
        <View style={cardStyles.detail}>
          <View style={cardStyles.divider} />

          <DetailRow label="Arena ID"  value={`#${arena.arenaId}`} />
          <DetailRow label="Address"   value={arena.address ?? "—"} />
          <DetailRow
            label="Rating"
            value={arena.rating ? `${arena.rating} / 5` : "No ratings yet"}
            valueColor={arena.rating ? C.primary : undefined}
          />
          <DetailRow
            label="Base price / slot"
            value={arena.basePricing ? `Rs. ${arena.basePricing}` : "—"}
          />
          {arena.isPeakPricingActive && (
            <DetailRow
              label="Peak price / slot"
              value={arena.peakPricing ? `Rs. ${arena.peakPricing}` : "—"}
              valueColor="#f59e0b"
            />
          )}
          <DetailRow
            label="Cancellation"
            value={arena.cancellationRule ?? "flexible"}
          />

          {/* ── Revenue section ── */}
          <View style={cardStyles.revenueDivider} />
          <Text style={cardStyles.revenueHeader}>This Month</Text>

          {revenue?.loading ? (
            <ActivityIndicator color={C.primary} size="small" style={{ marginVertical: 12 }} />
          ) : revenue ? (
            <>
              <DetailRow
                label="Courts"
                value={`${revenue.courtCount}`}
              />
              <DetailRow
                label="Approved bookings"
                value={`${revenue.approvedBookings}`}
              />
              <DetailRow
                label="Revenue (30 days)"
                value={
                  revenue.monthlyRevenue > 0
                    ? `Rs. ${revenue.monthlyRevenue.toLocaleString()}`
                    : "Rs. 0"
                }
                valueColor={revenue.monthlyRevenue > 0 ? C.primary : C.textMuted}
              />
              {revenue.approvedBookings === 0 && (
                <Text style={cardStyles.revenueNote}>
                  No approved bookings in the last 30 days.
                </Text>
              )}
            </>
          ) : (
            <Text style={cardStyles.revenueNote}>Could not load revenue data.</Text>
          )}

          {/* ── Verify button ── */}
          {!arena.isVerified && (
            <TouchableOpacity
              style={[cardStyles.verifyBtn, verifying && cardStyles.verifyBtnDisabled]}
              onPress={(e) => { e.stopPropagation?.(); onVerify(); }}
              disabled={verifying}
            >
              <Text style={cardStyles.verifyText}>
                {verifying ? "Verifying…" : "Verify Arena"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  cardExpanded:    { borderColor: C.primaryDim + "66" },
  row:             { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar:          { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  avatarText:      { fontSize: 15, fontFamily: Fonts.bold },
  nameRow:         { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 2 },
  name:            { fontSize: 15, fontFamily: Fonts.semibold, color: C.text, flexShrink: 1 },
  sub:             { fontSize: 12, fontFamily: Fonts.sans, color: C.textMuted },
  badge:           { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  badgeText:       { fontSize: 10, fontFamily: Fonts.bold, textTransform: "uppercase", letterSpacing: 0.5 },
  chevron:         { fontSize: 20, color: C.textMuted, transform: [{ rotate: "90deg" }], marginLeft: 4 },
  chevronUp:       { transform: [{ rotate: "-90deg" }], color: C.primary },
  detail:          { marginTop: 10 },
  divider:         { height: 1, backgroundColor: C.border, marginBottom: 10 },
  revenueDivider:  { height: 1, backgroundColor: C.primary + "33", marginVertical: 10 },
  revenueHeader:   {
    fontSize: 11,
    fontFamily: Fonts.bold,
    color: C.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  revenueNote: {
    fontSize: 11,
    fontFamily: Fonts.sans,
    color: C.textMuted,
    marginTop: 6,
    fontStyle: "italic",
  },
  verifyBtn: {
    marginTop: 14,
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
  },
  verifyBtnDisabled: { opacity: 0.5 },
  verifyText:        { fontSize: 14, fontFamily: Fonts.bold, color: C.liveText },
});

// ── Main screen ───────────────────────────────────────────────────
export default function Arenas() {
  const [arenas, setArenas]         = useState<Arena[]>([]);
  const [loading, setLoading]       = useState(true);
  const [verifying, setVerifying]   = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [revenues, setRevenues]     = useState<Record<number, SlotRevenue>>({});
  const [search, setSearch]         = useState("");

  const loadArenas = () =>
    getAllArenas()
      .then((data) =>
        setArenas(
          data.sort((a: Arena, b: Arena) => Number(a.isVerified) - Number(b.isVerified))
        )
      )
      .catch(console.error)
      .finally(() => setLoading(false));

  useEffect(() => { loadArenas(); }, []);

  const handleExpand = (arenaId: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const isOpening = expandedId !== arenaId;
    setExpandedId(isOpening ? arenaId : null);

    // Only fetch revenue once per arena per session
    if (isOpening && !revenues[arenaId]) {
      setRevenues((prev) => ({
        ...prev,
        [arenaId]: { loading: true, courtCount: 0, approvedBookings: 0, monthlyRevenue: 0, monthLabel: "" },
      }));

      calcMonthlyRevenue(arenaId)
      .then((result) =>
        setRevenues((prev) => ({ ...prev, [arenaId]: { ...result, loading: false } }))
      )
      .catch(() =>
        setRevenues((prev) => ({
          ...prev,
          [arenaId]: { loading: false, courtCount: 0, approvedBookings: 0, monthlyRevenue: 0, monthLabel: "" },
        }))
      );
    }
  };

  const handleVerify = async (arenaId: number) => {
    setVerifying(arenaId);
    await verifyArena(arenaId).catch(console.error);
    setVerifying(null);

    setRevenues((prev) => {
      const next = { ...prev };
      delete next[arenaId];
      return next;
    });
    loadArenas();
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return arenas;
    return arenas.filter(
      (a) =>
        a.arenaName.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q)
    );
  }, [arenas, search]);

  if (loading) {
    return (
      <View style={styles.screen}>
        <HomeHeader />
        <ActivityIndicator color={C.primary} style={{ flex: 1 }} />
      </View>
    );
  }

  const verifiedCount = arenas.filter((a) => a.isVerified).length;
  const pendingCount  = arenas.length - verifiedCount;

  return (
    <View style={styles.screen}>
      <HomeHeader />
      <FlatList
        data={filtered}
        keyExtractor={(a) => a.arenaId.toString()}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <View style={styles.titleRow}>
              <SectionHeader title="Arenas" />
              <Text style={styles.count}>{filtered.length} / {arenas.length}</Text>
            </View>

            <View style={styles.summaryRow}>
              <View style={[styles.summaryPill, { backgroundColor: C.slotGreen + "22" }]}>
                <Text style={[styles.summaryText, { color: C.slotGreen }]}>
                  {verifiedCount} Verified
                </Text>
              </View>
              <View style={[styles.summaryPill, { backgroundColor: "#f59e0b22" }]}>
                <Text style={[styles.summaryText, { color: "#f59e0b" }]}>
                  {pendingCount} Pending
                </Text>
              </View>
            </View>

            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search name or location…"
                placeholderTextColor={C.textMuted}
                value={search}
                onChangeText={setSearch}
                autoCorrect={false}
                autoCapitalize="none"
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Text style={styles.clearBtn}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <ArenaCard
            arena={item}
            expanded={expandedId === item.arenaId}
            verifying={verifying === item.arenaId}
            revenue={revenues[item.arenaId] ?? null}
            onPress={() => handleExpand(item.arenaId)}
            onVerify={() => handleVerify(item.arenaId)}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {search ? `No arenas matching "${search}"` : "No arenas found."}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list:   { padding: 20, paddingBottom: 60 },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  count:       { fontSize: 13, fontFamily: Fonts.medium, color: C.textMuted },
  summaryRow:  { flexDirection: "row", gap: 8, marginBottom: 12 },
  summaryPill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  summaryText: { fontSize: 12, fontFamily: Fonts.bold, letterSpacing: 0.4 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    marginBottom: 16,
    height: 44,
    gap: 8,
  },
  searchIcon:  { fontSize: 18, color: C.textMuted },
  searchInput: { flex: 1, fontSize: 14, fontFamily: Fonts.sans, color: C.text },
  clearBtn:    { fontSize: 13, color: C.textMuted, padding: 4 },
  empty: {
    textAlign: "center",
    color: C.textMuted,
    marginTop: 40,
    fontFamily: Fonts.sans,
    fontSize: 14,
  },
});
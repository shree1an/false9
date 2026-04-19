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
import { Fonts } from "@/constants/theme";
import { useThemeColors } from "@/hooks/use-theme-color";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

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
async function calcMonthlyRevenue(arenaId: number): Promise<Omit<SlotRevenue, "loading">> {
  const [bookings, courts] = await Promise.all([
    getArenaBookingsAdmin(arenaId),
    getAllCourtsByArena(arenaId).then((r) => r.data),
  ]);

  const now        = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const thisMonth = bookings.filter((b: any) => {
    const date = new Date(b.bookingDate);
    return date >= monthStart && date <= monthEnd;
  });

  const monthlyRevenue = thisMonth.reduce((sum: number, b: any) => {
    return sum + (b.slot?.price ?? b.price ?? 0);
  }, 0);

  return {
    courtCount:       courts.length,
    approvedBookings: thisMonth.length,
    monthlyRevenue,
    monthLabel: now.toLocaleString("default", { month: "long", year: "numeric" }),
  };
}

// ── Detail row ────────────────────────────────────────────────────
function DetailRow({ label, value, valueColor }: {
  label: string; value: string; valueColor?: string;
}) {
  const C = useThemeColors();
  return (
    <View style={staticStyles.detailRow}>
      <Text style={[staticStyles.detailLabel, { color: C.textMuted }]}>{label}</Text>
      <Text style={[staticStyles.detailValue, { color: valueColor ?? C.text }]}>{value}</Text>
    </View>
  );
}

// ── Arena card ────────────────────────────────────────────────────
function ArenaCard({ arena, expanded, verifying, revenue, onPress, onVerify }: {
  arena: Arena;
  expanded: boolean;
  verifying: boolean;
  revenue: SlotRevenue | null;
  onPress: () => void;
  onVerify: () => void;
}) {
  const C           = useThemeColors();
  const initials    = arena.arenaName.slice(0, 2).toUpperCase();
  const statusColor = arena.isVerified ? C.slotGreen : "#f59e0b";

  return (
    <TouchableOpacity
      style={[
        staticStyles.card,
        { backgroundColor: C.card, borderColor: C.border },
        expanded && { borderColor: C.primaryDim + "66" },
      ]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* ── Main row ── */}
      <View style={staticStyles.row}>
        <View style={[staticStyles.avatar, { backgroundColor: statusColor + "22" }]}>
          <Text style={[staticStyles.avatarText, { color: statusColor }]}>{initials}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <View style={staticStyles.nameRow}>
            <Text style={[staticStyles.name, { color: C.text }]} numberOfLines={1}>
              {arena.arenaName}
            </Text>
            <View style={[staticStyles.badge, { backgroundColor: statusColor + "22" }]}>
              <Text style={[staticStyles.badgeText, { color: statusColor }]}>
                {arena.isVerified ? "Verified" : "Pending"}
              </Text>
            </View>
          </View>
          <Text style={[staticStyles.sub, { color: C.textMuted }]} numberOfLines={1}>
            {arena.location}
          </Text>
        </View>

        <Text style={[staticStyles.chevron, { color: C.textMuted }, expanded && { transform: [{ rotate: "-90deg" }], color: C.primary }]}>
          ›
        </Text>
      </View>

      {/* ── Expanded detail ── */}
      {expanded && (
        <View style={staticStyles.detail}>
          <View style={[staticStyles.divider, { backgroundColor: C.border }]} />

          <DetailRow label="Arena ID" value={`#${arena.arenaId}`} />
          <DetailRow label="Address"  value={arena.address ?? "—"} />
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
          <DetailRow label="Cancellation" value={arena.cancellationRule ?? "flexible"} />

          {/* ── Revenue section ── */}
          <View style={[staticStyles.revenueDivider, { backgroundColor: C.primary + "33" }]} />
          <Text style={[staticStyles.revenueHeader, { color: C.primary }]}>
            {revenue?.monthLabel ?? "This Month"}
          </Text>

          {revenue?.loading ? (
            <ActivityIndicator color={C.primary} size="small" style={{ marginVertical: 12 }} />
          ) : revenue ? (
            <>
              <DetailRow label="Courts"             value={`${revenue.courtCount}`} />
              <DetailRow label="Approved bookings"  value={`${revenue.approvedBookings}`} />
              <DetailRow
                label="Monthly revenue"
                value={revenue.monthlyRevenue > 0 ? `Rs. ${revenue.monthlyRevenue.toLocaleString()}` : "Rs. 0"}
                valueColor={revenue.monthlyRevenue > 0 ? C.primary : C.textMuted}
              />
              {revenue.approvedBookings === 0 && (
                <Text style={[staticStyles.revenueNote, { color: C.textMuted }]}>
                  No approved bookings this month.
                </Text>
              )}
            </>
          ) : (
            <Text style={[staticStyles.revenueNote, { color: C.textMuted }]}>
              Could not load revenue data.
            </Text>
          )}

          {/* ── Verify button ── */}
          {!arena.isVerified && (
            <TouchableOpacity
              style={[
                staticStyles.verifyBtn,
                { backgroundColor: C.primary },
                verifying && staticStyles.verifyBtnDisabled,
              ]}
              onPress={(e) => { e.stopPropagation?.(); onVerify(); }}
              disabled={verifying}
            >
              <Text style={[staticStyles.verifyText, { color: C.liveText }]}>
                {verifying ? "Verifying…" : "Verify Arena"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

// ── Main screen ───────────────────────────────────────────────────
export default function Arenas() {
  const C = useThemeColors();

  const [arenas, setArenas]         = useState<Arena[]>([]);
  const [loading, setLoading]       = useState(true);
  const [verifying, setVerifying]   = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [revenues, setRevenues]     = useState<Record<number, SlotRevenue>>({});
  const [search, setSearch]         = useState("");

  const loadArenas = () =>
    getAllArenas()
      .then((data) =>
        setArenas(data.sort((a: Arena, b: Arena) => Number(a.isVerified) - Number(b.isVerified)))
      )
      .catch(console.error)
      .finally(() => setLoading(false));

  useEffect(() => { loadArenas(); }, []);

  const handleExpand = (arenaId: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const isOpening = expandedId !== arenaId;
    setExpandedId(isOpening ? arenaId : null);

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
    setRevenues((prev) => { const next = { ...prev }; delete next[arenaId]; return next; });
    loadArenas();
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return arenas;
    return arenas.filter(
      (a) => a.arenaName.toLowerCase().includes(q) || a.location.toLowerCase().includes(q)
    );
  }, [arenas, search]);

  const verifiedCount = arenas.filter((a) => a.isVerified).length;
  const pendingCount  = arenas.length - verifiedCount;

  if (loading) {
    return (
      <View style={[staticStyles.screen, { backgroundColor: C.background }]}>
        <HomeHeader />
        <ActivityIndicator color={C.primary} style={{ flex: 1 }} />
      </View>
    );
  }

  return (
    <View style={[staticStyles.screen]}>
      <HomeHeader />
      <FlatList
        data={filtered}
        keyExtractor={(a) => a.arenaId.toString()}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={staticStyles.list}
        ListHeaderComponent={
          <View>
            <View style={staticStyles.titleRow}>
              <SectionHeader title="Arenas" />
              <Text style={[staticStyles.count, { color: C.textMuted }]}>
                {filtered.length} / {arenas.length}
              </Text>
            </View>

            <View style={staticStyles.summaryRow}>
              <View style={[staticStyles.summaryPill, { backgroundColor: C.slotGreen }]}>
                <Text style={[staticStyles.summaryText, { color: C.liveText }]}>
                  {verifiedCount} Verified
                </Text>
              </View>
              <View style={[staticStyles.summaryPill, { backgroundColor: "#f59f0b" }]}>
                <Text style={[staticStyles.summaryText, { color: C.liveText }]}>
                  {pendingCount} Pending
                </Text>
              </View>
            </View>

            <View style={[staticStyles.searchBox, { backgroundColor: C.card, borderColor: C.border }]}>
              <Text style={[staticStyles.searchIcon, { color: C.textMuted }]}>⌕</Text>
              <TextInput
                style={[staticStyles.searchInput, { color: C.text }]}
                placeholder="Search name or location…"
                placeholderTextColor={C.textMuted}
                value={search}
                onChangeText={setSearch}
                autoCorrect={false}
                autoCapitalize="none"
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Text style={[staticStyles.clearBtn, { color: C.textMuted }]}>✕</Text>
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
          <Text style={[staticStyles.empty, { color: C.textMuted }]}>
            {search ? `No arenas matching "${search}"` : "No arenas found."}
          </Text>
        }
      />
    </View>
  );
}

// ── Static styles (no colors — all colors applied inline) ─────────
const staticStyles = StyleSheet.create({
  screen:   { flex: 1 },
  list:     { padding: 20, paddingBottom: 60 },

  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  count:    { fontSize: 13, fontFamily: Fonts.medium },

  summaryRow:  { flexDirection: "row", gap: 8, marginBottom: 12 },
  summaryPill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  summaryText: { fontSize: 12, fontFamily: Fonts.bold, letterSpacing: 0.4 },

  searchBox:   { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, marginBottom: 16, height: 44, gap: 8 },
  searchIcon:  { fontSize: 18 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: Fonts.sans },
  clearBtn:    { fontSize: 13, padding: 4 },
  empty:       { textAlign: "center", marginTop: 40, fontFamily: Fonts.sans, fontSize: 14 },

  // Card
  card:         { borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1 },
  row:          { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar:       { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  avatarText:   { fontSize: 15, fontFamily: Fonts.bold },
  nameRow:      { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 2 },
  name:         { fontSize: 15, fontFamily: Fonts.semibold, flexShrink: 1 },
  sub:          { fontSize: 12, fontFamily: Fonts.sans },
  badge:        { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  badgeText:    { fontSize: 10, fontFamily: Fonts.bold, textTransform: "uppercase", letterSpacing: 0.5 },
  chevron:      { fontSize: 20, transform: [{ rotate: "90deg" }], marginLeft: 4 },
  detail:       { marginTop: 10 },
  divider:      { height: 1, marginBottom: 10 },
  revenueDivider: { height: 1, marginVertical: 10 },
  revenueHeader:  { fontSize: 11, fontFamily: Fonts.bold, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 },
  revenueNote:    { fontSize: 11, fontFamily: Fonts.sans, marginTop: 6, fontStyle: "italic" },
  verifyBtn:      { marginTop: 14, borderRadius: 10, paddingVertical: 11, alignItems: "center" },
  verifyBtnDisabled: { opacity: 0.5 },
  verifyText:     { fontSize: 14, fontFamily: Fonts.bold },

  // Detail row
  detailRow:   { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 },
  detailLabel: { fontSize: 13, fontFamily: Fonts.sans },
  detailValue: { fontSize: 13, fontFamily: Fonts.semibold },
});
import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet,
  ActivityIndicator, RefreshControl,
} from "react-native";
import { getAllUsers, getAllArenas } from "../../api/admin.api";
import { matchAPI } from "../../api/match.api";
import { getTopSquads } from "../../api/squad.api";
import { StatCard } from "@/components/admin/StatCard";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { ListCard } from "@/components/admin/ListCard";
import HomeHeader from "@/components/home/HomeHeader";
import { Fonts } from "@/constants/theme";
import { useThemeColors } from "@/hooks/use-theme-color";

type InsightRow = { label: string; value: string | number; accent?: boolean };

function InsightTable({ rows }: { rows: InsightRow[] }) {
  const C = useThemeColors();
  return (
    <View style={[  insightStyles.table, { backgroundColor: C.card, borderColor: C.border }]}>
      {rows.map((row, i) => (
        <View
          key={i}
          style={[insightStyles.row, i < rows.length - 1 && insightStyles.rowBorder, { borderBottomColor: C.border }]}
        >
          <Text style={[insightStyles.label, , {color: C.textMuted}]}>{row.label}</Text>
          <Text style={[insightStyles.value, row.accent && { color: C.text }]}>
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const insightStyles = StyleSheet.create({
  table: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  rowBorder: { borderBottomWidth: 1 },
  label: { fontSize: 14, fontFamily: Fonts.sans },
  value: { fontSize: 14, fontFamily: Fonts.semibold},
});

export default function HomeDashboard() {

  const C = useThemeColors();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({
    users: [] as any[],
    arenas: [] as any[],
    matches: [] as any[],
    squads: [] as any[],
  });

  const fetchAll = async () => {
    try {
      const [users, arenas, matches, squads] = await Promise.all([
        getAllUsers(),
        getAllArenas(),
        matchAPI.getAllMatches(),
        getTopSquads().then((r) => r.data),
      ]);
      setData({ users, arenas, matches, squads });
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchAll(); };

  // ── Derived stats ──────────────────────────────────────────────
  const { users, arenas, matches, squads } = data;

  const verifiedArenas = arenas.filter((a) => a.isVerified).length;
  const pendingArenas  = arenas.length - verifiedArenas;

  const liveMatches      = matches.filter((m) => m.status === "WAITING" || m.status === "FULL").length;
  const confirmedMatches = matches.filter((m) => m.status === "CONFIRMED").length;
  const squadMatches     = matches.filter((m) => m.isSquadMatch).length;
  const privateMatches   = matches.filter((m) => m.isPrivate).length;
  const completedMatches = matches.filter((m) => m.isResultUpdated).length;

  const adminCount  = users.filter((u) => u.role === "ADMIN").length;
  const ownerCount  = users.filter((u) => u.role === "ARENA_OWNER").length;
  const playerCount = users.filter((u) => u.role === "PLAYER").length;
  const activeUsers = users.filter((u) => u.isActive).length;

  const topSquad = squads?.[0];

  // Recent unverified arenas (up to 3)
  const pendingArenaList = arenas
    .filter((a) => !a.isVerified)
    .slice(0, 3);

  // Recent matches (up to 3)
  const recentMatches = [...matches]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  const MATCH_STATUS_COLOR: Record<string, string> = {
    WAITING: "#f59e0b",
    FULL: "#3b82f6",
    CONFIRMED: C.slotGreen,
    CANCELLED: "#ef4444",
  };

  if (loading) {
    return (
      <View style={[styles.screen, { justifyContent: "center", alignItems: "center" }]}>
        <HomeHeader />
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <HomeHeader />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
      >

        {/* ── Top stats ── */}
        <SectionHeader title="Overview" />
        <View style={styles.statsRow}>
          <StatCard label="Users" value={users.length} accent/>
          <StatCard label="Arenas" value={arenas.length} accent/>
        </View>
        <View style={[styles.statsRow, { marginTop: 8 }]}>
          <StatCard label="Matches" value={matches.length} accent/>
          <StatCard label="Squads" value={squads?.length ?? 0} accent />
        </View>

        {/* ── User breakdown ── */}
        <SectionHeader title="User Breakdown" />
        <InsightTable
          rows={[
            { label: "Players",      value: playerCount , accent: true},
            { label: "Arena Owners", value: ownerCount, accent: true },
            { label: "Admins",       value: adminCount, accent: true },
            { label: "Active accounts", value: `${activeUsers} / ${users.length}`, accent: true },
          ]}
        />

        {/* ── Arena insights ── */}
        <SectionHeader title="Arena Insights" />
        <InsightTable
          rows={[
            { label: "Verified",   value: verifiedArenas, accent: true },
            { label: "Pending verification", value: pendingArenas, accent: true },
            { label: "Verification rate",
              value: arenas.length
                ? `${Math.round((verifiedArenas / arenas.length) * 100)}%`
                : "—",
              accent: true,
            },
          ]}
        />

        {/* Pending arenas quick list */}
        {pendingArenaList.length > 0 && (
          <>
            <Text style={[styles.subLabel, { color: C.textMuted }]}>Awaiting verification</Text>
            {pendingArenaList.map((a) => (
              <ListCard
                key={a.arenaId}
                title={a.arenaName}
                subtitle={a.location}
                badge="Pending"
                badgeColor="#f59e0b"
              />
            ))}
          </>
        )}

        {/* ── Match insights ── */}
        <SectionHeader title="Match Insights" />
        <InsightTable
          rows={[
            { label: "Live / Open",   value: liveMatches,      accent: true },
            { label: "Confirmed",     value: confirmedMatches, accent: true },
            { label: "Results logged",value: completedMatches, accent: true },
            { label: "Squad matches", value: squadMatches, accent: true },
            { label: "Private lobbies", value: privateMatches, accent: true },
          ]}
        />

        {/* ── Top squad ── */}
        {topSquad && (
          <>
            <SectionHeader title="Top Squad" />
            <InsightTable
              rows={[
                { label: "Name", value: topSquad.squadName, accent: true },
                { label: "XP", value: topSquad.squadXP, accent: true },
                { label: "Rating", value: topSquad.squadPowerRating ?? "—", accent: true },
                { label: "Members", value: topSquad.users?.length ?? "—", accent: true },
              ]}
            />
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:   { flex: 1},
  scroll:   { padding: 20 },
  statsRow: { flexDirection: "row", gap: 8, marginBottom: 4 },
  subLabel: {
    fontSize: 12,
    fontFamily: Fonts.medium,
    
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: -4,
  },
});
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
import { Colors, Fonts } from "@/constants/theme";

const C = Colors.dark;

type InsightRow = { label: string; value: string | number; accent?: boolean };

function InsightTable({ rows }: { rows: InsightRow[] }) {
  return (
    <View style={insightStyles.table}>
      {rows.map((row, i) => (
        <View
          key={i}
          style={[insightStyles.row, i < rows.length - 1 && insightStyles.rowBorder]}
        >
          <Text style={insightStyles.label}>{row.label}</Text>
          <Text style={[insightStyles.value, row.accent && { color: C.primary }]}>
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const insightStyles = StyleSheet.create({
  table: {
    backgroundColor: C.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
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
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  label: { fontSize: 14, fontFamily: Fonts.sans, color: C.textMuted },
  value: { fontSize: 14, fontFamily: Fonts.semibold, color: C.text },
});

export default function HomeDashboard() {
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
        <ActivityIndicator color={C.primary} size="large" />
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
          <StatCard label="Users" value={users.length} />
          <StatCard label="Arenas" value={arenas.length} />
        </View>
        <View style={[styles.statsRow, { marginTop: 8 }]}>
          <StatCard label="Matches" value={matches.length} />
          <StatCard label="Squads" value={squads?.length ?? 0} accent />
        </View>

        {/* ── User breakdown ── */}
        <SectionHeader title="User Breakdown" />
        <InsightTable
          rows={[
            { label: "Players",      value: playerCount },
            { label: "Arena Owners", value: ownerCount },
            { label: "Admins",       value: adminCount },
            { label: "Active accounts", value: `${activeUsers} / ${users.length}`, accent: true },
          ]}
        />

        {/* ── Arena insights ── */}
        <SectionHeader title="Arena Insights" />
        <InsightTable
          rows={[
            { label: "Verified",   value: verifiedArenas, accent: true },
            { label: "Pending verification", value: pendingArenas },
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
            <Text style={styles.subLabel}>Awaiting verification</Text>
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
            { label: "Confirmed",     value: confirmedMatches },
            { label: "Results logged",value: completedMatches },
            { label: "Squad matches", value: squadMatches },
            { label: "Private lobbies", value: privateMatches },
          ]}
        />

        {/* Recent matches */}
        {recentMatches.length > 0 && (
          <>
            <Text style={styles.subLabel}>Recent matches</Text>
            {recentMatches.map((m) => (
              <ListCard
                key={m.matchId}
                title={`Match #${m.matchId} · ${m.isSquadMatch ? "Squad" : "Open"}`}
                subtitle={`${m.currentPlayers}/${m.maxPlayers} players · Host: ${m.hostName ?? m.hostId}`}
                badge={m.status}
                badgeColor={MATCH_STATUS_COLOR[m.status]}
              />
            ))}
          </>
        )}

        {/* ── Top squad ── */}
        {topSquad && (
          <>
            <SectionHeader title="Top Squad" />
            <InsightTable
              rows={[
                { label: "Name", value: topSquad.squadName },
                { label: "XP", value: topSquad.squadXP, accent: true },
                { label: "Rating", value: topSquad.squadPowerRating ?? "—", accent: true },
                { label: "Members", value: topSquad.users?.length ?? "—" },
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
    color: C.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: -4,
  },
});
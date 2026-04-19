import React, { useEffect, useState, useMemo } from "react";
import {
  View, FlatList, StyleSheet, ActivityIndicator,
  Text, TextInput, TouchableOpacity, LayoutAnimation,
  UIManager, Platform,
} from "react-native";
import { getAllUsers } from "../../api/admin.api";
import { matchAPI } from "../../api/match.api";
import { SectionHeader } from "@/components/admin/SectionHeader";
import HomeHeader from "@/components/home/HomeHeader";
import { Fonts } from "@/constants/theme";
import { useThemeColors } from "@/hooks/use-theme-color";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

type Role = "ALL" | "PLAYER" | "ARENA_OWNER" | "ADMIN";

type User = {
  userId: number;
  userName: string;
  email: string;
  phone: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  arenaId: number | null;
};

const FILTERS: Role[] = ["ALL", "PLAYER", "ARENA_OWNER", "ADMIN"];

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

// ── User card ─────────────────────────────────────────────────────
function UserCard({ user, matchCount, expanded, onPress }: {
  user: User;
  matchCount: number | null;
  expanded: boolean;
  onPress: () => void;
}) {
  const C = useThemeColors();

  const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
    ADMIN:       { bg: "#ff4d4d22", text: "#ff4d4d"   },
    ARENA_OWNER: { bg: C.primaryDim + "33", text: C.primaryDim },
    PLAYER:      { bg: C.cardAlt   + "33", text: C.slotGreen  },
  };

  const roleStyle  = ROLE_COLORS[user.role] ?? { bg: C.card, text: C.textMuted };
  const initials   = user.userName.slice(0, 2).toUpperCase();
  const joinedDate = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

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
      {/* ── Row: avatar + name + badge ── */}
      <View style={staticStyles.row}>
        <View style={[staticStyles.avatar, { backgroundColor: roleStyle.bg }]}>
          <Text style={[staticStyles.avatarText, { color: roleStyle.text }]}>
            {initials}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <View style={staticStyles.nameRow}>
            <Text style={[staticStyles.userName, { color: C.text }]}>{user.userName}</Text>
            <View style={[staticStyles.badge, { backgroundColor: roleStyle.bg }]}>
              <Text style={[staticStyles.badgeText, { color: roleStyle.text }]}>
                {user.role.replace("_", " ")}
              </Text>
            </View>
          </View>
          <Text style={[staticStyles.email, { color: C.textMuted }]} numberOfLines={1}>
            {user.email}
          </Text>
        </View>

        <Text style={[
          staticStyles.chevron,
          { color: C.textMuted },
          expanded && { transform: [{ rotate: "-90deg" }], color: C.primary },
        ]}>
          ›
        </Text>
      </View>

      {/* ── Expanded detail ── */}
      {expanded && (
        <View style={staticStyles.detail}>
          <View style={[staticStyles.divider, { backgroundColor: C.border }]} />
          <DetailRow label="Phone"          value={user.phone} />
          <DetailRow label="User ID"        value={`#${user.userId}`} />
          <DetailRow label="Joined"         value={joinedDate} />
          <DetailRow
            label="Status"
            value={user.isActive ? "Active" : "Inactive"}
            valueColor={user.isActive ? C.slotGreen : "#ef4444"}
          />
          {user.arenaId && (
            <DetailRow label="Arena ID" value={`#${user.arenaId}`} />
          )}
          <DetailRow
            label="Matches played"
            value={matchCount === null ? "Loading…" : matchCount.toString()}
            valueColor={C.primary}
          />
        </View>
      )}
    </TouchableOpacity>
  );
}

// ── Main screen ───────────────────────────────────────────────────
export default function Users() {
  const C = useThemeColors();

  const [users, setUsers]               = useState<User[]>([]);
  const [matchCounts, setMatchCounts]   = useState<Record<number, number>>({});
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState("");
  const [activeFilter, setActiveFilter] = useState<Role>("ALL");
  const [expandedId, setExpandedId]     = useState<number | null>(null);

  useEffect(() => {
    getAllUsers()
      .then(async (data: User[]) => {
        setUsers(data);
        setLoading(false);
        const counts: Record<number, number> = {};
        await Promise.all(
          data.map(async (u) => {
            try {
              const matches = await matchAPI.getMatchesByUser(u.userId);
              counts[u.userId] = matches.length;
            } catch {
              counts[u.userId] = 0;
            }
          })
        );
        setMatchCounts(counts);
      })
      .catch(console.error);
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesRole   = activeFilter === "ALL" || u.role === activeFilter;
      const q             = search.toLowerCase();
      const matchesSearch = !q || u.userName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [users, activeFilter, search]);

  const handleExpand = (userId: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId((prev) => (prev === userId ? null : userId));
  };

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
        keyExtractor={(u) => u.userId.toString()}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={staticStyles.list}
        ListHeaderComponent={
          <View>
            <View style={staticStyles.titleRow}>
              <SectionHeader title="Users" />
              <Text style={[staticStyles.count, { color: C.textMuted }]}>
                {filtered.length} / {users.length}
              </Text>
            </View>

            {/* ── Search ── */}
            <View style={[
              staticStyles.searchBox,
              { backgroundColor: C.card, borderColor: C.border },
            ]}>
              <Text style={[staticStyles.searchIcon, { color: C.textMuted }]}>⌕</Text>
              <TextInput
                style={[staticStyles.searchInput, { color: C.text }]}
                placeholder="Search username or email…"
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

            {/* ── Role filter pills ── */}
            <View style={staticStyles.filters}>
              {FILTERS.map((f) => {
                const active = f === activeFilter;
                return (
                  <TouchableOpacity
                    key={f}
                    style={[
                      staticStyles.pill,
                      { backgroundColor: C.card, borderColor: C.border },
                      active && { backgroundColor: C.primary, borderColor: C.primary },
                    ]}
                    onPress={() => setActiveFilter(f)}
                  >
                    <Text style={[
                      staticStyles.pillText,
                      { color: C.textMuted },
                      active && { color: C.liveText },
                    ]}>
                      {f === "ARENA_OWNER" ? "OWNERS" : f}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <UserCard
            user={item}
            matchCount={item.userId in matchCounts ? matchCounts[item.userId] : null}
            expanded={expandedId === item.userId}
            onPress={() => handleExpand(item.userId)}
          />
        )}
        ListEmptyComponent={
          <Text style={[staticStyles.empty, { color: C.textMuted }]}>
            {search ? `No users matching "${search}"` : "No users found."}
          </Text>
        }
      />
    </View>
  );
}

// ── Static styles (layout only, no colors) ────────────────────────
const staticStyles = StyleSheet.create({
  screen:   { flex: 1 },
  list:     { padding: 20, paddingBottom: 60 },

  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  count:    { fontSize: 13, fontFamily: Fonts.medium },

  searchBox:   { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, marginBottom: 12, height: 44, gap: 8 },
  searchIcon:  { fontSize: 18 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: Fonts.sans },
  clearBtn:    { fontSize: 13, padding: 4 },

  filters:      { flexDirection: "row", gap: 8, marginBottom: 16, flexWrap: "wrap" },
  pill:         { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1 },
  pillText:     { fontSize: 11, fontFamily: Fonts.bold, letterSpacing: 0.5 },

  empty: { textAlign: "center", marginTop: 40, fontFamily: Fonts.sans, fontSize: 14 },

  // Card
  card:     { borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1 },
  row:      { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar:   { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 15, fontFamily: Fonts.bold },
  nameRow:  { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 2 },
  userName: { fontSize: 15, fontFamily: Fonts.semibold },
  badge:    { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  badgeText:{ fontSize: 10, fontFamily: Fonts.bold, textTransform: "uppercase", letterSpacing: 0.5 },
  email:    { fontSize: 12, fontFamily: Fonts.sans },
  chevron:  { fontSize: 20, transform: [{ rotate: "90deg" }], marginLeft: 4 },
  detail:   { marginTop: 10 },
  divider:  { height: 1, marginBottom: 10 },

  // Detail row
  detailRow:   { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 },
  detailLabel: { fontSize: 13, fontFamily: Fonts.sans },
  detailValue: { fontSize: 13, fontFamily: Fonts.semibold },
});
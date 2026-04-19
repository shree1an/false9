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
import { Colors, Fonts } from "@/constants/theme";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

const C = Colors.dark;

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

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  ADMIN:       { bg: "#ff4d4d22", text: "#ff4d4d" },
  ARENA_OWNER: { bg: C.primaryDim + "33", text: C.primaryDim },
  PLAYER:      { bg: C.cardAlt + "33",    text: C.slotGreen },
};

const FILTERS: Role[] = ["ALL", "PLAYER", "ARENA_OWNER", "ADMIN"];

// ── User card ─────────────────────────────────────────────────────
function UserCard({
  user,
  matchCount,
  expanded,
  onPress,
}: {
  user: User;
  matchCount: number | null;
  expanded: boolean;
  onPress: () => void;
}) {
  const roleStyle = ROLE_COLORS[user.role] ?? { bg: "#ffffff11", text: C.textMuted };
  const initials = user.userName.slice(0, 2).toUpperCase();
  const joinedDate = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

  return (
    <TouchableOpacity
      style={[cardStyles.card, expanded && cardStyles.cardExpanded]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* ── Row: avatar + name + badge ── */}
      <View style={cardStyles.row}>
        <View style={[cardStyles.avatar, { backgroundColor: roleStyle.bg }]}>
          <Text style={[cardStyles.avatarText, { color: roleStyle.text }]}>
            {initials}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <View style={cardStyles.nameRow}>
            <Text style={cardStyles.userName}>{user.userName}</Text>
            <View style={[cardStyles.badge, { backgroundColor: roleStyle.bg }]}>
              <Text style={[cardStyles.badgeText, { color: roleStyle.text }]}>
                {user.role.replace("_", " ")}
              </Text>
            </View>
          </View>
          <Text style={cardStyles.email} numberOfLines={1}>{user.email}</Text>
        </View>

        {/* expand chevron */}
        <Text style={[cardStyles.chevron, expanded && cardStyles.chevronUp]}>›</Text>
      </View>

      {/* ── Expanded detail ── */}
      {expanded && (
        <View style={cardStyles.detail}>
          <View style={cardStyles.divider} />

          <DetailRow label="Phone"    value={user.phone} />
          <DetailRow label="User ID"  value={`#${user.userId}`} />
          <DetailRow label="Joined"   value={joinedDate} />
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

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  cardExpanded: {
    borderColor: C.primaryDim + "66",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 15,
    fontFamily: Fonts.bold,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 2,
  },
  userName: {
    fontSize: 15,
    fontFamily: Fonts.semibold,
    color: C.text,
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: Fonts.bold,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  email: {
    fontSize: 12,
    fontFamily: Fonts.sans,
    color: C.textMuted,
  },
  chevron: {
    fontSize: 20,
    color: C.textMuted,
    transform: [{ rotate: "90deg" }],
    marginLeft: 4,
  },
  chevronUp: {
    transform: [{ rotate: "-90deg" }],
    color: C.primary,
  },
  detail: {
    marginTop: 10,
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginBottom: 10,
  },
});

const detailStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  label: {
    fontSize: 13,
    fontFamily: Fonts.sans,
    color: C.textMuted,
  },
  value: {
    fontSize: 13,
    fontFamily: Fonts.semibold,
    color: C.text,
  },
});

// ── Main screen ───────────────────────────────────────────────────
export default function Users() {
  const [users, setUsers]               = useState<User[]>([]);
  const [matchCounts, setMatchCounts]   = useState<Record<number, number>>({});
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState("");
  const [activeFilter, setActiveFilter] = useState<Role>("ALL");
  const [expandedId, setExpandedId]     = useState<number | null>(null);

  // ── Fetch users then lazily fetch match counts ─────────────────
  useEffect(() => {
    getAllUsers()
      .then(async (data: User[]) => {
        setUsers(data);
        setLoading(false);
        // fetch match counts for all users in parallel (batched)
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

  // ── Filter + search (client-side) ──────────────────────────────
  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesRole = activeFilter === "ALL" || u.role === activeFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        u.userName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [users, activeFilter, search]);

  const handleExpand = (userId: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId((prev) => (prev === userId ? null : userId));
  };

  if (loading) {
    return (
      <View style={styles.screen}>
        <HomeHeader />
        <ActivityIndicator color={C.primary} style={{ flex: 1 }} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <HomeHeader />

      <FlatList
        data={filtered}
        keyExtractor={(u) => u.userId.toString()}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <View style={styles.titleRow}>
              <SectionHeader title="Users" />
              <Text style={styles.count}>{filtered.length} / {users.length}</Text>
            </View>

            {/* ── Search ── */}
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search username or email…"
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

            {/* ── Role filter pills ── */}
            <View style={styles.filters}>
              {FILTERS.map((f) => {
                const active = f === activeFilter;
                return (
                  <TouchableOpacity
                    key={f}
                    style={[styles.pill, active && styles.pillActive]}
                    onPress={() => setActiveFilter(f)}
                  >
                    <Text style={[styles.pillText, active && styles.pillTextActive]}>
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
            matchCount={
              item.userId in matchCounts ? matchCounts[item.userId] : null
            }
            expanded={expandedId === item.userId}
            onPress={() => handleExpand(item.userId)}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {search ? `No users matching "${search}"` : "No users found."}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1},
  list:   { padding: 20, paddingBottom: 60 },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  count: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    color: C.textMuted,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 44,
    gap: 8,
  },
  searchIcon: {
    fontSize: 18,
    color: C.textMuted,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: Fonts.sans,
    color: C.text,
  },
  clearBtn: {
    fontSize: 13,
    color: C.textMuted,
    padding: 4,
  },

  filters: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  pill: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
  },
  pillActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  pillText: {
    fontSize: 11,
    fontFamily: Fonts.bold,
    color: C.textMuted,
    letterSpacing: 0.5,
  },
  pillTextActive: {
    color: C.liveText,
  },

  empty: {
    textAlign: "center",
    color: C.textMuted,
    marginTop: 40,
    fontFamily: Fonts.sans,
    fontSize: 14,
  },
});
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useThemeColors } from "@/hooks/use-theme-color";
import { arenaAPI } from "@/api/arena.api";
import { useRouter } from "expo-router";
import { Fonts } from "@/constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ACCENT = "#D4FF00";
const { width } = Dimensions.get("window");

export default function ArenaProfileScreen() {
  const router = useRouter();
  const C = useThemeColors();
  const [activeTab, setActiveTab] = useState<"info" | "reviews">("info");
  const [arena, setArena] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await arenaAPI.getArenaProfile();
      setArena(data);
    } catch (e: any) {
      Alert.alert("Error", e.response?.data?.message ?? "Failed to load arena profile");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadProfile(); }, []));

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: C.background }]}>
        <ActivityIndicator size="large" color={ACCENT} />
      </View>
    );
  }

  if (!arena) {
    return (
      <View style={[styles.centered, { backgroundColor: C.background }]}>
        <Ionicons name="alert-circle-outline" size={40} color={C.textMuted} />
        <Text style={[styles.emptyText, { color: C.textMuted }]}>No arena profile found</Text>
      </View>
    );
  }

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
    router.replace("/(auth)/login");
  };

  return (
    <View style={[styles.safe]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.editBtn, { borderColor: ACCENT }]}
          onPress={() => router.push("/profile/EditProfile")}
        >
          <Ionicons name="create-outline" size={16} color={ACCENT} />
          <Text style={[styles.editBtnText, { color: ACCENT }]}>EDIT</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <View style={[styles.banner, { backgroundColor: C.card }]}>
          {arena.bannerImage ? (
            <Image source={{ uri: arena.bannerImage }} style={styles.bannerImage} resizeMode="cover" />
          ) : null}
          <Text style={[styles.bannerWordmark, { color: C.text }]}>
            {arena.arenaName?.toUpperCase() ?? "AREN·A"}
          </Text>
          <View style={[styles.bannerBadge, { backgroundColor: arena.isVerified ? ACCENT : C.border }]}>
            <Text style={[styles.bannerBadgeText, { color: arena.isVerified ? "#000" : C.text }]}>
              {arena.isVerified ? "VERIFIED" : "PENDING"}
            </Text>
          </View>
        </View>

        {/* Arena Info */}
        <View style={styles.infoSection}>
          <Text style={[styles.arenaName, { color: C.text }]}>{arena.arenaName}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={ACCENT} />
            <Text style={[styles.locationText, { color: C.textMuted }]}>
              {arena.address ?? arena.location ?? "No address set"}
            </Text>
          </View>

          {/* Quick Stats */}
          <View style={[styles.statsRow, { borderColor: C.border }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: ACCENT }]}>
                {arena.rating ?? "—"}
              </Text>
              <Text style={[styles.statLabel, { color: C.textMuted }]}>RATING</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: C.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: ACCENT }]}>
                {arena.totalMatches ?? "0"}
              </Text>
              <Text style={[styles.statLabel, { color: C.textMuted }]}>MATCHES</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: C.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: ACCENT }]}>60</Text>
              <Text style={[styles.statLabel, { color: C.textMuted }]}>MIN/SLOT</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: C.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: ACCENT }]}>
                ₹{arena.basePricing ?? "—"}
              </Text>
              <Text style={[styles.statLabel, { color: C.textMuted }]}>BASE</Text>
            </View>
          </View>
        </View>

        {/* Tabs */}
        <View style={[styles.tabsRow, { borderBottomColor: C.border }]}>
          {(["info", "reviews"] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={styles.tab}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === tab ? ACCENT : C.textMuted },
                  activeTab === tab && styles.tabTextActive,
                ]}
              >
                {tab.toUpperCase()}
              </Text>
              {activeTab === tab && (
                <View style={[styles.tabIndicator, { backgroundColor: ACCENT }]} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>

          {/* ── INFO ── */}
          {activeTab === "info" && (
            <>
              {/* Description */}
              {arena.description && (
                <>
                  <Text style={[styles.subHeading, { color: C.text }]}>ABOUT</Text>
                  <Text style={[styles.description, { color: C.textMuted }]}>{arena.description}</Text>
                </>
              )}

              <Text style={[styles.subHeading, { color: C.text, marginTop: arena.description ? 20 : 0 }]}>
                AMENITIES
              </Text>
              <View style={styles.amenitiesGrid}>
                {(arena.amenities ?? []).map((amenity: string) => (
                  <View
                    key={amenity}
                    style={[styles.amenityChip, { backgroundColor: C.card, borderColor: C.border }]}
                  >
                    <Ionicons name="checkmark-circle-outline" size={20} color={ACCENT} />
                    <Text style={[styles.amenityLabel, { color: C.text }]}>{amenity}</Text>
                  </View>
                ))}
                {(!arena.amenities || arena.amenities.length === 0) && (
                  <Text style={[styles.description, { color: C.textMuted }]}>No amenities added yet.</Text>
                )}
              </View>

              <Text style={[styles.subHeading, { color: C.text, marginTop: 20 }]}>PRICING</Text>
              <View style={[styles.infoRow, { borderColor: C.border }]}>
                <Text style={[styles.infoKey, { color: C.textMuted }]}>Base Rate</Text>
                <Text style={[styles.infoVal, { color: C.text }]}>
                  ₹{arena.basePricing ?? "—"} / hr
                </Text>
              </View>
              {arena.isPeakPricingActive && (
                <View style={[styles.infoRow, { borderColor: C.border }]}>
                  <View style={styles.peakRow}>
                    <Text style={[styles.infoKey, { color: C.textMuted }]}>Peak Rate</Text>
                    <View style={[styles.activeBadge, { backgroundColor: ACCENT }]}>
                      <Text style={styles.activeBadgeText}>ACTIVE</Text>
                    </View>
                  </View>
                  <Text style={[styles.infoVal, { color: ACCENT }]}>
                    ₹{arena.peakPricing ?? "—"} / hr
                  </Text>
                </View>
              )}
              {arena.cancellationRule && (
                <View style={[styles.infoRow, { borderColor: C.border }]}>
                  <Text style={[styles.infoKey, { color: C.textMuted }]}>Cancellation</Text>
                  <Text style={[styles.infoVal, { color: C.text }]}>{arena.cancellationRule}</Text>
                </View>
              )}

              {/* ── CONTACT ── */}
              <Text style={[styles.subHeading, { color: C.text, marginTop: 20 }]}>CONTACT</Text>
              {arena.arenaPhone && (
                <View style={[styles.infoRow, { borderColor: C.border }]}>
                  <Ionicons name="call-outline" size={14} color={C.textMuted} />
                  <Text style={[styles.infoVal, { color: C.text }]}>{arena.arenaPhone}</Text>
                </View>
              )}
              {arena.email && (
                <View style={[styles.infoRow, { borderColor: C.border }]}>
                  <Ionicons name="mail-outline" size={14} color={C.textMuted} />
                  <Text style={[styles.infoVal, { color: C.text }]}>{arena.email}</Text>
                </View>
              )}
              {arena.location && (
                <View style={[styles.infoRow, { borderColor: C.border }]}>
                  <Ionicons name="navigate-outline" size={14} color={C.textMuted} />
                  <Text style={[styles.infoVal, { color: C.text }]}>{arena.location}</Text>
                </View>
              )}

              {/* ── PHOTOS ── */}
              <Text style={[styles.subHeading, { color: C.text, marginTop: 20 }]}>PHOTOS</Text>
              {Array.isArray(arena.arenaImages) && arena.arenaImages.length > 0 ? (
                <View style={styles.mediaGrid}>
                  {arena.arenaImages.map((uri: string) => (
                    <View key={uri} style={[styles.mediaItem, { borderColor: C.border }]}>
                      <Image source={{ uri }} style={styles.mediaImage} resizeMode="cover" />
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={[styles.description, { color: C.textMuted }]}>No photos added yet.</Text>
              )}
            </>
          )}

          {/* ── REVIEWS ── */}
          {activeTab === "reviews" && (
            <>
              <View style={styles.ratingOverview}>
                <Text style={[styles.bigRating, { color: ACCENT }]}>
                  {arena.rating ?? "—"}
                </Text>
                <View>
                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Ionicons
                        key={s}
                        name={s <= Math.floor(arena.rating ?? 0) ? "star" : s - 0.5 <= (arena.rating ?? 0) ? "star-half" : "star-outline"}
                        size={18}
                        color={ACCENT}
                      />
                    ))}
                  </View>
                  <Text style={[styles.reviewCount, { color: C.textMuted }]}>
                    {arena.totalReviews ? `Based on ${arena.totalReviews} reviews` : "No reviews yet"}
                  </Text>
                </View>
              </View>

              {(!arena.reviews || arena.reviews.length === 0) ? (
                <View style={styles.emptyReviews}>
                  <Ionicons name="chatbubble-outline" size={36} color={C.textMuted} />
                  <Text style={[styles.emptyText, { color: C.textMuted }]}>No reviews yet</Text>
                </View>
              ) : (
                arena.reviews.map((r: any, i: number) => (
                  <View
                    key={i}
                    style={[styles.reviewCard, { backgroundColor: C.card, borderColor: C.border }]}
                  >
                    <View style={styles.reviewHeader}>
                      <View style={[styles.reviewAvatar, { backgroundColor: ACCENT }]}>
                        <Text style={styles.reviewAvatarText}>
                          {r.userName?.[0] ?? "?"}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.reviewName, { color: C.text }]}>{r.userName}</Text>
                        <View style={styles.starsRow}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Ionicons
                              key={s}
                              name={s <= r.rating ? "star" : "star-outline"}
                              size={12}
                              color={ACCENT}
                            />
                          ))}
                        </View>
                      </View>
                      <Text style={[styles.reviewTime, { color: C.textMuted }]}>{r.createdAt}</Text>
                    </View>
                    <Text style={[styles.reviewComment, { color: C.textMuted }]}>{r.comment}</Text>
                  </View>
                ))
              )}
            </>
          )}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, { borderColor: C.border }]}
          onPress={logout}
        >
          <Ionicons name="log-out-outline" size={20} color={C.text} />
          <Text style={[styles.logoutText, { color: C.text, fontFamily: Fonts.semibold }]}>
            Logout
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  emptyText: { fontSize: 14, fontWeight: "600" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  editBtnText: { fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  banner: {
    height: 140,
    marginHorizontal: 20,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  bannerImage: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  bannerWordmark: { fontSize: 28, fontWeight: "900", letterSpacing: 4 },
  bannerBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  bannerBadgeText: { fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  infoSection: { paddingHorizontal: 20, marginBottom: 4 },
  arenaName: { fontSize: 24, fontWeight: "900", letterSpacing: 0.5, marginBottom: 6 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 16 },
  locationText: { fontSize: 13, flex: 1 },
  statsRow: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    marginBottom: 4,
  },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { fontSize: 15, fontWeight: "900" },
  statLabel: { fontSize: 9, fontWeight: "700", letterSpacing: 1, marginTop: 2 },
  statDivider: { width: 1, marginVertical: 4 },
  tabsRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    marginTop: 12,
    paddingHorizontal: 20,
  },
  tab: { flex: 1, alignItems: "center", paddingVertical: 12, position: "relative" },
  tabText: { fontSize: 11, fontWeight: "700", letterSpacing: 1.2 },
  tabTextActive: { fontWeight: "900" },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    left: "20%",
    right: "20%",
    height: 2,
    borderRadius: 2,
  },
  tabContent: { paddingHorizontal: 20, paddingTop: 20 },
  description: { fontSize: 13, lineHeight: 20 },
  subHeading: { fontSize: 12, fontWeight: "900", letterSpacing: 1.5, marginBottom: 12 },
  amenitiesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  amenityChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  amenityLabel: { fontSize: 12, fontWeight: "600" },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  infoKey: { flex: 1, fontSize: 12 },
  infoVal: { fontSize: 13, fontWeight: "600" },
  peakRow: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  activeBadge: { borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2 },
  activeBadgeText: { fontSize: 8, fontWeight: "900", color: "#000", letterSpacing: 0.8 },
  // ── Media Gallery ──
  mediaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  mediaItem: {
    width: "47%",
    aspectRatio: 1.4,
    borderRadius: 10,
    borderWidth: 1,
    overflow: "hidden",
  },
  mediaImage: {
    width: "100%",
    height: "100%",
  },
  // ── Reviews ──
  ratingOverview: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 20 },
  bigRating: { fontSize: 52, fontWeight: "900" },
  starsRow: { flexDirection: "row", gap: 2, marginBottom: 4 },
  reviewCount: { fontSize: 11 },
  emptyReviews: { alignItems: "center", paddingVertical: 40, gap: 10 },
  reviewCard: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 12 },
  reviewHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  reviewAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewAvatarText: { fontSize: 14, fontWeight: "900", color: "#000" },
  reviewName: { fontSize: 13, fontWeight: "700", marginBottom: 2 },
  reviewTime: { fontSize: 11 },
  reviewComment: { fontSize: 13, lineHeight: 18 },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 20,
    marginBottom: 32,
    gap: 8,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
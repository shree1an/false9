import React, { useEffect, useState, useCallback } from "react";
import {
  ScrollView, StyleSheet, View,
  ActivityIndicator, Text, RefreshControl,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useThemeColors } from "@/hooks/use-theme-color";
import { getMe } from "@/api/user.api";
import { router } from "expo-router";

import ProfileHeader     from "@/components/profile/ProfileHeader";
import SkillRating       from "@/components/profile/SkillRating";
import EditProfileButton from "@/components/profile/EditProfileButton";
import CurrentSquad      from "@/components/home/MySquad";
import RecentMatches     from "@/components/profile/RecentMatches";
import HomeHeader from "@/components/home/HomeHeader";


export type UserProfile = {
  userId: number;
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  phone: string;
  profileImage: string | null;
  position: string[];
  skillTags: string[];
  squadRole: string | null;
  squad: {
    squadId: number;
    squadName: string;
    squadLogo: string | null;
    squadXP: number;
    users: { userId: number }[];
  } | null;
};

export default function ProfileScreen() {
    const C = useThemeColors();
    const [user, setUser]           = useState<UserProfile | null>(null);
    const [loading, setLoading]     = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError]         = useState<string | null>(null);

    const fetchProfile = async () => {
        try {
            setError(null);
            const res = await getMe();
            console.log("profile data:", res.data); // ← add this
            setUser(res.data);
        } catch (err: any) {
            console.log("profile error:", err?.response?.status, err?.response?.data); // ← add this
            setError("Failed to load profile.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

  useEffect(() => { fetchProfile(); }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  if (error || !user) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: C.textMuted }}>{error ?? "Something went wrong."}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "transparent" }}>
      <HomeHeader />
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={C.primary}
          />
        }
      >
        <ProfileHeader user={user} />
        <SkillRating user={user} />
        <EditProfileButton onPress={() => router.push("/profile/editProfile")} />
        <CurrentSquad squad={user.squad} />
        <RecentMatches />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
});
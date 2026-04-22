import React, { useEffect, useState, useCallback } from "react";
import {
  ScrollView, StyleSheet, View,
  ActivityIndicator, Text, RefreshControl,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useThemeColors } from "@/hooks/use-theme-color";
import { getMe } from "@/api/user.api";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";


import ProfileHeader     from "@/components/profile/ProfileHeader";
import SkillRating       from "@/components/profile/SkillRating";
import EditProfileButton from "@/components/profile/EditProfileButton";
import CurrentSquad      from "@/components/home/MySquad";
import RecentMatches     from "@/components/profile/RecentMatches";
import HomeHeader from "@/components/home/HomeHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Fonts } from "@/constants/theme";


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
  matchesPlayed: number;
  rankingPoints: number;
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

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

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

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
    router.replace("/(auth)/login");
  };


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
        <RecentMatches userId={user.userId} />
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
  scroll: { 
    padding: 16 
  },
  centered: { 
    flex: 1, 
    alignItems: "center", 
    justifyContent: "center" 
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 32,
    gap: 8,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
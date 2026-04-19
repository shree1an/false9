import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import HomeHeader from "@/components/home/HomeHeader";
import { Fonts } from "@/constants/theme";
import { useThemeColors } from "@/hooks/use-theme-color";

// ── Row ───────────────────────────────────────────────────────────
function Row({ label, value }: { label: string; value: string }) {
  const C = useThemeColors();
  return (
    <View style={[staticStyles.rowContainer, { borderColor: C.border }]}>
      <Text style={[staticStyles.rowLabel, { color: C.textMuted }]}>{label}</Text>
      <Text style={[staticStyles.rowValue, { color: C.text }]}>{value}</Text>
    </View>
  );
}

// ── Profile ───────────────────────────────────────────────────────
export default function Profile() {
  const C = useThemeColors();
  const [user, setUser] = useState<{ email?: string; userName?: string; role?: string } | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("user")
      .then((raw) => raw && setUser(JSON.parse(raw)))
      .catch(console.error);
  }, []);

  const logout = async () => {
    await AsyncStorage.multiRemove(["token", "user"]);
    router.replace("/(auth)/login");
  };

  return (
    <View style={[staticStyles.screen]}>
      <HomeHeader />
      <View style={staticStyles.content}>

        <View style={[staticStyles.avatar, { backgroundColor: C.primary }]}>
          <Text style={[staticStyles.avatarText, { color: C.liveText }]}>
            {user?.userName?.[0]?.toUpperCase() ?? "A"}
          </Text>
        </View>

        <Text style={[staticStyles.name, { color: C.text }]}>
          {user?.userName ?? "Admin"}
        </Text>
        <Text style={[staticStyles.role, { color: C.primary }]}>
          {user?.role ?? "ADMIN"}
        </Text>

        <View style={[staticStyles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Row label="Email" value={user?.email ?? "—"} />
          <Row label="Role"  value={user?.role  ?? "ADMIN"} />
        </View>

        <TouchableOpacity
          style={[staticStyles.logoutBtn, { backgroundColor: "#ef4444" }]}
          onPress={logout}
        >
          <Text style={staticStyles.logoutText}>Logout</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

// ── Static styles (no colors) ─────────────────────────────────────
const staticStyles = StyleSheet.create({
  screen:      { flex: 1 },
  content:     { padding: 24, alignItems: "center" },

  avatar:      { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  avatarText:  { fontSize: 28, fontFamily: Fonts.bold },

  name:        { fontSize: 22, fontFamily: Fonts.bold, marginBottom: 4 },
  role:        { fontSize: 13, fontFamily: Fonts.medium, marginBottom: 24, textTransform: "uppercase", letterSpacing: 1 },

  card:        { width: "100%", borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 24 },

  logoutBtn:   { borderRadius: 12, paddingHorizontal: 100, paddingVertical: 14 },
  logoutText:  { fontSize: 15, fontFamily: Fonts.bold, color: "#fff" },

  rowContainer:{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1 },
  rowLabel:    { fontSize: 14, fontFamily: Fonts.medium },
  rowValue:    { fontSize: 14, fontFamily: Fonts.semibold },
});
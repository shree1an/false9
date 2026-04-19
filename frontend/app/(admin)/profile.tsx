import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import HomeHeader from "@/components/home/HomeHeader";
import { Colors, Fonts } from "@/constants/theme";

const C = Colors.dark;

export default function Profile() {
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
    <View style={styles.screen}>
      <HomeHeader />
      <View style={styles.content}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.userName?.[0]?.toUpperCase() ?? "A"}
          </Text>
        </View>

        <Text style={styles.name}>{user?.userName ?? "Admin"}</Text>
        <Text style={styles.role}>{user?.role ?? "ADMIN"}</Text>

        <View style={styles.card}>
          <Row label="Email" value={user?.email ?? "—"} />
          <Row label="Role" value={user?.role ?? "ADMIN"} />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={rowStyles.container}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={rowStyles.value}>{value}</Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  container: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderColor: Colors.dark.border },
  label: { fontSize: 14, fontFamily: Fonts.medium, color: Colors.dark.textMuted },
  value: { fontSize: 14, fontFamily: Fonts.semibold, color: Colors.dark.text },
});

const styles = StyleSheet.create({
  screen: { flex: 1},
  content: { padding: 24, alignItems: "center" },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: C.primary,
    alignItems: "center", justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontFamily: Fonts.bold, color: C.liveText },
  name: { fontSize: 22, fontFamily: Fonts.bold, color: C.text, marginBottom: 4 },
  role: { fontSize: 13, fontFamily: Fonts.medium, color: C.primary, marginBottom: 24, textTransform: "uppercase", letterSpacing: 1 },
  card: { width: "100%", backgroundColor: C.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border, marginBottom: 24 },
  logoutBtn: { backgroundColor: "#434343", borderRadius: 12, paddingHorizontal: 100, paddingVertical: 14 },
  logoutText: { fontSize: 15, fontFamily: Fonts.bold, color: "#fff" },
});
import React, { useContext } from "react";
import { View, Image, TouchableOpacity, StyleSheet, useColorScheme, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Href, router } from "expo-router";
import { NotificationContext } from "@/context/NotificationContext";

export default function HomeHeader() {
  const C = useThemeColors();
  const { unreadCount } = useContext(NotificationContext);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const logo = isDark
    ? require("../../assets/images/logo-light.png")
    : require("../../assets/images/logo.png");


  return (
    <View style={styles.header}>
      <Image source={logo}
        style={{ width: 110, height: 20, resizeMode: "contain" }}
      />
      <View style={styles.headerRight}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => router.push("/notifications" as Href)}
        >
          <Ionicons name="notifications-outline" size={22} color={"white"} />
          {unreadCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount > 99 ? "99+" : unreadCount}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    paddingHorizontal: 18,
    marginBottom: 8,
  },
  logo: {
    fontSize: 22,
  },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBtn: { padding: 4, position: "relative" },
  badge: {
    position: "absolute",
    right: -6,
    top: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#ef4444",
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "700",
  },
});
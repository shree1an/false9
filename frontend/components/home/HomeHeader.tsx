import React from "react";
import { View, Image, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

export default function HomeHeader() {
  const C = useThemeColors();

  return (
    <View style={styles.header}>
      <Image
        source={require("../../assets/images/logo.png")}
        style={{ width: 110, height: 20, resizeMode: "contain" }}
      />
      <View style={styles.headerRight}>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={22} color={"white"} />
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
  iconBtn: { padding: 4 },
});
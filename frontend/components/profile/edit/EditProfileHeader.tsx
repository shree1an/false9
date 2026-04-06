import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useThemeColors } from "@/hooks/use-theme-color";

export default function EditProfileHeader() {
  const C = useThemeColors();

  return (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => router.back()}
        style={[styles.backBtn, { backgroundColor: C.card }]}
      >
        <Ionicons name="arrow-back" size={18} color={C.primary} />
      </TouchableOpacity>
      <Text style={[styles.title, { color: C.primary }]}>EDIT PROFILE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16, paddingVertical: 14,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 13, fontWeight: "800", letterSpacing: 2 },
});
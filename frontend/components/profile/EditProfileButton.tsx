import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = { onPress: () => void };

export default function EditProfileButton({ onPress }: Props) {
  const C = useThemeColors();

  return (
    <TouchableOpacity
      style={[styles.btn, { backgroundColor: C.primary }]}
      activeOpacity={0.85}
      onPress={onPress}
    >
      <Ionicons name="pencil" size={16} color={C.liveText} />
      <Text style={[styles.btnText, { color: C.liveText }]}>EDIT PROFILE</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 8,
    borderRadius: 14, paddingVertical: 16,
    marginBottom: 28,
  },
  btnText: { fontSize: 14, fontWeight: "900", letterSpacing: 1.5 },
});
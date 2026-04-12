import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";

type Props = {
  onPress?: () => void;
};

export default function FindSquadButton({ onPress }: Props) {
  const colors = useThemeColors();

  return (
    <TouchableOpacity
      style={[styles.button, { borderColor: colors.border }]}
      onPress={onPress}
    >
      <Text style={[styles.label, { color: colors.primary, fontFamily: Fonts.bold }]}>
        FIND SQUAD
      </Text>
      <Ionicons name="search" size={16} color={colors.primary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
  },
});
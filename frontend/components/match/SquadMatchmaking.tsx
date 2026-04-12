import { View, Text, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";

export default function SquadMatchmakingSection() {
  const colors = useThemeColors();

  return (
    <View style={styles.section}>
      <Text style={[styles.label, { color: colors.textLabel, fontFamily: Fonts.semibold }]}>
        LIVE FEED
      </Text>
      <Text style={[styles.title, { color: colors.text, fontFamily: Fonts.bold }]}>
        SQUAD MATCHMAKING
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
    letterSpacing: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 16,
  },
});
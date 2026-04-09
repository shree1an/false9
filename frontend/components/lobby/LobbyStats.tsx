import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";

type Props = {
  onlineCount: number;
  queueCount: number;
  averageWait: string;
};

export default function LobbyStats({ onlineCount, queueCount, averageWait }: Props) {
  const C = useThemeColors();

  return (
    <View style={[styles.container, { backgroundColor: C.card, borderColor: C.border }]}>
      <View style={styles.stat}>
        <Text style={[styles.label, { color: C.textMuted }]}>ONLINE</Text>
        <Text style={[styles.value, { color: "#D4FF00" }]}>
          {onlineCount.toLocaleString()}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: C.border }]} />

      <View style={styles.stat}>
        <Text style={[styles.label, { color: C.textMuted }]}>IN QUEUE</Text>
        <Text style={[styles.value, { color: "#D4FF00" }]}>
          {queueCount.toLocaleString()}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: C.border }]} />

      <View style={styles.stat}>
        <Text style={[styles.label, { color: C.textMuted }]}>AVERAGE WAIT</Text>
        <Text style={[styles.value, { color: "#D4FF00" }]}>{averageWait}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  stat: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 6,
    fontFamily: Fonts.bold,
  },
  value: {
    fontSize: 22,
    fontWeight: "900",
  },
  divider: {
    width: 1,
  },
});
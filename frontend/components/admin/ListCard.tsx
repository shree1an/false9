import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { Colors, Fonts } from "@/constants/theme";

const C = Colors.dark;

type Props = {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  right?: React.ReactNode;
  style?: ViewStyle;
};

export function ListCard({ title, subtitle, badge, badgeColor, right, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      <View style={{ flex: 1 }}>
        <View style={styles.row}>
          <Text style={styles.title}>{title}</Text>
          {badge && (
            <View style={[styles.badge, { backgroundColor: badgeColor ?? C.cardAlt }]}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
        </View>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {right && <View style={styles.rightSlot}>{right}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  title: {
    fontSize: 15,
    fontFamily: Fonts.semibold,
    color: C.text,
    marginBottom: 3,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: Fonts.sans,
    color: C.textMuted,
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: Fonts.bold,
    color: C.liveText,
    textTransform: "uppercase",
  },
  rightSlot: {
    marginLeft: 12,
  },
});
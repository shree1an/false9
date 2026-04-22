import { ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";

type PageHeaderProps = {
  title: string;
  onBack?: () => void;
  rightContent?: ReactNode;
};

export default function PageHeader({ title, onBack, rightContent }: PageHeaderProps) {
  const C = useThemeColors();

  return (
    <View style={[styles.container, { borderBottomColor: C.border }]}>
      <Pressable
        onPress={onBack}
        style={styles.backBtn}
        disabled={!onBack}
        hitSlop={10}
      >
        <Ionicons
          name="chevron-back"
          size={22}
          color={onBack ? C.text : "transparent"}
        />
      </Pressable>

      <Text style={[styles.title, { color: C.text }]} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.rightSlot}>{rightContent}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 52,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontSize: 18,
    textAlign: "center",
    fontFamily: Fonts.semibold,
  },
  rightSlot: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});

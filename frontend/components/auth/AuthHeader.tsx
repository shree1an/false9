import { View, Text, Image, StyleSheet, useColorScheme } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

interface AuthHeaderProps {
  title: string;
}

export default function AuthHeader({ title }: AuthHeaderProps) {
  const C = useThemeColors();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const logo = isDark
  ? require("../../assets/images/logo-light.png")
  : require("../../assets/images/logo.png");

  return (
    <View style={styles.container}>
      <Image source={logo} style={styles.logo} />
      <Text style={[styles.title, {color: C.text}]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
  },
  logo: {
    width: 180,
    height: 120,
    alignSelf: "center",
    marginTop: 20,
    resizeMode: "contain",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    padding: 16,
    textAlign: "left",
  },
});
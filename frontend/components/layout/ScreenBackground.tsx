import React, { useEffect } from "react";
import { StyleSheet, ImageBackground, Platform, useColorScheme } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as NavigationBar from "expo-navigation-bar";
import { useThemeColors } from "@/hooks/use-theme-color";

export default function ScreenBackground({ children }: { children: React.ReactNode }) {

  const C = useThemeColors();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  useEffect(() => {
    if (Platform.OS === "android") {
      const setupNavigationBar = async () => {
        try {
          await NavigationBar.setButtonStyleAsync(isDark ? "light" : "dark");
          await NavigationBar.setVisibilityAsync("hidden");
        } catch (error) {
          console.log("Navigation bar setup error:", error);
        }
      };
      setupNavigationBar();
    }
  }, [isDark]);

  return (
    <ImageBackground
      source={require("@/assets/images/auth-bg.png")}
      style={styles.bg}
    >
      <LinearGradient
        colors={[C.gradientScreenOne, C.gradientScreenTwo]}
        style={styles.gradient}
      >
        {/* Remove SafeAreaView bottom edge to extend content behind nav bar */}
        <SafeAreaView style={styles.safe} edges={["top"]}>
          <StatusBar style={isDark ? "light" : "dark"} />
          {children}
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  gradient: { flex: 1 },
  safe: { flex: 1 },
});
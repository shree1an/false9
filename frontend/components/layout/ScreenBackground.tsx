import React, { useEffect } from "react";
import { StyleSheet, ImageBackground, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as NavigationBar from "expo-navigation-bar";

export default function ScreenBackground({ children }: { children: React.ReactNode }) {

  useEffect(() => {
    if (Platform.OS === "android") {
      const setupNavigationBar = async () => {
        try {
          // Only these work with edge-to-edge
          await NavigationBar.setButtonStyleAsync("light");
          await NavigationBar.setVisibilityAsync("hidden");
        } catch (error) {
          console.log("Navigation bar setup error:", error);
        }
      };
      setupNavigationBar();
    }
  }, []);

  return (
    <ImageBackground
      source={require("@/assets/images/auth-bg.png")}
      style={styles.bg}
    >
      <LinearGradient
        colors={["rgba(0, 0, 0, 0.82)", "rgba(0, 0, 0, 0.91)"]}
        style={styles.gradient}
      >
        {/* Remove SafeAreaView bottom edge to extend content behind nav bar */}
        <SafeAreaView style={styles.safe} edges={["top"]}>
          <StatusBar style="light" />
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
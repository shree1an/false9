import React from "react";
import { StyleSheet } from "react-native";
import { ImageBackground } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

export default function ScreenBackground({ children }: { children: React.ReactNode }) {
  return (
    <ImageBackground
      source={require("@/assets/images/auth-bg.png")}
      style={styles.bg}
    >
      <LinearGradient
        colors={["rgba(0, 0, 0, 0.82)", "rgba(0, 0, 0, 0.91)"]}
        style={styles.gradient}
      >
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
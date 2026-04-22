import { Colors } from "@/constants/theme";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import "react-native-reanimated";

import { AuthProvider } from "../context/AuthContext";
import { NotificationProvider } from "../context/NotificationContext";

import { useColorScheme } from "@/hooks/use-color-scheme";
import ScreenBackground from "@/components/layout/ScreenBackground";

const MyDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "transparent",
    card: Colors.dark.card,
    primary: Colors.dark.primary,
    text: Colors.dark.text,
    border: Colors.dark.border,
  },
};

const MyLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "transparent",
    card: Colors.light.card,
    primary: Colors.light.primary,
    text: Colors.light.text,
    border: Colors.light.border,
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <NotificationProvider>
        <ThemeProvider value={colorScheme === "dark" ? MyDarkTheme : MyLightTheme}>
          <ScreenBackground>
            <Stack screenOptions={{ headerShown: false }} />
          </ScreenBackground>
        </ThemeProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: "#eeeeee",
    background: "rgb(18, 18, 18)",
    primary: "#b8ff3c",
    primaryDim: "#42cc62",
    card: "rgb(32, 32, 32)",
    cardAlt: "#009728",
    border: "#e5e5e51c",
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: "#42cc62",
    textMuted: "#969696",
    textLabel: "rgb(218, 253, 60)",
    slotGreen: "#22c55e",
    liveText: "#0b0b0f",
  },
  dark: {
    text: "#ffffff",
    background: "#0b0b0f",
    primary: "#b8ff3c",
    primaryDim: "#42cc62",
    card: "#f5f5f555",
    cardAlt: "#16181f",
    border: "rgba(255,255,255,0.07)",
    icon: "#ffffff",
    tabIconDefault: "#777",
    tabIconSelected: "#42cc62",
    textMuted: "#6b7280",
    textLabel: "#9ca3af",
    slotGreen: "#22c55e",
    liveText: "#0b0b0f",
  },
};

export const Fonts = {
  sans: "SpaceGrotesk",
  medium: "SpaceGroteskMedium",
  semibold: "SpaceGroteskSemiBold",
  bold: "SpaceGroteskBold",
  mono: "SpaceGrotesk",
};


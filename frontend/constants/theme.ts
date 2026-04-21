/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0aa42b';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text:            "#0f0f0f",
    background:      "#f5f5f5",
    primary:         "#5a8a00",
    primaryDim:      "#3d6b00",
    card:            "#ffffff",
    cardAlt:         "#edf5d6",
    border:          "#0000001a",
    icon:            "#6b7280",
    tabIconDefault:  "#9ca3af",
    tabIconSelected: "#5a8a00",
    textMuted:       "#6b7280",
    textLabel:       "#5a8a00",
    slotGreen:       "#16a34a",
    liveText:        "#ffffff",
    gradientScreenOne:  "rgba(255, 255, 255, 0.75)",
    gradientScreenTwo:  "rgba(209, 209, 209, 0.92)",
  },
  dark: {
    text:            "#f0f0f0",
    background:      "#111111",
    primary:         "#a1e032",
    primaryDim:      "#7db82a",
    card:            "#1e1e1e",
    cardAlt:         "#2a3a1a",
    border:          "#ffffff14",
    icon:            "#687076",
    tabIconDefault:  "#a3a3a3",
    tabIconSelected: "#b7ff3c",
    textMuted:       "#888888",
    textLabel:       "#b7ff3c",
    slotGreen:       "#4ade80",
    liveText:        "#0a0a0a",
    gradientScreenOne:  "rgba(0,0,0,0.82)",
    gradientScreenTwo:  "rgba(0,0,0,0.91)",
  },
};

export const Fonts = {
  sans: "SpaceGrotesk",
  medium: "SpaceGroteskMedium",
  semibold: "SpaceGroteskSemiBold",
  bold: "SpaceGroteskBold",
  mono: "SpaceGrotesk",
};


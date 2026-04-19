/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0aa42b';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: "#eeeeee",
    background: "rgb(18, 18, 18)",
    primary: "#b7ff3c",
    primaryDim: "#3db95a",
    card: "rgb(32, 32, 32)",
    cardAlt: "#009728",
    border: "#e5e5e51c",
    icon: "#687076",
    tabIconDefault: "#dedede",
    tabIconSelected: "#42cc62",
    textMuted: "#969696",
    textLabel: "rgb(218, 253, 60)",
    slotGreen: "#22c55e",
    liveText: "#0b0b0f",
  },
  dark: {
    text: "#eeeeee",
    background: "rgb(18, 18, 18)",
    primary: "#b7ff3c",
    primaryDim: "#3db95a",
    card: "rgb(32, 32, 32)",
    cardAlt: "#009728",
    border: "#e5e5e51c",
    icon: "#687076",
    tabIconDefault: "#dedede",
    tabIconSelected: "#42cc62",
    textMuted: "#d3d3d3",
    textLabel: "rgb(218, 253, 60)",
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


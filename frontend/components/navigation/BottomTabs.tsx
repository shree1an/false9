import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View, Text, Platform, Pressable } from "react-native";
import { usePathname } from "expo-router";           // ← key fix
import { useThemeColors } from "../../hooks/use-theme-color";
import { Fonts } from "@/constants/theme";

function TabButton({
  onPress,
  onLongPress,
  screen,
}: any) {
  const C = useThemeColors();
  const pathname = usePathname();

  // Match active state from actual current route
  const focused =
    pathname === `/${screen.name}` ||
    pathname.endsWith(`/${screen.name}`) ||
    (screen.name === "index" && (pathname === "/" || pathname.endsWith("/index")));

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={btnStyles.root}
      android_ripple={{ color: "transparent" }}
    >
      <View
        style={[
          btnStyles.pill,
          focused && { backgroundColor: C.primary + "20" },
        ]}
      >
        <Ionicons
          name={focused ? screen.icon : (screen.iconOutline ?? screen.icon)}
          size={20}
          color={focused ? C.primary : C.tabIconDefault}
        />
        {screen.badgeCount > 0 ? (
          <View style={btnStyles.badge}>
            <Text style={btnStyles.badgeText}>
              {screen.badgeCount > 99 ? "99+" : screen.badgeCount}
            </Text>
          </View>
        ) : null}
        <Text
          style={[
            btnStyles.label,
            focused && btnStyles.labelActive,
            { color: focused ? C.primary : C.tabIconDefault },  // ← always inline, always wins
          ]}
          numberOfLines={1}
        >
          {screen.title}
        </Text>
      </View>
    </Pressable>
  );
}

const btnStyles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pill: {
    position: "relative",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 3,
  },
  label: {
    fontSize: 11,
    fontFamily: Fonts.medium,
    letterSpacing: 0.2,
    textAlign: "center",
  },
  labelActive: {
    fontFamily: Fonts.bold,   // only weight changes here, color is always inline
  },
  badge: {
    position: "absolute",
    top: 0,
    right: 8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#ef4444",
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#ffffff",
    fontSize: 10,
    fontFamily: Fonts.bold,
    lineHeight: 12,
  },
});

export default function BottomTabs({ screens }: any) {
  const C = useThemeColors();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: C.card,
            borderTopColor: C.border,
          },
        ],
      }}
    >
      {screens.map((screen: any) => (
        <Tabs.Screen
          key={screen.name}
          name={screen.name}
          options={{
            title: screen.title,
            tabBarIcon: () => null,
            ...(screen.hidden
              ? { href: null }
              : {
                  tabBarButton: (props) => (
                    <TabButton
                      {...props}
                      screen={screen}
                    />
                  ),
                }),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: Platform.OS === "ios" ? 84 : 70,
    paddingBottom: Platform.OS === "ios" ? 24 : 10,
    paddingTop: 8,
    paddingHorizontal: 4,
    borderTopWidth: 0.5,
    elevation: 0,
    shadowOpacity: 0,
  },
});
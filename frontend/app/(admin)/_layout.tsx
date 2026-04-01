import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function ArenaLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: "Arena Owner",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
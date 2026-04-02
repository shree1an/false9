import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeDashboard from ".";
import Users from "./users";
import Arenas from "./arenas";
import Profile from "./profile";
import { Ionicons } from "@expo/vector-icons"; // for tab icons

const Tab = createBottomTabNavigator();

export default function AdminLayout() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "rgba(0,0,0,0.85)",
          borderTopWidth: 0,
          paddingBottom: 10,
          paddingTop: 8,
          height: 80,
        },
        tabBarActiveTintColor: "#42cc62",
        tabBarInactiveTintColor: "#fff",
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeDashboard}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Users"
        component={Users}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Arenas"
        component={Arenas}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="football" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={Profile}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-circle" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
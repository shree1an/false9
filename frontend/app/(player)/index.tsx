import React from "react";
import { ScrollView, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useThemeColors } from "@/hooks/use-theme-color";
import HomeHeader      from "@/components/home/HomeHeader";
import NextMatchCard   from "@/components/home/NextMatchCard";
import QuickActions    from "@/components/home/QuickActions";
import NearbyCourts    from "@/components/home/NearbyCourts";
import MySquad         from "@/components/home/MySquad";
import UpcomingMatches from "@/components/home/UpcomingMatches";

export default function HomeScreen() {
  const C = useThemeColors();

  return (
    <View style={{ flex: 1}}>
      <StatusBar style='light' />
      <HomeHeader />
      <ScrollView
        style={{ flex: 1 , padding: 16 }}
        contentContainerStyle={{ paddingBottom: 0 }}
        showsVerticalScrollIndicator={false}
      >
        <NextMatchCard />
        <QuickActions />
        <NearbyCourts />
        {/* <MySquad squad={user.squad} /> */}
        <UpcomingMatches />
        <View style={{ height: 0 }} />
      </ScrollView>
    </View>
  );
}
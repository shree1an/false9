import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

import NoSquadBanner from "@/components/squad/NoSquadBanner";
import SquadMembersList from "@/components/squad/SquadMembersList";
import SquadLeaderboard from "@/components/squad/SquadLeaderboard";
import SquadActions from "@/components/squad/SquadActions";
import CreateSquadModal from "@/app/(player)/squad/CreateSquadModal";
import SearchSquadModal from "@/app/(player)/squad/SearchSquadModal";

import { getUserSquad } from "@/api/squad.api";
import SquadBanner from "@/components/squad/SquadBanner";

export default function SquadScreen() {
  const C = useThemeColors();
  const [showCreate, setShowCreate] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [userSquad, setUserSquad] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSquad();
  }, []);

  const fetchSquad = async () => {
    try {
      setLoading(true);
      const res = await getUserSquad();
      setUserSquad(res.data || null);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "transparent" }}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="football" size={20} color={C.primary} />
          <Text style={[styles.headerTitle, { color: C.primary }]}>SQUAD</Text>
        </View>
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: C.card }]}>
          <Ionicons name="settings-outline" size={20} color={C.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {!userSquad ? (
          <>
            <NoSquadBanner
              onSearch={() => setShowSearch(true)}
              onCreate={() => setShowCreate(true)}
            />
            {/* Top 10 squads leaderboard shown when user has no squad */}
            <SquadLeaderboard onJoined={fetchSquad} />
          </>
        ) : (
          <>
            <SquadBanner
              squadName={userSquad.squadName}
              squadLogo={userSquad.squadLogo}
              globalRank={userSquad.globalRank}
              tier={userSquad.tier}
              onChat={() => console.log("chat with squad")}
              onSearch={() => console.log("search squad")}
            />
            <SquadMembersList members={userSquad?.members || []} />
          </>
        )}
      </ScrollView>

      <CreateSquadModal
        visible={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={fetchSquad}
      />
      <SearchSquadModal
        visible={showSearch}
        onClose={() => setShowSearch(false)}
        onJoined={fetchSquad}
      />
      <SquadActions
        onQuickMatch={() => console.log("quick match")}
        onAddFriends={() => console.log("add friends")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerTitle: { fontSize: 18, fontWeight: "900", letterSpacing: 2 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  scroll: { padding: 16, paddingBottom: 40 },
});
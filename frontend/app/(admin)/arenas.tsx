import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Button, StyleSheet, ImageBackground, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { getAllArenas, verifyArena } from "../../api/admin.api";

// Define Arena type
type Arena = {
  arenaId: number;
  arenaName: string;
  location: string;
  isVerified: boolean;
};

export default function Arenas() {
  const [arenas, setArenas] = useState<Arena[]>([]);

  const fetchArenas = async () => {
    try {
      const data = await getAllArenas();
      const sorted = data.sort((a: Arena, b: Arena) => Number(a.isVerified) - Number(b.isVerified));
      setArenas(sorted);
    } catch (err) {
      console.error("Failed to fetch arenas:", err);
    }
  };

  useEffect(() => {
    fetchArenas();
  }, []);

  const handleVerify = async (id: number) => {
    await verifyArena(id);
    fetchArenas();
  };

  return (
    <ImageBackground
      source={require("../../assets/images/auth-bg.png")}
      style={styles.bg}
    >
      <LinearGradient
        colors={["rgba(0, 0, 0, 0.51)", "rgb(0, 0, 0)"]}
        style={styles.container}
      >
        <SafeAreaView style={{ flex: 1, width: "100%" }}>

          {/* Logo */}
          <Image
            source={require("../../assets/images/logo.png")}
            style={styles.logo}
          />
        <Text style={styles.title}>Arenas</Text>
          <FlatList
            data={arenas}
            keyExtractor={(item) => item.arenaId.toString()}
            renderItem={({ item }) => (
              <View style={styles.arenaCard}>
                <Text style={styles.name}>
                  {item.arenaName} ({item.isVerified ? "Verified" : "Unverified"})
                </Text>
                <Text style={styles.info}>{item.location}</Text>
                {!item.isVerified && (
                  <Button
                    title="Verify"
                    color="#42cc62"
                    onPress={() => handleVerify(item.arenaId)}
                  />
                )}
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 10 }}
          />

        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },

  container: {
    flex: 1,
    paddingHorizontal: 20,
  },

  logo: {
    width: 150,
    height: 100,
    resizeMode: "contain",
    marginTop: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 20,
  },

  arenaCard: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 4,
  },

  info: {
    fontSize: 14,
    color: "#ddd",
    marginBottom: 6,
  },
});
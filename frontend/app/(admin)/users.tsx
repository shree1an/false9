import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ImageBackground, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { getAllUsers } from "../../api/admin.api";

// Define User type
type User = {
  userId: number;
  userName: string;
  email: string;
  phone: string;
  role: string;
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);

  const fetchUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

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
            <Text style={styles.title}>Users</Text>
          <FlatList
            data={users}
            keyExtractor={(item) => item.userId.toString()}
            renderItem={({ item }) => (
              <View style={styles.userCard}>
                <Text style={styles.name}>
                  {item.userName} ({item.role})
                </Text>
                <Text style={styles.info}>{item.email}</Text>
                <Text style={styles.info}>{item.phone}</Text>
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 40 }}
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
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 20,
  },

  userCard: {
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
  },
});
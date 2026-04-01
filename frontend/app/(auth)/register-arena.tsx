import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  Alert,
  Image,
  ViewBase,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { registerArena } from "../../api/auth.api";

export default function RegisterArenaScreen() {

  const [arenaName, setArenaName] = useState("");
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [description, setDescription] = useState("");
  const [arenaPhone, setArenaPhone] = useState("");

  const handleSubmit = async () => {

    if (!arenaName || !location || !address || !arenaPhone) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    try {

      await registerArena({
        arenaName,
        location,
        address,
        latitude: Number(latitude),
        longitude: Number(longitude),
        description,
        arenaPhone: Number(arenaPhone),
      });

      Alert.alert("Success", "Arena registered successfully");

      // redirect to login
      router.replace("/(auth)/login");

    } catch (error: any) {

      console.log(error);

      Alert.alert(
        "Arena Registration Failed",
        error?.response?.data?.message || "Something went wrong"
      );
    }
  };

  return (
<View style={styles.overlay}>

        <Image
          source={require("../../assets/images/logo.png")}
          style={styles.logo}
        />

        <Text style={styles.title}>Register Your Arena</Text>

        <View style={styles.card}>

          <TextInput
            placeholder="Arena Name"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={arenaName}
            onChangeText={setArenaName}
          />

          <TextInput
            placeholder="Location (City)"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={location}
            onChangeText={setLocation}
          />

          <TextInput
            placeholder="Full Address"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={address}
            onChangeText={setAddress}
          />

          <TextInput
            placeholder="Latitude"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={latitude}
            onChangeText={setLatitude}
          />

          <TextInput
            placeholder="Longitude"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={longitude}
            onChangeText={setLongitude}
          />

          <TextInput
            placeholder="Arena Phone"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={arenaPhone}
            onChangeText={setArenaPhone}
          />

          <TextInput
            placeholder="Description (optional)"
            placeholderTextColor="#dbdbdbe2"
            style={[styles.input, { height: 80 }]}
            multiline
            value={description}
            onChangeText={setDescription}
          />

          <TouchableOpacity style={styles.primaryBtn} onPress={handleSubmit}>
            <Text style={styles.primaryText}>Register Arena</Text>
          </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.switchText}>
            Back to Arena Owner Registration
            </Text>
        </TouchableOpacity>

        </View>
      </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },

  overlay: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },

  logo: {
    width: 120,
    height: 120,
    alignSelf: "center",
    marginBottom: 20,
    resizeMode: "contain",
  },

  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 20,
  },

  card: {
    padding: 20,
  },

  input: {
    backgroundColor: "#ffffff3d",
    borderRadius: 12,
    padding: 14,
    color: "#fff",
    marginBottom: 12,
  },

  primaryBtn: {
    backgroundColor: "#42cc62",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },

  primaryText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 16,
  },

    switchText: {
    color: "#e63946",
    textAlign: "center",
    marginTop: 16,
  },
});
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  Alert,
  Image,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { registerArenaOwner } from "../../api/auth.api";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ArenaOwnerRegister() {

  const [userName, setUserName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");



const handleRegister = async () => {
  if (
    !userName ||
    !firstName ||
    !lastName ||
    !phone ||
    !email ||
    !password ||
    !confirmPassword
  ) {
    Alert.alert("Error", "All fields are required");
    return;
  }

  if (password !== confirmPassword) {
    Alert.alert("Error", "Passwords do not match");
    return;
  }

  try {
    const res = await registerArenaOwner({
      email,
      password,
      userName,
      firstName,
      lastName,
      phone,
    });

    // Save JWT token
    await AsyncStorage.setItem("token", res.data.access_token);

    Alert.alert("Success", "Arena Owner account created!");

    // Go to arena registration page
    router.replace("/(auth)/register-arena");

  } catch (error: any) {
    console.log(error);

    Alert.alert(
      "Registration Failed",
      error?.response?.data?.message || "Something went wrong"
    );
  }
};

  return (
    <View >
        <Image
          source={require("../../assets/images/logo.png")}
          style={styles.logo}
        />

        <Text style={styles.title}>Register Arena Owner</Text>

        <View style={styles.card}>

          <TextInput
            placeholder="Username"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={userName}
            onChangeText={setUserName}
          />

          <TextInput
            placeholder="First Name"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={firstName}
            onChangeText={setFirstName}
          />

          <TextInput
            placeholder="Last Name"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={lastName}
            onChangeText={setLastName}
          />

          <TextInput
            placeholder="Phone"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
          />

          <TextInput
            placeholder="Email"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />

          <TextInput
            placeholder="Password"
            placeholderTextColor="#dbdbdbe2"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />

          <TextInput
            placeholder="Confirm Password"
            placeholderTextColor="#dbdbdbe2"
            secureTextEntry
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <TouchableOpacity style={styles.primaryBtn} onPress={handleRegister}>
            <Text style={styles.primaryText}>Register Arena Owner</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.switchText}>
              Back to Player Registration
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
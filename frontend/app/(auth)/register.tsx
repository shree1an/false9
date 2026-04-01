import {
  View,
  Text,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { registerPlayer } from "../../api/auth.api";

export default function RegisterScreen() {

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
      await registerPlayer({
        email,
        passwordHash: password,
        userName,
        firstName,
        lastName,
        phone,
      });

      Alert.alert("Success", "Account created successfully");

      router.replace("/(auth)/login");

    } catch (error: any) {
      console.log(error);

      Alert.alert(
        "Registration Failed",
        error?.response?.data?.message || "Something went wrong"
      );
    }
  };

  return (
    <View style={styles.bg}>
      
        <Image
          source={require("../../assets/images/logo.png")}
          style={styles.logo}
        />
        <Text style={styles.title}>Create an Account</Text>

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
            <Text style={styles.primaryText}>Create Account</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
            <Text style={styles.switchText}>
              Already have an account? Sign In
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace("/(auth)/arena-owner-register")}>
            <Text style={styles.switchText}>
              Register as Arena Owner? Here
            </Text>
          </TouchableOpacity>

        </View>
      </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  logo: {
    width: 200,
    height: 100,
    alignSelf: "center",
    marginBottom: 20,
    resizeMode: "contain",
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0)",
    borderRadius: 20,
    padding: 20,
    marginBottom: 30,
  },
  label: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#ffffff3d",
    borderRadius: 12,
    padding: 14,
    color: "#ffffff",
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
    color: "rgba(0, 0, 0, 0.63)",
    fontWeight: "600",
    fontSize: 16,
  },
  googleBtn: {
    borderWidth: 1,
    borderColor: "#fff",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 12,
  },
  googleText: {
    color: "#fff",
    fontSize: 15,
  },
  switchText: {
    color: "#e63946",
    textAlign: "center",
    marginTop: 16,
  },
});

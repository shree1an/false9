import {
  View,
  Text,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { login } from "../../api/auth.api";

export default function LoginScreen() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      const res = await login({ email, password });

      const token = res.data.access_token;
      const user = res.data.user;

      console.log('LOGIN RESPONSE:', JSON.stringify(res.data));
      await AsyncStorage.setItem("token", token);
      await AsyncStorage.setItem("user", JSON.stringify(user));
      

      if (user.role === "ARENA_OWNER") {
        router.replace("/(arena)");
      } else if (user.role === "PLAYER") {
        router.replace("/(player)");
      } else if (user.role === "ADMIN") {
        router.replace("/(admin)");
      }

    } catch (error: any) {
      Alert.alert(
        "Login Failed",
        error?.response?.data?.message || "Invalid credentials"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
        <Image
          source={require("../../assets/images/logo.png")}
          style={styles.logo}
        />
        <Text style={styles.title}>Welcome Back</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Email Address:</Text>
          <TextInput
            placeholder="Email Address"
            placeholderTextColor="#dbdbdbe2"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Password:</Text>
          <TextInput
            placeholder="Password"
            placeholderTextColor="#dbdbdbe2"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text>{loading ? "Logging in..." : "Continue with Email"}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.googleBtn}>
            <Text style={styles.primaryText}>Continue with Email</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
            <Text style={styles.switchText}>
              Don’t have an account? Sign Up
            </Text>
          </TouchableOpacity>
        </View>
  </View>
  );
}
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  logo: {
    width: 250,
    height: 160,
    alignSelf: "center",
    marginTop:20,
    marginBottom: 10,
    resizeMode: "contain",
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
    padding: 16,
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
    color: "#ffffff00",
  },
  primaryText: {
    color: "rgba(255, 255, 255, 0.89)",
    fontWeight: "600",
    fontSize: 16,
  },
  googleBtn: {
    borderWidth: 1,
    borderColor: "#ffffff",
    color: "#ffffff",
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

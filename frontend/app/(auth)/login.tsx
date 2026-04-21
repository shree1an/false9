import {
  View,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useContext, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { login } from "../../api/auth.api";
import AuthCard from "../../components/auth/AuthCard";
import SwitchLink from "../../components/auth/SwitchLink";
import PrimaryButton from "../../components/auth/PrimaryButton";
import AuthInput from "../../components/auth/AuthInput";
import AuthHeader from "../../components/auth/AuthHeader";
import { useThemeColors } from "@/hooks/use-theme-color";
import { AuthContext } from "@/context/AuthContext";

export default function LoginScreen() {

  const C = useThemeColors();
  const { setUser, setArenaId } = useContext(AuthContext);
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
      setUser(user);

      // Only save arenaId for arena owners
      if (user.role === "ARENA_OWNER" && user.arenaId) {
        await AsyncStorage.setItem("arenaId", String(user.arenaId));
        setArenaId(user.arenaId);
      } else {
        setArenaId(null);
      }
      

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
      <AuthHeader title="Welcome Back Champ!!"/>
      <AuthCard>
        <AuthInput label="Email Address:" placeholder="Email Address" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <AuthInput label="Password:" placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
        <PrimaryButton label={loading ? "Logging in..." : "Continue with Email"} onPress={handleLogin} disabled={loading} />
        <SwitchLink label="Don't have an account? Sign Up" onPress={() => router.push("/(auth)/register")} />
      </AuthCard>
    </View>
  );
}
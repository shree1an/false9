import {
  View,
  Alert
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { registerArenaOwner } from "../../api/auth.api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthCard from "@/components/auth/AuthCard";
import AuthInput from "@/components/auth/AuthInput";
import PrimaryButton from "@/components/auth/PrimaryButton";
import SwitchLink from "@/components/auth/SwitchLink";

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
      <AuthHeader title="Register Arena Owner" />

      <AuthCard>
        <AuthInput placeholder="Username" value={userName} onChangeText={setUserName} />
        <AuthInput placeholder="First Name" value={firstName} onChangeText={setFirstName} />
        <AuthInput placeholder="Last Name" value={lastName} onChangeText={setLastName} />
        <AuthInput placeholder="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <AuthInput placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <AuthInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
        <AuthInput placeholder="Confirm Password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />

        <PrimaryButton label="Register Arena Owner" onPress={handleRegister} />
        <SwitchLink label="Back to Player Registration" onPress={() => router.back()} />
      </AuthCard>
    </View>

  );
}
import {
  View,
  Alert
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { registerPlayer } from "../../api/auth.api";
import AuthCard from "@/components/auth/AuthCard";
import SwitchLink from "@/components/auth/SwitchLink";
import PrimaryButton from "@/components/auth/PrimaryButton";
import AuthInput from "@/components/auth/AuthInput";
import AuthHeader from "@/components/auth/AuthHeader";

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
    <View>
      <AuthHeader title="Create an Account" />

        <AuthCard>
          <AuthInput placeholder="Username" value={userName} onChangeText={setUserName} />
          <AuthInput placeholder="First Name" value={firstName} onChangeText={setFirstName} />
          <AuthInput placeholder="Last Name" value={lastName} onChangeText={setLastName} />
          <AuthInput placeholder="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <AuthInput placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <AuthInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
          <AuthInput placeholder="Confirm Password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />

          <PrimaryButton label="Create Account" onPress={handleRegister} />
          <SwitchLink label="Already have an account? Sign In" onPress={() => router.replace("/(auth)/login")} />
          <SwitchLink label="Register as Arena Owner? Here" onPress={() => router.replace("/(auth)/arena-owner-register")} />
        </AuthCard>
    </View>
  );
};
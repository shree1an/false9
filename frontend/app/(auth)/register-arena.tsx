import {
  View,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { registerArena } from "../../api/auth.api";
import AuthCard from "@/components/auth/AuthCard";
import SwitchLink from "@/components/auth/SwitchLink";
import PrimaryButton from "@/components/auth/PrimaryButton";
import AuthInput from "@/components/auth/AuthInput";
import AuthHeader from "@/components/auth/AuthHeader";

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
    <View>
      <AuthHeader title="Register Your Arena" />
        <AuthCard>
          <AuthInput placeholder="Arena Name" value={arenaName} onChangeText={setArenaName} />
          <AuthInput placeholder="Location (City)" value={location} onChangeText={setLocation} />
          <AuthInput placeholder="Full Address" value={address} onChangeText={setAddress} />
          <AuthInput placeholder="Latitude" value={latitude} onChangeText={setLatitude} keyboardType="numeric" />
          <AuthInput placeholder="Longitude" value={longitude} onChangeText={setLongitude} keyboardType="numeric" />
          <AuthInput placeholder="Arena Phone" value={arenaPhone} onChangeText={setArenaPhone} keyboardType="phone-pad" />
          <AuthInput placeholder="Description (optional)" value={description} onChangeText={setDescription} multiline height={80} />

          <PrimaryButton label="Register Arena" onPress={handleSubmit} />
          <SwitchLink label="Back to Arena Owner Registration" onPress={() => router.back()} />
        </AuthCard>
    </View>
  );
}
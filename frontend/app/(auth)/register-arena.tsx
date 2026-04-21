import { View, Alert, TouchableOpacity, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { registerArena } from "../../api/auth.api";
import AuthCard from "@/components/auth/AuthCard";
import SwitchLink from "@/components/auth/SwitchLink";
import PrimaryButton from "@/components/auth/PrimaryButton";
import AuthInput from "@/components/auth/AuthInput";
import AuthHeader from "@/components/auth/AuthHeader";
import { NEPAL_LOCATIONS } from "@/constants/arena-options";
import { Ionicons } from "@expo/vector-icons";

export default function RegisterArenaScreen() {

  const [arenaName, setArenaName] = useState("");
  const [location, setLocation] = useState(NEPAL_LOCATIONS[0]);
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [arenaPhone, setArenaPhone] = useState("");
  const [showLocationOptions, setShowLocationOptions] = useState(false);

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
        description,
        arenaPhone,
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

        <TouchableOpacity
          style={styles.locationPicker}
          onPress={() => setShowLocationOptions((prev) => !prev)}
          activeOpacity={0.8}
        >
          <Text style={styles.locationPickerLabel}>{location}</Text>
          <Ionicons name={showLocationOptions ? "chevron-up" : "chevron-down"} size={16} color="#1f2937" />
        </TouchableOpacity>

        {showLocationOptions && (
          <View style={styles.locationOptions}>
            {NEPAL_LOCATIONS.map((city) => (
              <TouchableOpacity
                key={city}
                style={styles.locationOption}
                onPress={() => {
                  setLocation(city);
                  setShowLocationOptions(false);
                }}
              >
                <Text style={styles.locationOptionLabel}>{city}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <AuthInput placeholder="Full Address" value={address} onChangeText={setAddress} />
        <AuthInput placeholder="Arena Phone" value={arenaPhone} onChangeText={setArenaPhone} keyboardType="phone-pad" />
        <AuthInput placeholder="Description (optional)" value={description} onChangeText={setDescription} multiline height={80} />

        <PrimaryButton label="Register Arena" onPress={handleSubmit} />
        <SwitchLink label="Back to Arena Owner Registration" onPress={() => router.back()} />
      </AuthCard>
    </View>
  );
}

const styles = StyleSheet.create({
  locationPicker: {
    borderWidth: 1,
    borderColor: "#dddddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  locationPickerLabel: {
    color: "#1f2937",
    fontSize: 14,
  },
  locationOptions: {
    borderWidth: 1,
    borderColor: "#dddddd",
    borderRadius: 8,
    marginBottom: 10,
    overflow: "hidden",
  },
  locationOption: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eeeeee",
  },
  locationOptionLabel: {
    color: "#1f2937",
    fontSize: 14,
  },
});
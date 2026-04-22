import { View, Alert, TouchableOpacity, Text, StyleSheet, Modal, Pressable, ScrollView } from "react-native";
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
import { useThemeColors } from "@/hooks/use-theme-color";

export default function RegisterArenaScreen() {
  const C = useThemeColors();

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
          style={[styles.locationPicker, { backgroundColor: C.card }]}
          onPress={() => setShowLocationOptions(true)}
          activeOpacity={0.8}
        >
          <Text style={[styles.locationPickerLabel, { color: C.text }]}>{location}</Text>
          <Ionicons name="chevron-down" size={16} color={C.textMuted} />
        </TouchableOpacity>

        <Modal
          visible={showLocationOptions}
          transparent
          animationType="fade"
          onRequestClose={() => setShowLocationOptions(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowLocationOptions(false)}
          >
            <Pressable
              style={[styles.locationModal, { backgroundColor: C.card, borderColor: C.border }]}
              onPress={(e) => e.stopPropagation()}
            >
              <Text style={[styles.modalTitle, { color: C.text }]}>Select Location</Text>
              <ScrollView style={styles.locationList} showsVerticalScrollIndicator={false}>
                {NEPAL_LOCATIONS.map((city) => (
                  <TouchableOpacity
                    key={city}
                    style={[styles.locationOption, { borderBottomColor: C.border }]}
                    onPress={() => {
                      setLocation(city);
                      setShowLocationOptions(false);
                    }}
                  >
                    <Text style={[styles.locationOptionLabel, { color: C.text }]}>{city}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>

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
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  locationPickerLabel: {
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  locationModal: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: "hidden",
    maxHeight: "55%",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
  },
  locationList: {
    paddingBottom: 4,
  },
  locationOption: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  locationOptionLabel: {
    fontSize: 14,
  },
});
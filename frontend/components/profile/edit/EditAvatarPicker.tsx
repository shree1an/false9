import React from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = {
  uri: string | null;
  name: string;
  rank: string;
  onChange: (uri: string) => void;
};

export default function EditAvatarPicker({ uri, name, rank, onChange }: Props) {
  const C = useThemeColors();

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      if (asset.base64) {
        onChange(`data:image/jpeg;base64,${asset.base64}`);
      } else {
        onChange(asset.uri);
      }
    }
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity onPress={pickImage} activeOpacity={0.85}>
        <View style={[styles.ring, { borderColor: C.primary }]}>
          {uri ? (
            <Image source={{ uri }} style={styles.avatar} />
          ) : (
            <View style={[styles.placeholder, { backgroundColor: C.card }]}>
              <Ionicons name="person" size={52} color={C.textMuted} />
            </View>
          )}
        </View>
        <View style={[styles.cameraBtn, { backgroundColor: C.primary }]}>
          <Ionicons name="camera" size={14} color={C.liveText} />
        </View>
      </TouchableOpacity>
      <Text style={[styles.name, { color: C.primary }]}>{name}</Text>
      <Text style={[styles.rank, { color: C.textMuted }]}>{rank}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: "center", paddingVertical: 24 },
  ring: {
    width: 110, height: 110, borderRadius: 55,
    borderWidth: 3, overflow: "hidden",
    alignItems: "center", justifyContent: "center",
  },
  avatar: { width: "100%", height: "100%" },
  placeholder: {
    width: "100%", height: "100%",
    alignItems: "center", justifyContent: "center",
  },
  cameraBtn: {
    position: "absolute", bottom: 4, right: 4,
    width: 28, height: 28, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
  },
  name: { fontSize: 18, fontWeight: "900", marginTop: 12, letterSpacing: 0.5, textAlign: "center" },
  rank: { fontSize: 12, letterSpacing: 1.5, fontWeight: "600", marginTop: 4 },
});
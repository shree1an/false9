import React, { useEffect, useState } from "react";
import {
  ScrollView, View,
  ActivityIndicator, Alert,
} from "react-native";
import { router } from "expo-router";
import { getMe, updateMe } from "@/api/user.api";
import { useThemeColors } from "@/hooks/use-theme-color";

import EditProfileHeader  from "@/components/profile/edit/EditProfileHeader";
import EditAvatarPicker   from "@/components/profile/edit/EditAvatarPicker";
import EditPersonalInfo   from "@/components/profile/edit/EditPersonalInfo";
import EditPositionPicker from "@/components/profile/edit/EditPositionPicker";
import EditSkillTags      from "@/components/profile/edit/EditSkillTags";
import EditSaveBar        from "@/components/profile/edit/EditSaveBar";

export default function EditProfileScreen() {
  const C = useThemeColors();
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [username, setUsername]   = useState("");
  const [email, setEmail]         = useState("");
  const [position, setPosition]   = useState<string[]>([]);
  const [skillTags, setSkillTags] = useState<string[]>([]);
  const [squad, setSquad]         = useState<any>(null);

  useEffect(() => {
    getMe()
      .then((res) => {
        const u = res.data;
        setFirstName(u.firstName);
        setLastName(u.lastName);
        setUsername(u.userName);
        setEmail(u.email);
        setPosition(u.position ?? []);
        setSkillTags(u.skillTags ?? []);
        setAvatarUri(u.profileImage ?? null);
        setSquad(u.squad ?? null);
      })
      .catch(() => Alert.alert("Error", "Failed to load profile."))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateMe({
        firstName,
        lastName,
        userName: username,
        email,
        position,
        skillTags,
        profileImage: avatarUri ?? undefined,
      });
      router.back();
    } catch (err) {
      Alert.alert("Error", "Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "transparent" }}>
      <EditProfileHeader />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <EditAvatarPicker
          uri={avatarUri}
          name={`${firstName} ${lastName}`}
          rank="GLOBAL RANK: #4,209"
          onChange={setAvatarUri}
        />

        <EditPersonalInfo
          fullName={`${firstName} ${lastName}`}
          username={username}
          email={email}
          onChange={(field, value) => {
            if (field === "fullName") {
              const parts = value.split(" ");
              setFirstName(parts[0] ?? "");
              setLastName(parts.slice(1).join(" ") ?? "");
            }
            if (field === "username") setUsername(value);
            if (field === "email")    setEmail(value);
          }}
        />

        <EditPositionPicker selected={position} onSelect={setPosition} />
        <EditSkillTags selected={skillTags} onChange={setSkillTags} />
        <EditSaveBar
          onSave={handleSave}
          onCancel={() => router.back()}
          loading={saving}
        />
      </ScrollView>
    </View>
  );
}
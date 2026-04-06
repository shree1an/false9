import React from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = {
  fullName: string;
  username: string;
  email: string;
  onChange: (field: "fullName" | "username" | "email", value: string) => void;
};

export default function EditPersonalInfo({ fullName, username, email, onChange }: Props) {
  const C = useThemeColors();

  const fields = [
    { key: "fullName" as const, label: "FULL NAME",     value: fullName, prefix: ""  },
    { key: "username" as const, label: "USERNAME",      value: username, prefix: "@" },
    { key: "email"    as const, label: "EMAIL ADDRESS", value: email,    prefix: ""  },
  ];

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: C.text }]}>PERSONAL INFO</Text>
      {fields.map((f) => (
        <View key={f.key} style={styles.fieldWrap}>
          <Text style={[styles.fieldLabel, { color: C.textMuted }]}>{f.label}</Text>
          <View style={[styles.inputWrap, { backgroundColor: C.card, borderColor: C.border }]}>
            {f.prefix ? (
              <Text style={[styles.prefix, { color: C.textMuted }]}>{f.prefix} </Text>
            ) : null}
            <TextInput
              style={[styles.input, { color: C.text }]}
              value={f.value}
              onChangeText={(v) => onChange(f.key, v)}
              placeholderTextColor={C.textMuted}
              autoCapitalize="none"
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 16, fontWeight: "900", letterSpacing: 1.5, marginBottom: 20 },
  fieldWrap: { marginBottom: 16 },
  fieldLabel: { fontSize: 10, letterSpacing: 1.5, fontWeight: "700", marginBottom: 8 },
  inputWrap: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 12, borderWidth: 1, paddingHorizontal: 14,
  },
  prefix: { fontSize: 15, fontWeight: "600" },
  input: { flex: 1, fontSize: 15, paddingVertical: 14 },
});
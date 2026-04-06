import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = { onSave: () => void; onCancel: () => void; loading?: boolean };

export default function EditSaveBar({ onSave, onCancel, loading }: Props) {
  const C = useThemeColors();

  return (
    <View style={styles.wrap}>
      <TouchableOpacity
        style={[styles.saveBtn, { backgroundColor: C.primary }]}
        onPress={onSave}
        activeOpacity={0.85}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={C.liveText} />
        ) : (
          <Text style={[styles.saveText, { color: C.liveText }]}>SAVE CHANGES</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity onPress={onCancel} style={styles.cancelBtn}>
        <Text style={[styles.cancelText, { color: C.textMuted }]}>CANCEL CHANGES</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 40 },
  saveBtn: {
    borderRadius: 14, paddingVertical: 18,
    alignItems: "center", marginBottom: 14,
  },
  saveText: { fontSize: 15, fontWeight: "900", letterSpacing: 2 },
  cancelBtn: { alignItems: "center" },
  cancelText: { fontSize: 12, fontWeight: "700", letterSpacing: 1.5 },
});
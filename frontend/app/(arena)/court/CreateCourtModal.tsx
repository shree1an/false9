import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreate?: (data: any) => void;
}

export default function CreateCourtModal({
  visible,
  onClose,
  onCreate,
}: Props) {
  const C = useThemeColors();

  const [courtName, setCourtName] = useState("");
  const [courtType, setCourtType] = useState("5v5");
  const [surface, setSurface] = useState("Turf");

  const handleCreate = () => {
    onCreate?.({
      name: courtName,
      type: courtType,
      surface,
    });

    onClose();
    setCourtName("");
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: C.card }]}>
          
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: C.text }]}>
              Create Court
            </Text>

            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color={C.text} />
            </TouchableOpacity>
          </View>

          {/* Court Name */}
          <Text style={[styles.label, { color: C.textMuted }]}>
            Court Name
          </Text>

          <TextInput
            value={courtName}
            onChangeText={setCourtName}
            placeholder="Court A"
            placeholderTextColor={C.textMuted}
            style={[
              styles.input,
              { backgroundColor: C.cardAlt, color: C.text },
            ]}
          />

          {/* Type */}
          <Text style={[styles.label, { color: C.textMuted }]}>
            Court Type
          </Text>

          <View style={styles.row}>
            {["5v5", "7v7", "Indoor"].map(type => (
              <TouchableOpacity
                key={type}
                onPress={() => setCourtType(type)}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      courtType === type ? C.primary : C.cardAlt,
                  },
                ]}
              >
                <Text
                  style={{
                    color:
                      courtType === type ? C.liveText : C.text,
                  }}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Create Button */}
          <TouchableOpacity
            style={[styles.button, { backgroundColor: C.primary }]}
            onPress={handleCreate}
          >
            <Text style={{ color: C.liveText, fontWeight: "600" }}>
              Create Court
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  card: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  label: {
    fontSize: 12,
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  button: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
});
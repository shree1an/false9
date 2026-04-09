import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet
} from "react-native";

type Props = {
  visible: boolean;
  playerName: string;
  playerPhone: string;
  setPlayerName: (v: string) => void;
  setPlayerPhone: (v: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
  C: any;
};

export default function ManualBookingModal({
  visible,
  playerName,
  playerPhone,
  setPlayerName,
  setPlayerPhone,
  onCancel,
  onConfirm,
  C
}: Props) {
  if (!visible) return null;

  return (
    <View style={styles.modalOverlay}>
      <View style={[styles.modal, { backgroundColor: C.card }]}>

        <Text style={[styles.modalTitle, { color: C.text }]}>
          Manual Booking
        </Text>

        <TextInput
          placeholder="Player Name"
          value={playerName}
          onChangeText={setPlayerName}
          style={[styles.input, { borderColor: C.border, color: C.text }]}
          placeholderTextColor={C.textMuted}
        />

        <TextInput
          placeholder="Phone Number"
          value={playerPhone}
          onChangeText={setPlayerPhone}
          keyboardType="phone-pad"
          style={[styles.input, { borderColor: C.border, color: C.text }]}
          placeholderTextColor={C.textMuted}
        />

        <View style={styles.modalButtons}>
          <TouchableOpacity
            onPress={onCancel}
            style={[styles.cancelBtn, { borderColor: C.border }]}
          >
            <Text style={{ color: C.text }}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onConfirm}
            style={[styles.confirmBtn, { backgroundColor: C.primary }]}
          >
            <Text style={{ color: C.liveText }}>Book</Text>
          </TouchableOpacity>
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)"
  },
  modal: {
    width: "90%",
    padding: 20,
    borderRadius: 12
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  cancelBtn: {
    padding: 10,
    borderWidth: 1,
    borderRadius: 8,
    width: "48%",
    alignItems: "center"
  },
  confirmBtn: {
    padding: 10,
    borderRadius: 8,
    width: "48%",
    alignItems: "center"
  }
});
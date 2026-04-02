import { View, Text, TextInput, StyleSheet } from "react-native";

interface AuthInputProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  label?: string;
  multiline?: boolean;
  height?: number;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
}

export default function AuthInput({
  placeholder, value, onChangeText,
  secureTextEntry = false, label,
  multiline = false, height, keyboardType = "default",
}: AuthInputProps) {
  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#dbdbdbe2"
        secureTextEntry={secureTextEntry}
        style={[styles.input, height ? { height } : null]}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        keyboardType={keyboardType}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { 
    marginBottom: 2 
  },
  label: { 
    color: "#fff", 
    fontSize: 14, 
    fontWeight: "500", 
    marginBottom: 6 
  },
  input: {
    backgroundColor: "#ffffff3d", 
    borderRadius: 12,
    padding: 14, 
    color: "#ffffff", 
    marginBottom: 12,
  },
});
import { View, Text, TextInput, StyleSheet } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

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
  const C = useThemeColors();
  return (
    <View style={styles.wrapper}>
      {label && <Text style={[styles.label, {color: C.text}]}>{label}</Text>}
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={C.textMuted}
        secureTextEntry={secureTextEntry}
        style={[styles.input, height ? { height } : null, {backgroundColor: C.card, color: C.text}]}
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
    fontSize: 14, 
    fontWeight: "500", 
    marginBottom: 6 
  },
  input: {
    borderRadius: 12,
    padding: 14, 
    marginBottom: 12,
  },
});
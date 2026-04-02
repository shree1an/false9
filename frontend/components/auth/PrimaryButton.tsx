import { TouchableOpacity, Text, StyleSheet } from "react-native";

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: "solid" | "outline";
}

export default function PrimaryButton({
  label, onPress, disabled = false, variant = "solid",
}: PrimaryButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.base, variant === "solid" ? styles.solid : styles.outline, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={variant === "solid" ? styles.solidText : styles.outlineText}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: { 
    padding: 15, 
    borderRadius: 14, 
    alignItems: "center", 
    marginTop: 10 
  },
  solid: { 
    backgroundColor: "#42cc62" 
  },
  outline: { 
    borderWidth: 1, 
    borderColor: "#ffffff" 
  },
  disabled: { 
    opacity: 0.6 
  },
  solidText: { 
    color: "#000", 
    fontWeight: "600", 
    fontSize: 16 
  },
  outlineText: { 
    color: "rgba(255,255,255,0.89)", 
    fontWeight: "600", 
    fontSize: 16 
   },
});
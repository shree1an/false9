import { TouchableOpacity, Text, StyleSheet } from "react-native";

interface SwitchLinkProps {
    label: string;
    onPress: () => void;
}

export default function SwitchLink({ label, onPress }: SwitchLinkProps) {
    return (
    <TouchableOpacity onPress={onPress}>
        <Text style={styles.switchText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
    switchText: { color: "#e63946", 
    textAlign: "center", 
    marginTop: 16 
   },
});
import { View, StyleSheet } from "react-native";
import { ReactNode } from "react";

export default function AuthCard({ children }: { children: ReactNode }) {
    return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 20, padding: 20, marginBottom: 30,
    },
});
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";

export default function SquadHeader() {
  const C = useThemeColors();

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      {/* Top row */}
        <View style={styles.topRow}>
            <View style={[styles.squadLogo, { borderColor: C.primary }]}>
                <Ionicons name="shield" size={28} color={C.primary} />
            </View>
            <View style={styles.squadInfo}>
                <Text style={[styles.squadName, { color: C.text }]}>Vortex{"\n"}Esports</Text>
            </View>
            <View style={styles.actionIcons}>
                <TouchableOpacity style={[styles.iconBtn, { backgroundColor: C.cardAlt }]}>
                    <Ionicons name="chatbubble-outline" size={18} color={C.text} />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.iconBtn, { backgroundColor: C.cardAlt }]}>
                    <Ionicons name="search-outline" size={18} color={C.text} />
                </TouchableOpacity>
            </View>
        </View>
        <Text style={[styles.squadMeta, { color: C.textMuted }]}>
            GLOBAL RANK #12 • ELITE TIER
        </Text>
    </View>
  );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 20,
        paddingHorizontal: 16,
        borderWidth: 1,
        marginBottom: 24,
    },
    topRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        marginBottom: 16,
    },
    squadLogo: {
        width: 64,
        height: 64,
        borderRadius: 14,
        borderWidth: 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(184,255,60,0.08)",
    },
    squadInfo: { 
        flex: 1 
    },
    squadName: { 
        fontSize: 22, 
        fontWeight: "800", 
        lineHeight: 26, 
        marginBottom: 4 
    },
    squadMeta: { 
        fontSize: 11, 
        letterSpacing: 0.5, 
        fontWeight: "600" 
    },
    actionIcons: { 
        flexDirection: "row", gap: 8 
    },
    iconBtn: {
        width: 38, 
        height: 38, 
        borderRadius: 10,
        alignItems: "center", 
        justifyContent: "center",
    },
    statsRow: { 
        flexDirection: "row", 
        gap: 12, 
        marginBottom: 14 
    },
    statCard: {
        flex: 1, 
        borderRadius: 12, 
        padding: 14,
    },
    statValue: { 
        fontSize: 22, 
        fontWeight: "800", 
        marginBottom: 4 
    },
    statLabel: { 
        fontSize: 10, 
        letterSpacing: 1.5, 
        fontWeight: "700" 
    },
    quickMatchBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderRadius: 14,
        paddingVertical: 16,
    },
    quickMatchText: {
        fontSize: 15,
        fontWeight: "900",
        letterSpacing: 2,
        fontStyle: "italic",
    },
});
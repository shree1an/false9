import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";

type Props = {
  price?: number;
  discount?: number;
  onConfirm?: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export default function BookingPriceSummary({ price, discount, onConfirm, loading, disabled }: Props) {
  const C = useThemeColors();

  return (
    <View style={styles.section}>
      <View style={[styles.priceCard, { backgroundColor: C.card, borderColor: C.border }]}>
        <View style={styles.priceRow}>
          <View>
            <Text style={[styles.priceLabel, { color: C.textMuted }]}>TOTAL INVESTMENT</Text>
            <View style={styles.amountRow}>
              <Text style={[styles.amount, { color: C.text }]}>
                Rs {(price ?? 0).toFixed(2)}
              </Text>
              <Text style={[styles.perSession, { color: C.textMuted }]}>/ SESSION</Text>
            </View>
          </View>
          {discount && (
            <View style={[styles.discountBadge, { backgroundColor: C.primary }]}>
              <Text style={[styles.discountTop, { color: C.liveText }]}>PRO MEMBER</Text>
              <Text style={[styles.discountValue, { color: C.liveText }]}>-{discount}%</Text>
            </View>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.confirmBtn, { backgroundColor: C.primary, opacity: loading ? 0.7 : 1 }]}
        onPress={onConfirm}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading
          ? <ActivityIndicator color={C.liveText} />
          : <Text style={[styles.confirmText, { color: C.liveText }]}>CONFIRM BOOKING</Text>
        }
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, marginBottom: 32 },
  priceCard: {
    borderRadius: 14, padding: 18, borderWidth: 1, marginBottom: 14,
  },
  priceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  priceLabel: { fontSize: 10, letterSpacing: 1.5, fontWeight: "700", marginBottom: 6 },
  amountRow: { flexDirection: "row", alignItems: "flex-end", gap: 4 },
  amount: { fontSize: 36, fontWeight: "900" },
  perSession: { fontSize: 12, marginBottom: 6 },
  discountBadge: {
    borderRadius: 10, padding: 10, alignItems: "center",
  },
  discountTop: { fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  discountValue: { fontSize: 18, fontWeight: "900" },
  confirmBtn: {
    borderRadius: 14, paddingVertical: 18,
    alignItems: "center", justifyContent: "center",
  },
  confirmText: { fontSize: 15, fontWeight: "900", letterSpacing: 2 },
});
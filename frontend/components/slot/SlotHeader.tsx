import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

interface Props {
  courtId: string;
}

export default function SlotHeader({ courtId }: Props) {
  const C = useThemeColors();
  return (
    <View style={[styles.header, { borderBottomColor: C.border }]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Text style={[styles.backArrow, { color: C.text }]}>←</Text>
      </TouchableOpacity>
      <View>
        <Text style={[styles.headerTitle, { color: C.text }]}>Edit Court Slots</Text>
        <Text style={[styles.headerSub, { color: C.primary, fontFamily: Fonts.medium }]}>
          Court #{courtId}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header:      { flexDirection: 'row', alignItems: 'center', gap: 14,
                 paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
  backBtn:     { padding: 4 },
  backArrow:   { fontSize: 22 },
  headerTitle: { fontSize: 18 },
  headerSub:   { fontSize: 13, marginTop: 2 },
});
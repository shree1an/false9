import React, { useState } from 'react';
import { router } from 'expo-router';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemeColors } from "@/hooks/use-theme-color";

export interface Court {
  courtId: number;
  courtName: string;
  courtType: string | null;
}

export const CourtCard = ({ court }: { court: Court }) => {
  const C = useThemeColors();
  const [editPressed, setEditPressed] = useState(false);
  const [schedulePressed, setSchedulePressed] = useState(false);

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      <View style={[styles.accent, { backgroundColor: C.primary }]} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.name, { color: C.text}]}>
          {court.courtName}
        </Text>
        {court.courtType && (
          <View style={[styles.formatBadge, { backgroundColor: C.cardAlt }]}>
            <Text style={[styles.formatText, { color: C.text}]}>
              {court.courtType}
            </Text>
          </View>
        )}
      </View>

      {/* Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[
            styles.btnEdit,
            { backgroundColor: editPressed ? C.primaryDim : C.primary },
          ]}
          onPressIn={() => setEditPressed(true)}
          onPressOut={() => setEditPressed(false)}
          onPress={() => router.push(`/(arena)/court/${court.courtId}/slots`)}
          activeOpacity={1}
        >
          <Text style={[styles.btnEditText, { color: C.liveText }]}>
            Edit Slots
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.btnSchedule,
            { backgroundColor: schedulePressed ? C.border : C.cardAlt, borderColor: C.border },
          ]}
          onPressIn={() => setSchedulePressed(true)}
          onPressOut={() => setSchedulePressed(false)}
          onPress={() => router.push(`/(arena)/court/${court.courtId}/schedule`)}
          activeOpacity={1}
        >
          <Text style={[styles.btnScheduleText, { color: C.text}]}>
            Schedule
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 18,
    paddingLeft: 22,
    marginBottom: 14,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 16,
    bottom: 16,
    width: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  name: {
    fontSize: 20,
    letterSpacing: -0.4,
  },
  formatBadge: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  formatText: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  btnEdit: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnEditText: {
    fontSize: 14,
  },
  btnSchedule: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  btnScheduleText: {
    fontSize: 14,
  },
});
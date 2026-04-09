import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

export type SlotStatus = 'BOOKED' | 'OPEN' | 'PENDING' | 'MAINTENANCE';

export interface ScheduleSlot {
  slotId: number;
  time: string;
  status: SlotStatus;
  title?: string;
  subtitle?: string;
}

interface Props {
  slot: ScheduleSlot;
  isLive?: boolean;
  onBook?: () => void;
  onApprove?: () => void;
}

const STATUS_COLOR: Record<SlotStatus, string> = {
  BOOKED:      '#EF4444',
  OPEN:        '#22C55E',
  PENDING:     '#F97316',
  MAINTENANCE: '#6B7280',
};

export default function ScheduleSlotCard({ slot, isLive, onBook, onApprove }: Props) {
  const C = useThemeColors();
  const accent = STATUS_COLOR[slot.status];

  return (
    <View style={styles.row}>

      {/* Time */}
      <Text style={[styles.time, { color: C.textMuted, fontFamily: Fonts.medium }]}>
        {slot.time}
      </Text>

      {/* Live indicator */}
      <View style={styles.lineWrap}>
        <View style={[styles.line, { backgroundColor: C.border }]} />
        {isLive && <View style={[styles.liveDot, { backgroundColor: '#EF4444' }]} />}
      </View>

      {/* Card */}
      <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
        <View style={[styles.accent, { backgroundColor: accent }]} />

        <View style={styles.cardContent}>
          <View style={styles.cardLeft}>
            {slot.status === 'OPEN' ? (
              <>
                <Text style={[styles.openTitle, { color: C.primary, fontFamily: Fonts.bold }]}>
                  Open Slot
                </Text>
                <Text style={[styles.subtitle, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                  {slot.subtitle ?? 'Available for booking'}
                </Text>
              </>
            ) : slot.status === 'MAINTENANCE' ? (
              <>
                <Text style={[styles.title, { color: C.textMuted, fontFamily: Fonts.bold }]}>
                  Maintenance
                </Text>
                <Text style={[styles.subtitle, { color: C.textMuted, fontFamily: Fonts.medium }]}>
                  {slot.subtitle ?? 'Court unavailable'}
                </Text>
              </>
            ) : (
              <>
                <Text style={[styles.title, { color: C.text, fontFamily: Fonts.bold }]}>
                  {slot.title}
                </Text>
                <View style={styles.statusRow}>
                  {slot.status === 'PENDING' && (
                    <View style={[styles.dot, { backgroundColor: '#F97316' }]} />
                  )}
                  <Text style={[
                    styles.subtitle,
                    { color: slot.status === 'PENDING' ? '#F97316' : C.textMuted,
                      fontFamily: Fonts.medium },
                  ]}>
                    {slot.subtitle ?? (slot.status === 'PENDING' ? 'Waiting for Approval' : 'Confirmed')}
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Actions */}
          <View style={styles.cardRight}>
            {slot.status === 'OPEN' && onBook && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: C.primary }]}
                onPress={onBook}
                activeOpacity={0.85}
              >
                <Text style={[styles.actionText, { color: C.liveText, fontFamily: Fonts.bold }]}>
                  BOOK{'\n'}MANUALLY
                </Text>
              </TouchableOpacity>
            )}
            {slot.status === 'PENDING' && onApprove && (
              <TouchableOpacity
                style={[styles.approveBtn, { borderColor: '#F97316' }]}
                onPress={onApprove}
                activeOpacity={0.85}
              >
                <Text style={[styles.approveText, { color: '#F97316', fontFamily: Fonts.bold }]}>
                  Approve
                </Text>
              </TouchableOpacity>
            )}
            {slot.status === 'MAINTENANCE' && (
              <Text style={{ fontSize: 18 }}>🔧</Text>
            )}
          </View>
        </View>

        {/* Live badge */}
        {isLive && (
          <View style={[styles.liveBadge, { backgroundColor: '#EF4444' }]}>
            <Text style={[styles.liveText, { fontFamily: Fonts.bold }]}>LIVE</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row:         { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 },
  time:        { width: 44, fontSize: 12, textAlign: 'right' },
  lineWrap:    { width: 16, alignItems: 'center', position: 'relative' },
  line:        { width: 1, height: '100%', position: 'absolute' },
  liveDot:     { width: 10, height: 10, borderRadius: 5 },

  card:        { flex: 1, borderRadius: 16, borderWidth: 1,
                 overflow: 'hidden', position: 'relative' },
  accent:      { position: 'absolute', left: 0, top: 10, bottom: 10, width: 3, borderRadius: 2 },
  cardContent: { flexDirection: 'row', alignItems: 'center',
                 paddingVertical: 14, paddingLeft: 14, paddingRight: 12 },
  cardLeft:    { flex: 1 },
  cardRight:   { alignItems: 'flex-end' },

  openTitle:   { fontSize: 15 },
  title:       { fontSize: 15 },
  subtitle:    { fontSize: 12, marginTop: 2 },
  statusRow:   { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  dot:         { width: 7, height: 7, borderRadius: 4 },

  actionBtn:   { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center' },
  actionText:  { fontSize: 11, textAlign: 'center', lineHeight: 16 },
  approveBtn:  { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  approveText: { fontSize: 12 },

  liveBadge:   { position: 'absolute', top: 8, right: 8,
                 paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  liveText:    { color: '#fff', fontSize: 10, letterSpacing: 1 },
});
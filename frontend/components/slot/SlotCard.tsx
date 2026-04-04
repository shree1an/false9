import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Modal, FlatList, TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

export interface Slot {
  slotId: number;
  startTime: string;
  endTime: string;
  price: number | null;
}

interface Props {
  slot: Slot;
  onDelete: (slotId: number) => void;
  onEdit: (slotId: number, data: { startTime: string; endTime: string; price: number | null }) => Promise<void>;
}

const TIME_OPTIONS = [
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00',
];

function formatDisplay(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const meridiem = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${meridiem}`;
}

function isoToTimeStr(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function timeStrToIso(timeStr: string, referenceIso: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const d = new Date(referenceIso);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

// ── Mini Time Dropdown ────────────────────────────────────────────────────────
interface TimeDropdownProps {
  label: string;
  value: string;
  options: string[];
  onSelect: (time: string) => void;
  disabledBefore?: string;
}

function TimeDropdown({ label, value, options, onSelect, disabledBefore }: TimeDropdownProps) {
  const C = useThemeColors();
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.dropdownContainer}>
      <Text style={[styles.fieldLabel, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
        {label}
      </Text>
      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={[styles.dropdownTrigger, { backgroundColor: C.cardAlt, borderColor: C.border }]}
        activeOpacity={0.8}
      >
        <Ionicons name="time-outline" size={14} color={C.primary} />
        <Text style={[styles.dropdownValue, { color: C.text, fontFamily: Fonts.semibold }]}>
          {formatDisplay(value)}
        </Text>
        <Ionicons name="chevron-down" size={12} color={C.textMuted} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={[styles.dropdownSheet, { backgroundColor: C.card, borderColor: C.border }]}>
            <View style={[styles.sheetHeader, { borderBottomColor: C.border }]}>
              <Text style={[styles.sheetTitle, { color: C.text, fontFamily: Fonts.bold }]}>{label}</Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={20} color={C.textMuted} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={options}
              keyExtractor={item => item}
              renderItem={({ item }) => {
                const isSelected = value === item;
                const isDisabled = disabledBefore ? item <= disabledBefore : false;
                return (
                  <TouchableOpacity
                    onPress={() => { if (!isDisabled) { onSelect(item); setOpen(false); } }}
                    style={[
                      styles.optionRow,
                      { borderBottomColor: C.border },
                      isSelected && { backgroundColor: C.primaryDim },
                    ]}
                    activeOpacity={isDisabled ? 1 : 0.7}
                  >
                    <Text style={[
                      styles.optionText,
                      {
                        color: isDisabled ? C.textMuted : isSelected ? C.primary : C.text,
                        fontFamily: isSelected ? Fonts.bold : Fonts.medium,
                        opacity: isDisabled ? 0.4 : 1,
                      },
                    ]}>
                      {formatDisplay(item)}
                    </Text>
                    {isSelected && <Ionicons name="checkmark" size={18} color={C.primary} />}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// ── SlotCard ──────────────────────────────────────────────────────────────────
export default function SlotCard({ slot, onDelete, onEdit }: Props) {
  const C = useThemeColors();

  const [editVisible, setEditVisible] = useState(false);
  const [selectedStart, setSelectedStart] = useState(isoToTimeStr(slot.startTime));
  const [selectedEnd, setSelectedEnd] = useState(isoToTimeStr(slot.endTime));
  const [price, setPrice] = useState(slot.price != null ? String(slot.price) : '');
  const [saving, setSaving] = useState(false);

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const openEdit = () => {
    // reset to current slot values every time modal opens
    setSelectedStart(isoToTimeStr(slot.startTime));
    setSelectedEnd(isoToTimeStr(slot.endTime));
    setPrice(slot.price != null ? String(slot.price) : '');
    setEditVisible(true);
  };

  const handleSave = async () => {
    if (selectedStart >= selectedEnd) {
      Alert.alert('Error', 'End time must be after start time.');
      return;
    }
    setSaving(true);
    await onEdit(slot.slotId, {
      startTime: timeStrToIso(selectedStart, slot.startTime),
      endTime: timeStrToIso(selectedEnd, slot.endTime),
      price: price ? Number(price) : null,
    });
    setSaving(false);
    setEditVisible(false);
  };

  return (
    <>
      <View style={[styles.slotCard, { backgroundColor: C.card, borderColor: C.border }]}>
        <View style={[styles.slotIcon, { backgroundColor: C.cardAlt }]}>
          <Ionicons name="time-outline" size={20} color={C.primary} />
        </View>

        <View style={styles.slotInfo}>
          <Text style={[styles.slotTime, { color: C.text, fontFamily: Fonts.bold }]}>
            {formatTime(slot.startTime)} — {formatTime(slot.endTime)}
          </Text>
          {slot.price != null && (
            <Text style={[styles.slotPrice, { color: C.primary, fontFamily: Fonts.bold }]}>
              Rs {slot.price}
            </Text>
          )}
        </View>

        <View style={styles.slotActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={openEdit}>
            <Ionicons name="create-outline" size={18} color={C.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => onDelete(slot.slotId)}>
            <Ionicons name="trash-outline" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Edit Modal ── */}
      <Modal
        visible={editVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditVisible(false)}
      >
        <TouchableOpacity
          style={styles.editBackdrop}
          activeOpacity={1}
          onPress={() => setEditVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={[styles.editSheet, { backgroundColor: C.card, borderColor: C.border }]}
          >
            {/* Sheet Header */}
            <View style={[styles.sheetHeader, { borderBottomColor: C.border }]}>
              <Text style={[styles.sheetTitle, { color: C.text, fontFamily: Fonts.bold }]}>
                Edit Slot
              </Text>
              <TouchableOpacity onPress={() => setEditVisible(false)}>
                <Ionicons name="close" size={20} color={C.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.editBody}>
              {/* Time Row */}
              <View style={styles.timeRow}>
                <TimeDropdown
                  label="START TIME"
                  value={selectedStart}
                  options={TIME_OPTIONS}
                  onSelect={time => {
                    setSelectedStart(time);
                    if (time >= selectedEnd) {
                      const nextIndex = TIME_OPTIONS.indexOf(time) + 1;
                      if (nextIndex < TIME_OPTIONS.length) {
                        setSelectedEnd(TIME_OPTIONS[nextIndex]);
                      }
                    }
                  }}
                />
                <TimeDropdown
                  label="END TIME"
                  value={selectedEnd}
                  options={TIME_OPTIONS}
                  onSelect={setSelectedEnd}
                  disabledBefore={selectedStart}
                />
              </View>

              {/* Price */}
              <Text style={[styles.fieldLabel, { color: C.textMuted, fontFamily: Fonts.semibold, marginTop: 16 }]}>
                PRICE (RS)
              </Text>
              <View style={[styles.inputWrap, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
                <Ionicons name="cash-outline" size={16} color={C.text} />
                <TextInput
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="numeric"
                  style={[styles.inputText, { color: C.text, fontFamily: Fonts.medium }]}
                  placeholder="1500"
                  placeholderTextColor={C.textMuted}
                />
              </View>

              {/* Save Button */}
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: C.primary, opacity: saving ? 0.7 : 1 }]}
                onPress={handleSave}
                disabled={saving}
                activeOpacity={0.85}
              >
                {saving
                  ? <ActivityIndicator color={C.liveText} />
                  : <Text style={[styles.saveBtnText, { color: C.liveText, fontFamily: Fonts.bold }]}>
                      SAVE CHANGES
                    </Text>
                }
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  slotCard:         { flexDirection: 'row', alignItems: 'center', borderRadius: 16,
                      padding: 14, borderWidth: 1, marginBottom: 10, gap: 12 },
  slotIcon:         { width: 44, height: 44, borderRadius: 12,
                      alignItems: 'center', justifyContent: 'center' },
  slotInfo:         { flex: 1 },
  slotTime:         { fontSize: 15 },
  slotPrice:        { fontSize: 12, marginTop: 3 },
  slotActions:      { flexDirection: 'row', gap: 12, alignItems: 'center' },
  actionBtn:        { padding: 4 },

  editBackdrop:     { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
                      justifyContent: 'flex-end' },
  editSheet:        { borderTopLeftRadius: 24, borderTopRightRadius: 24,
                      borderWidth: 1, paddingBottom: 40 },
  editBody:         { padding: 20 },

  sheetHeader:      { flexDirection: 'row', justifyContent: 'space-between',
                      alignItems: 'center', paddingHorizontal: 20,
                      paddingVertical: 16, borderBottomWidth: 1 },
  sheetTitle:       { fontSize: 16 },

  timeRow:          { flexDirection: 'row', gap: 12 },
  dropdownContainer:{ flex: 1 },
  fieldLabel:       { fontSize: 10, letterSpacing: 1, marginBottom: 8 },
  dropdownTrigger:  { flexDirection: 'row', alignItems: 'center', gap: 8,
                      borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12, borderWidth: 1 },
  dropdownValue:    { flex: 1, fontSize: 13 },

  modalBackdrop:    { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
                      justifyContent: 'center', alignItems: 'center', padding: 24 },
  dropdownSheet:    { width: '100%', borderRadius: 18, borderWidth: 1,
                      maxHeight: 360, overflow: 'hidden' },
  optionRow:        { flexDirection: 'row', justifyContent: 'space-between',
                      alignItems: 'center', paddingHorizontal: 18,
                      paddingVertical: 14, borderBottomWidth: 1 },
  optionText:       { fontSize: 15 },

  inputWrap:        { flexDirection: 'row', alignItems: 'center', borderRadius: 12,
                      paddingHorizontal: 12, paddingVertical: 12, borderWidth: 1, gap: 8 },
  inputText:        { fontSize: 14, flex: 1 },

  saveBtn:          { borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 20 },
  saveBtnText:      { fontSize: 15, letterSpacing: 0.5 },
});
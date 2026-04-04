import React, { useState } from 'react';
import {
  View, Text, TextInput, Switch, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, ScrollView, Modal, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const TIME_OPTIONS = [
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00',
];

interface Props {
  onAdd: (data: {
    startTime: Date;
    endTime: Date;
    price: string;
    days: string[];
  }) => Promise<void>;
}

function timeStringToDate(timeStr: string): Date {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function formatDisplay(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const meridiem = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${meridiem}`;
}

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

      {/* Trigger */}
      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={[styles.dropdownTrigger, { backgroundColor: C.cardAlt, borderColor: C.border }]}
        activeOpacity={0.8}
      >
        <Ionicons name="time-outline" size={16} color={C.primary} />
        <Text style={[styles.dropdownValue, { color: C.text, fontFamily: Fonts.semibold }]}>
          {formatDisplay(value)}
        </Text>
        <Ionicons name="chevron-down" size={14} color={C.textMuted} />
      </TouchableOpacity>

      {/* Modal Dropdown */}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          <View style={[styles.dropdownSheet, { backgroundColor: C.card, borderColor: C.border }]}>
            {/* Sheet Header */}
            <View style={[styles.sheetHeader, { borderBottomColor: C.border }]}>
              <Text style={[styles.sheetTitle, { color: C.text, fontFamily: Fonts.bold }]}>
                {label}
              </Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={20} color={C.textMuted} />
              </TouchableOpacity>
            </View>

            {/* Options */}
            <FlatList
              data={options}
              keyExtractor={item => item}
              renderItem={({ item }) => {
                const isSelected = value === item;
                const isDisabled = disabledBefore ? item <= disabledBefore : false;
                return (
                  <TouchableOpacity
                    onPress={() => {
                      if (!isDisabled) {
                        onSelect(item);
                        setOpen(false);
                      }
                    }}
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
                    {isSelected && (
                      <Ionicons name="checkmark" size={18} color={C.primary} />
                    )}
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

export default function CreateSlotForm({ onAdd }: Props) {
  const C = useThemeColors();

  const [selectedStart, setSelectedStart] = useState('09:00');
  const [selectedEnd, setSelectedEnd] = useState('10:00');
  const [price, setPrice] = useState('');
  const [repeatOn, setRepeatOn] = useState<string[]>(['MON']);
  const [isAllDays, setIsAllDays] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const toggleDay = (day: string) => {
    if (isAllDays) return;
    setRepeatOn(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = async () => {
    if (repeatOn.length === 0 && !isAllDays) {
      Alert.alert('Error', 'Please select at least one day.');
      return;
    }
    if (selectedStart >= selectedEnd) {
      Alert.alert('Error', 'End time must be after start time.');
      return;
    }
    setSubmitting(true);
    await onAdd({
      startTime: timeStringToDate(selectedStart),
      endTime: timeStringToDate(selectedEnd),
      price,
      days: isAllDays ? DAYS : repeatOn,
    });
    setSelectedStart('09:00');
    setSelectedEnd('10:00');
    setPrice('');
    setRepeatOn(['MON']);
    setIsAllDays(false);
    setSubmitting(false);
  };

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>

      {/* Time Row */}
      <View style={styles.timeRow}>
        <TimeDropdown
          label="START TIME"
          value={selectedStart}
          options={TIME_OPTIONS}
          onSelect={time => {
            setSelectedStart(time);
            // auto push end time if it's now invalid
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

      {/* Repeat On */}
      <Text style={[styles.fieldLabel, { color: C.textMuted, fontFamily: Fonts.semibold, marginTop: 16 }]}>
        REPEAT ON
      </Text>
      <View style={styles.daysRow}>
        {DAYS.map((day, i) => {
          const selected = isAllDays || repeatOn.includes(day);
          return (
            <TouchableOpacity
              key={day}
              onPress={() => toggleDay(day)}
              style={[
                styles.dayBtn,
                { backgroundColor: selected ? C.primary : C.cardAlt, borderColor: C.border },
              ]}
            >
              <Text style={[styles.dayText, { color: selected ? C.liveText : C.text, fontFamily: Fonts.bold }]}>
                {DAY_LABELS[i]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* All Days Toggle */}
      <View style={[styles.toggleRow, { borderTopColor: C.border }]}>
        <Text style={[styles.toggleLabel, { color: C.text, fontFamily: Fonts.medium }]}>
          Apply to all days
        </Text>
        <Switch
          value={isAllDays}
          onValueChange={val => {
            setIsAllDays(val);
            if (val) setRepeatOn(DAYS);
            else setRepeatOn(['MON']);
          }}
          trackColor={{ false: C.cardAlt, true: C.primaryDim }}
          thumbColor={isAllDays ? C.primary : C.textMuted}
        />
      </View>

      {/* Submit */}
      <TouchableOpacity
        style={[styles.addBtn, { backgroundColor: C.primary, opacity: submitting ? 0.7 : 1 }]}
        onPress={handleSubmit}
        disabled={submitting}
        activeOpacity={0.85}
      >
        {submitting
          ? <ActivityIndicator color={C.liveText} />
          : <Text style={[styles.addBtnText, { color: C.liveText, fontFamily: Fonts.bold }]}>
              + ADD SLOT
            </Text>
        }
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card:             { borderRadius: 18, padding: 18, borderWidth: 1 },
  timeRow:          { flexDirection: 'row', gap: 12 },
  dropdownContainer:{ flex: 1 },
  fieldLabel:       { fontSize: 10, letterSpacing: 1, marginBottom: 8 },
  dropdownTrigger:  { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12,
                      paddingHorizontal: 12, paddingVertical: 12, borderWidth: 1 },
  dropdownValue:    { flex: 1, fontSize: 14 },
  modalBackdrop:    { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
                      justifyContent: 'center', alignItems: 'center', padding: 24 },
  dropdownSheet:    { width: '100%', borderRadius: 18, borderWidth: 1,
                      maxHeight: 360, overflow: 'hidden' },
  sheetHeader:      { flexDirection: 'row', justifyContent: 'space-between',
                      alignItems: 'center', paddingHorizontal: 18,
                      paddingVertical: 14, borderBottomWidth: 1 },
  sheetTitle:       { fontSize: 15 },
  optionRow:        { flexDirection: 'row', justifyContent: 'space-between',
                      alignItems: 'center', paddingHorizontal: 18,
                      paddingVertical: 14, borderBottomWidth: 1 },
  optionText:       { fontSize: 15 },
  inputWrap:        { flexDirection: 'row', alignItems: 'center', borderRadius: 12,
                      paddingHorizontal: 12, paddingVertical: 12, borderWidth: 1, gap: 8 },
  inputText:        { fontSize: 14, flex: 1 },
  daysRow:          { flexDirection: 'row', gap: 8, marginTop: 8 },
  dayBtn:           { width: 36, height: 36, borderRadius: 10, alignItems: 'center',
                      justifyContent: 'center', borderWidth: 1 },
  dayText:          { fontSize: 12 },
  toggleRow:        { flexDirection: 'row', justifyContent: 'space-between',
                      alignItems: 'center', paddingVertical: 14, borderTopWidth: 1, marginTop: 16 },
  toggleLabel:      { fontSize: 15 },
  addBtn:           { borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  addBtnText:       { fontSize: 15, letterSpacing: 0.5 },
});
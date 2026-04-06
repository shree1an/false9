import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  Modal, StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { createSquad } from '@/api/squad.api'; 

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const LOGO_OPTIONS = ['⚔️', '🛡️', '🏆', '⚡', '🔥', '💀', '🦅', '🐉', '🌙', '⭐'];

export default function CreateSquadModal({ visible, onClose, onCreated }: Props) {
    const C = useThemeColors();

    const [location, setLocation] = useState('');
    const [squadName, setSquadName] = useState('');
    const [selectedLogo, setSelectedLogo] = useState('⚔️');
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleCreate = async () => {
        if (!squadName.trim()) {
            Alert.alert('Error', 'Please enter a squad name.');
            return;
        }

        try {
            setSubmitting(true);

            // Call the API
            await createSquad({
            squadName,
            squadLogo: selectedLogo,
            squadDescription: description,
            location: '',
            });

            Alert.alert('Success', 'Squad created successfully!');
            onCreated();
            onClose();
            resetForm();

        } catch (err: any) {
            Alert.alert(
            'Error',
            err?.response?.data?.message || 'Failed to create squad'
            );
        } finally {
            setSubmitting(false);
        }
    };

  const resetForm = () => {
    setSquadName('');
    setSelectedLogo('⚔️');
    setDescription('');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modal, { backgroundColor: C.card, borderColor: C.border }]}>

          {/* Header */}
          <View style={[styles.modalHeader, { borderBottomColor: C.border }]}>
            <Text style={[styles.modalTitle, { color: C.text, fontFamily: Fonts.bold }]}>
              Create Your Squad
            </Text>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: C.cardAlt }]}>
              <Ionicons name="close" size={18} color={C.text} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.modalSubtitle, { color: C.primary, fontFamily: Fonts.semibold }]}>
            Lead your members to glory!
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.formScroll}>

            {/* Squad Name */}
            <Text style={[styles.label, { color: C.textMuted, fontFamily: Fonts.semibold }]}>
              SQUAD NAME
            </Text>
            <View style={[styles.inputWrap, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
              <Ionicons name="shield-outline" size={16} color={C.text} />
              <TextInput
                value={squadName}
                onChangeText={setSquadName}
                placeholder="Enter squad name"
                placeholderTextColor={C.text}
                style={[styles.input, { color: C.text, fontFamily: Fonts.medium }]}
                maxLength={30}
              />
            </View>

            {/* Badge / Logo */}
            <Text style={[styles.label, { color: C.text, fontFamily: Fonts.semibold, marginTop: 16 }]}>
              BADGE
            </Text>
            <View style={styles.logoGrid}>
              {LOGO_OPTIONS.map(logo => {
                const selected = selectedLogo === logo;
                return (
                  <TouchableOpacity
                    key={logo}
                    onPress={() => setSelectedLogo(logo)}
                    style={[
                      styles.logoBtn,
                      {
                        backgroundColor: selected ? C.primary : C.cardAlt,
                        borderColor: selected ? C.primary : C.border,
                      },
                    ]}
                  >
                    <Text style={styles.logoEmoji}>{logo}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Description */}
            <Text style={[styles.label, { color: C.textMuted, fontFamily: Fonts.semibold, marginTop: 16 }]}>
              DESCRIPTION
            </Text>
            <View style={[styles.textAreaWrap, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your squad..."
                placeholderTextColor={C.text}
                style={[styles.textArea, { color: C.text, fontFamily: Fonts.medium }]}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={200}
              />
            </View>

                        {/* Location */}
            <Text style={[styles.label, { color: C.textMuted, fontFamily: Fonts.semibold, marginTop: 16 }]}>
              LOCATION
            </Text>
            <View style={[styles.inputWrap, { backgroundColor: C.cardAlt, borderColor: C.border }]}>
              <Ionicons name="location-outline" size={16} color={C.text} />
              <TextInput
                value={location}
                onChangeText={setLocation}
                placeholder="Enter squad location"
                placeholderTextColor={C.text}
                style={[styles.input, { color: C.text, fontFamily: Fonts.medium }]}
                maxLength={50}
              />
            </View>

          </ScrollView>

          {/* Create Button */}
          <TouchableOpacity
            style={[styles.createBtn, { backgroundColor: C.primary, opacity: submitting ? 0.7 : 1 }]}
            onPress={handleCreate}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting
              ? <ActivityIndicator color={C.liveText} />
              : (
                <View style={styles.createBtnInner}>
                  <Text style={[styles.createBtnText, { color: C.liveText, fontFamily: Fonts.bold }]}>
                    CREATE SQUAD
                  </Text>
                  <View style={[styles.costBadge, { backgroundColor: C.liveText }]}>
                    <Text style={[styles.costText, { color: C.primary, fontFamily: Fonts.bold }]}>
                      FREE
                    </Text>
                  </View>
                </View>
              )
            }
          </TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modal: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  modalTitle: { fontSize: 18 },
  closeBtn: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  modalSubtitle: {
    fontSize: 13, textAlign: 'center', marginBottom: 20,
  },
  formScroll: { flexGrow: 0 },

  label: { fontSize: 10, letterSpacing: 1.2, marginBottom: 8 },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13,
    borderWidth: 1,
  },
  input: { flex: 1, fontSize: 15 },

  logoGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
  },
  logoBtn: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  logoEmoji: { fontSize: 22 },

  textAreaWrap: {
    borderRadius: 12, paddingHorizontal: 14,
    paddingVertical: 12, borderWidth: 1,
  },
  textArea: { fontSize: 14, minHeight: 90 },

  createBtn: {
    borderRadius: 16, paddingVertical: 16,
    alignItems: 'center', marginTop: 20,
  },
  createBtnInner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  createBtnText: { fontSize: 15, letterSpacing: 1 },
  costBadge: {
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8,
  },
  costText: { fontSize: 11, letterSpacing: 0.5 },
});
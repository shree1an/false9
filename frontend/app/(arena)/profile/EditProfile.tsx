import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import { arenaAPI } from "@/api/arena.api";
import { useRouter } from "expo-router";
import { DEFAULT_AMENITIES, NEPAL_LOCATIONS } from "@/constants/arena-options";
import * as ImagePicker from "expo-image-picker";

const ACCENT = "#D4FF00";

const OPENING_TIMES = ["06:00 AM","07:00 AM","08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM"];
const CLOSING_TIMES = ["08:00 PM","09:00 PM","10:00 PM","11:00 PM","12:00 AM","01:00 AM","02:00 AM"];
const SLOT_DURATIONS = ["30 mins","45 mins","60 mins","90 mins","120 mins"];
const CANCELLATION_RULES = ["Flexible","Moderate","Strict","No Refund"];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
  const C = useThemeColors();
  return (
    <View style={styles.sectionLabelRow}>
      <View style={[styles.sectionBar, { backgroundColor: ACCENT }]} />
      <Text style={[styles.sectionLabelText, { color: C.text }]}>{label}</Text>
    </View>
  );
}

function FieldLabel({ label }: { label: string }) {
  const C = useThemeColors();
  return <Text style={[styles.fieldLabel, { color: C.textMuted }]}>{label}</Text>;
}

function InputField({
  value,
  onChangeText,
  placeholder,
  icon,
  keyboardType,
}: {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  keyboardType?: any;
}) {
  const C = useThemeColors();
  return (
    <View style={[styles.inputRow, { backgroundColor: C.card, borderColor: C.border }]}>
      {icon && <View style={styles.inputIcon}>{icon}</View>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={C.textMuted}
        keyboardType={keyboardType}
        style={[styles.input, { color: C.text, fontFamily: Fonts.medium }]}
      />
    </View>
  );
}

function Dropdown({
  id,
  value,
  options,
  activeDropdown,
  onToggle,
  onSelect,
}: {
  id: string;
  value: string;
  options: string[];
  activeDropdown: string | null;
  onToggle: (id: string) => void;
  onSelect: (id: string, val: string) => void;
}) {
  const C = useThemeColors();
  const isOpen = activeDropdown === id;

  return (
    <View style={{ zIndex: isOpen ? 999 : 1 }}>
      <TouchableOpacity
        style={[
          styles.dropdown,
          {
            backgroundColor: C.card,
            borderColor: isOpen ? ACCENT : C.border,
          },
        ]}
        onPress={() => onToggle(id)}
        activeOpacity={0.8}
      >
        <Text style={[styles.dropdownValue, { color: C.text, fontFamily: Fonts.medium }]}>
          {value}
        </Text>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={16}
          color={isOpen ? ACCENT : C.textMuted}
        />
      </TouchableOpacity>

      {isOpen && (
        <View
          style={[
            styles.dropdownMenu,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          {options.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[
                styles.dropdownOption,
                { borderBottomColor: C.border },
                opt === value && { backgroundColor: "#D4FF0015" },
              ]}
              onPress={() => {
                onSelect(id, opt);
                onToggle(id);
              }}
            >
              <Text
                style={[
                  styles.dropdownOptionText,
                  {
                    color: opt === value ? ACCENT : C.text,
                    fontFamily: Fonts.medium,
                  },
                ]}
              >
                {opt}
              </Text>
              {opt === value && (
                <Ionicons name="checkmark" size={14} color={ACCENT} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function EditArenaScreen() {
  const C = useThemeColors();
  const router = useRouter();

  const [arenaName, setArenaName]         = useState("");
  const [location, setLocation]           = useState("");
  const [address, setAddress]             = useState("");
  const [contact, setContact]             = useState("");
  const [email, setEmail]                 = useState("");
  const [basePricing, setBasePricing]     = useState("");
  const [peakPricing, setPeakPricing]     = useState("");
  const [peakActive, setPeakActive]       = useState(false);
  const [openingTime, setOpeningTime]     = useState("09:00 AM");
  const [closingTime, setClosingTime]     = useState("11:00 PM");
  const [slotDuration, setSlotDuration]   = useState("60 mins");
  const [cancellationRule, setCancellationRule] = useState("Flexible");
  const [activeDropdown, setActiveDropdown]     = useState<string | null>(null);
  const [amenities, setAmenities]         = useState<string[]>([]);
  const [newAmenity, setNewAmenity]       = useState("");
  const [bannerImage, setBannerImage]     = useState("");
  const [arenaImages, setArenaImages]     = useState<string[]>([]);
  const [loading, setLoading]             = useState(true);
  const [saving, setSaving]               = useState(false);

  useEffect(() => {
    loadArenaProfile();
  }, []);

  const loadArenaProfile = async () => {
    try {
      setLoading(true);
      const data = await arenaAPI.getArenaProfile();
      setArenaName(data.arenaName || "");
      setLocation(data.location || "");
      setAddress(data.address || "");
      setContact(data.arenaPhone || "");
      setEmail(data.email || "");
      setBasePricing(data.basePricing?.toString() || "");
      setPeakPricing(data.peakPricing?.toString() || "");
      setPeakActive(data.isPeakPricingActive || false);
      setCancellationRule(data.cancellationRule || "Flexible");
      setAmenities(Array.isArray(data.amenities) ? data.amenities : []);
      setBannerImage(data.bannerImage || "");
      setArenaImages(Array.isArray(data.arenaImages) ? data.arenaImages : []);
    } catch (e: any) {
      Alert.alert("Error", "Failed to load arena profile: " + (e.response?.data?.message || e.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await arenaAPI.updateArenaProfile({
        arenaName,
        location,
        address,
        email,
        arenaPhone: contact,
        basePricing: basePricing ? parseFloat(basePricing) : undefined,
        peakPricing: peakPricing ? parseFloat(peakPricing) : undefined,
        isPeakPricingActive: peakActive,
        cancellationRule,
        amenities,
        bannerImage,
        arenaImages,
      });
      Alert.alert("Success", "Arena profile updated successfully!");
      router.back();
    } catch (e: any) {
      Alert.alert("Error", "Failed to save arena profile: " + (e.response?.data?.message || e.message));
    } finally {
      setSaving(false);
    }
  };

  const toggleDropdown = (id: string) =>
    setActiveDropdown((prev) => (prev === id ? null : id));

  const handleSelect = (id: string, val: string) => {
    if (id === "opening")  setOpeningTime(val);
    if (id === "closing")  setClosingTime(val);
    if (id === "slot")     setSlotDuration(val);
    if (id === "cancel")   setCancellationRule(val);
    if (id === "location") setLocation(val);
  };

  const toggleAmenity = (value: string) => {
    setAmenities((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const handleAddAmenity = () => {
    const trimmed = newAmenity.trim();
    if (!trimmed) return;
    if (!amenities.includes(trimmed)) {
      setAmenities((prev) => [...prev, trimmed]);
    }
    setNewAmenity("");
  };

  const pickSingleImage = async (onPick: (uri: string) => void) => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow photo library access to pick images.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      onPick(result.assets[0].uri);
    }
  };

  const pickGalleryImage = async () => {
    await pickSingleImage((uri) => {
      setArenaImages((prev) => (prev.includes(uri) ? prev : [...prev, uri]));
    });
  };

  return (
    <View style={[styles.safe]}>
      {/* Top Bar */}
      <View style={[styles.topBar, { borderBottomColor: C.border }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>
        <Text style={[styles.topTitle, { color: ACCENT }]}>EDIT ARENA</Text>
        <TouchableOpacity>
          <Ionicons name="notifications-outline" size={24} color={C.text} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={ACCENT} />
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scroll}
            // close any open dropdown when scrolling
            onScrollBeginDrag={() => setActiveDropdown(null)}
          >
            {/* ── VENUE IDENTITY ── */}
            <SectionLabel label="VENUE IDENTITY" />

            <TouchableOpacity
              style={[styles.bannerContainer, { backgroundColor: C.card, borderColor: C.border }]}
              onPress={() => pickSingleImage(setBannerImage)}
            >
              {bannerImage ? (
                <Image source={{ uri: bannerImage }} style={styles.bannerImagePreview} resizeMode="cover" />
              ) : (
                <View style={styles.bannerInner}>
                  <Text style={[styles.bannerTitle, { color: C.text }]}>
                    {arenaName.toUpperCase() || "AREN·A"}
                  </Text>
                  <View style={styles.bannerCameraRow}>
                    <Ionicons name="camera-outline" size={16} color={ACCENT} />
                    <Text style={[styles.bannerCta, { color: ACCENT }]}>UPDATE ARENA BANNER</Text>
                  </View>
                </View>
              )}
            </TouchableOpacity>

            <FieldLabel label="ARENA NAME" />
            <InputField value={arenaName} onChangeText={setArenaName} placeholder="Enter arena name" />

            <FieldLabel label="LOCATION" />
            <Dropdown
              id="location"
              value={location || "Select location"}
              options={NEPAL_LOCATIONS}
              activeDropdown={activeDropdown}
              onToggle={toggleDropdown}
              onSelect={handleSelect}
            />

            <FieldLabel label="ADDRESS" />
            <InputField
              value={address}
              onChangeText={setAddress}
              placeholder="Full address"
              icon={<Ionicons name="navigate-outline" size={16} color={ACCENT} />}
            />

            <FieldLabel label="CONTACT NUMBER" />
            <InputField
              value={contact}
              onChangeText={setContact}
              placeholder="+91 XXXXX XXXXX"
              keyboardType="phone-pad"
            />

            <FieldLabel label="EMAIL ADDRESS" />
            <InputField
              value={email}
              onChangeText={setEmail}
              placeholder="contact@yourarena.com"
              keyboardType="email-address"
            />

            {/* ── OPERATIONS ── */}
            <SectionLabel label="OPERATIONS" />

            <View style={[styles.opsCard, { backgroundColor: C.card, borderColor: C.border }]}>

              {/* Row 1: Opening / Closing */}
              <View style={styles.opsRow}>
                <View style={[styles.opsCol, { zIndex: activeDropdown === "opening" ? 100 : 1 }]}>
                  <Text style={[styles.opsLabel, { color: C.textMuted }]}>OPENING TIME</Text>
                  <Dropdown
                    id="opening"
                    value={openingTime}
                    options={OPENING_TIMES}
                    activeDropdown={activeDropdown}
                    onToggle={toggleDropdown}
                    onSelect={handleSelect}
                  />
                </View>
                <View style={[styles.opsCol, { zIndex: activeDropdown === "closing" ? 100 : 1 }]}>
                  <Text style={[styles.opsLabel, { color: C.textMuted }]}>CLOSING TIME</Text>
                  <Dropdown
                    id="closing"
                    value={closingTime}
                    options={CLOSING_TIMES}
                    activeDropdown={activeDropdown}
                    onToggle={toggleDropdown}
                    onSelect={handleSelect}
                  />
                </View>
              </View>

              {/* Row 2: Slot / Cancellation */}
              <View style={[styles.opsRow, { marginTop: 14 }]}>
                <View style={[styles.opsCol, { zIndex: activeDropdown === "slot" ? 100 : 1 }]}>
                  <Text style={[styles.opsLabel, { color: C.textMuted }]}>SLOT DURATION</Text>
                  <Dropdown
                    id="slot"
                    value={slotDuration}
                    options={SLOT_DURATIONS}
                    activeDropdown={activeDropdown}
                    onToggle={toggleDropdown}
                    onSelect={handleSelect}
                  />
                </View>
                <View style={[styles.opsCol, { zIndex: activeDropdown === "cancel" ? 100 : 1 }]}>
                  <Text style={[styles.opsLabel, { color: C.textMuted }]}>CANCELLATION RULE</Text>
                  <Dropdown
                    id="cancel"
                    value={cancellationRule}
                    options={CANCELLATION_RULES}
                    activeDropdown={activeDropdown}
                    onToggle={toggleDropdown}
                    onSelect={handleSelect}
                  />
                </View>
              </View>

              {/* Base Pricing */}
              <View style={[styles.pricingRow, { borderTopColor: C.border }]}>
                <View style={styles.pricingLeft}>
                  <Text style={[styles.pricingTitle, { color: C.text }]}>Base Pricing</Text>
                  <Text style={[styles.pricingSub, { color: C.textMuted }]}>STANDARD HOURLY RATE</Text>
                </View>
                <View style={styles.pricingRight}>
                  <Text style={[styles.rsLabel, { color: ACCENT }]}>Rs</Text>
                  <TextInput
                    value={basePricing}
                    onChangeText={setBasePricing}
                    keyboardType="numeric"
                    style={[
                      styles.priceInput,
                      { color: C.text, backgroundColor: C.background, fontFamily: Fonts.bold },
                    ]}
                  />
                </View>
              </View>

              {/* Peak Pricing */}
              <View style={[styles.pricingRow, { borderTopColor: C.border }]}>
                <View style={styles.pricingLeft}>
                  <View style={styles.peakTitleRow}>
                    <Text style={[styles.pricingTitle, { color: C.text }]}>Peak{"\n"}Pricing</Text>
                    {peakActive && (
                      <View style={[styles.activeBadge, { backgroundColor: ACCENT }]}>
                        <Text style={styles.activeBadgeText}>ACTIVE</Text>
                      </View>
                    )}
                  </View>
                  <Text style={[styles.pricingSub, { color: C.textMuted }]}>
                    WEEKEND &{"\n"}EVENING SURGES
                  </Text>
                </View>
                <View style={styles.pricingRight}>
                  <Text style={[styles.rsLabel, { color: ACCENT }]}>Rs</Text>
                  <TextInput
                    value={peakPricing}
                    onChangeText={setPeakPricing}
                    keyboardType="numeric"
                    style={[
                      styles.priceInput,
                      { color: C.text, backgroundColor: C.background, fontFamily: Fonts.bold },
                    ]}
                  />
                  <Switch
                    value={peakActive}
                    onValueChange={setPeakActive}
                    trackColor={{ false: C.border, true: ACCENT }}
                    thumbColor="#000"
                  />
                </View>
              </View>
            </View>

            {/* ── AMENITIES ── */}
            <SectionLabel label="AMENITIES" />
            <View style={styles.amenityGrid}>
              {DEFAULT_AMENITIES.map((item) => {
                const selected = amenities.includes(item);
                return (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.amenityChip,
                      {
                        borderColor: selected ? ACCENT : C.border,
                        backgroundColor: selected ? "#D4FF0015" : C.card,
                      },
                    ]}
                    onPress={() => toggleAmenity(item)}
                  >
                    <Text style={[styles.amenityChipText, { color: selected ? ACCENT : C.text }]}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.addAmenityRow}>
              <View style={{ flex: 1 }}>
                <InputField
                  value={newAmenity}
                  onChangeText={setNewAmenity}
                  placeholder="Add custom amenity"
                />
              </View>
              <TouchableOpacity
                style={[styles.addAmenityBtn, { backgroundColor: ACCENT }]}
                onPress={handleAddAmenity}
              >
                <Text style={styles.addAmenityBtnText}>ADD</Text>
              </TouchableOpacity>
            </View>

            {amenities.filter((item) => !DEFAULT_AMENITIES.includes(item)).length > 0 && (
              <View style={styles.customAmenityList}>
                {amenities
                  .filter((item) => !DEFAULT_AMENITIES.includes(item))
                  .map((item) => (
                    <View key={item} style={[styles.customAmenityChip, { borderColor: C.border }]}>
                      <Text style={[styles.customAmenityText, { color: C.text }]}>{item}</Text>
                      <TouchableOpacity onPress={() => toggleAmenity(item)}>
                        <Ionicons name="close" size={14} color={C.textMuted} />
                      </TouchableOpacity>
                    </View>
                  ))}
              </View>
            )}

            {/* ── MEDIA GALLERY ── */}
            <View style={styles.mediaTitleRow}>
              <SectionLabel label="MEDIA GALLERY" />
              <TouchableOpacity
                style={[styles.addImageBtn, { backgroundColor: C.card, borderColor: C.border }]}
                onPress={pickGalleryImage}
              >
                <Ionicons name="add" size={14} color={ACCENT} />
                <Text style={[styles.addImageText, { color: ACCENT }]}>ADD IMAGE</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.mediaGrid}>
              {arenaImages.map((uri) => (
                <View key={uri} style={[styles.mediaItem, { borderColor: C.border }]}>
                  <Image source={{ uri }} style={styles.mediaImage} resizeMode="cover" />
                  <TouchableOpacity
                    style={[styles.removeImageBtn, { backgroundColor: "rgba(0,0,0,0.6)" }]}
                    onPress={() => setArenaImages((prev) => prev.filter((img) => img !== uri))}
                  >
                    <Ionicons name="close" size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                style={[styles.mediaItem, styles.mediaAdd, { backgroundColor: C.card, borderColor: C.border }]}
                onPress={pickGalleryImage}
              >
                <Ionicons name="add" size={28} color={C.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={{ height: 100 }} />
          </ScrollView>

          {/* Save Button */}
          <View style={[styles.saveBarWrap, { backgroundColor: C.background, borderTopColor: C.border }]}>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: ACCENT, opacity: saving ? 0.7 : 1 }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#000" />
              ) : (
                <>
                  <Ionicons name="save-outline" size={18} color="#000" />
                  <Text style={styles.saveBtnText}>SAVE CHANGES</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 2 },
  topTitle: { fontSize: 16, fontWeight: "900", letterSpacing: 2 },
  scroll: { paddingHorizontal: 20, paddingTop: 20 },

  sectionLabelRow: { flexDirection: "row", alignItems: "center", marginBottom: 16, marginTop: 8 },
  sectionBar: { width: 3, height: 18, borderRadius: 2, marginRight: 10 },
  sectionLabelText: { fontSize: 13, fontWeight: "900", letterSpacing: 1.5 },

  bannerContainer: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 18,
    overflow: "hidden",
    height: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerInner: { alignItems: "center", gap: 6 },
  bannerImagePreview: { width: "100%", height: "100%" },
  bannerTitle: { fontSize: 24, fontWeight: "900", letterSpacing: 4 },
  bannerCameraRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  bannerCta: { fontSize: 11, fontWeight: "700", letterSpacing: 1 },

  fieldLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 1.2, marginBottom: 6, marginTop: 14 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
  },
  inputIcon: {},
  input: { flex: 1, fontSize: 14 },

  opsCard: { borderRadius: 12, borderWidth: 1, padding: 16, marginBottom: 10 },
  opsRow: { flexDirection: "row", gap: 12 },
  opsCol: { flex: 1 },
  opsLabel: { fontSize: 9, fontWeight: "700", letterSpacing: 1, marginBottom: 6 },

  dropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownValue: { fontSize: 12 },
  dropdownMenu: {
    position: "absolute",
    top: 42,
    left: 0,
    right: 0,
    borderRadius: 10,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  dropdownOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  dropdownOptionText: { fontSize: 12 },

  pricingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 14,
  },
  pricingLeft: { flex: 1 },
  pricingTitle: { fontSize: 14, fontWeight: "800" },
  pricingSub: { fontSize: 9, fontWeight: "600", letterSpacing: 0.8, marginTop: 2 },
  pricingRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  rsLabel: { fontSize: 13, fontWeight: "800" },
  priceInput: {
    width: 72,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
    textAlign: "center",
  },
  peakTitleRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  activeBadge: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  activeBadgeText: { fontSize: 8, fontWeight: "900", color: "#000", letterSpacing: 0.8 },

  mediaTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  addImageBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  addImageText: { fontSize: 11, fontWeight: "700" },
  mediaGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 },
  mediaItem: {
    width: "47%",
    aspectRatio: 1.4,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  mediaImage: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  removeImageBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  mediaAdd: { borderStyle: "dashed" },
  amenityGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  amenityChip: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  amenityChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  addAmenityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  addAmenityBtn: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  addAmenityBtnText: {
    color: "#000",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  customAmenityList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  customAmenityChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  customAmenityText: {
    fontSize: 12,
  },

  saveBarWrap: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 16, borderTopWidth: 1 },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    paddingVertical: 16,
  },
  saveBtnText: { fontSize: 15, fontWeight: "900", color: "#000", letterSpacing: 1.5 },
});
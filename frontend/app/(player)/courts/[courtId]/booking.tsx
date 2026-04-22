import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  ActivityIndicator,
  Text,
  Alert,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Clipboard,
} from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { useLocalSearchParams, router } from "expo-router";
import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";

import { getCourtById } from "@/api/court.api";
import { getAvailableSlots } from "@/api/slot.api";
import { bookSlot } from "@/api/booking.api";

import BookingImageSlider  from "@/components/booking/BookingImageSlider";
import BookingArenaInfo    from "@/components/booking/BookingArenaInfo";
import BookingDatePicker   from "@/components/booking/BookingDatePicker";
import BookingSlotPicker   from "@/components/booking/BookingSlotPicker";
import BookingSurfaceType  from "@/components/booking/BookingSurfaceType";
import BookingPriceSummary from "@/components/booking/BookingPriceSummary";
import BookingReviews      from "@/components/booking/BookingReviews";
import { matchAPI } from "@/api/match.api";
import { formatLocalDateYYYYMMDD, getLocalSlotDateTime, isSameLocalDay } from "@/utils/date";
import PageHeader from "@/components/layout/PageHeader";

type Props = {
  courtId?: string;
  onSuccess?: () => void;
  createChallengeMode?: boolean;
};

interface SlotWithStatus {
  slotId: number;
  startTime: string;
  endTime: string;
  price: number | null;
  isBooked: boolean;
  booking: any | null;
}

export default function BookingScreen({ courtId: courtIdProp, onSuccess, createChallengeMode = false }: Props) {
  const C = useThemeColors();
  const { courtId: courtIdParam } = useLocalSearchParams<{ courtId: string }>();
  const courtId = courtIdProp ?? courtIdParam;
  const { user } = useContext(AuthContext);

  const [court, setCourt] = useState<any>(null);
  const [slots, setSlots] = useState<SlotWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<number>(0);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [booking, setBooking] = useState(false);

  // ── Private toggle ──
  const [isPrivate, setIsPrivate] = useState(!createChallengeMode);

  // ── Join code modal ──
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [showJoinCode, setShowJoinCode] = useState(false);

  // Load court data once
  useEffect(() => {
    if (!courtId) return;
    const load = async () => {
      try {
        const courtRes = await getCourtById(Number(courtId));
        setCourt(courtRes.data);
      } catch (e: any) {
        console.log("Load error:", e.response?.data ?? e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [courtId]);

  // Load slots whenever date changes
  useEffect(() => {
    if (!courtId) return;
    const loadSlots = async () => {
      try {
        setSlotsLoading(true);
        const dateString = formatLocalDateYYYYMMDD(selectedDate);
        const slotsRes = await getAvailableSlots(Number(courtId), dateString);
        const all = slotsRes.data ?? [];
        const now = new Date();
        const filtered = all.filter((s: SlotWithStatus) => {
          if (s?.isBooked) return false;
          // If selected date is today, hide slots whose start time already passed.
          const start = getLocalSlotDateTime(selectedDate, String(s.startTime ?? ""));
          return !(isSameLocalDay(selectedDate, now) && now >= start);
        });
        setSlots(filtered);

        const firstAvailable = filtered.find((s: SlotWithStatus) => !s.isBooked);
        if (firstAvailable) {
          setSelectedSlotId(firstAvailable.slotId);
          setSelectedPrice(firstAvailable.price ?? 0);
        } else {
          setSelectedSlotId(null);
          setSelectedPrice(0);
        }
      } catch (e: any) {
        console.log("Slots load error:", e.response?.data ?? e.message);
        setSlots([]);
      } finally {
        setSlotsLoading(false);
      }
    };
    loadSlots();
  }, [courtId, selectedDate]);

  const handleSlotSelect = (slotId: number, price: number, isBooked: boolean) => {
    if (isBooked) {
      Alert.alert("Unavailable", "This slot is already booked");
      return;
    }
    setSelectedSlotId(slotId);
    setSelectedPrice(price);
  };

  const handleConfirm = async () => {
    if (!selectedSlotId) {
      Alert.alert("Error", "Please select a slot first");
      return;
    }

    const selectedSlot = slots.find(s => s.slotId === selectedSlotId);
    if (selectedSlot?.isBooked) {
      Alert.alert("Error", "This slot is no longer available");
      return;
    }

    try {
      setBooking(true);

      const dateString = formatLocalDateYYYYMMDD(selectedDate);
      const res = await bookSlot(selectedSlotId, dateString);
      console.log("Booking response:", res.data);

      // Challenge creation is always a public 5v5 squad match.
      const match = await matchAPI.createMatch({
        maxPlayers: 10,
        slotId: selectedSlotId,
        isPrivate: createChallengeMode ? false : isPrivate,
        isSquadMatch: createChallengeMode,
        userId: user?.id,
      });
      console.log("Match created:", match);

      // Store join code and show modal
      if (match.joinCode) {
        setJoinCode(match.joinCode);
        setShowJoinCode(true);
      } else {
        // No join code (public) — go straight to success
        handleBookingSuccess();
      }
    } catch (e: any) {
      console.log("Booking error:", e.response?.data);
      Alert.alert("Error", e.response?.data?.message ?? "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  const handleBookingSuccess = () => {
    if (onSuccess) {
      onSuccess();
    } else {
      router.push("/(player)/courts");
    }
  };

  if (loading) return <ActivityIndicator size="large" color={C.primary} style={{ flex: 1 }} />;
  if (!court)  return <Text style={{ flex: 1, textAlign: "center" }}>Court not found</Text>;

  return (
    <View style={{ flex: 1, backgroundColor: "transparent" }}>
      <PageHeader title="Book Court" onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <BookingImageSlider
          images={(() => {
            const raw: string[] = [
              court?.arena?.bannerImage,
              ...(Array.isArray(court?.arena?.arenaImages) ? court.arena.arenaImages : []),
              ...(Array.isArray(court?.courtImage) ? court.courtImage : []),
            ].filter((x: any) => typeof x === "string" && x.trim().length > 0);

            const unique = Array.from(new Set(raw));
            return unique.length > 0
              ? unique.map((uri) => ({ uri }))
              : [{ uri: "https://via.placeholder.com/400" }];
          })()}
        />

        <BookingArenaInfo
          name={court.courtName}
          location={court.arena?.location ?? "Unknown"}
        />

        <BookingDatePicker
          selected={selectedDate}
          onSelect={setSelectedDate}
        />

        {slotsLoading ? (
          <ActivityIndicator size="small" color={C.primary} style={{ marginVertical: 20 }} />
        ) : (
          <BookingSlotPicker
            slots={slots}
            selectedSlotId={selectedSlotId}
            onSelect={handleSlotSelect}
          />
        )}

        <BookingSurfaceType type={court.courtType} />

        {/* ── Private / Public Toggle ── */}
        {!createChallengeMode && (
          <View style={[styles.toggleCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <View style={styles.toggleLeft}>
              <Ionicons
                name={isPrivate ? "lock-closed" : "globe-outline"}
                size={20}
                color={isPrivate ? C.primary : C.textMuted}
              />
              <View>
                <Text style={[styles.toggleTitle, { color: C.text }]}>
                  {isPrivate ? "Private Lobby" : "Public Lobby"}
                </Text>
                <Text style={[styles.toggleSub, { color: C.textMuted }]}>
                  {isPrivate
                    ? "Only players with join code can enter"
                    : "Anyone can find and join this lobby"}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setIsPrivate(v => !v)}
              activeOpacity={0.8}
              style={[
                styles.toggleBtn,
                { backgroundColor: isPrivate ? C.primary : C.cardAlt },
              ]}
            >
              <View
                style={[
                  styles.toggleKnob,
                  { transform: [{ translateX: isPrivate ? 20 : 0 }], backgroundColor: C.primaryDim },
                ]}
              />
            </TouchableOpacity>
          </View>
        )}

        <BookingPriceSummary
          price={selectedPrice}
          onConfirm={handleConfirm}
          loading={booking}
          disabled={!selectedSlotId || slots.find(s => s.slotId === selectedSlotId)?.isBooked}
        />

        <BookingReviews arenaId={court.arenaId} />
      </ScrollView>

      {/* ── Join Code Modal ── */}
      <Modal
        visible={showJoinCode}
        transparent
        animationType="fade"
        onRequestClose={() => setShowJoinCode(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: C.card, borderColor: C.border }]}>

            {/* Icon */}
            <View style={[styles.modalIcon, { backgroundColor: C.cardAlt }]}>
              <Ionicons name="lock-closed" size={32} color={C.primary} />
            </View>

            <Text style={[styles.modalTitle, { color: C.text }]}>
              Booking Confirmed!
            </Text>
            <Text style={[styles.modalSub, { color: C.textMuted }]}>
              {!createChallengeMode && isPrivate
                ? "Share this code with players you want to invite"
                : "Your public lobby is live. Players can join directly."}
            </Text>

            {/* Join Code Box */}
            {!createChallengeMode && isPrivate && joinCode && (
              <TouchableOpacity
                style={[styles.codeBox, { backgroundColor: C.cardAlt, borderColor: C.primary }]}
                onPress={() => {
                  Clipboard.setString(joinCode);
                  Alert.alert("Copied!", "Join code copied to clipboard");
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.codeText, { color: C.primary }]}>{joinCode}</Text>
                <Ionicons name="copy-outline" size={18} color={C.primary} />
              </TouchableOpacity>
            )}

            <Text style={[styles.codeTip, { color: C.textMuted }]}>
              {!createChallengeMode && isPrivate ? "Tap code to copy" : ""}
            </Text>

            <TouchableOpacity
              style={[styles.doneBtn, { backgroundColor: C.primary }]}
              onPress={() => {
                setShowJoinCode(false);
                handleBookingSuccess();
              }}
            >
              <Text style={[styles.doneBtnText, { color: C.liveText }]}>DONE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  // Toggle card
  toggleCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  toggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 2,
  },
  toggleSub: {
    fontSize: 11,
    lineHeight: 16,
  },
  toggleBtn: {
    width: 48,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  modalIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  modalSub: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
  codeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 16,
    marginTop: 8,
  },
  codeText: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 6,
  },
  codeTip: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  doneBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  doneBtnText: {
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
});
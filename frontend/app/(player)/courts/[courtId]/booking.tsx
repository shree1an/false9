import React, { useEffect, useState } from "react";
import { View, ScrollView, ActivityIndicator, Text, Alert } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { useLocalSearchParams, router } from "expo-router";
import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";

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

type Props = {
  courtId?: string;
  onSuccess?: () => void;
};

interface SlotWithStatus {
  slotId: number;
  startTime: string;
  endTime: string;
  price: number | null;
  isBooked: boolean;
  booking: any | null;
}

export default function BookingScreen({ courtId: courtIdProp, onSuccess }: Props) {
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
        const dateString = selectedDate.toISOString().split("T")[0];
        const slotsRes = await getAvailableSlots(Number(courtId), dateString);
        setSlots(slotsRes.data);

        // Auto-select first available (unbooked) slot
        const firstAvailable = slotsRes.data.find((s: SlotWithStatus) => !s.isBooked);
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

    // Check if selected slot is booked
    const selectedSlot = slots.find(s => s.slotId === selectedSlotId);
    if (selectedSlot?.isBooked) {
      Alert.alert("Error", "This slot is no longer available");
      return;
    }

    try {
      setBooking(true);

      const dateString = selectedDate.toISOString().split("T")[0];

      // 1. Book the slot with the date
      const res = await bookSlot(selectedSlotId, dateString);
      console.log("Booking response:", res.data);

      // 2. Create a match linked to that slot
      const match = await matchAPI.createMatch({
        maxPlayers: 10,
        slotId: selectedSlotId,
        isPrivate: false,
        isSquadMatch: false,
        userId: user?.id, 
      });
      console.log("Match created:", match);

      Alert.alert("Success", "Slot booked and match created!", [
        {
          text: "OK",
          onPress: () => {
            if (onSuccess) {
              onSuccess();
            } else {
              router.push("/(player)/courts");
            }
          },
        },
      ]);
    } catch (e: any) {
      console.log("Booking error:", e.response?.data);
      Alert.alert("Error", e.response?.data?.message ?? "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <ActivityIndicator size="large" color={C.primary} style={{ flex: 1 }} />;
  if (!court)  return <Text style={{ flex: 1, textAlign: "center" }}>Court not found</Text>;

  return (
    <View style={{ flex: 1, backgroundColor: "transparent" }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <BookingImageSlider
          images={court.images?.length > 0
            ? court.images
            : [{ uri: "https://via.placeholder.com/400" }]}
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

        <BookingPriceSummary
          price={selectedPrice}
          onConfirm={handleConfirm}
          loading={booking}
          disabled={!selectedSlotId || slots.find(s => s.slotId === selectedSlotId)?.isBooked}
        />

        <BookingReviews total={court.reviewsCount ?? 0} />
      </ScrollView>
    </View>
  );
}
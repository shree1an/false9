import React, { useEffect, useState } from "react";
import { View, ScrollView, ActivityIndicator, Text, Alert } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { useLocalSearchParams, router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { getCourtById } from "@/api/court.api";
import { getAllSlotsByCourt } from "@/api/slot.api";
import { bookSlot } from "@/api/booking.api";

import BookingImageSlider  from "@/components/booking/BookingImageSlider";
import BookingArenaInfo    from "@/components/booking/BookingArenaInfo";
import BookingDatePicker   from "@/components/booking/BookingDatePicker";
import BookingSlotPicker   from "@/components/booking/BookingSlotPicker";
import BookingSurfaceType  from "@/components/booking/BookingSurfaceType";
import BookingPriceSummary from "@/components/booking/BookingPriceSummary";
import BookingReviews      from "@/components/booking/BookingReviews";

export default function BookingScreen() {
  console.log("ALL PARAMS:", useLocalSearchParams());

  const C = useThemeColors();
  const { courtId } = useLocalSearchParams<{ courtId: string }>();

  console.log("Params:", courtId);

  const [court, setCourt]                   = useState<any>(null);
  const [slots, setSlots]                   = useState<any[]>([]);
  const [loading, setLoading]               = useState(true);
  const [slotsLoading, setSlotsLoading]     = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);
  const [selectedPrice, setSelectedPrice]   = useState<number>(0);
  const [selectedDate, setSelectedDate]     = useState<Date>(new Date());
  const [booking, setBooking]               = useState(false); 

  // Load court data once
  useEffect(() => {
    if (!courtId) return;
    console.log("Court ID:", courtId);

    const load = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        console.log("Token:", token);

        const courtRes = await getCourtById(Number(courtId));
        console.log("Court:", courtRes.data);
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
        const dateString = selectedDate.toISOString().split('T')[0]; // YYYY-MM-DD
        console.log("Fetching slots for date:", dateString);
        
        const slotsRes = await getAllSlotsByCourt(Number(courtId), dateString);
        console.log("Slots for selected date:", slotsRes.data);
        
        setSlots(slotsRes.data);

        // Auto-select first slot
        if (slotsRes.data?.length > 0) {
          setSelectedSlotId(slotsRes.data[0].slotId);
          setSelectedPrice(slotsRes.data[0].price ?? 0);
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

  const handleSlotSelect = (slotId: number, price: number) => {
    setSelectedSlotId(slotId);
    setSelectedPrice(price);
  };

  const handleConfirm = async () => {
    const token = await AsyncStorage.getItem("token"); 
    console.log("Token:", token);
    
    if (!selectedSlotId) {
      Alert.alert("Error", "Please select a slot first");
      return;
    }
    
    try {
      setBooking(true);
      const res = await bookSlot(selectedSlotId);
      console.log("Booking response:", res.data);
      Alert.alert("Success", "Slot booked successfully!", [
        { text: "OK", onPress: () => router.push("/(player)/courts") }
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
        />

        <BookingReviews total={court.reviewsCount ?? 0} />

      </ScrollView>
    </View>
  );
}
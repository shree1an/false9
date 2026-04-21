import { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  Modal, TextInput, FlatList, ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import CourtCard, { Court } from "@/components/court/CourtCard";
import { getAllCourts } from "@/api/court.api";
import BookingScreen from "@/app/(player)/courts/[courtId]/booking";

type Props = {
  visible: boolean;
  onClose: () => void;
  createChallengeMode?: boolean;
};

export default function CourtSelectModal({ visible, onClose, createChallengeMode = false }: Props) {
  const colors = useThemeColors();
  const [searchQuery, setSearchQuery]     = useState("");
  const [courts, setCourts]               = useState<Court[]>([]);
  const [loadingCourts, setLoadingCourts] = useState(false);
  const [selectedCourtId, setSelectedCourtId] = useState<string | null>(null);

  const todayStr = new Date().toDateString();

  const loadCourts = async () => {
    try {
      setLoadingCourts(true);
      const res = await getAllCourts();
      const mapped = res.data.map((court: any) => ({
        id: court.courtId.toString(),
        name: court.courtName,
        location: court.arena?.location || "Unknown",
        rating: court.arena?.rating || 0,
        price: court.slots?.[0]?.price ? `Rs ${court.slots[0].price}/hr` : "Rs 0/hr",
        image: {
          uri:
            court.arena?.bannerImage ||
            court.arena?.arenaImages?.[0] ||
            "https://via.placeholder.com/400",
        },
        slots: court.slots
          ?.filter((s: any) => new Date(s.startTime).toDateString() === todayStr)
          .map((s: any) => ({
            slotId: s.slotId,
            startTime: s.startTime,
            endTime: s.endTime,
            price: s.price,
          })) || [],
      }));
      setCourts(mapped);
    } catch (e) {
      console.log("Failed to load courts:", e);
    } finally {
      setLoadingCourts(false);
    }
  };

  const handleClose = () => {
    setSearchQuery("");
    setSelectedCourtId(null);
    onClose();
  };

  const handleBack = () => {
    setSelectedCourtId(null);
  };

  const filteredCourts = courts.filter(
    (court) =>
      court.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      court.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
      onShow={loadCourts}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>

        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View style={styles.headerLeft}>
            {selectedCourtId && (
              <TouchableOpacity
                style={[styles.backButton, { backgroundColor: colors.card }]}
                onPress={handleBack}
              >
                <Ionicons name="arrow-back" size={18} color={colors.text} />
              </TouchableOpacity>
            )}
            <View>
              <Text style={[styles.label, { color: colors.textMuted, fontFamily: Fonts.semibold }]}>
                {selectedCourtId ? "BOOK ARENA" : createChallengeMode ? "CREATE CHALLENGE" : "CREATE GAME"}
              </Text>
              <Text style={[styles.title, { color: colors.text, fontFamily: Fonts.bold }]}>
                {selectedCourtId ? "BOOKING" : "SELECT ARENA"}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.closeButton, { backgroundColor: colors.card }]}
            onPress={handleClose}
          >
            <Ionicons name="close" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Court List */}
        {!selectedCourtId ? (
          <>
            <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="search" size={16} color={colors.textMuted} />
              <TextInput
                style={[styles.searchInput, { color: colors.text, fontFamily: Fonts.sans }]}
                placeholder="Search arena or location..."
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Ionicons name="close-circle" size={16} color={colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {loadingCourts ? (
              <View style={styles.centered}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : (
              <FlatList
                data={filteredCourts}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyState}>
                    <Ionicons name="search-outline" size={40} color={colors.textMuted} />
                    <Text style={[styles.emptyText, { color: colors.textMuted, fontFamily: Fonts.semibold }]}>
                      No arenas found
                    </Text>
                  </View>
                }
                renderItem={({ item }) => (
                  <CourtCard
                    court={item}
                    onBook={() => setSelectedCourtId(item.id)}
                  />
                )}
              />
            )}
          </>
        ) : (
          // Reuse BookingScreen directly, passing courtId as a param override
          <BookingScreen
            courtId={selectedCourtId}
            onSuccess={handleClose}
            createChallengeMode={createChallengeMode}
          />
        )}

      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 11,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 1,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 14 },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 16,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyText: { fontSize: 14, letterSpacing: 1 },
});
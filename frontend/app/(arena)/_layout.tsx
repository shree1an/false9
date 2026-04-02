import BottomTabs from "@/components/navigation/BottomTabs";

export default function ArenaLayout() {
  return (
    <BottomTabs
      screens={[
        { name: "index", title: "Home", icon: "home-outline" },
        { name: "court", title: "Court", icon: "football-outline" },
        { name: "booking", title: "Booking", icon: "book-outline" },
        { name: "schedule", title: "Schedule", icon: "calendar-outline" },
        { name: "profile", title: "Settings", icon: "settings-outline" },
      ]}
    />
  );
}
import BottomTabs from "@/components/navigation/BottomTabs";

export default function ArenaLayout() {
  return (
    <BottomTabs
      screens={[
        { name: "index", title: "Home", icon: "home-outline" },
        { name: "arenas", title: "Arena", icon: "football-outline" },
        { name: "users", title: "User", icon: "book-outline" },
        { name: "profile", title: "Settings", icon: "settings-outline" },
      ]}
    />
  );
}
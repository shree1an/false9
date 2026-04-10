import BottomTabs from "@/components/navigation/BottomTabs";

export default function PlayerLayout() {
  return (
    <BottomTabs
      screens={[
        { name: "index", title: "Home", icon: "home-outline" },
        { name: "courts", title: "Courts", icon: "football-outline" },
        { name: "match", title: "Match", icon: "chatbubble-outline" },
        { name: "squad", title: "Squad", icon: "people-outline" },
        { name: "profile", title: "Profile", icon: "person-circle-outline" },
      ]}
    />
  );
}
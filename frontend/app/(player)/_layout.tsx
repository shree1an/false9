import BottomTabs from "@/components/navigation/BottomTabs";
import { useContext } from "react";
import { NotificationContext } from "@/context/NotificationContext";

export default function PlayerLayout() {
  const { unreadCount } = useContext(NotificationContext);

  return (
    <BottomTabs
      screens={[
        { name: "index", title: "Home", icon: "home-outline" },
        { name: "courts", title: "Courts", icon: "football-outline" },
        { name: "match", title: "Match", icon: "trophy-outline" },
        { name: "squad", title: "Squad", icon: "people-outline" },
        { name: "profile", title: "Profile", icon: "person-circle-outline" },
        { name: "notifications", title: "Notifications", icon: "notifications-outline", hidden: true, badgeCount: unreadCount },
      ]}
    />
  );
}
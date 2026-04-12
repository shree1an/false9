import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";

export type Squad = {
  id: number;
  name: string;
  region: string;
  skillRating: number;
  members: number;
  maxMembers: number;
  avatars: number;
  action: string;
};

type SquadIconName = "shield" | "rocket" | "skull";

const SQUAD_ICONS: Record<number, SquadIconName> = {
  1: "shield",
  2: "rocket",
  3: "skull",
};

type Props = {
  squad: Squad;
  onAction?: (squad: Squad) => void;
};

export default function SquadCard({ squad, onAction }: Props) {
  const colors = useThemeColors();
  const iconName = SQUAD_ICONS[squad.id] ?? "shield";
  const fillPercent = (squad.members / squad.maxMembers) * 100;

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.iconBox, { backgroundColor: colors.background }]}>
          <Ionicons name={iconName} size={24} color={colors.primary} />
        </View>

        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.text, fontFamily: Fonts.bold }]}>
            {squad.name}
          </Text>
          <Text style={[styles.region, { color: colors.textMuted, fontFamily: Fonts.sans }]}>
            {squad.region}
          </Text>
        </View>

        <View style={styles.rating}>
          <Text style={[styles.ratingLabel, { color: colors.textMuted, fontFamily: Fonts.medium }]}>
            SKILL RATING
          </Text>
          <Text style={[styles.ratingValue, { color: colors.primary, fontFamily: Fonts.bold }]}>
            {squad.skillRating.toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        {/* Avatars + progress */}
        <View style={styles.membersRow}>
          <AvatarGroup count={squad.avatars} colors={colors} />
          <MemberProgress
            members={squad.members}
            maxMembers={squad.maxMembers}
            fillPercent={fillPercent}
            colors={colors}
          />
        </View>

        {/* Action button */}
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.background, borderColor: colors.border }]}
          onPress={() => onAction?.(squad)}
        >
          <Text style={[styles.actionText, { color: colors.text, fontFamily: Fonts.bold }]}>
            {squad.action}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function AvatarGroup({ count, colors }: { count: number; colors: any }) {
  const visible = Math.min(count, 3);
  const overflow = count - 3;

  return (
    <View style={styles.avatarGroup}>
      {Array.from({ length: visible }).map((_, i) => (
        <View
          key={i}
          style={[styles.avatar, { backgroundColor: colors.background, borderColor: colors.card }]}
        >
          <Ionicons name="person" size={14} color={colors.icon} />
        </View>
      ))}
      {overflow > 0 && (
        <View style={[styles.avatar, { backgroundColor: colors.background, borderColor: colors.card }]}>
          <Text style={[styles.avatarOverflow, { color: colors.text, fontFamily: Fonts.semibold }]}>
            +{overflow}
          </Text>
        </View>
      )}
    </View>
  );
}

function MemberProgress({
  members,
  maxMembers,
  fillPercent,
  colors,
}: {
  members: number;
  maxMembers: number;
  fillPercent: number;
  colors: any;
}) {
  return (
    <View style={styles.memberProgress}>
      <Text style={[styles.memberCountText, { color: colors.textMuted, fontFamily: Fonts.semibold }]}>
        {members}/{maxMembers} MEMBERS
      </Text>
      <View style={[styles.progressBar, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.progressFill,
            { backgroundColor: colors.primary, width: `${fillPercent}%` },
          ]}
        />
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  region: {
    fontSize: 12,
  },
  rating: {
    alignItems: "flex-end",
  },
  ratingLabel: {
    fontSize: 10,
    marginBottom: 2,
  },
  ratingValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  footer: {
    gap: 12,
  },
  membersRow: {
    gap: 12,
  },
  avatarGroup: {
    flexDirection: "row",
    gap: -8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  avatarOverflow: {
    fontSize: 12,
  },
  memberProgress: {
    gap: 8,
  },
  memberCountText: {
    fontSize: 12,
    fontWeight: "600",
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  actionButton: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
  },
  actionText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";

export default function MatchScreen() {
  const colors = useThemeColors();

  const squads = [
    {
      id: 1,
      name: "APEX STRIKE",
      region: "REGION: EU WEST",
      skillRating: 2850,
      members: 4,
      maxMembers: 5,
      avatars: 4,
      action: "CHALLENGE",
    },
    {
      id: 2,
      name: "NEON VORTEX",
      region: "REGION: NA EAST",
      skillRating: 3120,
      members: 2,
      maxMembers: 5,
      avatars: 2,
      action: "JOIN SQUAD",
    },
    {
      id: 3,
      name: "GHOST NINE",
      region: "REGION: ASIA",
      skillRating: 2400,
      members: 4,
      maxMembers: 5,
      avatars: 4,
      action: "CHALLENGE",
    },
  ];

  return (
    <View style={[styles.container]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={[styles.logo, { borderColor: colors.primary }]}>
            <Ionicons name="game-controller" size={20} color={colors.primary} />
          </View>
        </View>
        <Text style={[styles.headerTitle, { color: colors.primary, fontFamily: Fonts.bold }]}>
          KINETIC PULSE
        </Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Public Lobby Section */}
        <View style={[styles.lobbyCard, { backgroundColor: colors.card }]}>
          <View style={styles.lobbyImageContainer}>
            <View style={styles.lobbyOverlay}>
              <View style={styles.onlineBadge}>
                <View style={[styles.onlineDot, { backgroundColor: colors.slotGreen }]} />
                <Text style={[styles.onlineText, { color: colors.primary, fontFamily: Fonts.semibold }]}>
                  ONLINE NOW: 12,402
                </Text>
              </View>
              <Text style={[styles.lobbyTitle, { color: colors.text, fontFamily: Fonts.bold }]}>
                PUBLIC LOBBY
              </Text>
              <Text style={[styles.lobbySubtitle, { color: colors.textMuted, fontFamily: Fonts.sans }]}>
                Drop into the arena and find your next victory in competitive matchmaking.
              </Text>
              <TouchableOpacity 
                style={[styles.findGameButton, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.findGameText, { color: colors.liveText, fontFamily: Fonts.bold }]}>
                  FIND GAME
                </Text>
                <Ionicons name="flash" size={20} color={colors.liveText} style={styles.flashIcon} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Create Room Section */}
        <View style={[styles.createRoomCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.createRoomTitle, { color: colors.text, fontFamily: Fonts.bold }]}>
            CREATE ROOM
          </Text>
          <Text style={[styles.createRoomSubtitle, { color: colors.textMuted, fontFamily: Fonts.sans }]}>
            Host a private session for your squad or enter a tactical access code.
          </Text>
          <View style={styles.createRoomButtons}>
            <TouchableOpacity 
              style={[styles.roomButton, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}
            >
              <Text style={[styles.roomButtonText, { color: colors.text, fontFamily: Fonts.bold }]}>
                PRIVATE MATCH
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roomButton, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}
            >
              <Text style={[styles.roomButtonText, { color: colors.text, fontFamily: Fonts.bold }]}>
                ENTER CODE
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Squad Matchmaking Section */}
        <View style={styles.squadSection}>
          <Text style={[styles.sectionLabel, { color: colors.textLabel, fontFamily: Fonts.semibold }]}>
            LIVE FEED
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: Fonts.bold }]}>
            SQUAD MATCHMAKING
          </Text>
          
          <TouchableOpacity 
            style={[styles.findSquadButton, { borderColor: colors.border }]}
          >
            <Text style={[styles.findSquadText, { color: colors.primary, fontFamily: Fonts.bold }]}>
              FIND SQUAD
            </Text>
            <Ionicons name="search" size={16} color={colors.primary} />
          </TouchableOpacity>

          {/* Squad Cards */}
          {squads.map((squad) => (
            <View key={squad.id} style={[styles.squadCard, { backgroundColor: colors.card }]}>
              <View style={styles.squadHeader}>
                <View style={[styles.squadIcon, { backgroundColor: colors.background }]}>
                  <Ionicons 
                    name={squad.id === 1 ? "shield" : squad.id === 2 ? "rocket" : "skull"} 
                    size={24} 
                    color={colors.primary} 
                  />
                </View>
                <View style={styles.squadInfo}>
                  <Text style={[styles.squadName, { color: colors.text, fontFamily: Fonts.bold }]}>
                    {squad.name}
                  </Text>
                  <Text style={[styles.squadRegion, { color: colors.textMuted, fontFamily: Fonts.sans }]}>
                    {squad.region}
                  </Text>
                </View>
                <View style={styles.squadRating}>
                  <Text style={[styles.ratingLabel, { color: colors.textMuted, fontFamily: Fonts.medium }]}>
                    SKILL RATING
                  </Text>
                  <Text style={[styles.ratingValue, { color: colors.primary, fontFamily: Fonts.bold }]}>
                    {squad.skillRating.toLocaleString()}
                  </Text>
                </View>
              </View>

              <View style={styles.squadFooter}>
                <View style={styles.squadMembers}>
                  <View style={styles.avatarGroup}>
                    {Array.from({ length: Math.min(squad.avatars, 3) }).map((_, index) => (
                      <View 
                        key={index} 
                        style={[styles.avatar, { backgroundColor: colors.background, borderColor: colors.card }]}
                      >
                        <Ionicons name="person" size={14} color={colors.icon} />
                      </View>
                    ))}
                    {squad.avatars > 3 && (
                      <View 
                        style={[styles.avatar, { backgroundColor: colors.background, borderColor: colors.card }]}
                      >
                        <Text style={[styles.avatarText, { color: colors.text, fontFamily: Fonts.semibold }]}>
                          +{squad.avatars - 3}
                        </Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.memberCount}>
                    <Text style={[styles.memberCountText, { color: colors.textMuted, fontFamily: Fonts.semibold }]}>
                      {squad.members}/{squad.maxMembers} MEMBERS
                    </Text>
                    <View style={[styles.progressBar, { backgroundColor: colors.background }]}>
                      <View 
                        style={[
                          styles.progressFill, 
                          { 
                            backgroundColor: colors.primary,
                            width: `${(squad.members / squad.maxMembers) * 100}%`
                          }
                        ]} 
                      />
                    </View>
                  </View>
                </View>
                <TouchableOpacity 
                  style={[styles.actionButton, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}
                >
                  <Text style={[styles.actionButtonText, { color: colors.text, fontFamily: Fonts.bold }]}>
                    {squad.action}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  logoContainer: {
    width: 40,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 2,
  },
  settingsButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  lobbyCard: {
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
  },
  lobbyImageContainer: {
    height: 280,
    backgroundColor: "#2a2a2a",
  },
  lobbyOverlay: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  onlineBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  onlineText: {
    fontSize: 12,
    fontWeight: "600",
  },
  lobbyTitle: {
    fontSize: 32,
    fontWeight: "800",
    marginBottom: 8,
  },
  lobbySubtitle: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  findGameButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  findGameText: {
    fontSize: 16,
    fontWeight: "700",
    marginRight: 8,
  },
  flashIcon: {
    marginLeft: 4,
  },
  createRoomCard: {
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
  },
  createRoomTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 8,
  },
  createRoomSubtitle: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  createRoomButtons: {
    flexDirection: "row",
    gap: 12,
  },
  roomButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  roomButtonText: {
    fontSize: 14,
    fontWeight: "700",
  },
  squadSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
    letterSpacing: 1,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 16,
  },
  findSquadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
    gap: 8,
  },
  findSquadText: {
    fontSize: 14,
    fontWeight: "700",
  },
  squadCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  squadHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  squadIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  squadInfo: {
    flex: 1,
  },
  squadName: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  squadRegion: {
    fontSize: 12,
  },
  squadRating: {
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
  squadFooter: {
    gap: 12,
  },
  squadMembers: {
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
  avatarText: {
    fontSize: 12,
  },
  memberCount: {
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
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "700",
  },

});
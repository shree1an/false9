import { View, Text, TouchableOpacity, StyleSheet, Modal, TextInput } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-color";
import { Fonts } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";

interface MatchMenuSectionProps {
  onCreateGame?: () => void;
  onEnterCode?: (code: string) => void;
  onFindGame?: () => void;
}

export default function MatchMenuSection({ 
  onCreateGame, 
  onEnterCode, 
  onFindGame 
}: MatchMenuSectionProps) {
  const colors = useThemeColors();
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [gameCode, setGameCode] = useState("");

  const handleCreateGame = () => {
    onCreateGame?.();
  };

  const handleEnterCodeClick = () => {
    setShowCodeModal(true);
  };

  const handleFindGame = () => {
    onFindGame?.();
  };

  const handleSubmitCode = () => {
    if (gameCode.trim()) {
      onEnterCode?.(gameCode);
      setShowCodeModal(false);
      setGameCode("");
    }
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.leftColumn}>
          {/* Create Room Section */}
          <View style={[styles.createRoomCard, { backgroundColor: colors.card }]}>
            <View>
              <Text style={[styles.createRoomTitle, { color: colors.text, fontFamily: Fonts.bold }]}>
                CREATE ROOM
              </Text>
              <Text style={[styles.createRoomSubtitle, { color: colors.textMuted, fontFamily: Fonts.sans }]}>
                Host a Game session for your squad.
              </Text>
            </View>
            <View style={styles.createRoomButtons}>
              <TouchableOpacity 
                style={[styles.roomButton, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}
                onPress={handleCreateGame}
              >
                <Text style={[styles.roomButtonText, { color: colors.text, fontFamily: Fonts.bold }]}>
                  CREATE GAME
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Enter Code Section */}
          <View style={[styles.createRoomCard, { backgroundColor: colors.card }]}>
            <View>
              <Text style={[styles.createRoomTitle, { color: colors.text, fontFamily: Fonts.bold }]}>
                ENTER CODE
              </Text>
              <Text style={[styles.createRoomSubtitle, { color: colors.textMuted, fontFamily: Fonts.sans }]}>
                Enter a tactical access code.
              </Text>
            </View>
            <View style={styles.createRoomButtons}>
              <TouchableOpacity 
                style={[styles.roomButton, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}
                onPress={handleEnterCodeClick}
              >
                <Text style={[styles.roomButtonText, { color: colors.text, fontFamily: Fonts.bold }]}>
                  ENTER CODE
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Public Lobby Section */}
        <View style={[styles.lobbyCard, { backgroundColor: colors.card }]}>
          <View style={styles.lobbyImageContainer}>
            <View style={styles.lobbyOverlay}>
              <View>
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
              </View>
              <TouchableOpacity 
                style={[styles.findGameButton, { backgroundColor: colors.primary }]}
                onPress={handleFindGame}
              >
                <Text style={[styles.findGameText, { color: colors.liveText, fontFamily: Fonts.bold }]}>
                  FIND GAME
                </Text>
                <Ionicons name="flash" size={20} color={colors.liveText} style={styles.flashIcon} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* Enter Code Modal */}
      <Modal
        visible={showCodeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCodeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text, fontFamily: Fonts.bold }]}>
                ENTER GAME CODE
              </Text>
              <TouchableOpacity onPress={() => setShowCodeModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalSubtitle, { color: colors.textMuted, fontFamily: Fonts.sans }]}>
              Enter the 6-digit tactical access code to join the game.
            </Text>

            <TextInput
              style={[styles.codeInput, { 
                backgroundColor: colors.background, 
                color: colors.text,
                borderColor: colors.border,
                fontFamily: Fonts.bold
              }]}
              value={gameCode}
              onChangeText={setGameCode}
              placeholder="XXXXXX"
              placeholderTextColor={colors.textMuted}
              maxLength={6}
              autoCapitalize="characters"
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}
                onPress={() => {
                  setShowCodeModal(false);
                  setGameCode("");
                }}
              >
                <Text style={[styles.modalButtonText, { color: colors.text, fontFamily: Fonts.bold }]}>
                  CANCEL
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary, { backgroundColor: colors.primary }]}
                onPress={handleSubmitCode}
                disabled={gameCode.trim().length === 0}
              >
                <Text style={[styles.modalButtonText, { color: colors.liveText, fontFamily: Fonts.bold }]}>
                  JOIN GAME
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    height: 350,
    gap: 16,
    marginBottom: 24,
  },
  leftColumn: {
    flex: 1,
    gap: 16,
  },
  createRoomCard: {
    borderRadius: 12,
    padding: 16,
    flex: 1,
    justifyContent: "space-between",
  },
  createRoomTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 6,
  },
  createRoomSubtitle: {
    fontSize: 13,
    marginBottom: 16,
    lineHeight: 18,
  },
  createRoomButtons: {
    flexDirection: "row",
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
  lobbyCard: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  lobbyImageContainer: {
    backgroundColor: "#2a2a2a",
    flex: 1,
    padding: 20,
  },
  lobbyOverlay: {
    flex: 1,
    justifyContent: "space-between",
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
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 8,
  },
  lobbySubtitle: {
    fontSize: 13,
    marginBottom: 20,
    lineHeight: 18,
  },
  findGameButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 8,
  },
  findGameText: {
    fontSize: 16,
    fontWeight: "700",
    marginRight: 8,
  },
  flashIcon: {
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  modalSubtitle: {
    fontSize: 14,
    marginBottom: 24,
    lineHeight: 20,
  },
  codeInput: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 24,
    letterSpacing: 8,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  modalButtonPrimary: {
    
  },
  modalButtonText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
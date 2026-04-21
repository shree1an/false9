import { Team, MatchStatus } from '../../../generated/prisma/enums.js';

export class MatchPlayerResponseDto {
  userId!: number;
  userName!: string;
  firstName!: string;
  lastName!: string;
  profileImage!: string | null;
  team!: Team;
  position!: number;
}

export class MatchResponseDto {
  matchId!: number;
  hostId!: number;
  hostName!: string;
  status!: MatchStatus;
  maxPlayers!: number;
  currentPlayers!: number;
  isPrivate!: boolean;
  isSquadMatch!: boolean;
  joinCode!: string | null;
  slotId!: number | null;
  squadAId!: number | null;
  squadBId!: number | null;
  winnerTeam!: Team | null;
  scoreAlpha!: number | null;
  scoreBravo!: number | null;
  isResultUpdated!: boolean;
  players!: MatchPlayerResponseDto[];
  createdAt!: Date;
  updatedAt!: Date;
  slot!: {
    startTime: string;
    endTime: string;
    courtName: string | null;
    arenaName: string | null;
    location: string | null;
    address: string | null;
    bookingDate: string | null;   // ← add this
  } | null;
}


import { api } from './axios';

export type Team = 'ALPHA' | 'BRAVO';
export type MatchStatus = 'WAITING' | 'FULL' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface CreateMatchPayload {
  maxPlayers?: number;
  slotId?: number;
  isPrivate?: boolean;
  isSquadMatch?: boolean;
  squadAId?: number;
  squadBId?: number;
}

export interface JoinMatchPayload {
  team: Team;
  position: number;
}

export interface UpdateMatchResultPayload {
  winnerTeam: Team;
  scoreAlpha: number;
  scoreBravo: number;
}

export interface MatchPlayer {
  userId: number;
  userName: string;
  firstName: string;
  lastName: string;
  profileImage: string | null;
  team: Team;
  position: number;
}

export interface Match {
  matchId: number;
  hostId: number;
  hostName: string;
  status: MatchStatus;
  maxPlayers: number;
  currentPlayers: number;
  isPrivate: boolean;
  isSquadMatch: boolean;
  joinCode: string | null;
  slotId: number | null;
  squadAId: number | null;
  squadBId: number | null;
  winnerTeam: Team | null;
  scoreAlpha: number | null;
  scoreBravo: number | null;
  isResultUpdated: boolean;
  players: MatchPlayer[];
  createdAt: string;
  updatedAt: string;
  slot: {
    startTime: string;
    endTime: string;
    courtName: string | null;
    arenaName: string | null;
    location: string | null;
    address: string | null;
    bookingDate: string | null;   // ← add this
  } | null;
}

export interface Squad {
  squadId: number;
  squadName: string;
  squadLogo?: string | null;
}

export interface ArenaMatch {
  matchId: number;
  maxPlayers: number;
  matchType: string;
  courtName: string;
  status: MatchStatus;
  isResultUpdated: boolean;
  squadA: Squad | null;
  squadB: Squad | null;
  winnerSquadId: number | null;
  scoreAlpha: number | null;
  scoreBravo: number | null;
  createdAt: string;
}

export interface SeparatedMatches {
  hostedByMe: Match[];
  publicLobbies: Match[];
}

class MatchAPI {
  /**
   * Create a new match
   */
  async createMatch(payload: CreateMatchPayload & { userId?: number }): Promise<Match> {
    const response = await api.post('/match', payload);
    return response.data;
  }

  /**
   * Get match by ID
   */
  async getMatch(matchId: number): Promise<Match> {
    const response = await api.get(`/match/${matchId}`);
    return response.data;
  }

  /**
   * Get all matches
   */
  async getAllMatches(): Promise<Match[]> {
    const response = await api.get('/match');
    return response.data;
  }

  /**
   * Get matches separated by hosted and public
   */
  async getMatchesSeparated(): Promise<SeparatedMatches> {
    const response = await api.get('/match/separated');
    return response.data;
  }

  /**
   * Get matches for current user
   */
  async getMyMatches(): Promise<Match[]> {
    const response = await api.get('/match/user/me');
    return response.data;
  }

  /**
   * Get matches for specific user
   */
  async getMatchesByUser(userId: number): Promise<Match[]> {
    const response = await api.get(`/match/user/${userId}`);
    return response.data;
  }

  /**
   * Join match by ID
   */
  async joinMatch(matchId: number, payload: JoinMatchPayload): Promise<Match> {
    const response = await api.post(`/match/${matchId}/join`, payload);
    return response.data;
  }

  /**
   * Join match by code (private matches)
   */
  async joinMatchByCode(
    joinCode: string,
    payload: JoinMatchPayload
  ): Promise<Match> {
    const response = await api.post('/match/join-by-code', {
      joinCode,
      ...payload,
    });
    return response.data;
  }

  /**
   * Leave a match
   */
  async leaveMatch(matchId: number): Promise<Match> {
    const response = await api.delete(`/match/${matchId}/leave`);
    return response.data;
  }

  /**
   * Update match result (arena owner only)
   */
  async updateMatchResult(
    matchId: number,
    payload: UpdateMatchResultPayload
  ): Promise<Match> {
    const response = await api.patch(`/match/${matchId}/result`, payload);
    return response.data;
  }

  /**
   * Get matches for arena owner (pending results)
   * @returns Arena matches that need result updates
   */
  async getArenaMatches(): Promise<ArenaMatch[]> {
    const response = await api.get('/match/arena');
    return response.data;
  }

  /**
   * Update match winner (arena owner only)
   * @param matchId - Match ID
   * @param winnerSquadId - ID of the winning squad
   */
  async updateMatchWinner(matchId: number, winnerSquadId: number): Promise<Match> {
    const response = await api.patch(`/match/${matchId}/winner`, { 
      winnerSquadId 
    });
    return response.data;
  }
}

export const matchAPI = new MatchAPI();
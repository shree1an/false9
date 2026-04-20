import { api } from './axios';

/* CREATE SQUAD */
export const createSquad = (data: {
  squadName: string;
  squadLogo?: string;
  squadDescription?: string;
  location?: string;
}) => {
  return api.post('/squad', data);
};

/* FETCH USER SQUAD */
export const getUserSquad = () => {
  return api.get('/squad/me');
};

/* SEARCH SQUADS */
export const searchSquads = (query: string) => {
  // calls GET /squad?query=alpha
  return api.get('/squad', { params: { query } });
};

/* JOIN SQUAD */
export const joinSquad = (squadId: string) => {
  return api.post(`/squad/join/${squadId}`);
};

export const getTopSquads = () => {
  return api.get('/squad/top');
};

export const leaveSquad = () => {
  return api.post('/squad/leave');
};

 
/* SQUAD LEADERBOARD — NATIONAL (global) */
export const getNationalSquadLeaderboard = () => {
  return api.get('/squad/leaderboard/national');
};
 
/* SQUAD LEADERBOARD — LOCAL */
export const getLocalSquadLeaderboard = (location: string) => {
  return api.get(`/squad/leaderboard/local/${encodeURIComponent(location)}`);
};
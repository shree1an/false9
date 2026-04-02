import { api } from './axios';

/* GET ALL COURTS */
export const getAllCourts = () => {
  return api.get('/courts');
};

/*
GET ALL COURTS BY ARENA
*/
export const getAllCourtsByArena = (arenaId: number) => {
  return api.get(`/courts/arena/${arenaId}`);
};

/*
GET COURT BY ID
*/
export const getCourtById = (courtId: number) => {
  return api.get(`/courts/${courtId}`);
};

/*
CREATE COURT
*/
export const createCourt = (arenaId: number, data: {
  courtName: string;
  courtType?: string;
}) => {
  return api.post(`/courts/arena/${arenaId}`, data);
};

/*
UPDATE COURT
*/
export const updateCourt = (courtId: number, data: {
  courtName?: string;
  courtType?: string;
}) => {
  return api.patch(`/courts/${courtId}`, data);
};

/*
DELETE COURT
*/
export const deleteCourt = (courtId: number) => {
  return api.delete(`/courts/${courtId}`);
};
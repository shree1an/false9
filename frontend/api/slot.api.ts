import { api } from './axios';

/*
GET ALL SLOTS BY COURT
*/
export const getAllSlotsByCourt = (courtId: number, date?: string) => {
  const params = date ? { date } : {};
  return api.get(`/slots/court/${courtId}`, { params });
};

/*
GET SLOT BY ID
*/
export const getSlotById = (slotId: number) =>
  api.get(`/slots/${slotId}`);

/*
CREATE SLOT
*/
export const createSlot = (courtId: number, data: {
  startTime: string;
  endTime: string;
  price?: number;
}) => api.post(`/slots/court/${courtId}`, data);

/*
UPDATE SLOT
*/
export const updateSlot = (slotId: number, data: {
  startTime?: string;
  endTime?: string;
  price?: number;
}) => api.patch(`/slots/${slotId}`, data);

/*
DELETE SLOT
*/
export const deleteSlot = (slotId: number) =>
  api.delete(`/slots/${slotId}`);
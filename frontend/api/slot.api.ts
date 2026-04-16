import { api } from './axios';

// Get available (unbooked) slots for a specific date
export const getAvailableSlots = (courtId: number, date: string) =>
  api.get(`/slots/court/${courtId}/available?date=${date}`);

/*
GET ALL SLOTS BY COURT (management/admin view)
GET /slots/court/:courtId
*/
export const getAllSlotsByCourt = (courtId: number) =>
  api.get(`/slots/court/${courtId}`);

/*
GET SLOT BY ID
GET /slots/:slotId
*/
export const getSlotById = (slotId: number) =>
  api.get(`/slots/${slotId}`);

/*
CREATE SLOT
POST /slots/court/:courtId
*/
export const createSlot = (
  courtId: number,
  data: {
    dayOfWeek: number;  // 1=Monday ... 7=Sunday
    startTime: string;  // "09:00"
    endTime: string;    // "10:00"
    price?: number;
  },
) => api.post(`/slots/court/${courtId}`, data);

/*
UPDATE SLOT
PATCH /slots/:slotId
*/
export const updateSlot = (
  slotId: number,
  data: {
    dayOfWeek?: number;
    startTime?: string;
    endTime?: string;
    price?: number;
  },
) => api.patch(`/slots/${slotId}`, data);

/*
DELETE SLOT
DELETE /slots/:slotId
*/
export const deleteSlot = (slotId: number) =>
  api.delete(`/slots/${slotId}`);
import { api } from "./axios";

/*
PLAYER BOOK SLOT
POST /booking/slot/:slotId
Body: { bookingDate: "YYYY-MM-DD" }
*/
export const bookSlot = (slotId: number, bookingDate: string) =>
  api.post(`/booking/slot/${slotId}`, { bookingDate });

/*
UPDATE BOOKING STATUS
PATCH /booking/:bookingId/status
Body: { status: "APPROVED" | "REJECTED" | "CANCELLED" }
*/
export const updateBookingStatus = (bookingId: number, status: string) =>
  api.patch(`/booking/${bookingId}/status`, { status });

/*
GET PLAYER BOOKINGS
GET /booking/my-bookings
*/
export const getMyBookings = () =>
  api.get("/booking/my-bookings");

/*
GET ARENA BOOKINGS (OWNER)
GET /booking/arena-bookings
*/
export const getArenaBookings = () =>
  api.get("/booking/arena-bookings");

/*
MANUAL BOOKING (ARENA OWNER)
POST /booking/manual/:slotId
Body: { bookingDate: "YYYY-MM-DD", name: "...", phone: "..." }
*/
export const manualBooking = (
  slotId: number,
  bookingDate: string,
  name: string,
  phone: string,
) => api.post(`/booking/manual/${slotId}`, { bookingDate, name, phone });
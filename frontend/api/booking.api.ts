import { api } from "./axios";

/*
PLAYER BOOK SLOT
POST /booking/slot/:slotId
*/
export const bookSlot = (slotId: number) => {
  return api.post(`/booking/slot/${slotId}`);
};

/*
UPDATE BOOKING STATUS
PATCH /booking/:bookingId/status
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
*/
export const manualBooking = (
  slotId: number,
  name: string,
  phone: string
) => {
  return api.post(`/booking/manual/${slotId}`, {
    name,
    phone,
  });
};
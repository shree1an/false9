import { api } from "./axios";

// USERS
export const getAllUsers = async () => {
  const res = await api.get("/admin/users");
  return res.data;
};

// ARENAS
export const getAllArenas = async () => {
  const res = await api.get("/admin/arenas");
  return res.data;
};

export const verifyArena = async (arenaId: number) => {
  const res = await api.patch(`/admin/arena/${arenaId}/verify`);
  return res.data;
};

export const getArenaBookingsAdmin = async (arenaId: number) => {
  const res = await api.get(`/booking/admin/arena/${arenaId}`);
  return res.data;
};
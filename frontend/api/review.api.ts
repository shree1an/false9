import { api } from "./axios";

// ─────────────────────────────
// CREATE REVIEW
// ─────────────────────────────
export const createReview = async (data: {
  arenaId: number;
  userId: number;
  rating?: number;
  comment?: string;
}) => {
  const res = await api.post("/reviews", data);
  return res.data;
};

// ─────────────────────────────
// GET REVIEWS BY ARENA
// ─────────────────────────────
export const getReviewsByArena = async (arenaId: number) => {
  const res = await api.get(`/reviews/arena/${arenaId}`);
  return res.data;
};

// ─────────────────────────────
// UPDATE REVIEW
// ─────────────────────────────
export const updateReview = async (
  reviewId: number,
  data: {
    rating?: number;
    comment?: string;
  }
) => {
  const res = await api.patch(`/reviews/${reviewId}`, data);
  return res.data;
};

// ─────────────────────────────
// DELETE REVIEW
// ─────────────────────────────
export const deleteReview = async (reviewId: number) => {
  const res = await api.delete(`/reviews/${reviewId}`);
  return res.data;
};
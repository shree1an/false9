import { api } from "./axios";

export const arenaAPI = {
  // Get current arena profile
  getArenaProfile: async () => {
    const res = await api.get("/arena/profile");
    return res.data;
  },

  // Update arena profile
  updateArenaProfile: async (data: {
    arenaName?: string;
    location?: string;
    address?: string;
    email?: string;
    arenaPhone?: string;
    description?: string;
    basePricing?: number | string;
    peakPricing?: number | string;
    isPeakPricingActive?: boolean;
    cancellationRule?: string;
    bannerImage?: string;
    amenities?: string[];
    arenaImages?: string[];
  }) => {
    const res = await api.patch("/arena/profile", data);
    return res.data;
  },

  // Get arena by ID
  getArenaById: async (arenaId: number) => {
    const res = await api.get(`/arena/${arenaId}`);
    return res.data;
  },
};

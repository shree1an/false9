import { api } from "./axios";

export const getMe = () => api.get("/user/me");

export const updateMe = (data: {
  firstName?: string;
  lastName?: string;
  userName?: string;
  email?: string;
  position?: string[];
  skillTags?: string[];
  profileImage?: string;
}) => api.patch("/user/me", data);

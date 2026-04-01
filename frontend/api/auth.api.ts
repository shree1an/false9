import { api } from './axios';

/*
Register PLAYER
*/
export const registerPlayer = (data: { 
    email: string; 
    passwordHash: string;
    userName: string;
    firstName: string;
    lastName: string;
    phone: string;
    }) => {
  return api.post('/auth/register', data);
};

/* 
REGISTER ARENA OWNER 
*/
export const registerArenaOwner = (data: {
  email: string;
  password: string;
  userName: string;
  firstName: string;
  lastName: string;
  phone: string;
}) => {
  return api.post("/auth/register/arena-owner", data);
};

/*
REGISTER ARENA
*/
export const registerArena = (data: {
  arenaName: string;
  location: string;
  address: string;
  latitude: number;
  longitude: number;
  description?: string;
  arenaPhone: number;
}) => {
  return api.post("/auth/register/arena", data);
};

/*
Login
*/
export const login = (data: {
  email: string;
  password: string;
}) => {
  return api.post("/auth/login", data);
};


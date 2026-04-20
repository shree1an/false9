import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const api = axios.create({
  baseURL: "http://100.64.245.93:3000",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

/*
JWT INTERCEPTOR
This interceptor will automatically attach the JWT token to every request if it exists in AsyncStorage.
*/
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
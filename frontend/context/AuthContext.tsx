import { createContext, useEffect, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";

interface User {
  id: number;
  email: string;
  role: string;
  arenaId: number | null;
}

interface AuthContextType {
  user: User | null;
  arenaId: number | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  setArenaId: (arenaId: number | null) => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  arenaId: null,
  loading: true,
  setUser: () => {},
  setArenaId: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [arenaId, setArenaId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === "ARENA_OWNER" && user.arenaId != null) {
      setArenaId(user.arenaId);
    } else {
      setArenaId(null);
    }
  }, [user]);

  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem("token");
      const userStr = await AsyncStorage.getItem("user");

      if (token && userStr) {
        const userData = JSON.parse(userStr);
        setUser(userData);

        if (userData.role === "ARENA_OWNER" && userData.arenaId) {
          setArenaId(userData.arenaId);
        }

        if (userData.role === "ADMIN") {
          router.replace("/(admin)");
        } else if (userData.role === "ARENA_OWNER") {
          router.replace("/(arena)");
        } else if (userData.role === "PLAYER") {
          router.replace("/(player)");
        }
      } else {
        router.replace("/(auth)/login");
      }

      setLoading(false);
    };

    checkToken();
  }, []);

  return (
    <AuthContext.Provider value={{ user, arenaId, loading, setUser, setArenaId }}>
      {children}
    </AuthContext.Provider>
  );
};
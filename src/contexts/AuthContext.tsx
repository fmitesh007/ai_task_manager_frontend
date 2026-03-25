import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { getCurrentUser, logoutApi } from "@/lib/api";

interface UserData {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface AuthContextType {
  token: string | null;
  user: UserData | null;
  isAuthenticated: boolean;
  loginUser: (token: string, user?: UserData) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [user, setUser] = useState<UserData | null>(null);

  const loginUser = (newToken: string, userData?: UserData) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    if (userData) setUser(userData);
  };

  const logout = async () => {
    try { await logoutApi(); } catch {}
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const data: any = await getCurrentUser();
      setUser(data.user || data);
    } catch {
      // Token invalid — logout
      localStorage.removeItem("token");
      setToken(null);
      setUser(null);
    }
  };

  useEffect(() => {
    if (token && token !== "demo-token-for-testing") {
      refreshUser();
    } else if (token === "demo-token-for-testing") {
      setUser({ _id: "demo", name: "Demo User", email: "demo@taskflow.ai" });
    }
  }, [token]);

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated, loginUser, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

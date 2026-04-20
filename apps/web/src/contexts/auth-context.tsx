import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

interface AuthContextType {
  token: string | null;
  user: any | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("flow_auth_token"),
  );
  const [user, setUser] = useState<any | null>(null);

  const { data: me, isLoading } = api.auth.getMe.useQuery(
    ["me"],
    {},
    {
      queryKey: ["me"],
      enabled: !!token,
      retry: false,
    },
  );

  useEffect(() => {
    if (me?.status === 200) {
      setUser(me.body);
    } else if (me && me.status !== 200) {
      logout();
    }
  }, [me]);

  const login = (newToken: string) => {
    localStorage.setItem("flow_auth_token", newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem("flow_auth_token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

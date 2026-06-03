import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

import { z } from "zod";
import { UserSchema } from "@flow/contract";

interface AuthContextType {
  token: string | null;
  user: z.infer<typeof UserSchema> | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("flow_auth_token"),
  );
  const queryClient = useQueryClient();
  const {
    data: me,
    isLoading,
    refetch,
  } = api.auth.getMe.useQuery(
    ["me"],
    {},
    {
      queryKey: ["me"],
      enabled: !!token,
      retry: false,
    },
  );

  const user = me?.status === 200 ? me.body : null;

  const logout = useCallback(() => {
    localStorage.removeItem("flow_auth_token");
    setToken(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    if (me && me.status !== 200) {
      Promise.resolve().then(() => logout());
    }
  }, [me, logout]);

  const login = (newToken: string) => {
    localStorage.setItem("flow_auth_token", newToken);
    setToken(newToken);
  };

  const refresh = async () => {
    await refetch();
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
        refresh,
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

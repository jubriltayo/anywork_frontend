"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api/client";
import { AuthService } from "@/lib/services/auth";
import type { User } from "@/lib/types/api";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  authError: string | null;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  register: (
    email: string,
    password: string,
    role: "job_seeker" | "employer"
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  requireAuth: (redirectTo?: string) => boolean;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const authVersionRef = useRef(0);
  const isAuthenticatedRef = useRef(false);

  useEffect(() => {
    AuthService.clearLegacyAuthStorage();
    const version = authVersionRef.current;
    let active = true;

    AuthService.me()
      .then((response) => {
        if (!active || version !== authVersionRef.current) return;
        if (response.success && response.user) {
          isAuthenticatedRef.current = true;
          setUserState(response.user);
          setIsAuthenticated(true);
          setAuthError(null);
        } else {
          isAuthenticatedRef.current = false;
          setUserState(null);
          setIsAuthenticated(false);
          setAuthError(response.error ?? null);
        }
      })
      .finally(() => {
        if (active && version === authVersionRef.current) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    apiClient.setUnauthorizedHandler(() => {
      // Only treat 401s as an expired session when the user was signed in.
      // Public pages can make background requests that return 401 while logged out.
      if (!isAuthenticatedRef.current) return;
      authVersionRef.current += 1;
      isAuthenticatedRef.current = false;
      setUserState(null);
      setIsAuthenticated(false);
      setIsLoading(false);
      if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/login"
      ) {
        router.push("/login");
      }
    });
    return () => apiClient.setUnauthorizedHandler(null);
  }, [router]);

  const login = useCallback(async (email: string, password: string) => {
    authVersionRef.current += 1;
    setAuthError(null);
    try {
      const response = await AuthService.login({ email, password });

      if (response.success && response.user) {
        isAuthenticatedRef.current = true;
        setUserState(response.user);
        setIsAuthenticated(true);
        return { success: true };
      }

      return { success: false, error: response.error || "Login failed" };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Login failed",
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(
    async (
      email: string,
      password: string,
      role: "job_seeker" | "employer"
    ) => {
      authVersionRef.current += 1;
      setAuthError(null);
      try {
        const response = await AuthService.register({ email, password, role });

        if (response.success && response.user) {
          isAuthenticatedRef.current = true;
          setUserState(response.user);
          setIsAuthenticated(true);
          return { success: true };
        }

        return { success: false, error: response.error || "Registration failed" };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Registration failed",
        };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    authVersionRef.current += 1;
    try {
      await AuthService.logout();
    } finally {
      isAuthenticatedRef.current = false;
      setUserState(null);
      setIsAuthenticated(false);
      setAuthError(null);
      setIsLoading(false);
      router.push("/login");
    }
  }, [router]);

  const requireAuth = useCallback(
    (redirectTo = "/login") => {
      if (isLoading) return false;
      if (!isAuthenticated) {
        router.push(redirectTo);
        return false;
      }
      return true;
    },
    [isAuthenticated, isLoading, router]
  );

  const setUser = useCallback((nextUser: User) => {
    isAuthenticatedRef.current = true;
    setUserState(nextUser);
    setIsAuthenticated(true);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        authError,
        login,
        register,
        logout,
        requireAuth,
        setUser,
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

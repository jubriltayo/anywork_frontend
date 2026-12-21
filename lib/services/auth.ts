import { ApiError, apiClient } from "@/lib/api/client";
import type {
  BaseResponse,
  AuthResponse,
  User,
  LoginPayload,
  RegisterPayload,
} from "@/lib/types/api";

interface AuthServiceResponse {
  success: boolean;
  user?: User;
  error?: string;
}

// One-time cleanup for sessions left behind by the old localStorage token auth.
const LEGACY_AUTH_KEYS = ["accessToken", "refreshToken", "user"] as const;

export class AuthService {
  static clearLegacyAuthStorage(): void {
    if (typeof window === "undefined") return;
    for (const storage of [window.localStorage, window.sessionStorage]) {
      LEGACY_AUTH_KEYS.forEach((key) => storage.removeItem(key));
    }
  }

  static async register(
    payload: RegisterPayload
  ): Promise<AuthServiceResponse> {
    try {
      const response = await apiClient.post<BaseResponse<AuthResponse>>(
        "/auth/register/",
        payload
      );

      if (response.status === "success" && response.data?.user) {
        return {
          success: true,
          user: response.data.user,
        };
      }

      return {
        success: false,
        error: response.message || "Registration failed",
      };
    } catch (error: unknown) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Registration failed",
      };
    }
  }

  static async login(payload: LoginPayload): Promise<AuthServiceResponse> {
    try {
      const response = await apiClient.post<BaseResponse<AuthResponse>>(
        "/auth/login/",
        payload
      );

      if (response.status === "success" && response.data?.user) {
        return {
          success: true,
          user: response.data.user,
        };
      }

      return {
        success: false,
        error: response.message || "Login failed",
      };
    } catch (error: unknown) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Login failed",
      };
    }
  }

  static async googleAuth(code: string): Promise<AuthServiceResponse> {
    try {
      const response = await apiClient.post<BaseResponse<AuthResponse>>(
        "/auth/google/",
        { code }
      );

      if (response.status === "success" && response.data?.user) {
        return {
          success: true,
          user: response.data.user,
        };
      }

      return {
        success: false,
        error: response.message || "Google authentication failed",
      };
    } catch (error: unknown) {
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Google authentication failed",
      };
    }
  }

  static async me(): Promise<AuthServiceResponse> {
    try {
      const response = await apiClient.get<BaseResponse<AuthResponse>>(
        "/auth/me/"
      );

      if (response.status === "success" && response.data?.user) {
        return {
          success: true,
          user: response.data.user,
        };
      }

      return {
        success: false,
        error: response.message || "Unable to restore your session.",
      };
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 401) {
        return { success: false };
      }
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to restore your session.",
      };
    }
  }

  static async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout/");
    } catch {
      // The local auth state is cleared even if the server is unreachable.
    }
  }
}

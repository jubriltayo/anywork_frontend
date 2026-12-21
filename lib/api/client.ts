const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "/api"
).replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = 90_000;

function extractErrorMessage(data: unknown, status: number): string {
  if (!data) return `Something went wrong (${status})`;

  if (Array.isArray(data)) {
    return data.filter((d) => typeof d === "string").join(" ") || `Error ${status}`;
  }

  if (typeof data === "object" && data !== null) {
    const obj = data as Record<string, unknown>;
    if (typeof obj.detail === "string") return obj.detail;
    if (typeof obj.message === "string") return obj.message;
    const firstKey = Object.keys(obj)[0];
    if (firstKey) {
      const val = obj[firstKey];
      if (Array.isArray(val) && typeof val[0] === "string") return val[0];
      if (typeof val === "string") return val;
    }
  }

  return `Something went wrong (${status})`;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

class ApiClient {
  private unauthorizedHandler: (() => void) | null = null;

  setUnauthorizedHandler(handler: (() => void) | null): void {
    this.unauthorizedHandler = handler;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const isFormData = options.body instanceof FormData;
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS
    );

    const config: RequestInit = {
      ...options,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(!isFormData && { "Content-Type": "application/json" }),
        ...options.headers,
      },
      signal: controller.signal,
    };

    let response: Response;
    try {
      response = await fetch(url, config);
    } catch (error) {
      const isAbort =
        (error instanceof DOMException || error instanceof Error) &&
        error.name === "AbortError";
      if (isAbort) {
        throw new Error(
          "The server took too long to respond. Please try again."
        );
      }
      throw new Error(
        "We couldn't reach the server. Please check your connection and try again."
      );
    } finally {
      clearTimeout(timeoutId);
    }

    if (response.status === 401) {
      const path = endpoint.split("?")[0];
      const skipUnauthorizedHandler =
        path === "/auth/me/" ||
        path === "/auth/login/" ||
        path === "/auth/logout/";
      if (!skipUnauthorizedHandler) {
        this.unauthorizedHandler?.();
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new ApiError(
        extractErrorMessage(errorData, response.status),
        response.status
      );
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  async get<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
    let url = endpoint;

    if (params && Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams();

      Object.entries(params).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((item) =>
            searchParams.append(`${key}[]`, item.toString())
          );
        } else if (value !== undefined && value !== null) {
          searchParams.append(key, value.toString());
        }
      });

      url += `?${searchParams.toString()}`;
    }

    return this.request<T>(url);
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async patch<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }

  async upload<T>(endpoint: string, formData: FormData): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: formData,
    });
  }
}

export const apiClient = new ApiClient();

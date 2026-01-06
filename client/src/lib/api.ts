import { authClient } from "./auth-client";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

/**
 * Creates an authenticated fetch request with JWT token.
 * Similar to the Clerk implementation - gets a fresh token for each request.
 */
async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  // Get a fresh JWT token from Better Auth
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Failed to get authentication token");
  }

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${data.token}`);
  headers.set("Content-Type", "application/json");
  headers.set("SFLX-Auth-Method", "betterauth");
  return fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
}

/**
 * API client for making authenticated requests to the backend
 */
export const api = {
  /**
   * Generic GET request
   */
  async get<T>(endpoint: string): Promise<T> {
    const response = await fetchWithAuth(endpoint, { method: "GET" });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Generic POST request
   */
  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    const response = await fetchWithAuth(endpoint, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Example: Fetch user data from backend
   * This would hit your Symfony/backend service
   */
  async fetchBackendData(): Promise<{ message: string; user?: unknown }> {
    return this.get("/me");
  },
};

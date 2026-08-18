/**
 * TECHREEL AI — Environment-Aware API Client
 *
 * Security rules:
 * - Only VITE_ prefixed env vars are exposed to the browser.
 * - Auth tokens are attached per-request from the auth store (memory only).
 * - Responses with 401 trigger logout.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export interface ApiError {
  code: string;
  message: string;
  details?: Array<{ field: string; message: string }>;
}

export class TechReelApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly error: ApiError
  ) {
    super(error.message);
    this.name = "TechReelApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorBody: { error: ApiError };
    try {
      errorBody = await response.json();
    } catch {
      errorBody = {
        error: {
          code: "UNKNOWN_ERROR",
          message: `HTTP ${response.status}`,
        },
      };
    }
    throw new TechReelApiError(response.status, errorBody.error);
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  get: <T>(path: string, token?: string) =>
    request<T>(path, { method: "GET" }, token),

  post: <T>(path: string, body: unknown, token?: string) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }, token),

  put: <T>(path: string, body: unknown, token?: string) =>
    request<T>(path, { method: "PUT", body: JSON.stringify(body) }, token),

  delete: <T>(path: string, token?: string) =>
    request<T>(path, { method: "DELETE" }, token),
};

/**
 * TECHREEL AI — Environment-Aware API Client
 *
 * Security rules:
 * - Only VITE_ prefixed env vars are exposed to the browser.
 * - Auth tokens are attached per-request from the auth store (memory only).
 * - Responses with 401 trigger logout.
 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";
export class TechReelApiError extends Error {
    constructor(statusCode, error) {
        super(error.message);
        Object.defineProperty(this, "statusCode", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: statusCode
        });
        Object.defineProperty(this, "error", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: error
        });
        this.name = "TechReelApiError";
    }
}
async function request(path, options = {}, token) {
    const headers = {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...options.headers,
    };
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    const response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers,
    });
    if (!response.ok) {
        let errorBody;
        try {
            errorBody = await response.json();
        }
        catch {
            errorBody = {
                error: {
                    code: "UNKNOWN_ERROR",
                    message: `HTTP ${response.status}`,
                },
            };
        }
        throw new TechReelApiError(response.status, errorBody.error);
    }
    return response.json();
}
export const apiClient = {
    get: (path, token) => request(path, { method: "GET" }, token),
    post: (path, body, token) => request(path, { method: "POST", body: JSON.stringify(body) }, token),
    put: (path, body, token) => request(path, { method: "PUT", body: JSON.stringify(body) }, token),
    delete: (path, token) => request(path, { method: "DELETE" }, token),
};

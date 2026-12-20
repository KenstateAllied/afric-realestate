export const AUTH_TOKEN_KEY = "realestate-auth-token";

export const AUTH_API_BASE_URL = (
  process.env.NEXT_PUBLIC_AUTH_API_BASE_URL || "http://localhost:5000/api/auth"
).replace(/\/+$/, "");

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string): void {
  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

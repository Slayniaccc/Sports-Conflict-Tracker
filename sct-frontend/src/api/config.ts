import { isExpired } from "../lib/jwt";

export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

/** Fired on window when the server rejects our token. AuthProvider listens for it. */
export const AUTH_EXPIRED_EVENT = "auth:expired";

/** fetch() for our API: attaches the saved token if it's still valid, and announces when the server rejects it. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem("token");
  const usable = token !== null && !isExpired(token);

  const headers = new Headers(init.headers);
  if (usable) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (res.status === 401 && usable) {
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }
  return res;
}
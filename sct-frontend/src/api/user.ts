import { apiFetch } from "./config";

export interface User {
  id: number;
  email: string;
  is_Verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Me {
  id: number;
  email: string;
  favoriteTeamId: number; // 0 when no favourite is set
  favoriteTeamName: string;
}

export async function getMe(): Promise<Me> {
  const res = await apiFetch("/api/users/me");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Sets the signed-in user's favourite team. Pass null to clear it. */
export async function setFavoriteTeam(teamId: number | null): Promise<void> {
  const res = await apiFetch("/api/users/me/favorite-team", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}


export async function changePassword(currentPassword: string, newPassword: string): Promise<string> {
  const res = await apiFetch("/api/users/me/password", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? `HTTP ${res.status}`);
  }
    const { token }: { token: string } = await res.json();
  return token;
}

export async function deleteAccount(password: string): Promise<void> {
  const res = await apiFetch("/api/users/me", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? `HTTP ${res.status}`);
  }
}
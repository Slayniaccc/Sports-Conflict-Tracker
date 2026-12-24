import type { Team } from "../types/fixture";
import { apiFetch } from "./config";

export async function getTeams(): Promise<Team[]> {
  const res = await apiFetch("/api/teams");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
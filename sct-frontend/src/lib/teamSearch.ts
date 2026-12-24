import type { League, Team } from "../types/fixture";

/** Teams in one league whose name contains the search text (any case), sorted A–Z. */
export function filterTeams(teams: Team[], league: League, query: string): Team[] {
  const q = query.trim().toLowerCase();
  return teams
    .filter((t) => t.league === league && t.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));
}
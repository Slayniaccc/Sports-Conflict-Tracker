import type { League, ScoredFixture } from "../types/fixture";
export function makeFixture({
  id,
  kickoff,
  league = "NBA",
  home = "Home Team",
  away = "Away Team",
}: {
  id: number;
  kickoff: string;
  league?: League;
  home?: string;
  away?: string;
}): ScoredFixture {
  return {
    fixture: {
      id,
      homeTeam: { id: id * 10, name: home, league, externalId: String(id * 10) },
      awayTeam: { id: id * 10 + 1, name: away, league, externalId: String(id * 10 + 1) },
      kickoff,
      isPlayoffImplication: false,
    },
    score: 0,
    reasoning: "",
    factors: [],
  };
}
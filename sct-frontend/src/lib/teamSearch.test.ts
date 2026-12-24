import { describe, expect, it } from "vitest";
import type { Team } from "../types/fixture";
import { filterTeams } from "./teamSearch";

const team = (id: number, name: string, league: string): Team => ({ id, name, league, externalId: String(id) });

const teams = [
  team(1, "Los Angeles Lakers", "NBA"),
  team(2, "Boston Celtics", "NBA"),
  team(3, "LA Clippers", "NBA"),
  team(4, "Arsenal FC", "EPL"),
];

describe("filterTeams", () => {
  it("shows only the chosen league, sorted A–Z", () => {
    expect(filterTeams(teams, "NBA", "").map((t) => t.name)).toEqual([
      "Boston Celtics",
      "LA Clippers",
      "Los Angeles Lakers",
    ]);
  });

  it("matches anywhere in the name, ignoring case and surrounding spaces", () => {
    expect(filterTeams(teams, "NBA", "  LAKE ").map((t) => t.id)).toEqual([1]);
    expect(filterTeams(teams, "NBA", "la").map((t) => t.id)).toEqual([3, 1]);
  });

  it("never returns teams from another league", () => {
    expect(filterTeams(teams, "NBA", "arsenal")).toEqual([]);
  });
});
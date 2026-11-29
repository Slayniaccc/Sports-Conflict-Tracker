import { describe, expect, it } from "vitest";
import { matchupText, teamAbbr, teamShort } from "./teams";
import { makeFixture } from "../test/makeFixture";

describe("teamAbbr", () => {
  it("uses initials for three-word names", () => {
    expect(teamAbbr("Los Angeles Lakers")).toBe("LAL");
    expect(teamAbbr("New York Yankees")).toBe("NYY");
  });

  it("uses the first three letters for two-word names", () => {
    expect(teamAbbr("Boston Celtics")).toBe("BOS");
  });

  it("keeps a short prefix like LA and adds the next initial", () => {
    expect(teamAbbr("LA Clippers")).toBe("LAC");
  });

  it("ignores FC and uses overrides", () => {
    expect(teamAbbr("Arsenal FC")).toBe("ARS");
    expect(teamAbbr("Manchester City FC")).toBe("MCI");
  });
});

describe("teamShort", () => {
  it("uses the last word for US teams", () => {
    expect(teamShort("Los Angeles Lakers", "NBA")).toBe("Lakers");
  });

  it("keeps two-word Sox names", () => {
    expect(teamShort("Boston Red Sox", "MLB")).toBe("Red Sox");
  });

  it("keeps the full club name in the EPL, without FC or AFC", () => {
    expect(teamShort("Crystal Palace FC", "EPL")).toBe("Crystal Palace");
    expect(teamShort("AFC Bournemouth", "EPL")).toBe("Bournemouth");
  });

  it("uses overrides", () => {
    expect(teamShort("Tottenham Hotspur FC", "EPL")).toBe("Spurs");
  });
});

describe("matchupText", () => {
  const game = makeFixture({
    id: 1,
    kickoff: "2026-12-01T19:00:00Z",
    home: "Los Angeles Lakers",
    away: "Boston Celtics",
  });

  it("says vs when the team is at home", () => {
    expect(matchupText(10, game)).toMatch(/^vs Celtics · /);
  });

  it("says at when the team is away", () => {
    expect(matchupText(11, game)).toMatch(/^at Lakers · /);
  });
});

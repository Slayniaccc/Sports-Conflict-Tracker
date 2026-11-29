import { describe, expect, it } from "vitest";
import type { ScoredFixture } from "../types/fixture";
import { findClashes } from "./clashes";
import { makeFixture } from "../test/makeFixture";

/** The ids in a clash list, sorted so order doesn't matter. */
const ids = (list: ScoredFixture[] | undefined) =>
  (list ?? []).map((f) => f.fixture.id).sort((a, b) => a - b);

describe("findClashes", () => {
  it("links two overlapping games both ways", () => {
    const a = makeFixture({ id: 1, kickoff: "2026-12-01T19:00:00Z" });
    const b = makeFixture({ id: 2, kickoff: "2026-12-01T20:00:00Z" });
    const clashes = findClashes([a, b]);

    expect(ids(clashes.get(1))).toEqual([2]);
    expect(ids(clashes.get(2))).toEqual([1]);
  });

  it("finds nothing when games are far apart", () => {
    const a = makeFixture({ id: 1, kickoff: "2026-12-01T19:00:00Z" });
    const b = makeFixture({ id: 2, kickoff: "2026-12-01T22:00:00Z" });

    expect(findClashes([a, b]).size).toBe(0);
  });

  it("does not count a game starting exactly when the other ends", () => {
    // NBA games last 150 minutes: 19:00 + 150 min = 21:30
    const a = makeFixture({ id: 1, kickoff: "2026-12-01T19:00:00Z" });
    const atEnd = makeFixture({ id: 2, kickoff: "2026-12-01T21:30:00Z" });
    const justBefore = makeFixture({ id: 3, kickoff: "2026-12-01T21:29:00Z" });

    expect(findClashes([a, atEnd]).size).toBe(0);
    expect(ids(findClashes([a, justBefore]).get(1))).toEqual([3]);
  });

  it("uses each league's game length", () => {
    // EPL lasts 120 minutes, so 15:00 and 17:00 don't clash
    const epl1 = makeFixture({ id: 1, league: "EPL", kickoff: "2026-12-05T15:00:00Z" });
    const epl2 = makeFixture({ id: 2, league: "EPL", kickoff: "2026-12-05T17:00:00Z" });
    expect(findClashes([epl1, epl2]).size).toBe(0);

    // NFL lasts 210 minutes, so 18:00 and 21:20 (200 minutes later) do clash
    const nfl1 = makeFixture({ id: 3, league: "NFL", kickoff: "2026-12-06T18:00:00Z" });
    const nfl2 = makeFixture({ id: 4, league: "NFL", kickoff: "2026-12-06T21:20:00Z" });
    expect(ids(findClashes([nfl1, nfl2]).get(3))).toEqual([4]);
  });

  it("handles three overlapping games, in any input order", () => {
    const a = makeFixture({ id: 1, kickoff: "2026-12-01T19:00:00Z" });
    const b = makeFixture({ id: 2, kickoff: "2026-12-01T19:30:00Z" });
    const c = makeFixture({ id: 3, kickoff: "2026-12-01T20:00:00Z" });
    const clashes = findClashes([c, a, b]);

    expect(ids(clashes.get(1))).toEqual([2, 3]);
    expect(ids(clashes.get(2))).toEqual([1, 3]);
    expect(ids(clashes.get(3))).toEqual([1, 2]);
  });
});

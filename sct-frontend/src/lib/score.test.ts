import { describe, expect, it } from "vitest";
import { scoreTier } from "./score";

describe("scoreTier", () => {
  it("is low below 25", () => {
    expect(scoreTier(0)).toBe("low");
    expect(scoreTier(24)).toBe("low");
  });

  it("is mid from 25 to 39", () => {
    expect(scoreTier(25)).toBe("mid");
    expect(scoreTier(39)).toBe("mid");
  });

  it("is high from 40", () => {
    expect(scoreTier(40)).toBe("high");
    expect(scoreTier(95)).toBe("high");
  });
});

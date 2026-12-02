import { describe, expect, it } from "vitest";
import { safeNext } from "./redirect";

describe("safeNext", () => {
  it("allows paths inside the app", () => {
    expect(safeNext("/account")).toBe("/account");
    expect(safeNext("/teams/96?tab=upcoming")).toBe("/teams/96?tab=upcoming");
  });

  it("goes home when there is no destination", () => {
    expect(safeNext(null)).toBe("/");
    expect(safeNext("")).toBe("/");
  });

  it("blocks other sites", () => {
    expect(safeNext("https://evil.com")).toBe("/");
    expect(safeNext("//evil.com")).toBe("/");
    expect(safeNext("/\\evil.com")).toBe("/");
    expect(safeNext("account")).toBe("/");
  });
});
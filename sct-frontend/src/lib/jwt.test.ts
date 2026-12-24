import { describe, expect, it } from "vitest";
import { isExpired, tokenExpiry } from "./jwt";

/** Builds a fake JWT. The signature is never checked on the frontend. */
function makeToken(payload: object): string {
  const encode = (obj: object) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${encode({ alg: "HS256" })}.${encode(payload)}.signature`;
}

const EXP_SECONDS = 1_800_000_000;
const token = makeToken({ sub: "lakers@test.com", exp: EXP_SECONDS });

describe("tokenExpiry", () => {
  it("reads exp and converts seconds to milliseconds", () => {
    expect(tokenExpiry(token)).toBe(EXP_SECONDS * 1000);
  });

  it("returns null when there is no exp", () => {
    expect(tokenExpiry(makeToken({ sub: "x" }))).toBeNull();
  });

  it("returns null for garbage", () => {
    expect(tokenExpiry("not-a-token")).toBeNull();
    expect(tokenExpiry("a.b.c")).toBeNull();
  });
});

describe("isExpired", () => {
  it("is false just before expiry", () => {
    expect(isExpired(token, EXP_SECONDS * 1000 - 1)).toBe(false);
  });

  it("is true at and after expiry", () => {
    expect(isExpired(token, EXP_SECONDS * 1000)).toBe(true);
    expect(isExpired(token, EXP_SECONDS * 1000 + 1)).toBe(true);
  });

  it("treats unreadable tokens as expired", () => {
    expect(isExpired("not-a-token")).toBe(true);
  });
});

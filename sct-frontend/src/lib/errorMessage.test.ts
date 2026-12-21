import { describe, expect, it } from "vitest";
import { errorMessage } from "./errorMessage";

describe("errorMessage", () => {
  it("shows a message written by our server", () => {
    expect(errorMessage(new Error("Password is incorrect."), "Try again.")).toBe("Password is incorrect.");
  });

  it("hides bare status codes", () => {
    expect(errorMessage(new Error("HTTP 500"), "Try again.")).toBe("Try again.");
  });

  it("hides network failures, which fetch throws as a TypeError", () => {
    expect(errorMessage(new TypeError("Failed to fetch"), "Try again.")).toBe("Try again.");
  });

  it("copes with something that isn't an Error", () => {
    expect(errorMessage("oops", "Try again.")).toBe("Try again.");
  });
});
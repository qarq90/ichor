import { describe, expect, it } from "vitest";
import { defaultExpiry, isExpired, stockLevel } from "./expiry";

const collected = new Date("2026-11-01T10:00:00Z");

describe("defaultExpiry", () => {
  it.each([
    ["whole_blood", "2026-12-06T10:00:00.000Z"], // +35
    ["packed_rbc", "2026-12-13T10:00:00.000Z"], // +42
    ["platelets", "2026-11-06T10:00:00.000Z"], // +5
    ["ffp", "2027-11-01T10:00:00.000Z"], // +365
  ] as const)("%s expires at %s", (component, expected) => {
    expect(defaultExpiry(component, collected).toISOString()).toBe(expected);
  });
});

describe("isExpired", () => {
  it("treats the exact expiry instant as expired", () => {
    expect(isExpired(collected, collected)).toBe(true);
    expect(isExpired(new Date(collected.getTime() + 1), collected)).toBe(false);
  });
});

describe("stockLevel", () => {
  it.each([
    [0, "out"],
    [1, "low"],
    [4, "low"],
    [5, "ok"],
  ] as const)("%i units → %s", (n, level) => {
    expect(stockLevel(n)).toBe(level);
  });
});

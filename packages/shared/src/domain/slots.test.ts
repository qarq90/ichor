import { describe, expect, it } from "vitest";
import { bookableDates, generateSlots, istDate, istInstant, istTime, isOnSlotGrid, parseHm } from "./slots";

describe("IST helpers", () => {
  it("09:00 IST is 03:30 UTC", () => {
    expect(istInstant("2026-12-01", 9 * 60).toISOString()).toBe("2026-12-01T03:30:00.000Z");
  });

  it("reads the IST calendar date across the UTC midnight boundary", () => {
    // 20:00 UTC on 30 Nov is 01:30 IST on 1 Dec.
    expect(istDate(new Date("2026-11-30T20:00:00Z"))).toBe("2026-12-01");
    expect(istTime(new Date("2026-11-30T20:00:00Z"))).toBe("01:30");
  });

  it("parses HH:MM and HH:MM:SS", () => {
    expect(parseHm("09:30")).toBe(570);
    expect(parseHm("17:00:00")).toBe(1020);
    expect(() => parseHm("9am")).toThrow();
  });
});

describe("generateSlots", () => {
  it("makes 16 half-hour slots for 09:00–17:00, last one at 16:30", () => {
    const slots = generateSlots("2026-12-01", "09:00", "17:00");
    expect(slots).toHaveLength(16);
    expect(istTime(slots[0]!)).toBe("09:00");
    expect(istTime(slots.at(-1)!)).toBe("16:30");
  });

  it("drops a final partial slot", () => {
    expect(generateSlots("2026-12-01", "09:00", "10:45").map(istTime)).toEqual(["09:00", "09:30", "10:00"]);
  });
});

describe("isOnSlotGrid", () => {
  const at = (hm: string) => istInstant("2026-12-01", parseHm(hm));
  it.each([
    ["09:00", true],
    ["16:30", true],
    ["09:15", false],
    ["08:30", false],
    ["17:00", false],
  ])("%s → %s", (hm, ok) => {
    expect(isOnSlotGrid(at(hm), "09:00", "17:00")).toBe(ok);
  });

  it("rejects stray seconds", () => {
    expect(isOnSlotGrid(new Date(at("09:00").getTime() + 1000), "09:00", "17:00")).toBe(false);
  });
});

describe("bookableDates", () => {
  it("starts at today's IST date and spans the window", () => {
    const dates = bookableDates(new Date("2026-11-30T20:00:00Z"), 3); // already 1 Dec in IST
    expect(dates).toEqual(["2026-12-01", "2026-12-02", "2026-12-03"]);
  });
});

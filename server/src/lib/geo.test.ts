import { describe, expect, it } from "vitest";
import { approxKm, distanceKm } from "./geo";

describe("geo", () => {
  it("measures Pune → Mumbai at roughly 120 km", () => {
    const km = distanceKm({ latitude: 18.5204, longitude: 73.8567 }, { latitude: 19.076, longitude: 72.8777 });
    expect(km).toBeGreaterThan(115);
    expect(km).toBeLessThan(125);
  });

  it("is zero for the same point", () => {
    expect(distanceKm({ latitude: 18.5, longitude: 73.8 }, { latitude: 18.5, longitude: 73.8 })).toBe(0);
  });

  it("rounds to whole km with a 1 km floor", () => {
    expect(approxKm(0.2)).toBe(1);
    expect(approxKm(12.6)).toBe(13);
    expect(approxKm(null)).toBeNull();
  });
});

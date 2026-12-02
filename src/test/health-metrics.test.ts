import { describe, expect, it } from "vitest";

import { HEALTH_OBSERVATIONS, HEALTH_YEARS } from "@/data/health-observations";
import {
  formatIndicator,
  incidenceBand,
  incidencePer100k,
  summarizeYear,
} from "@/lib/health-metrics";

describe("health map metrics", () => {
  it("uses the selected 2024–2026 period across all 11 boundary areas", () => {
    expect(HEALTH_YEARS).toEqual([2024, 2025, 2026]);
    expect(HEALTH_OBSERVATIONS).toHaveLength(11);
    expect(new Set(HEALTH_OBSERVATIONS.map((area) => area.area)).size).toBe(11);
  });

  it("calculates incidence per 100,000 residents", () => {
    expect(incidencePer100k(28, 31_000)).toBe(90.32);
    expect(incidencePer100k(null, 31_000)).toBeNull();
    expect(incidencePer100k(28, null)).toBeNull();
  });

  it("formats indicators with at most two decimals and labels unavailable data", () => {
    expect(formatIndicator(166.091)).toBe("166,09");
    expect(formatIndicator(200)).toBe("200");
    expect(formatIndicator(null)).toBe("Belum tersedia");
  });

  it("uses visible class cutoffs for the legend", () => {
    expect(incidenceBand(null)).toBeNull();
    expect(incidenceBand(99.9)).toBe("low");
    expect(incidenceBand(100)).toBe("watch");
    expect(incidenceBand(150)).toBe("high");
    expect(incidenceBand(200)).toBe("priority");
  });

  it("keeps totals unavailable until every area's official values are entered", () => {
    expect(summarizeYear(HEALTH_OBSERVATIONS, 2024)).toEqual({
      cases: null,
      population: null,
      incidence: null,
      priorityAreas: null,
    });
    expect(HEALTH_OBSERVATIONS.every((area) => area.population === null)).toBe(true);
    expect(
      HEALTH_OBSERVATIONS.every((area) => HEALTH_YEARS.every((year) => area.cases[year] === null)),
    ).toBe(true);
  });
});

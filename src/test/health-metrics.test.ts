import { describe, expect, it } from "vitest";

import { HEALTH_OBSERVATIONS, HEALTH_YEARS } from "@/data/health-observations";
import {
  formatIndicator,
  incidenceBand,
  incidencePer100k,
  summarizeYear,
} from "@/lib/health-metrics";

describe("health map metrics", () => {
  it("uses the selected 2024–2026 period across all 11 areas", () => {
    expect(HEALTH_YEARS).toEqual([2024, 2025, 2026]);
    expect(HEALTH_OBSERVATIONS).toHaveLength(11);
    expect(new Set(HEALTH_OBSERVATIONS.map((area) => area.area)).size).toBe(11);
  });

  it("calculates incidence per 100,000 residents", () => {
    expect(incidencePer100k(28, 31_000)).toBe(90.32);
  });

  it("formats every displayed indicator with two decimal places", () => {
    expect(formatIndicator(166.091)).toBe("166,09");
    expect(formatIndicator(200)).toBe("200,00");
  });

  it("uses visible class cutoffs for the legend", () => {
    expect(incidenceBand(99.9)).toBe("low");
    expect(incidenceBand(100)).toBe("watch");
    expect(incidenceBand(150)).toBe("high");
    expect(incidenceBand(200)).toBe("priority");
  });

  it("summarizes the selected year from all area rows", () => {
    expect(summarizeYear(HEALTH_OBSERVATIONS, 2024)).toEqual({
      cases: 202,
      population: 121_620,
      incidence: 166.09,
      priorityAreas: 1,
    });
  });
});

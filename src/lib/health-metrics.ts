import type { HealthObservation, HealthYear } from "@/data/health-observations";

export type IncidenceBand = "low" | "watch" | "high" | "priority";

export function incidencePer100k(cases: number, population: number): number {
  if (population <= 0) return 0;
  return Math.round((cases / population) * 100_000 * 100) / 100;
}

export function formatIndicator(value: number): string {
  return value.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function incidenceBand(rate: number): IncidenceBand {
  if (rate >= 200) return "priority";
  if (rate >= 150) return "high";
  if (rate >= 100) return "watch";
  return "low";
}

export function summarizeYear(observations: HealthObservation[], year: HealthYear) {
  const totals = observations.reduce(
    (summary, observation) => ({
      cases: summary.cases + observation.cases[year],
      population: summary.population + observation.population,
    }),
    { cases: 0, population: 0 },
  );

  return {
    ...totals,
    incidence: incidencePer100k(totals.cases, totals.population),
    priorityAreas: observations.filter(
      (observation) =>
        incidenceBand(incidencePer100k(observation.cases[year], observation.population)) ===
        "priority",
    ).length,
  };
}

import type { HealthObservation, HealthYear } from "@/data/health-observations";

export type IncidenceBand = "low" | "watch" | "high" | "priority";

export function incidencePer100k(
  cases: number | null,
  population: number | null,
): number | null {
  if (cases === null || population === null || population <= 0) return null;
  return Math.round((cases / population) * 100_000 * 100) / 100;
}

export function formatIndicator(value: number | null): string {
  if (value === null) return "Belum tersedia";
  return value.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

export function incidenceBand(rate: number | null): IncidenceBand | null {
  if (rate === null) return null;
  if (rate >= 200) return "priority";
  if (rate >= 150) return "high";
  if (rate >= 100) return "watch";
  return "low";
}

export function summarizeYear(observations: HealthObservation[], year: HealthYear) {
  const allCasesAvailable =
    observations.length > 0 && observations.every((observation) => observation.cases[year] !== null);
  const allPopulationsAvailable =
    observations.length > 0 && observations.every((observation) => observation.population !== null);
  const cases = allCasesAvailable
    ? observations.reduce((total, observation) => total + (observation.cases[year] ?? 0), 0)
    : null;
  const population = allPopulationsAvailable
    ? observations.reduce((total, observation) => total + (observation.population ?? 0), 0)
    : null;
  const allIncidenceInputsAvailable = observations.length > 0 && observations.every(
    (observation) => observation.cases[year] !== null && observation.population !== null,
  );

  return {
    cases,
    population,
    incidence: incidencePer100k(cases, population),
    priorityAreas: allIncidenceInputsAvailable
      ? observations.filter(
          (observation) =>
            incidenceBand(incidencePer100k(observation.cases[year], observation.population)) ===
            "priority",
        ).length
      : null,
  };
}

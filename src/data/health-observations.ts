import healthData from "@/data/health-observations.json";

export const HEALTH_YEARS = [2024, 2025, 2026] as const;

export type HealthYear = (typeof HEALTH_YEARS)[number];

export type HealthObservation = {
  area: string;
  population: number | null;
  cases: Record<HealthYear, number | null>;
};

// Keep source records in JSON so official aggregate data can be replaced without editing map code.
export const HEALTH_OBSERVATIONS: HealthObservation[] = healthData.areas;
export const HEALTH_YEARS = [2024, 2025, 2026] as const;

export type HealthYear = (typeof HEALTH_YEARS)[number];

export type HealthObservation = {
  area: string;
  population: number;
  cases: Record<HealthYear, number>;
};

// All counts and populations below are fictional academic placeholders, not health-office data.
export const HEALTH_OBSERVATIONS: HealthObservation[] = [
  { area: "Pudakpayung", population: 16_720, cases: { 2024: 30, 2025: 38, 2026: 34 } },
  { area: "Gedawang", population: 7_820, cases: { 2024: 11, 2025: 15, 2026: 13 } },
  { area: "Jabungan", population: 4_320, cases: { 2024: 5, 2025: 8, 2026: 7 } },
  { area: "Padangsari", population: 8_640, cases: { 2024: 17, 2025: 19, 2026: 16 } },
  { area: "Banyumanik", population: 13_380, cases: { 2024: 28, 2025: 29, 2026: 31 } },
  { area: "Srondol Wetan", population: 14_810, cases: { 2024: 18, 2025: 34, 2026: 30 } },
  { area: "Pedalangan", population: 10_650, cases: { 2024: 16, 2025: 20, 2026: 18 } },
  { area: "Sumurboto", population: 7_220, cases: { 2024: 10, 2025: 16, 2026: 12 } },
  { area: "Srondol Kulon", population: 13_700, cases: { 2024: 21, 2025: 31, 2026: 28 } },
  { area: "Tinjomoyo", population: 11_860, cases: { 2024: 22, 2025: 28, 2026: 24 } },
  { area: "Ngesrep", population: 12_500, cases: { 2024: 24, 2025: 30, 2026: 27 } },
];

export type MonitoringSite = {
  id: string;
  label: string;
  area: string;
};

// Marker positions are generated from the associated polygon at display time.
export const SIMULATED_MONITORING_SITES: MonitoringSite[] = [
  { id: "site-01", label: "Titik pantau 01 · simulasi", area: "Pudakpayung" },
  { id: "site-02", label: "Titik pantau 02 · simulasi", area: "Gedawang" },
  { id: "site-03", label: "Titik pantau 03 · simulasi", area: "Banyumanik" },
  { id: "site-04", label: "Titik pantau 04 · simulasi", area: "Pedalangan" },
  { id: "site-05", label: "Titik pantau 05 · simulasi", area: "Srondol Kulon" },
  { id: "site-06", label: "Titik pantau 06 · simulasi", area: "Ngesrep" },
];

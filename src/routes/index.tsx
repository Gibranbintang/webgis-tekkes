import { lazy, Suspense, useMemo, useState } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { Activity, MapPin, ShieldAlert, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HEALTH_OBSERVATIONS, HEALTH_YEARS, type HealthYear } from "@/data/health-observations";
import { incidenceBand, incidencePer100k, summarizeYear } from "@/lib/health-metrics";

const HealthMap = lazy(() => import("@/components/HealthMap"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WebGIS Kesehatan — Pemantauan DBD Banyumanik" },
      {
        name: "description",
        content:
          "WebGIS akademik untuk pemantauan simulasi DBD per kelurahan di Kecamatan Banyumanik, Semarang, 2024–2026.",
      },
      { property: "og:title", content: "WebGIS Kesehatan — Pemantauan DBD Banyumanik" },
      {
        property: "og:description",
        content:
          "Peta interaktif, ringkasan, dan peringkat insidens DBD per kelurahan untuk 2024–2026.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function formatNumber(value: number, maximumFractionDigits = 0) {
  return value.toLocaleString("id-ID", { maximumFractionDigits });
}

function MapPlaceholder() {
  return (
    <div className="map-placeholder" role="status">
      <MapPin aria-hidden="true" />
      <span>Menyiapkan peta Banyumanik…</span>
    </div>
  );
}

function Index() {
  const [year, setYear] = useState<HealthYear>(2026);
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const summary = useMemo(() => summarizeYear(HEALTH_OBSERVATIONS, year), [year]);
  const rankedAreas = useMemo(
    () =>
      HEALTH_OBSERVATIONS.map((observation) => {
        const cases = observation.cases[year];
        const rate = incidencePer100k(cases, observation.population);
        return { ...observation, cases, rate, band: incidenceBand(rate) };
      }).sort((first, second) => second.rate - first.rate),
    [year],
  );

  return (
    <main className="app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <div className="brand-lockup" aria-label="WebGIS Kesehatan">
            <span className="brand-symbol">
              <Activity aria-hidden="true" />
            </span>
            <span className="brand-name">
              WEBGIS <b>KESEHATAN</b>
            </span>
          </div>
          <span className="demo-tag">
            <span className="demo-tag-dot" />
            DATA SIMULASI AKADEMIK
          </span>
        </div>
      </header>

      <div className="dashboard-content">
        <section className="page-intro" aria-labelledby="page-title">
          <div className="page-title-block">
            <p className="eyebrow">
              WEBGIS KESEHATAN <span>·</span> KOTA SEMARANG
            </p>
            <h1 id="page-title">Pemantauan DBD</h1>
            <p className="page-subtitle">
              Kecamatan Banyumanik <span>·</span> Data agregat per kelurahan
            </p>
          </div>
          <div className="year-filter">
            <span className="filter-label">TAHUN PENGAMATAN</span>
            <div className="year-buttons" role="group" aria-label="Pilih tahun pengamatan">
              {HEALTH_YEARS.map((option) => (
                <Button
                  key={option}
                  type="button"
                  size="sm"
                  variant={year === option ? "default" : "outline"}
                  aria-pressed={year === option}
                  onClick={() => {
                    setYear(option);
                    setSelectedArea(null);
                  }}
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>
        </section>

        <section className="metric-grid" aria-label={`Ringkasan data ${year}`}>
          <Card className="metric-card">
            <div className="metric-copy">
              <span className="metric-label">TOTAL KASUS DBD</span>
              <strong className="metric-value">{formatNumber(summary.cases)}</strong>
              <span className="metric-detail">kasus simulasi · {year}</span>
            </div>
            <span className="metric-icon metric-icon-teal">
              <Activity aria-hidden="true" />
            </span>
          </Card>
          <Card className="metric-card">
            <div className="metric-copy">
              <span className="metric-label">INSIDENS WILAYAH</span>
              <strong className="metric-value">
                {formatNumber(summary.incidence, 1)}
                <small>/100 rb</small>
              </strong>
              <span className="metric-detail">kasus per 100.000 penduduk</span>
            </div>
            <span className="metric-icon metric-icon-blue">
              <ShieldAlert aria-hidden="true" />
            </span>
          </Card>
          <Card className="metric-card">
            <div className="metric-copy">
              <span className="metric-label">PENDUDUK TERWAKILI</span>
              <strong className="metric-value">{formatNumber(summary.population)}</strong>
              <span className="metric-detail">estimasi agregat simulasi</span>
            </div>
            <span className="metric-icon metric-icon-yellow">
              <Users aria-hidden="true" />
            </span>
          </Card>
          <Card className="metric-card">
            <div className="metric-copy">
              <span className="metric-label">KELURAHAN PRIORITAS</span>
              <strong className="metric-value">
                {formatNumber(summary.priorityAreas)}
                <small>/11</small>
              </strong>
              <span className="metric-detail">insidens ≥ 200 / 100.000</span>
            </div>
            <span className="metric-icon metric-icon-coral">
              <MapPin aria-hidden="true" />
            </span>
          </Card>
        </section>

        <section className="analysis-layout" aria-label="Peta dan peringkat wilayah">
          <div className="map-panel">
            <div className="panel-heading">
              <div>
                <p className="section-kicker">SEBARAN KASUS</p>
                <h2>Insidens DBD per kelurahan</h2>
              </div>
              <span className="unit-chip">KASUS / 100.000 PENDUDUK</span>
            </div>
            <div className="map-stage">
              <ClientOnly fallback={<MapPlaceholder />}>
                <Suspense fallback={<MapPlaceholder />}>
                  <HealthMap
                    year={year}
                    selectedArea={selectedArea}
                    onAreaSelect={setSelectedArea}
                  />
                </Suspense>
              </ClientOnly>
              <div className="map-legend" aria-label="Legenda insidens DBD per 100.000 penduduk">
                <div className="legend-heading">
                  <span>Insidens / 100.000</span>
                  <span>{year}</span>
                </div>
                <ul>
                  <li>
                    <i className="legend-swatch band-low" />
                    <span>
                      0–99 <small>Rendah</small>
                    </span>
                  </li>
                  <li>
                    <i className="legend-swatch band-watch" />
                    <span>
                      100–149 <small>Waspada</small>
                    </span>
                  </li>
                  <li>
                    <i className="legend-swatch band-high" />
                    <span>
                      150–199 <small>Tinggi</small>
                    </span>
                  </li>
                  <li>
                    <i className="legend-swatch band-priority" />
                    <span>
                      ≥ 200 <small>Prioritas</small>
                    </span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="map-caption">
              <span>
                <i className="caption-dot caption-area" /> Batas kelurahan
              </span>
              <span>
                <i className="caption-dot caption-site" /> Titik pantau simulasi
              </span>
              <span className="map-year-caption">
                Tahun terpilih: <b>{year}</b>
              </span>
            </div>
          </div>

          <aside className="ranking-panel" aria-labelledby="ranking-title">
            <div className="ranking-heading">
              <div>
                <p className="section-kicker">PERBANDINGAN WILAYAH</p>
                <h2 id="ranking-title">Peringkat insidens</h2>
              </div>
              <span className="ranking-count">
                11 <small>kelurahan</small>
              </span>
            </div>
            <p className="ranking-description">Urut tertinggi · {year}</p>
            <div className="ranking-table-wrap">
              <table className="ranking-table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Kelurahan</th>
                    <th scope="col">/100 rb</th>
                  </tr>
                </thead>
                <tbody>
                  {rankedAreas.map((area, index) => (
                    <tr
                      key={area.area}
                      className={selectedArea === area.area ? "is-selected" : undefined}
                    >
                      <td className="rank-index">{String(index + 1).padStart(2, "0")}</td>
                      <td>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="ranking-area-button"
                          aria-label={`Tampilkan Kelurahan ${area.area} pada peta`}
                          aria-pressed={selectedArea === area.area}
                          onClick={() => setSelectedArea(area.area)}
                        >
                          <span className={`ranking-dot risk-${area.band}`} />
                          <span className="ranking-area-name">{area.area}</span>
                        </Button>
                      </td>
                      <td className="rate-cell">{formatNumber(area.rate, 1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="ranking-footer">
              <span className="ranking-footer-icon">
                <MapPin aria-hidden="true" />
              </span>
              <p>Tekan nama kelurahan untuk menyorot wilayah dan membuka ringkasannya di peta.</p>
            </div>
          </aside>
        </section>

        <footer className="data-note">
          <span className="note-symbol">
            <ShieldAlert aria-hidden="true" />
          </span>
          <p>
            <b>Catatan akademik.</b> Seluruh angka kasus, penduduk, dan titik pantau adalah data
            simulasi agregat—bukan data resmi atau individu pasien.
          </p>
          <a
            href="https://github.com/rahadiana/data-border-indonesia"
            target="_blank"
            rel="noreferrer"
          >
            Sumber batas wilayah <span aria-hidden="true">↗</span>
          </a>
        </footer>
      </div>
    </main>
  );
}

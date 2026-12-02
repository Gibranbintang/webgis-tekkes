import { lazy, Suspense, useMemo, useState } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { HEALTH_OBSERVATIONS, HEALTH_YEARS, type HealthYear } from "@/data/health-observations";
import { formatIndicator, incidencePer100k, summarizeYear } from "@/lib/health-metrics";

const HealthMap = lazy(() => import("@/components/HealthMap"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WebGIS Kesehatan — Pemantauan DBD Banyumanik" },
      {
        name: "description",
        content:
          "WebGIS pemantauan DBD per kelurahan di Kecamatan Banyumanik, Semarang, periode 2024–2026.",
      },
      { property: "og:title", content: "WebGIS Kesehatan — Pemantauan DBD Banyumanik" },
      {
        property: "og:description",
        content:
          "Peta batas wilayah dan ringkasan insidens DBD per kelurahan untuk periode 2024–2026.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function formatCount(value: number | null) {
  return value === null ? "Belum tersedia" : value.toLocaleString("id-ID");
}

function MapPlaceholder() {
  return (
    <div className="map-placeholder" role="status">
      Memuat peta Banyumanik…
    </div>
  );
}

function Index() {
  const [year, setYear] = useState<HealthYear>(2026);
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [showBoundaries, setShowBoundaries] = useState(true);
  const summary = useMemo(() => summarizeYear(HEALTH_OBSERVATIONS, year), [year]);
  const rankedAreas = useMemo(
    () =>
      HEALTH_OBSERVATIONS.map((observation) => ({
        ...observation,
        rate: incidencePer100k(observation.cases[year], observation.population),
      })).sort((first, second) => {
        if (first.rate === null) return second.rate === null ? 0 : 1;
        if (second.rate === null) return -1;
        return second.rate - first.rate;
      }),
    [year],
  );

  return (
    <main className="app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <span className="brand-name">WebGIS Kesehatan</span>
          <span className="header-location">Kota Semarang · Banyumanik</span>
        </div>
      </header>

      <div className="dashboard-content">
        <section className="page-intro" aria-labelledby="page-title">
          <div className="page-title-block">
            <p className="eyebrow">PEMANTAUAN KESEHATAN WILAYAH</p>
            <h1 id="page-title">Pemantauan DBD</h1>
            <p className="page-subtitle">
              Kecamatan Banyumanik <span>·</span> 2024–2026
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
                  className="year-button"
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
          <div className="metric-item">
            <span className="metric-label">TOTAL KASUS DBD</span>
            <strong className="metric-value">{formatCount(summary.cases)}</strong>
            <span className="metric-detail">kasus · {year}</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">PENDUDUK TERWAKILI</span>
            <strong className="metric-value">{formatCount(summary.population)}</strong>
            <span className="metric-detail">orang</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">INSIDENS WILAYAH</span>
            <strong className="metric-value">{formatIndicator(summary.incidence)}</strong>
            <span className="metric-detail">kasus per 100.000 penduduk</span>
          </div>
        </section>

        <section className="analysis-layout" aria-label="Peta dan data per kelurahan">
          <div className="map-panel">
            <div className="panel-heading">
              <div>
                <p className="section-kicker">SEBARAN WILAYAH</p>
                <h2>Insidens DBD per kelurahan</h2>
              </div>
              <span className="unit-label">KASUS / 100.000 PENDUDUK</span>
            </div>

            <div className="map-controls" aria-label="Kontrol layer peta">
              <span className="controls-label">LAYER</span>
              <div className="layer-option">
                <Switch
                  checked={showBoundaries}
                  onCheckedChange={(checked) => {
                    setShowBoundaries(checked);
                    if (!checked) setSelectedArea(null);
                  }}
                  aria-label="Tampilkan batas kelurahan"
                />
                <span>Batas kelurahan</span>
              </div>
              <div className="layer-option layer-option-disabled">
                <Switch checked={false} disabled aria-label="Lokasi fasilitas belum tersedia" />
                <span>
                  Lokasi fasilitas <small>Belum tersedia</small>
                </span>
              </div>
            </div>

            <p className="map-data-status" role="status">
              Data kasus dan penduduk belum tersedia; warna indikator belum dapat ditampilkan.
            </p>

            <div className="map-stage">
              <ClientOnly fallback={<MapPlaceholder />}>
                <Suspense fallback={<MapPlaceholder />}>
                  <HealthMap
                    year={year}
                    selectedArea={selectedArea}
                    showBoundaries={showBoundaries}
                    onAreaSelect={setSelectedArea}
                  />
                </Suspense>
              </ClientOnly>
            </div>

            <div className="map-details">
              <div className="legend-heading">
                <span>Kelas insidens</span>
                <span>per 100.000 penduduk</span>
              </div>
              <ul className="legend-list" aria-label="Legenda insidens DBD per 100.000 penduduk">
                <li>
                  <i className="legend-swatch band-low" />
                  <span>0–99,99 · Rendah</span>
                </li>
                <li>
                  <i className="legend-swatch band-watch" />
                  <span>100–149,99 · Waspada</span>
                </li>
                <li>
                  <i className="legend-swatch band-high" />
                  <span>150–199,99 · Tinggi</span>
                </li>
                <li>
                  <i className="legend-swatch band-priority" />
                  <span>≥ 200 · Prioritas</span>
                </li>
              </ul>
              <p className="legend-formula">
                Rumus insidens: (jumlah kasus ÷ jumlah penduduk) × 100.000. Nilai ditampilkan
                dengan maksimal 2 angka desimal.
              </p>
            </div>
          </div>

          <aside className="ranking-panel" aria-labelledby="ranking-title">
            <div className="ranking-heading">
              <div>
                <p className="section-kicker">DATA KELURAHAN</p>
                <h2 id="ranking-title">Peringkat insidens</h2>
              </div>
              <span className="ranking-count">{rankedAreas.length} kelurahan</span>
            </div>
            <p className="ranking-description">
              {summary.incidence === null
                ? `Tahun ${year} · belum dapat diurutkan tanpa data lengkap`
                : `Urut tertinggi · ${year}`}
            </p>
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
                      <td className="rank-index">{area.rate === null ? "—" : index + 1}</td>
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
                          <span className="ranking-area-name">{area.area}</span>
                        </Button>
                      </td>
                      <td className="rate-cell">{formatIndicator(area.rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="ranking-footer">
              Pilih nama kelurahan untuk melihat batas wilayah dan ringkasan indikatornya.
            </p>
          </aside>
        </section>

        <footer className="data-note">
          <p>
            <strong>Privasi data.</strong> Informasi kesehatan yang ditampilkan bersifat agregat
            tingkat wilayah dan tidak memuat identitas individu pasien.
          </p>
          <p>
            Data kasus dan penduduk belum diisi. Lokasi fasilitas kesehatan juga belum tersedia;
            peta hanya menampilkan batas administrasi.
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
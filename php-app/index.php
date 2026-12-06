<?php
declare(strict_types=1);

$dataPath = __DIR__ . '/data/dbd-kecamatan.json';
$rawData = file_get_contents($dataPath);
if ($rawData === false) {
    http_response_code(500);
    exit('Data DBD per kecamatan tidak dapat dibaca.');
}

$data = json_decode($rawData, true);
if (!is_array($data) || !isset($data['tahun'], $data['kota'], $data['kecamatan'])) {
    http_response_code(500);
    exit('Format data DBD per kecamatan tidak valid.');
}

$encodedData = json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
if ($encodedData === false) {
    http_response_code(500);
    exit('Data DBD tidak dapat disiapkan untuk halaman.');
}

function escapeHtml(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

$years = array_map('intval', $data['tahun']);
$defaultYear = 2025;
$city = $data['kota']['2025'] ?? null;
?>
<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="WebGIS DBD per Kecamatan Kota Semarang periode 2023–2025.">
    <title>WebGIS DBD per Kecamatan Kota Semarang 2023–2025</title>
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
    <link rel="stylesheet" href="assets/style.css">
</head>
<body>
<main class="app-shell">
    <header class="site-header">
        <div class="site-header-inner">
            <span class="brand-name">WebGIS Kesehatan Kota Semarang</span>
            <span class="header-location">DBD · 16 Kecamatan</span>
        </div>
    </header>

    <div class="dashboard-content">
        <section class="page-intro" aria-labelledby="page-title">
            <div class="page-title-block">
                <p class="eyebrow">PEMANTAUAN KESEHATAN WILAYAH</p>
                <h1 id="page-title">WebGIS DBD</h1>
                <p class="page-subtitle">Per Kecamatan Kota Semarang <span>·</span> 2023–2025</p>
            </div>
            <div class="year-filter">
                <span class="filter-label">TAHUN PENGAMATAN</span>
                <div class="year-buttons" role="group" aria-label="Pilih tahun pengamatan">
                    <?php foreach ($years as $year): ?>
                        <button class="year-button<?= $year === $defaultYear ? ' is-active' : '' ?>" type="button" data-year="<?= escapeHtml((string) $year) ?>" aria-pressed="<?= $year === $defaultYear ? 'true' : 'false' ?>"><?= escapeHtml((string) $year) ?></button>
                    <?php endforeach; ?>
                </div>
            </div>
        </section>

        <section class="metric-grid metric-grid-four" aria-label="Ringkasan Kota Semarang tahun 2025">
            <div class="metric-item">
                <span class="metric-label">TOTAL KASUS DBD</span>
                <strong class="metric-value" data-summary="cases"><?= $city ? number_format((int) $city['total_kasus'], 0, ',', '.') : '-' ?></strong>
                <span class="metric-detail">kasus · <span data-summary="year">2025</span></span>
            </div>
            <div class="metric-item">
                <span class="metric-label">MENINGGAL</span>
                <strong class="metric-value" data-summary="deaths"><?= $city ? number_format((int) $city['meninggal'], 0, ',', '.') : '-' ?></strong>
                <span class="metric-detail">kasus kematian</span>
            </div>
            <div class="metric-item">
                <span class="metric-label">PENDUDUK TERWAKILI</span>
                <strong class="metric-value" data-summary="population"><?= $city ? number_format((int) $city['penduduk_terwakili'], 0, ',', '.') : '-' ?></strong>
                <span class="metric-detail">orang</span>
            </div>
            <div class="metric-item">
                <span class="metric-label">INSIDENS KOTA</span>
                <strong class="metric-value" data-summary="rate"><?= $city ? number_format((float) $city['insidens'], 2, ',', '.') : '-' ?></strong>
                <span class="metric-detail">kasus per 100.000 penduduk</span>
            </div>
        </section>

        <section class="analysis-layout" aria-label="Peta dan data per kecamatan">
            <div class="map-panel">
                <div class="panel-heading">
                    <div>
                        <p class="section-kicker">SEBARAN WILAYAH</p>
                        <h2>Insidens DBD per kecamatan</h2>
                    </div>
                    <span class="unit-label">KASUS / 100.000 PENDUDUK</span>
                </div>

                <div class="map-controls" aria-label="Kontrol layer peta">
                    <span class="controls-label">LAYER</span>
                    <label class="layer-option">
                        <input id="boundaries-toggle" type="checkbox" checked>
                        <span>Batas kecamatan</span>
                    </label>
                </div>

                <p class="map-data-status" id="map-data-status" role="status">Memuat batas wilayah dan data DBD…</p>
                <div class="map-stage">
                    <div id="map" class="health-map" role="region" aria-label="Peta DBD per kecamatan Kota Semarang"></div>
                    <div id="map-message" class="map-message" role="status" hidden></div>
                </div>

                <div class="map-details">
                    <div class="legend-heading">
                        <span>Kelas insidens</span>
                        <span>per 100.000 penduduk</span>
                    </div>
                    <ul class="legend-list" aria-label="Legenda insidens DBD">
                        <li><i class="legend-swatch band-0"></i><span>0–5</span></li>
                        <li><i class="legend-swatch band-1"></i><span>&gt;5–10</span></li>
                        <li><i class="legend-swatch band-2"></i><span>&gt;10–15</span></li>
                        <li><i class="legend-swatch band-3"></i><span>&gt;15–20</span></li>
                        <li><i class="legend-swatch band-4"></i><span>&gt;20–30</span></li>
                        <li><i class="legend-swatch band-5"></i><span>&gt;30</span></li>
                        <li><i class="legend-swatch band-unavailable"></i><span>Tidak ada data</span></li>
                    </ul>
                    <p class="legend-formula">Insidens dihitung sebagai jumlah kasus dibagi penduduk terwakili dikali 100.000.</p>
                </div>
            </div>

            <aside class="ranking-panel" aria-labelledby="ranking-title">
                <div class="ranking-heading">
                    <div>
                        <p class="section-kicker">DATA KECAMATAN</p>
                        <h2 id="ranking-title">Peringkat insidens</h2>
                    </div>
                    <span class="ranking-count">16 kecamatan</span>
                </div>
                <p class="ranking-description" data-ranking-description>Urut menurut peringkat · 2025</p>
                <div class="ranking-table-wrap">
                    <table class="ranking-table" id="ranking-table">
                        <thead>
                        <tr>
                            <th scope="col"><button type="button" class="sort-button" data-sort="peringkat">#</button></th>
                            <th scope="col"><button type="button" class="sort-button" data-sort="nama">Kecamatan</button></th>
                            <th scope="col"><button type="button" class="sort-button" data-sort="insidens">/100 rb</button></th>
                        </tr>
                        </thead>
                        <tbody data-ranking-body></tbody>
                    </table>
                </div>
                <p class="ranking-footer">Pilih nama kecamatan untuk memusatkan peta dan melihat ringkasan indikatornya.</p>
            </aside>
        </section>

        <footer class="data-note">
            <p><strong>Catatan data.</strong> Untuk 2023–2024, insidens dihitung dari kasus dibagi penduduk dikali 100.000. Untuk 2025, insidens dan peringkat memakai angka resmi tabel 7.9; angka dapat berbeda sedikit dari hitungan murni.</p>
            <p>Insidens kota memakai angka lampiran tabel: 23,8 (2023), 19,0 (2024), dan 7,8 (2025). Narasi buku 2024 dan 2025 bertuliskan nilai insidens kota yang sedikit berbeda.</p>
            <p><strong>Privasi data.</strong> Informasi bersifat agregat tingkat kecamatan dan tidak memuat identitas individu pasien.</p>
        </footer>
    </div>
</main>
<script id="dbd-data" type="application/json"><?= $encodedData ?></script>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
<script src="assets/app.js" defer></script>
</body>
</html>

# Data WebGIS

- `health-observations.ts` berisi angka **simulasi agregat**, dikelompokkan per kelurahan untuk 2024–2026. Tidak ada data pasien atau alamat pribadi. Ganti nilai `population` dan `cases` pada berkas ini untuk memakai data penelitian yang sudah disetujui.
- `banyumanik-boundaries.geojson` berisi geometri administrasi kelurahan. Untuk mengganti wilayah, gunakan GeoJSON FeatureCollection dengan properti `TITLE` berisi nama kelurahan; sesuaikan nama pada `health-observations.ts` agar sama dengan nama pada GeoJSON.
- Titik pantau pada `SIMULATED_MONITORING_SITES` adalah titik ilustratif yang diletakkan pada tengah area terkait, bukan koordinat fasilitas kesehatan nyata.
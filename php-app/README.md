# WebGIS DBD per Kecamatan Kota Semarang 2023–2025

Aplikasi PHP native ini menampilkan choropleth insidens DBD untuk 16 kecamatan Kota Semarang pada tahun 2023, 2024, dan 2025.

## Menjalankan

```sh
php -S localhost:8000 -t php-app
```

Buka `http://localhost:8000`.

## Data

- `data/dbd-kecamatan.json` berisi ringkasan Kota Semarang dan data per kecamatan.
- `data/semarang-kecamatan.geojson` harus disediakan terpisah dan berisi Polygon/MultiPolygon 16 kecamatan Kota Semarang.
- Konstanta `DISTRICT_NAME_PROPERTY` di `assets/app.js` menentukan properti nama kecamatan pada GeoJSON. Nilai awalnya `KECAMATAN`; sesuaikan dengan properti file GeoJSON yang tersedia, misalnya `nama` atau `NAME_3`.
- Data lama dipindahkan ke `data/_arsip/`.

Peta menggunakan Leaflet dan akan menampilkan pesan jelas jika GeoJSON belum tersedia. Nilai kosong pada data ditampilkan sebagai `-`, bukan `0`. Aplikasi tidak mengarang koordinat atau mengisi nilai data yang tidak tersedia.

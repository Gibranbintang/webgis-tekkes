# Data WebGIS

- `health-observations.json` adalah sumber angka agregat per kelurahan untuk 2024–2026. Nilai `null` berarti **belum tersedia**; jangan menggantinya dengan perkiraan. Isi hanya dengan data resmi yang telah diverifikasi dan disetujui, tanpa data pasien atau alamat pribadi.
- Format tiap wilayah: `area` (nama kelurahan), `population` (jumlah penduduk atau `null`), dan `cases` (jumlah kasus per tahun atau `null`). Nama kelurahan harus sama dengan properti `TITLE` pada batas GeoJSON.
- `health-observations.ts` hanya menyediakan tipe dan penghubung ke JSON. Logika peta tidak bergantung pada format sumber sehingga data dapat dipindahkan ke JSON atau sumber PHP saat aplikasi disalin.
- `banyumanik-boundaries.geojson` menyimpan geometri administrasi yang bersumber dari [rahadiana/data-border-indonesia](https://github.com/rahadiana/data-border-indonesia). Batas wilayah dipisahkan dari angka kesehatan.
- Belum ada koordinat fasilitas kesehatan yang dimasukkan. Layer fasilitas tetap berstatus belum tersedia sampai koordinat resmi dan terverifikasi disediakan; jangan memakai titik tengah poligon sebagai pengganti.
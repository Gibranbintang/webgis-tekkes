# Webgis Tekkes

Buatkan aplikasi WebGIS kesehatan interaktif untuk tugas akademik dengan tema [PILIH SALAH SATU: Pemantauan DBD / Surveilans TB / Gizi Balita / Sanitasi / Akses Fasilitas Kesehatan] pada wilayah [NAMA WILAYAH, misal: Kecamatan di Kota Semarang] untuk periode 3 tahun ([TAHUN 1]-[TAHUN 3, misal: 2021-2023 atau 2023-2025]).

Ketentuan data dan privasi:

- Gunakan data agregat per wilayah (bukan data individu pasien, nama, NIK, atau alamat rumah).

- Jika data eksternal belum diunggah, gunakan data simulasi realistis per wilayah untuk 3 tahun sebagai placeholder awal dan buat struktur datanya mudah diganti/disesuaikan.

Fitur peta dan antarmuka yang harus ada:

1. Gunakan pustaka peta web interaktif (seperti Leaflet) dengan peta dasar yang bersih.

2. Minimal 2 layer yang bisa dinyalakan/matikan (layer control):

   - Layer 1 (Poligon): Peta tematik (choropleth) per wilayah berdasarkan indikator kesehatan.

   - Layer 2 (Titik): Lokasi fasilitas kesehatan (seperti Puskesmas/RS/Posyandu) atau titik pemantauan.

3. Filter interaktif:

   - Filter Tahun/Periode (3 tahun) agar warna peta, ringkasan angka, dan popup berubah sesuai tahun yang dipilih.

   - Opsional: filter nama wilayah atau pencarian cepat wilayah.

4. Popup saat poligon wilayah diklik: tampilkan nama wilayah, tahun terpilih, jumlah kasus/nilai indikator, jumlah penduduk/sasaran, dan hasil perhitungan indikator relatif (misalnya: Insidens per 100.000 penduduk = (jumlah kasus / jumlah penduduk) * 100.000, atau persentase sesuai tema).

5. Legenda peta yang jelas lengkap dengan rentang kelas warna dan satuannya.

6. Panel ringkasan (KPI cards) dan tabel peringkat wilayah sederhana berdasarkan indikator terpilih untuk membantu menentukan prioritas intervensi.

Gaya antarmuka:

- Bersih, fungsional, responsif di desktop maupun layar kecil, dan mudah dibaca tanpa elemen dekoratif berlebihan.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://webgis-tekkes.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/dfae6fe2-1218-4e0c-9f01-f584e981c92e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

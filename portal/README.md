# Portal UPTD Puskesmas Ile Bura — pratinjau v0.1

Aplikasi web responsif (PWA) sebagai fondasi **portal publik dan internal** UPTD Puskesmas Ile Bura, Kabupaten Flores Timur.

> **BELUM WEBSITE RESMI.** Tahap konsep/prototipe. Jangan mengiklankan sebagai kanal resmi, menerima data pasien, atau menganggap hasil medis sebagai diagnosis sebelum disetujui pimpinan dan diuji.

## Fitur yang sudah berfungsi

- Beranda responsif, navigasi dan berita edukasi awal.
- Profil Puskesmas, lima klaster ILP, pimpinan/dokter berdasarkan dokumen yang dimiliki (perlu validasi terkini).
- CKG dengan cakupan tujuh desa dan alur kegiatan. **Belum ada angka, jadwal atau foto kegiatan aktual yang diverifikasi.**
- Kalkulator IMT dewasa dan penjelasan tekanan darah yang dihitung hanya di browser; tidak ada penyimpanan/diagnosis otomatis.
- Tanya Kesehatan dasar berbasis kamus kata kunci dan panduan umum; **belum tersambung AI** dan tidak menyimpan pertanyaan.
- Editor artikel dan laporan CKG; foto dikompres di browser, pratinjau draf, simpan draf lokal, ekspor JSON.
- K3 Active Break tetap pada aplikasi yang sudah berjalan, ditautkan dari ruang pegawai.
- PWA dasar dan cache offline untuk berkas statis.

## Belum aktif (tahap server berikutnya)

- Login pegawai asli, multi-penulis daring dan penerbitan artikel setelah persetujuan editor.
- Database D1, penyimpanan foto R2, moderasi, statistik CKG aktual, dan audit trail.
- AI kesehatan terverifikasi, pengiriman ringkasan keluhan berdasarkan persetujuan, notifikasi admin.
- Domain/identitas resmi dan data layanan final.

**Jangan memasukkan data medis individual atau nomor identitas pasien ke dalam draf berita.**

## Jalankan di Ubuntu dengan terminal

```bash
cd ~/Proyek/K3-Active-Break
python3 -m http.server 8091
```

Buka `http://localhost:8091/portal/` setelah mengambil versi GitHub terbaru menggunakan Chromium atau Chrome. Bisa juga jalankan `npx serve . -l 8091` jika sudah punya paket `serve`.

## Publikasi GitHub Pages tanpa mengubah K3 Active Break

Untuk memasang bersama aplikasi K3 yang sudah ada, salin isi folder portal ke `portal/` pada repo `k3-active-break-ile-bura` kemudian `git add portal && git commit -m 'Tambah pratinjau portal Puskesmas' && git push origin main`. Akses melalui:

`https://arywelan320-hub.github.io/k3-active-break-ile-bura/portal/`

**Catatan**: berkas foto berada di `assets/tim-ile-bura.jpg`, yang harus ikut diunggah agar tampil. Versi preview GitHub memerlukan foto ini jika tidak tersedia.

## Sumber awal (masih memerlukan verifikasi resmi)

- SK Tim ILP Puskesmas Ile Bura (salinan 2024/2025 dalam arsip proyek).
- Laporan PKL dan data kepegawaian 2026 (73 pegawai pada laporan, 74 nama dalam K3).
- Informasi dokter gigi dari poster pelayanan yang disusun pada 2026.
- Data wilayah kerja dan penduduk dari bahan Minilokakarya 2025.

Tidak ada kunci API, kode akses pegawai, sandi admin, atau data pasien pada proyek ini.

## Fondasi server untuk tahap berikutnya

Folder `backend/` berisi `worker.mjs`, skema Cloudflare D1 (`schema.sql`), contoh konfigurasi dan panduan aktivasi. **Belum terpasang di Cloudflare**. Komponen ini memerlukan persetujuan pimpinan, akun petugas per pengguna, pemeriksaan keamanan, dan rahasia deployment.

Untuk membuka kode dari laptop Ubuntu setelah publikasi GitHub:

```bash
cd ~/Proyek/K3-Active-Break
git pull --ff-only origin main
python3 -m http.server 8091
# Buka http://localhost:8091/portal/
```

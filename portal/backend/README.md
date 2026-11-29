# Backend Cloudflare — rancangan yang belum dideploy

Folder ini menyiapkan **Cloudflare Worker + D1 + R2** untuk publikasi berita dan rekap CKG tanpa data pasien. Backend belum tersambung ke halaman pratinjau karena Cloudflare belum dibuatkan database, bucket, rahasia, dan akun petugas.

## Sebelum diterapkan

1. Dapatkan persetujuan pimpinan untuk penggunaan portal sebagai kanal resmi, penanggung jawab konten, dan SOP moderasi.
2. Buat database D1 `portal-ile-bura`, bucket R2 `portal-ile-bura-media` melalui Cloudflare dan simpan ID database.
3. Di folder ini, salin `wrangler.toml.example` menjadi `wrangler.toml`; isi `database_id` yang benar.
4. Di terminal Ubuntu yang sudah terautentikasi Wrangler:

```bash
npm install -g wrangler
wrangler login
wrangler d1 create portal-ile-bura
wrangler r2 bucket create portal-ile-bura-media
cp wrangler.toml.example wrangler.toml
# Edit database_id di wrangler.toml dari hasil perintah create.
wrangler d1 execute portal-ile-bura --remote --file=schema.sql
wrangler secret put JWT_SECRET
wrangler secret put BOOTSTRAP_TOKEN
wrangler deploy
```

**Jangan memasukkan token rahasia di GitHub atau di frontend.** Worker menolak permintaan jika rahasia belum dikonfigurasi.

5. Setelah deployment, lakukan bootstrap admin *sekali saja* lewat POST `/api/setup` dengan header `x-setup-token`, kata sandi minimal 14 karakter, lalu hapus/rotasi token bootstrap. Jangan pernah mengirim kredensial di grup WhatsApp.
6. Tambahkan login resmi di frontend setelah audit keamanan, pembatasan percobaan login, dan tata kelola akun per pegawai tersedia. **Kode login K3 tidak boleh dipakai ulang atau ditaruh ke kode publik.**

## Endpoint disiapkan

- `GET /api/status` status API
- `GET /api/articles` dan `GET /api/articles/:slug` berita yang telah disetujui
- `GET /api/ckg` data kegiatan CKG agregat yang telah disetujui
- `POST /api/auth/login`, `GET /api/me` untuk autentikasi pegawai
- `POST /api/users` hanya admin
- `POST /api/editor/articles`, `POST /api/editor/articles/:id/submit`, `POST /api/editor/articles/:id/publish`
- `POST /api/editor/ckg`, `POST /api/editor/ckg/:id/publish`
- `POST /api/editor/media` foto asli yang sudah dikompres (R2 privat)

## Batasan

- Ini adalah fondasi API. UI menulis dan login belum dihubungkan secara daring.
- Tambahkan rate limiting, uji otorisasi, pencatatan keamanan, rotasi token, pemulihan akun, prosedur hapus data, dan pemeriksaan media sebelum penggunaan produksi.
- Penyimpanan hasil Tanya Kesehatan dan data medis pribadi **sengaja tidak disediakan**. Memerlukan desain pengamanan/consent tersendiri.

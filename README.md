# AYO Indonesia — Progressive Web App (PWA)

Aplikasi web progresif (**mobile-first & desktop-responsive**) yang dibangun dari rancangan UI/UX Figma **AyoIndonesia-RSI** (19 Use Case / 8 Functional Requirement DPSI) dan terintegrasi dengan dataset lengkap `ayo_indonesia.sql`.

## Pembagian Peran (Roles)

Sesuai rancangan di Figma, aplikasi memiliki **2 sisi utama** (dengan sub-peran di sisi komunitas):

1. **Sisi Pemain & Komunitas (`M01`–`M22`)** — mobile-first dengan bottom nav di HP dan rail navigasi di desktop:
   - **Pemain** (contoh: *Dita Pramesti*): Cari venue (`M03`), pilih lapangan & slot single/multi-jam (`M04`), ringkasan & pembayaran QRIS/VA/E-Wallet/Saldo AYO (`M05`–`M06`), e-tiket (`M07`), aktivitas saya (`M08`), gabung Main Bareng (`M10`–`M11`), verifikasi identitas e-KTP/KYC (`M20`), lihat transparansi kas (`M21`).
   - **Host Mabar** (contoh: *Fajar Maulana*): Membuat, meninjau, dan menerbitkan aktivitas Main Bareng (`M12` → `M11`).
   - **Manajer / Pengurus Klub** (contoh: *Raka Putra*): Ubah profil & logo klub (`M09`), kelola tantangan sparring (`M13`), chat & papan taktik drag-and-drop (`M14`–`M15`), catat skor Gametime & Leaderboard (`M16`–`M17`), putar/unduh klip MatchCam (`M18`), kelola integritas roster turnamen (`M19`), dan ajukan pencairan kas bersama dengan PIN 6 digit (`M22`).
2. **Sisi Pengelola Venue / Admin (`D01`–`D06`)** — dashboard desktop AYO Venue Management (responsif dengan drawer di tablet/HP):
   - **Ringkasan KPI (`D01`)**: Booking hari ini, pemasukan berhasil, pemakaian slot, reservasi terdekat, daftar perlu tindak lanjut, serta perbandingan snapshot Sebelum/Sesudah bayar.
   - **Jadwal Lapangan (`D02`)**: Matriks slot per lapangan dengan aksi tutup/buka perawatan serta proteksi konflik untuk slot yang sudah dipesan.
   - **Booking & Pembayaran (`D03`) & Detail Booking (`D04`)**: Pencarian & multi-filter, tabel transaksi, kontak pemesan tersamarkan, riwayat status, dan konfirmasi pembayaran.
   - **Venue & Lapangan (`D05`)**: Ubah profil venue, tambah/ubah lapangan, validasi tarif > Rp0, dan unggah foto katalog.
   - **Analisis Transaksi (`D06`)**: 6 kartu visualisasi data dinamis dengan drill-down ke tabel transaksi.

## Menjalankan Secara Lokal

Tidak memerlukan build step maupun `npm install`. Jalankan server statis apa saja di direktori proyek:

```powershell
python -m http.server 8080
```

Lalu buka `http://localhost:8080` — aplikasi langsung membuka halaman **Masuk / Daftar** (bisa daftar akun baru sebagai Pemain atau Pengelola Venue, atau masuk menggunakan akun yang sudah tersedia):

- **Pemain**: `dita.pramesti@contoh.id` (kata sandi min. 6 karakter, mis. `ayo2026`)
- **Host Mabar**: `fajar.maulana@contoh.id`
- **Manajer Klub**: `raka.putra@contoh.id`
- **Pengelola Venue (Admin)**: `budi.santoso@ayo.co.id`
- Seluruh 50 akun email dari `ayo_indonesia.sql` juga bisa digunakan untuk login.

## Deploy Gratis (Vercel / Netlify)

- **Netlify Drop**: Tarik langsung seluruh folder proyek ke https://app.netlify.com/drop (file `netlify.toml` sudah tersedia).
- **Vercel / Netlify via GitHub**: Push repo ini ke GitHub, lalu hubungkan di Vercel atau Netlify — tanpa perlu build command (`vercel.json` & `netlify.toml` sudah siap).

## Menghubungkan ke Supabase (Tahap Lanjutan)

Saat ini seluruh data `ayo_indonesia.sql` sudah berjalan penuh secara offline-first via `localStorage`. Bila ingin menghubungkan database cloud **Supabase** (gratis):
1. Buka **Supabase Dashboard → SQL Editor**, jalankan isi file `supabase/schema.sql`.
2. Tambahkan `window.AYO_SUPABASE_CONFIG = { url: '...', anonKey: '...' };` sebelum `js/app.js` di `index.html`.

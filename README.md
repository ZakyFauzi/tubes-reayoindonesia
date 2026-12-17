<p align="center">
  <img src="./assets/icons/ayo-logo.svg" alt="AYO Indonesia Logo" width="128" height="68" />
</p>

<h1 align="center">AYO Indonesia — Progressive Web App (PWA)</h1>

<p align="center">
  Platform web progresif (<strong>mobile-first &amp; desktop-responsive</strong>) untuk booking lapangan olahraga, aktivitas komunitas (Main Bareng, Klub, Sparring, Papan Taktik, Kas Bersama, Turnamen), serta dashboard operasional <strong>AYO Venue Management</strong>.
</p>

<p align="center">
  <a href="https://tubes-reayoindonesia.vercel.app"><strong>🚀 Live Demo (Vercel)</strong></a>
  ·
  <a href="https://www.figma.com/design/SovRuwH8u6CWcF356sP4yw/AyoIndonesia-RSI"><strong>🎨 Rancangan UI/UX Figma</strong></a>
  ·
  <a href="./supabase/schema.sql"><strong>🗄️ Skema Supabase SQL</strong></a>
</p>

<p align="center">
  <img alt="PWA Ready" src="https://img.shields.io/badge/PWA-Installable%20%26%20Offline-9E0620?style=flat-square" />
  <img alt="Architecture" src="https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20ES%20Modules-25282B?style=flat-square" />
  <img alt="Coverage" src="https://img.shields.io/badge/DPSI-19%20Use%20Cases%20%7C%208%20FR-14603D?style=flat-square" />
  <img alt="Deploy" src="https://img.shields.io/badge/Deploy-Vercel%20%2F%20Netlify-000000?style=flat-square" />
</p>

---

## Ringkasan Proyek

Aplikasi ini dikembangkan sebagai implementasi sistem informasi berbasis web (**Progressive Web App**) untuk studi kasus **AYO Indonesia** pada mata kuliah **Rekayasa Sistem Informasi (RSI)**. Seluruh antarmuka, token desain, dan alur interaksi diturunkan langsung dari rancangan Figma (`AyoIndonesia-RSI`) serta diintegrasikan dengan dataset relasional lengkap dari [`ayo_indonesia.sql`](./ayo_indonesia.sql).

### Keunggulan Utama
- **Instalable PWA & Offline-First** — Dilengkapi `manifest.webmanifest`, ikon aplikasi resmi AYO Indonesia (`any` & `maskable`), dan Service Worker (`sw.js`) dengan strategi caching offline.
- **Responsif di Semua Perangkat** — Tata letak *mobile-first* dengan navigasi bawah pada ponsel dan beradaptasi otomatis menjadi *sidebar rail* & grid multi-kolom pada tablet/desktop.
- **Autentikasi & Proteksi Rute Berbasis Peran** — Pintu masuk melalui halaman **Masuk / Daftar** dengan *route guard* yang memisahkan ruang kerja **Pemain & Komunitas** dan **Pengelola Venue (Admin)**.
- **Sinkronisasi Data Lintas Peran** — Transaksi booking, pembayaran, penutupan slot perawatan, perubahan tarif, verifikasi identitas (KYC), hingga mutasi kas tersinkron secara *real-time* dalam satu *reactive store*.
- **Analitik Prediktif & Decision Support (DSS)** — Dilengkapi *prediction engine* berbasis Regresi Linear Sederhana (OLS), probabilitas okupansi jam sibuk, estimasi risiko *drop-off* transaksi, indikator slot cepat penuh, dan proyeksi kecukupan kas komunitas.
- **Zero-Build Deployment** — Dibangun dengan ES Modules murni tanpa dependensi bundler sehingga ringan (~730 KB), cepat dimuat, dan siap deploy instan ke Vercel maupun Netlify.

---

## Pembagian Peran & Pemetaan Fitur (19 UC / 8 FR)

### 1. Sisi Pemain, Host & Komunitas (`M01`–`M22`)

| Layar | Modul / Fitur | Pemetaan DPSI | Keterangan |
| :--- | :--- | :--- | :--- |
| `M01` | **Masuk & Daftar** | `UC-01` | Login email/nomor HP, registrasi akun Pemain atau Pengelola Venue, validasi input & reset sandi |
| `M02` | **Beranda** | — | Pemilihan kota, pintasan layanan utama, agenda klub, rekomendasi venue & banner instalasi PWA |
| `M03` | **Cari Venue** | `UC-03`, `FR-01` | Pencarian venue Bandung & Cimahi, filter cabang olahraga (7 cabor), batas harga, dan status buka |
| `M04` | **Detail Venue & Slot** | `UC-03`, `UC-04`, `FR-02`, `FR-03` | Pilih lapangan, tanggal, dan slot jam WIB (*single* & *multi-slot*), proteksi bentrok, serta **prediksi jam cepat penuh** berbasis pola historis |
| `M05`–`M07` | **Ringkasan, Pembayaran & E-Tiket** | `UC-04`, `UC-06`, `FR-03`, `FR-04` | Penguncian slot 15 menit, kanal QRIS / Virtual Account / E-Wallet / Saldo AYO, dan E-Tiket QR |
| `M08` | **Aktivitas Saya** | `FR-05` | Daftar booking aktif & riwayat, lanjutan pembayaran tertunda, mabar diikuti, serta akses Gametime & MatchCam |
| `M09` | **Klub & Anggota** | `UC-02`, `UC-19` | Profil klub (*Cendana FC*), daftar anggota beserta peran (Manajer/Host/Pemain), ubah profil & unggah logo |
| `M10`–`M12` | **Main Bareng (Pemain & Host)** | `UC-07`, `UC-08` | Pencarian sesi mabar, gabung + bayar iuran (`M06-IURAN`), serta formulir **Host** untuk membuat & menerbitkan mabar |
| `M13`–`M14` | **Tantangan Sparring & Chat** | `UC-09`, `UC-10` | Tab tantangan masuk/terkirim, terima/tolak/ajukan sparring baru, dan ruang percakapan tim |
| `M15` | **Papan Taktik Digital** | `UC-11` | Papan lapangan interaktif *drag-and-drop* (mouse & sentuh), simpan koordinat formasi, dan bagikan ke chat |
| `M16`–`M18` | **Gametime, Leaderboard & MatchCam** | `UC-12`, `UC-13`, `UC-18` | Pencatatan skor & statistik pemain, pembaruan klasemen otomatis, serta pemutar & unduhan klip highlight |
| `M19`–`M20` | **Turnamen, Roster & Verifikasi e-KTP** | `UC-14`, `UC-15` | Verifikasi identitas 16 digit NIK dengan deteksi duplikasi, status kelayakan roster, dan penguncian roster |
| `M21`–`M22` | **Kas Bersama & Pencairan Dana** | `UC-16`, `UC-17` | Transparansi mutasi masuk/keluar, **prediksi kecukupan kas & proyeksi akhir bulan**, serta pencairan kas oleh pengurus dengan validasi saldo & PIN 6 digit |

### 2. Sisi Pengelola Venue / Admin (`D01`–`D06`)

| Layar | Modul / Fitur | Pemetaan DPSI | Keterangan |
| :--- | :--- | :--- | :--- |
| `D01` | **Ringkasan Venue** | `FR-07` | Kartu KPI (*Booking hari ini*, *Pemasukan berhasil*, *Pemakaian slot*), reservasi terdekat, dan tindak lanjut pembayaran |
| `D02` | **Jadwal Lapangan** | `UC-05`, `FR-06` | Matriks ketersediaan per lapangan × jam WIB, tutup/buka slot perawatan, dan proteksi konflik pada slot *Dipesan* |
| `D03`–`D04` | **Booking, Pembayaran & Detail** | `FR-07`, `FR-08` | Pencarian & multi-filter transaksi, kontak pemesan tersamarkan, riwayat status (*timeline*), dan konfirmasi lunas |
| `D05` | **Venue & Lapangan** | `UC-05`, `UC-19`, `FR-06` | Pengelolaan data master 21 venue & 39 lapangan, tambah lapangan baru, validasi tarif (`> Rp0`), dan unggah foto katalog |
| `D06` | **Analisis Transaksi & Prediksi (DSS)** | `FR-08` | 6 visualisasi historis + **prediksi pemasukan & booking bulan depan (Regresi Linear OLS)**, **prediksi jam sibuk (WIB)**, **risiko *drop-off* & omzet berisiko**, serta modal audit metode & rumus |

---

## Sistem Desain (Figma Tokens)

Seluruh komponen UI mengikuti token desain dari halaman `01 Fondasi & Komponen`:

| Token | Nilai | Penggunaan |
| :--- | :--- | :--- |
| `Merek/Utama` | `#9E0620` | Warna utama brand AYO, tombol primer, header pengelola, ikon aktif |
| `Teks/Utama` | `#25282B` | Judul, isi utama, nilai KPI |
| `Teks/Sekunder` | `#62686F` | Subjudul, metadata, label sekunder |
| `Permukaan/Putih` & `Kanvas` | `#FFFFFF` / `#F7F8FA` | Kartu, modal, latar halaman |
| `Garis/Default` | `#E8E8E8` | Border kartu, pemisah baris, input default |
| `Status/Berhasil` | `#14603D` (`#EAF5EF`) | Lunas, Berhasil, Terverifikasi, Buka |
| `Status/Menunggu` | `#805000` (`#FFF4DF`) | Menunggu pembayaran, Terkunci sementara |
| `Status/Gagal` | `#A32032` (`#FDEEEF`) | Ditolak, Kedaluwarsa, Validasi error |
| **Tipografi & Dimensi** | `Rubik` (400–700) | Radius `8px`/`12px`, tinggi tombol `44px`, tinggi input `48px`, fokus `2px` |

---

## Dataset & Struktur Direktori

Dataset aplikasi dimuat dari [`ayo_indonesia.sql`](./ayo_indonesia.sql) ke [`js/data/sqlSeed.js`](./js/data/sqlSeed.js) mencakup **12 tabel relasional** (`users` 50+ akun, `venue` 21 lokasi Bandung & Cimahi, `lapangan` 39 unit, `booking`, `jadwalslot`, `pembayaran`, `kas_komunitas`, `mutasi_kas`, `formasi_taktik`, `turnamen`, `roster_turnamen`, dan `verifikasi_identitas`).

```text
tubes-reayoindonesia/
├── index.html                  # Shell utama PWA & font Rubik
├── manifest.webmanifest        # Konfigurasi instalasi PWA & shortcuts
├── sw.js                       # Service Worker offline-first
├── vercel.json                 # Konfigurasi header PWA untuk Vercel
├── netlify.toml                # Konfigurasi header & redirect Netlify
├── ayo_indonesia.sql           # Dump SQL sumber (MariaDB/MySQL)
├── supabase/
│   └── schema.sql              # Skema PostgreSQL & RLS siap pakai untuk Supabase
├── assets/
│   ├── icons/                  # Logo resmi AYO SVG, ikon navigasi & ikon PWA PNG
│   └── images/                 # Foto venue, logo klub & avatar pemain
├── css/
│   ├── tokens.css              # Design tokens, warna & skala tipografi
│   ├── components.css          # Button, Input, Badge, Chip, Slot, Modal, Toast
│   ├── layout.css              # Layout responsif Auth, Pemain & Admin Dashboard
│   └── screens.css             # Tabel, Matriks Jadwal, Papan Taktik, Grafik, MatchCam
└── js/
    ├── config.js               # Konfigurasi URL & Publishable/Anon Key Supabase
    ├── app.js                  # Hash SPA Router, Route Guards, SW & cloud sync
    ├── components/ui.js        # Helper komponen UI, QR SVG & shell navigasi
    ├── data/
    │   ├── sqlSeed.js          # Dataset terekstrak dari ayo_indonesia.sql
    │   ├── store.js            # Reactive state store (Supabase sync + localStorage fallback)
    │   ├── predictionEngine.js # Engine prediksi DSS (OLS, jam sibuk, risiko drop-off, kas)
    │   └── supabaseAdapter.js  # Adapter REST dua arah untuk 20 tabel Supabase PostgreSQL
    └── views/
        ├── player/             # auth.js, home.js, venues.js, booking.js, club.js, match.js, governance.js
        └── admin/              # shell.js, dashboard.js, schedule.js, bookings.js, venue.js, analytics.js
```

---

## Akun Uji Coba

Gunakan halaman **Masuk** (kata sandi bebas minimal 6 karakter, mis. `ayo2026`) atau buat akun baru langsung melalui tab **Daftar**:

| Peran | Nama | Email | Akses Utama |
| :--- | :--- | :--- | :--- |
| **Pemain** | Dita Pramesti | `dita.pramesti@contoh.id` | Booking lapangan, pembayaran, mabar, KYC e-KTP, kas (baca) |
| **Host Mabar** | Fajar Maulana | `fajar.maulana@contoh.id` | Seluruh fitur pemain + buat/terbitkan aktivitas mabar & kas |
| **Manajer Klub** | Raka Putra | `raka.putra@contoh.id` | Profil klub, sparring, papan taktik, kunci roster turnamen, pencairan kas |
| **Pengelola Venue (Admin)** | Budi Santoso | `budi.santoso@ayo.co.id` | Dashboard `D01`–`D06` (KPI, matriks jadwal, transaksi, master venue, analisis) |

> Seluruh 50 alamat email pengguna yang terdapat pada [`ayo_indonesia.sql`](./ayo_indonesia.sql) juga aktif dan dapat digunakan untuk login.

---

## Menjalankan Secara Lokal

Tidak memerlukan instalasi `node_modules` atau proses *build*. Cukup jalankan server HTTP statis di direktori proyek:

```bash
# Menggunakan Python 3
python -m http.server 8080
```

Buka **`http://127.0.0.1:8080`** di browser desktop atau perangkat mobile.

---

## Deployment & Instalasi PWA

### Deploy ke Vercel / Netlify (Gratis)
1. Hubungkan repository GitHub ini ke [Vercel](https://vercel.com/new) atau [Netlify](https://app.netlify.com/start).
2. Pilih **Framework Preset: `Other`** dan biarkan **Build Command** serta **Output Directory** kosong (berkas [`vercel.json`](./vercel.json) dan [`netlify.toml`](./netlify.toml) sudah dikonfigurasi).
3. Klik **Deploy** — aplikasi langsung live dengan HTTPS aktif.

### Memasang sebagai Aplikasi (PWA)
- **Android (Chrome)**: Buka URL live → ketuk **Pasang Aplikasi / Install app** pada banner atau menu browser.
- **iOS (Safari)**: Buka URL live → tombol **Share** → **Add to Home Screen**.
- **Desktop (Chrome / Edge)**: Klik ikon **Install** di sisi kanan *address bar*.

---

## Integrasi Database Supabase (PostgreSQL)

Aplikasi mendukung **sinkronisasi dua arah (baca & tulis lintas perangkat)** ke **Supabase PostgreSQL** dengan *fallback* otomatis ke `localStorage` saat offline atau sebelum dikonfigurasi.

1. Buat project gratis di [Supabase](https://supabase.com) (disarankan region **Southeast Asia / Singapore**).
2. Buka **SQL Editor → New query**, jalankan seluruh isi berkas [`supabase/schema.sql`](./supabase/schema.sql) untuk membuat **20 tabel relasional**, kebijakan RLS, dan data awal lengkap.
3. Buka **Project Settings → API / API Keys**, salin **Project URL** dan **Publishable key** (`sb_publishable_...`) atau **anon public key** (`eyJ...`), lalu isi pada [`js/config.js`](./js/config.js):
   ```js
   window.AYO_SUPABASE_CONFIG = {
     url: 'https://PROJECT-ID.supabase.co',
     anonKey: 'sb_publishable_xxxxxxxxxxxx',
   };
   ```
   > **Catatan keamanan:** Jangan pernah memasukkan `secret` / `service_role` key pada berkas frontend.
4. Modul [`js/data/supabaseAdapter.js`](./js/data/supabaseAdapter.js) dan [`js/data/store.js`](./js/data/store.js) akan otomatis menyinkronkan data dari dan ke Supabase di seluruh perangkat.

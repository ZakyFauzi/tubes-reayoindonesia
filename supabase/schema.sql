-- ============================================================================
-- AYO Indonesia PWA — Complete Supabase (PostgreSQL) Schema + Seed Data
-- Menggabungkan seluruh 12 tabel dari ayo_indonesia.sql + fitur komunitas Figma
--
-- CARA PAKAI:
-- 1. Buka Supabase Dashboard -> SQL Editor -> New query
-- 2. Copy-paste seluruh isi file ini -> klik Run (Ctrl + Enter)
-- ============================================================================

-- 1. USERS
CREATE TABLE IF NOT EXISTS public.users (
  user_id INT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  nomor_hp VARCHAR(25),
  avatar TEXT DEFAULT '',
  account_type VARCHAR(20) NOT NULL DEFAULT 'player',
  club_role VARCHAR(30) NOT NULL DEFAULT 'Pemain',
  saldo_ayo NUMERIC(12, 2) NOT NULL DEFAULT 150000.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. VENUE
CREATE TABLE IF NOT EXISTS public.venue (
  venue_id INT PRIMARY KEY,
  nama_venue VARCHAR(120) NOT NULL,
  lokasi VARCHAR(255),
  kota VARCHAR(60) DEFAULT 'Bandung',
  jam_operasional VARCHAR(50),
  jam_buka VARCHAR(10) DEFAULT '07:00',
  jam_tutup VARCHAR(10) DEFAULT '22:00',
  rating NUMERIC(2, 1) DEFAULT 4.8,
  ulasan INT DEFAULT 50,
  fasilitas JSONB NOT NULL DEFAULT '["Parkir","Toilet"]'::jsonb,
  status_buka BOOLEAN NOT NULL DEFAULT TRUE,
  foto TEXT DEFAULT 'assets/images/arena-cendana.png'
);

-- 3. LAPANGAN
CREATE TABLE IF NOT EXISTS public.lapangan (
  lapangan_id INT PRIMARY KEY,
  venue_id INT NOT NULL REFERENCES public.venue(venue_id) ON DELETE CASCADE,
  nama_lapangan VARCHAR(120) NOT NULL,
  jenis_olahraga VARCHAR(50) NOT NULL DEFAULT 'Futsal',
  tarif_per_jam NUMERIC(12, 2) NOT NULL CHECK (tarif_per_jam > 0)
);

-- 4. BOOKING
CREATE TABLE IF NOT EXISTS public.booking (
  booking_id INT PRIMARY KEY,
  kode_booking VARCHAR(32) UNIQUE NOT NULL,
  user_id INT NOT NULL REFERENCES public.users(user_id),
  pemesan_nama VARCHAR(100) NOT NULL,
  pemesan_hp VARCHAR(25),
  pemesan_email VARCHAR(100),
  venue_id INT NOT NULL REFERENCES public.venue(venue_id),
  lapangan_id INT NOT NULL REFERENCES public.lapangan(lapangan_id),
  tgl_transaksi TEXT NOT NULL,
  status_booking VARCHAR(25) NOT NULL DEFAULT 'Menunggu',
  riwayat JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 5. JADWALSLOT
CREATE TABLE IF NOT EXISTS public.jadwalslot (
  slot_id INT PRIMARY KEY,
  lapangan_id INT NOT NULL REFERENCES public.lapangan(lapangan_id) ON DELETE CASCADE,
  booking_id INT REFERENCES public.booking(booking_id) ON DELETE SET NULL,
  tanggal DATE NOT NULL,
  jam_mulai VARCHAR(10) NOT NULL,
  jam_selesai VARCHAR(10) NOT NULL,
  status VARCHAR(25) NOT NULL DEFAULT 'Tersedia',
  alasan VARCHAR(255)
);

-- 6. PEMBAYARAN
CREATE TABLE IF NOT EXISTS public.pembayaran (
  pembayaran_id INT PRIMARY KEY,
  booking_id INT NOT NULL UNIQUE REFERENCES public.booking(booking_id) ON DELETE CASCADE,
  metode_bayar VARCHAR(40),
  jumlah_bayar NUMERIC(12, 2) NOT NULL,
  status_bayar VARCHAR(25) NOT NULL DEFAULT 'Menunggu'
);

-- 7. KAS KOMUNITAS
CREATE TABLE IF NOT EXISTS public.kas_komunitas (
  kas_id INT PRIMARY KEY,
  host_user_id INT NOT NULL REFERENCES public.users(user_id),
  nama_komunitas VARCHAR(120) NOT NULL,
  saldo_awal NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  total_saldo NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  rencana_sewa TEXT DEFAULT ''
);

-- 8. MUTASI KAS
CREATE TABLE IF NOT EXISTS public.mutasi_kas (
  mutasi_id INT PRIMARY KEY,
  kas_id INT NOT NULL REFERENCES public.kas_komunitas(kas_id) ON DELETE CASCADE,
  aktor_user_id INT NOT NULL REFERENCES public.users(user_id),
  aktor_nama VARCHAR(120),
  jenis_mutasi VARCHAR(20) NOT NULL CHECK (jenis_mutasi IN ('Masuk', 'Keluar')),
  nominal NUMERIC(12, 2) NOT NULL CHECK (nominal > 0),
  judul VARCHAR(160),
  keterangan_tujuan VARCHAR(255) NOT NULL,
  rekening VARCHAR(120),
  tgl_mutasi VARCHAR(60) NOT NULL
);

-- 9. FORMASI TAKTIK
CREATE TABLE IF NOT EXISTS public.formasi_taktik (
  formasi_id INT PRIMARY KEY,
  pembuat_user_id INT NOT NULL REFERENCES public.users(user_id),
  nama_formasi VARCHAR(120) NOT NULL,
  skema VARCHAR(30) DEFAULT '1-2-1',
  tim VARCHAR(100) DEFAULT 'Cendana FC',
  data_koordinat_json JSONB NOT NULL,
  file_gambar_url VARCHAR(255),
  tgl_dibuat TEXT NOT NULL
);

-- 10. TURNAMEN
CREATE TABLE IF NOT EXISTS public.turnamen (
  turnamen_id INT PRIMARY KEY,
  nama_turnamen VARCHAR(120) NOT NULL,
  batas_pendaftaran TEXT NOT NULL,
  batas_label VARCHAR(60),
  status_turnamen VARCHAR(30) NOT NULL DEFAULT 'Buka Pendaftaran',
  nama_tim VARCHAR(100) DEFAULT 'Cendana FC',
  roster_submitted BOOLEAN NOT NULL DEFAULT FALSE,
  roster_locked BOOLEAN NOT NULL DEFAULT FALSE,
  terakhir_diubah VARCHAR(120)
);

-- 11. ROSTER TURNAMEN
CREATE TABLE IF NOT EXISTS public.roster_turnamen (
  roster_id INT PRIMARY KEY,
  turnamen_id INT NOT NULL REFERENCES public.turnamen(turnamen_id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES public.users(user_id),
  nama_pemain VARCHAR(100) NOT NULL,
  nama_tim VARCHAR(100) NOT NULL,
  status_roster VARCHAR(25) NOT NULL DEFAULT 'Aktif',
  terakhir_diubah_oleh INT NOT NULL REFERENCES public.users(user_id),
  waktu_perubahan TEXT NOT NULL
);

-- 12. VERIFIKASI IDENTITAS (KYC)
CREATE TABLE IF NOT EXISTS public.verifikasi_identitas (
  verifikasi_id INT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE REFERENCES public.users(user_id),
  nik VARCHAR(16) NOT NULL DEFAULT '',
  foto_ktp_url VARCHAR(255) NOT NULL DEFAULT '',
  status_verifikasi VARCHAR(30) NOT NULL DEFAULT 'Belum verifikasi',
  tgl_verifikasi TEXT
);

-- 13. EXTENDED COMMUNITY TABLES (Klub, Mabar, Sparring, Chat, Gametime, Leaderboard, MatchCam)
CREATE TABLE IF NOT EXISTS public.klub (
  club_id INT PRIMARY KEY,
  nama_klub VARCHAR(100) NOT NULL,
  kota VARCHAR(60) NOT NULL DEFAULT 'Bandung',
  olahraga VARCHAR(40) NOT NULL DEFAULT 'Futsal',
  tahun_berdiri INT NOT NULL DEFAULT 2023,
  logo TEXT DEFAULT 'assets/images/logo-cendana-fc.png',
  deskripsi TEXT DEFAULT '',
  anggota JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS public.mabar (
  mabar_id INT PRIMARY KEY,
  judul VARCHAR(140) NOT NULL,
  olahraga VARCHAR(40) NOT NULL,
  venue_id INT NOT NULL REFERENCES public.venue(venue_id),
  nama_venue VARCHAR(120) NOT NULL,
  lapangan_nama VARCHAR(120) NOT NULL,
  tanggal DATE NOT NULL,
  jam_mulai VARCHAR(10) NOT NULL,
  jam_selesai VARCHAR(10) NOT NULL,
  tingkat VARCHAR(60) DEFAULT 'Semua tingkat kemampuan',
  host_user_id INT NOT NULL REFERENCES public.users(user_id),
  host_nama VARCHAR(100) NOT NULL,
  kuota INT NOT NULL CHECK (kuota > 1),
  iuran NUMERIC(12, 2) NOT NULL CHECK (iuran > 0),
  peserta JSONB NOT NULL DEFAULT '[]'::jsonb,
  foto TEXT DEFAULT 'assets/images/arena-cendana.png'
);

CREATE TABLE IF NOT EXISTS public.sparring (
  sparring_id INT PRIMARY KEY,
  arah VARCHAR(20) NOT NULL,
  lawan VARCHAR(100) NOT NULL,
  pengirim VARCHAR(100) NOT NULL,
  tanggal DATE NOT NULL,
  waktu VARCHAR(30) NOT NULL,
  venue VARCHAR(120) NOT NULL,
  catatan TEXT DEFAULT '',
  status VARCHAR(30) NOT NULL DEFAULT 'Menunggu respons'
);

CREATE TABLE IF NOT EXISTS public.chat_pertandingan (
  chat_id INT PRIMARY KEY,
  sparring_id INT NOT NULL DEFAULT 1,
  pengirim VARCHAR(120) NOT NULL,
  is_mine BOOLEAN NOT NULL DEFAULT TRUE,
  waktu VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'Terkirim',
  teks TEXT NOT NULL,
  tactic_card JSONB
);

CREATE TABLE IF NOT EXISTS public.gametime_match (
  match_id INT PRIMARY KEY,
  tim_a VARCHAR(100) NOT NULL,
  tim_b VARCHAR(100) NOT NULL,
  tanggal VARCHAR(40) NOT NULL,
  jenis VARCHAR(60) NOT NULL,
  skor_a INT NOT NULL DEFAULT 0,
  skor_b INT NOT NULL DEFAULT 0,
  gol_dita INT NOT NULL DEFAULT 0,
  assist_dita INT NOT NULL DEFAULT 0,
  kartu_kuning INT NOT NULL DEFAULT 0,
  confirmed BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.leaderboard_tim (
  tim VARCHAR(100) PRIMARY KEY,
  main INT NOT NULL DEFAULT 0,
  menang INT NOT NULL DEFAULT 0,
  seri INT NOT NULL DEFAULT 0,
  kalah INT NOT NULL DEFAULT 0,
  poin INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.leaderboard_pemain (
  nama VARCHAR(100) PRIMARY KEY,
  tim VARCHAR(100) NOT NULL,
  main INT NOT NULL DEFAULT 0,
  gol INT NOT NULL DEFAULT 0,
  assist INT NOT NULL DEFAULT 0,
  rating NUMERIC(3, 1) NOT NULL DEFAULT 7.5
);

CREATE TABLE IF NOT EXISTS public.matchcam_klip (
  clip_id INT PRIMARY KEY,
  judul VARCHAR(140) NOT NULL,
  sub VARCHAR(140) NOT NULL,
  durasi VARCHAR(20) NOT NULL,
  durasi_detik INT NOT NULL DEFAULT 30,
  pertandingan VARCHAR(140) NOT NULL,
  thumb TEXT DEFAULT 'assets/images/arena-cendana.png',
  downloaded BOOLEAN NOT NULL DEFAULT FALSE
);

-- ============================================================================
-- INDEXES FOR FAST QUERIES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_lapangan_venue ON public.lapangan(venue_id);
CREATE INDEX IF NOT EXISTS idx_booking_venue ON public.booking(venue_id);
CREATE INDEX IF NOT EXISTS idx_booking_user ON public.booking(user_id);
CREATE INDEX IF NOT EXISTS idx_jadwalslot_lookup ON public.jadwalslot(lapangan_id, tanggal);
CREATE INDEX IF NOT EXISTS idx_mutasi_kas ON public.mutasi_kas(kas_id);
CREATE INDEX IF NOT EXISTS idx_roster_turnamen ON public.roster_turnamen(turnamen_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Untuk proyek PWA tugas kuliah dengan custom login, izinkan operasi dari anon key.
-- (Untuk produksi komersial, aktifkan Supabase Auth dan perketat USING/WITH CHECK.)
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'users','venue','lapangan','booking','jadwalslot','pembayaran',
    'kas_komunitas','mutasi_kas','formasi_taktik','turnamen','roster_turnamen',
    'verifikasi_identitas','klub','mabar','sparring','chat_pertandingan',
    'gametime_match','leaderboard_tim','leaderboard_pemain','matchcam_klip'
  ]
  LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO anon, authenticated;', tbl);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "pwa_allow_all" ON public.%I;', tbl);
    EXECUTE format('CREATE POLICY "pwa_allow_all" ON public.%I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);', tbl);
  END LOOP;
END $$;

-- ============================================================================
-- SEED DATA (ayo_indonesia.sql + Skenario Figma Arena Cendana & Cendana FC)
-- ============================================================================

INSERT INTO public.users (user_id, nama, email, nomor_hp, avatar, account_type, club_role, saldo_ayo) VALUES
(101, 'Dita Pramesti', 'dita.pramesti@contoh.id', '081234567421', 'assets/images/avatar-dita.png', 'player', 'Pemain', 50000),
(102, 'Raka Putra', 'raka.putra@contoh.id', '081298765432', 'assets/images/avatar-raka.png', 'player', 'Manajer', 85000),
(103, 'Fajar Maulana', 'fajar.maulana@contoh.id', '081277665544', 'assets/images/avatar-fajar.png', 'player', 'Host', 120000),
(104, 'Budi Santoso', 'budi.santoso@ayo.co.id', '081122334455', '', 'admin', 'Pengelola Venue', 250000),
(1, 'Raka Pratama', 'raka.pratama01@mail.com', '081234567801', '', 'player', 'Pemain', 150000),
(2, 'Nadia Kusuma', 'nadia.kusuma02@mail.com', '081234567802', '', 'player', 'Pemain', 150000),
(3, 'Bagas Wijaya', 'bagas.wijaya03@mail.com', '081234567803', '', 'player', 'Pemain', 150000),
(4, 'Salsa Maharani', 'salsa.maharani04@mail.com', '081234567804', '', 'player', 'Pemain', 150000),
(5, 'Fajar Nugroho', 'fajar.nugroho05@mail.com', '081234567805', '', 'player', 'Pemain', 150000),
(6, 'Aulia Ramadhani', 'aulia.ramadhani06@mail.com', '081234567806', '', 'player', 'Pemain', 150000),
(7, 'Dimas Saputra', 'dimas.saputra07@mail.com', '081234567807', '', 'player', 'Pemain', 150000),
(8, 'Tari Anggraini', 'tari.anggraini08@mail.com', '081234567808', '', 'player', 'Pemain', 150000),
(9, 'Hendra Gunawan', 'hendra.gunawan09@mail.com', '081234567809', '', 'player', 'Pemain', 150000),
(10, 'Citra Permata', 'citra.permata10@mail.com', '081234567810', '', 'player', 'Pemain', 150000),
(11, 'Yoga Santoso', 'yoga.santoso11@mail.com', '081234567811', '', 'player', 'Pemain', 150000),
(12, 'Dina Kartika', 'dina.kartika12@mail.com', '081234567812', '', 'player', 'Pemain', 150000),
(13, 'Reza Pahlevi', 'reza.pahlevi13@mail.com', '081234567813', '', 'player', 'Pemain', 150000),
(14, 'Mutiara Putri', 'mutiara.putri14@mail.com', '081234567814', '', 'player', 'Pemain', 150000),
(15, 'Arif Hidayat', 'arif.hidayat15@mail.com', '081234567815', '', 'player', 'Pemain', 150000),
(16, 'Sinta Dewi', 'sinta.dewi16@mail.com', '081234567816', '', 'player', 'Pemain', 150000),
(17, 'Bima Mahendra', 'bima.mahendra17@mail.com', '081234567817', '', 'player', 'Pemain', 150000),
(18, 'Kirana Larasati', 'kirana.larasati18@mail.com', '081234567818', '', 'player', 'Pemain', 150000),
(19, 'Rizky Firmansyah', 'rizky.firmansyah19@mail.com', '081234567819', '', 'player', 'Pemain', 150000),
(20, 'Anisa Wulandari', 'anisa.wulandari20@mail.com', '081234567820', '', 'player', 'Pemain', 150000),
(21, 'Galih Setiawan', 'galih.setiawan21@mail.com', '081234567821', '', 'player', 'Pemain', 150000),
(22, 'Nabila Zahra', 'nabila.zahra22@mail.com', '081234567822', '', 'player', 'Pemain', 150000),
(23, 'Taufik Rahman', 'taufik.rahman23@mail.com', '081234567823', '', 'player', 'Pemain', 150000),
(24, 'Vina Oktaviani', 'vina.oktaviani24@mail.com', '081234567824', '', 'player', 'Pemain', 150000),
(25, 'Bayu Aditya', 'bayu.aditya25@mail.com', '081234567825', '', 'player', 'Pemain', 150000),
(26, 'Lestari Susanti', 'lestari.susanti26@mail.com', '081234567826', '', 'player', 'Pemain', 150000),
(27, 'Ilham Maulana', 'ilham.maulana27@mail.com', '081234567827', '', 'player', 'Pemain', 150000),
(28, 'Maya Safitri', 'maya.safitri28@mail.com', '081234567828', '', 'player', 'Pemain', 150000),
(29, 'Eko Prasetyo', 'eko.prasetyo29@mail.com', '081234567829', '', 'player', 'Pemain', 150000),
(30, 'Putri Amelia', 'putri.amelia30@mail.com', '081234567830', '', 'player', 'Pemain', 150000),
(31, 'Hafiz Alfarizi', 'hafiz.alfarizi31@mail.com', '081234567831', '', 'player', 'Pemain', 150000),
(32, 'Dewi Anggraeni', 'dewi.anggraeni32@mail.com', '081234567832', '', 'player', 'Pemain', 150000),
(33, 'Satria Permana', 'satria.permana33@mail.com', '081234567833', '', 'player', 'Pemain', 150000),
(34, 'Rina Marlina', 'rina.marlina34@mail.com', '081234567834', '', 'player', 'Pemain', 150000),
(35, 'Fikri Haikal', 'fikri.haikal35@mail.com', '081234567835', '', 'player', 'Pemain', 150000),
(36, 'Salma Salsabila', 'salma.salsabila36@mail.com', '081234567836', '', 'player', 'Pemain', 150000),
(37, 'Daffa Hakim', 'daffa.hakim37@mail.com', '081234567837', '', 'player', 'Pemain', 150000),
(38, 'Novianti Sari', 'novianti.sari38@mail.com', '081234567838', '', 'player', 'Pemain', 150000),
(39, 'Gilang Ramadhan', 'gilang.ramadhan39@mail.com', '081234567839', '', 'player', 'Pemain', 150000),
(40, 'Yuniar Cahyani', 'yuniar.cahyani40@mail.com', '081234567840', '', 'player', 'Pemain', 150000),
(41, 'Aldiansyah Putra', 'aldiansyah.putra41@mail.com', '081234567841', '', 'player', 'Pemain', 150000),
(42, 'Kamelia Azzahra', 'kamelia.azzahra42@mail.com', '081234567842', '', 'player', 'Pemain', 150000),
(43, 'Wahyu Hermawan', 'wahyu.hermawan43@mail.com', '081234567843', '', 'player', 'Pemain', 150000),
(44, 'Intan Permatasari', 'intan.permatasari44@mail.com', '081234567844', '', 'player', 'Pemain', 150000),
(45, 'Kevin Kurniawan', 'kevin.kurniawan45@mail.com', '081234567845', '', 'player', 'Pemain', 150000),
(46, 'Melani Putri', 'melani.putri46@mail.com', '081234567846', '', 'player', 'Pemain', 150000),
(47, 'Rendi Gunardi', 'rendi.gunardi47@mail.com', '081234567847', '', 'player', 'Pemain', 150000),
(48, 'Shifa Fauziah', 'shifa.fauziah48@mail.com', '081234567848', '', 'player', 'Pemain', 150000),
(49, 'Zaki Fadillah', 'zaki.fadillah49@mail.com', '081234567849', '', 'player', 'Pemain', 150000),
(50, 'Amira Khairunnisa', 'amira.khairunnisa50@mail.com', '081234567850', '', 'player', 'Pemain', 150000)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.venue (venue_id, nama_venue, lokasi, kota, jam_operasional, jam_buka, jam_tutup, rating, ulasan, fasilitas, status_buka, foto) VALUES
(0, 'Arena Cendana Bandung', 'Jl. Cendana No. 18, Cicendo, Bandung', 'Bandung', '12:00 - 22:00', '12:00', '22:00', 4.9, 128, '["Rumput sintetis", "Parkir", "Toilet", "Kantin"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(1, 'Gor Futsal Merdeka Bandung', 'Jl. Merdeka No. 45, Bandung', 'Bandung', '06:00 - 23:00', '06:00', '23:00', 4.6, 42, '["Vinyl Pro", "Parkir Luas", "Toilet", "Mushola"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(2, 'Arena Badminton Siliwangi', 'Jl. Lombok No. 18, Bandung', 'Bandung', '07:00 - 22:00', '07:00', '22:00', 4.7, 51, '["Karpet BWF", "Kantin", "Toilet", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(3, 'Lapangan Basket Cihampelas Sport', 'Jl. Cihampelas No. 112, Bandung', 'Bandung', '08:00 - 22:00', '08:00', '22:00', 4.8, 60, '["Indoor AC", "Tribun", "Loker", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(4, 'Mini Soccer Dago Highland', 'Jl. Ir. H. Juanda No. 210, Bandung', 'Bandung', '06:00 - 24:00', '06:00', '24:00', 4.9, 69, '["Rumput FIFA", "Lampu LED", "Kafe", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(5, 'Padel Club Setiabudi', 'Jl. Dr. Setiabudi No. 88, Bandung', 'Bandung', '07:00 - 22:00', '07:00', '22:00', 4.6, 78, '["Panoramic Glass", "Pro Shop", "Shower", "Kafe"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(6, 'Gor Voli Pajajaran Arena', 'Jl. Pajajaran No. 64, Bandung', 'Bandung', '07:00 - 21:00', '07:00', '21:00', 4.7, 87, '["Vinyl Pro", "Parkir Luas", "Toilet", "Mushola"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(7, 'Lapangan Tenis Buah Batu', 'Jl. Buah Batu No. 159, Bandung', 'Bandung', '06:00 - 21:00', '06:00', '21:00', 4.8, 96, '["Karpet BWF", "Kantin", "Toilet", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(8, 'Futsal Center Antapani', 'Jl. Terusan Jakarta No. 73, Bandung', 'Bandung', '08:00 - 23:00', '08:00', '23:00', 4.9, 105, '["Indoor AC", "Tribun", "Loker", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(9, 'Badminton Hall Kiaracondong', 'Jl. Ibrahim Adjie No. 92, Bandung', 'Bandung', '07:00 - 22:00', '07:00', '22:00', 4.6, 114, '["Rumput FIFA", "Lampu LED", "Kafe", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(10, 'Soccer Arena Soekarno Hatta', 'Jl. Soekarno Hatta No. 410, Bandung', 'Bandung', '06:00 - 23:00', '06:00', '23:00', 4.7, 123, '["Panoramic Glass", "Pro Shop", "Shower", "Kafe"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(11, 'Gor Basket Braga Sport', 'Jl. Braga No. 31, Bandung', 'Bandung', '09:00 - 22:00', '09:00', '22:00', 4.8, 132, '["Vinyl Pro", "Parkir Luas", "Toilet", "Mushola"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(12, 'Lapangan Futsal Cibaduyut', 'Jl. Cibaduyut Raya No. 54, Bandung', 'Bandung', '08:00 - 22:00', '08:00', '22:00', 4.9, 141, '["Karpet BWF", "Kantin", "Toilet", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(13, 'Tennis Court Riau Valley', 'Jl. L.L.R.E. Martadinata No. 129, Bandung', 'Bandung', '06:00 - 21:00', '06:00', '21:00', 4.6, 150, '["Indoor AC", "Tribun", "Loker", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(14, 'Mini Soccer Arcamanik', 'Jl. Pacuan Kuda No. 19, Bandung', 'Bandung', '06:00 - 23:00', '06:00', '23:00', 4.7, 159, '["Rumput FIFA", "Lampu LED", "Kafe", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(15, 'Gor Bulutangkis Ujungberung', 'Jl. A.H. Nasution No. 255, Bandung', 'Bandung', '07:00 - 22:00', '07:00', '22:00', 4.8, 168, '["Panoramic Glass", "Pro Shop", "Shower", "Kafe"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(16, 'Futsal Park Pasirkaliki', 'Jl. Pasirkaliki No. 101, Bandung', 'Bandung', '08:00 - 23:00', '08:00', '23:00', 4.9, 177, '["Vinyl Pro", "Parkir Luas", "Toilet", "Mushola"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(17, 'Sport Hub Gedebage', 'Jl. Soekarno Hatta No. 615, Bandung', 'Bandung', '06:00 - 22:00', '06:00', '22:00', 4.6, 186, '["Karpet BWF", "Kantin", "Toilet", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(18, 'Badminton Arena Cicendo', 'Jl. Cicendo No. 27, Bandung', 'Bandung', '07:00 - 22:00', '07:00', '22:00', 4.7, 195, '["Indoor AC", "Tribun", "Loker", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(19, 'Lapangan Voli & Futsal Sukajadi', 'Jl. Sukajadi No. 176, Bandung', 'Bandung', '07:00 - 22:00', '07:00', '22:00', 4.8, 204, '["Rumput FIFA", "Lampu LED", "Kafe", "Parkir"]'::jsonb, TRUE, 'assets/images/arena-cendana.png'),
(20, 'Grand Sports Complex Cimahi', 'Jl. Amir Mahmud No. 302, Cimahi', 'Cimahi', '06:00 - 23:00', '06:00', '23:00', 4.9, 213, '["Panoramic Glass", "Pro Shop", "Shower", "Kafe"]'::jsonb, TRUE, 'assets/images/arena-cendana.png')
ON CONFLICT (venue_id) DO NOTHING;

INSERT INTO public.lapangan (lapangan_id, venue_id, nama_lapangan, jenis_olahraga, tarif_per_jam) VALUES
(101, 0, 'Futsal 1', 'Futsal', 180000),
(102, 0, 'Futsal 2', 'Futsal', 180000),
(1, 1, 'Lapangan Futsal A (Vinyl)', 'Futsal', 120000.0),
(2, 1, 'Lapangan Futsal B (Rumput Sintetis)', 'Futsal', 135000.0),
(3, 2, 'Court Badminton 1 (Karpet BWF)', 'Badminton', 65000.0),
(4, 2, 'Court Badminton 2 (Karpet BWF)', 'Badminton', 65000.0),
(5, 3, 'Lapangan Basket Indoor A', 'Basket', 150000.0),
(6, 3, 'Lapangan Basket Outdoor B', 'Basket', 110000.0),
(7, 4, 'Mini Soccer Pitch 1 (FIFA Quality)', 'Mini Soccer', 450000.0),
(8, 4, 'Mini Soccer Pitch 2', 'Mini Soccer', 400000.0),
(9, 5, 'Court Padel Panorama 1', 'Padel', 220000.0),
(10, 5, 'Court Padel Panorama 2', 'Padel', 220000.0),
(11, 6, 'Lapangan Voli Indoor Utama', 'Voli', 125000.0),
(12, 6, 'Lapangan Voli Latihan B', 'Voli', 95000.0),
(13, 7, 'Tennis Court Hard 1', 'Tenis', 140000.0),
(14, 7, 'Tennis Court Hard 2', 'Tenis', 140000.0),
(15, 8, 'Lapangan Futsal Center 1', 'Futsal', 115000.0),
(16, 8, 'Lapangan Futsal Center 2', 'Futsal', 115000.0),
(17, 9, 'Hall Badminton Court A', 'Badminton', 60000.0),
(18, 9, 'Hall Badminton Court B', 'Badminton', 60000.0),
(19, 10, 'Soccer Arena Field 1', 'Mini Soccer', 425000.0),
(20, 10, 'Soccer Arena Field 2', 'Mini Soccer', 380000.0),
(21, 11, 'Gor Basket Braga Court 1', 'Basket', 160000.0),
(22, 12, 'Lapangan Futsal Cibaduyut 1', 'Futsal', 110000.0),
(23, 12, 'Lapangan Futsal Cibaduyut 2', 'Futsal', 110000.0),
(24, 13, 'Tennis Court Riau 1', 'Tenis', 155000.0),
(25, 14, 'Mini Soccer Arcamanik Field A', 'Mini Soccer', 410000.0),
(26, 15, 'Gor Bulutangkis Court 1', 'Badminton', 55000.0),
(27, 15, 'Gor Bulutangkis Court 2', 'Badminton', 55000.0),
(28, 16, 'Futsal Park Pasirkaliki 1', 'Futsal', 130000.0),
(29, 16, 'Futsal Park Pasirkaliki 2', 'Futsal', 130000.0),
(30, 17, 'Sport Hub Gedebage Court A', 'Basket', 145000.0),
(31, 17, 'Sport Hub Gedebage Field B', 'Mini Soccer', 390000.0),
(32, 18, 'Badminton Arena Cicendo 1', 'Badminton', 70000.0),
(33, 18, 'Badminton Arena Cicendo 2', 'Badminton', 70000.0),
(34, 19, 'Lapangan Voli Sukajadi', 'Voli', 100000.0),
(35, 19, 'Lapangan Futsal Sukajadi', 'Futsal', 125000.0),
(36, 20, 'Grand Sports Complex Court 1', 'Basket', 135000.0),
(37, 20, 'Grand Sports Complex Field 2', 'Mini Soccer', 420000.0)
ON CONFLICT (lapangan_id) DO NOTHING;

INSERT INTO public.booking (booking_id, kode_booking, user_id, pemesan_nama, pemesan_hp, pemesan_email, venue_id, lapangan_id, tgl_transaksi, status_booking, riwayat) VALUES
(1001, 'AYO-2511-014', 101, 'Dita Pramesti', '081234567421', 'dita.pramesti@contoh.id', 0, 101, '2026-11-27 18:44:00', 'Lunas', '[{"waktu": "18.42", "label": "Slot Terkunci · Booking Menunggu"}, {"waktu": "18.44", "label": "Pembayaran QRIS Berhasil · Booking Lunas · Slot Dipesan"}]'::jsonb),
(1002, 'AYO-2511-001', 34, 'Rina Kartika', '081234567834', 'rina.kartika@mail.com', 0, 101, '2026-11-27 10:12:00', 'Lunas', '[{"waktu": "18.42", "label": "Slot Terkunci · Booking Menunggu"}, {"waktu": "18.44", "label": "Pembayaran QRIS Berhasil · Booking Lunas · Slot Dipesan"}]'::jsonb),
(1003, 'AYO-2511-002', 21, 'Andi Setiawan', '081234567821', 'andi.setiawan@mail.com', 0, 101, '2026-11-27 10:40:00', 'Lunas', '[{"waktu": "18.42", "label": "Slot Terkunci · Booking Menunggu"}, {"waktu": "18.44", "label": "Pembayaran QRIS Berhasil · Booking Lunas · Slot Dipesan"}]'::jsonb),
(1004, 'AYO-2511-003', 5, 'Rafi Nugraha', '081234567805', 'rafi.nugraha@mail.com', 0, 101, '2026-11-27 14:20:00', 'Lunas', '[{"waktu": "18.42", "label": "Slot Terkunci · Booking Menunggu"}, {"waktu": "18.44", "label": "Pembayaran Virtual Account Berhasil · Booking Lunas · Slot Dipesan"}]'::jsonb),
(1005, 'AYO-2511-013', 2, 'Nadia Putri', '081234567802', 'nadia.putri@mail.com', 0, 101, '2026-11-27 17:10:00', 'Lunas', '[{"waktu": "18.42", "label": "Slot Terkunci · Booking Menunggu"}, {"waktu": "18.44", "label": "Pembayaran QRIS Berhasil · Booking Lunas · Slot Dipesan"}]'::jsonb),
(1006, 'AYO-2511-004', 17, 'Bima Saputra', '081234567817', 'bima.saputra@mail.com', 0, 102, '2026-11-27 09:30:00', 'Lunas', '[{"waktu": "18.42", "label": "Slot Terkunci · Booking Menunggu"}, {"waktu": "18.44", "label": "Pembayaran Virtual Account Berhasil · Booking Lunas · Slot Dipesan"}]'::jsonb),
(1007, 'AYO-2511-005', 32, 'Rini Anggraeni', '081234567832', 'rini.anggraeni@mail.com', 0, 102, '2026-11-27 11:05:00', 'Lunas', '[{"waktu": "18.42", "label": "Slot Terkunci · Booking Menunggu"}, {"waktu": "18.44", "label": "Pembayaran QRIS Berhasil · Booking Lunas · Slot Dipesan"}]'::jsonb),
(1008, 'AYO-2511-006', 19, 'Adit Firmansyah', '081234567819', 'adit.firmansyah@mail.com', 0, 102, '2026-11-27 13:15:00', 'Lunas', '[{"waktu": "18.42", "label": "Slot Terkunci · Booking Menunggu"}, {"waktu": "18.44", "label": "Pembayaran E-Wallet Berhasil · Booking Lunas · Slot Dipesan"}]'::jsonb),
(1009, 'AYO-2511-007', 35, 'Fauzan Akbar', '081234567835', 'fauzan.akbar@mail.com', 0, 102, '2026-11-27 15:40:00', 'Lunas', '[{"waktu": "18.42", "label": "Slot Terkunci · Booking Menunggu"}, {"waktu": "18.44", "label": "Pembayaran Virtual Account Berhasil · Booking Lunas · Slot Dipesan"}]'::jsonb),
(1010, 'AYO-2511-012', 1, 'Raka Wijaya', '081234567801', 'raka.wijaya@mail.com', 0, 102, '2026-11-27 16:50:00', 'Lunas', '[{"waktu": "18.42", "label": "Slot Terkunci · Booking Menunggu"}, {"waktu": "18.44", "label": "Pembayaran QRIS Berhasil · Booking Lunas · Slot Dipesan"}]'::jsonb),
(1011, 'AYO-2511-015', 11, 'Yoga Saputra', '081234567811', 'yoga.saputra@mail.com', 0, 102, '2026-11-27 18:50:00', 'Menunggu', '[{"waktu": "18.50", "label": "Slot Terkunci · Booking Menunggu Pembayaran (batas 15 menit)"}]'::jsonb),
(1012, 'AYO-2511-016', 26, 'Sari Lestari', '081234567826', 'sari.lestari@mail.com', 0, 101, '2026-11-27 18:55:00', 'Menunggu', '[{"waktu": "18.50", "label": "Slot Terkunci · Booking Menunggu Pembayaran (batas 15 menit)"}]'::jsonb),
(1, 'AYO-2609-001', 1, 'Raka Pratama', '081234567801', 'raka.pratama01@mail.com', 1, 1, '2026-09-02 09:15:00', 'Lunas', '[{"waktu": "09:15", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(2, 'AYO-2609-002', 2, 'Nadia Kusuma', '081234567802', 'nadia.kusuma02@mail.com', 2, 3, '2026-09-04 14:20:00', 'Lunas', '[{"waktu": "14:20", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(3, 'AYO-2609-003', 3, 'Bagas Wijaya', '081234567803', 'bagas.wijaya03@mail.com', 3, 5, '2026-09-07 18:05:00', 'Dibatalkan', '[{"waktu": "18:05", "label": "Transaksi dicatat · Status Dibatalkan"}]'::jsonb),
(4, 'AYO-2609-004', 4, 'Salsa Maharani', '081234567804', 'salsa.maharani04@mail.com', 4, 7, '2026-09-10 11:30:00', 'Lunas', '[{"waktu": "11:30", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(5, 'AYO-2609-005', 5, 'Fajar Nugroho', '081234567805', 'fajar.nugroho05@mail.com', 5, 9, '2026-09-12 16:45:00', 'Lunas', '[{"waktu": "16:45", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(6, 'AYO-2609-006', 6, 'Aulia Ramadhani', '081234567806', 'aulia.ramadhani06@mail.com', 6, 11, '2026-09-15 19:10:00', 'Kedaluwarsa', '[{"waktu": "19:10", "label": "Transaksi dicatat · Status Kedaluwarsa"}]'::jsonb),
(7, 'AYO-2609-007', 7, 'Dimas Saputra', '081234567807', 'dimas.saputra07@mail.com', 7, 13, '2026-09-18 08:50:00', 'Lunas', '[{"waktu": "08:50", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(8, 'AYO-2609-008', 8, 'Tari Anggraini', '081234567808', 'tari.anggraini08@mail.com', 8, 15, '2026-09-20 13:25:00', 'Lunas', '[{"waktu": "13:25", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(9, 'AYO-2609-009', 9, 'Hendra Gunawan', '081234567809', 'hendra.gunawan09@mail.com', 9, 17, '2026-09-23 17:40:00', 'Lunas', '[{"waktu": "17:40", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(10, 'AYO-2609-010', 10, 'Citra Permata', '081234567810', 'citra.permata10@mail.com', 10, 19, '2026-09-25 20:00:00', 'Dibatalkan', '[{"waktu": "20:00", "label": "Transaksi dicatat · Status Dibatalkan"}]'::jsonb),
(11, 'AYO-2609-011', 11, 'Yoga Santoso', '081234567811', 'yoga.santoso11@mail.com', 11, 21, '2026-09-27 10:15:00', 'Lunas', '[{"waktu": "10:15", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(12, 'AYO-2609-012', 12, 'Dina Kartika', '081234567812', 'dina.kartika12@mail.com', 12, 22, '2026-09-28 15:30:00', 'Lunas', '[{"waktu": "15:30", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(13, 'AYO-2609-013', 13, 'Reza Pahlevi', '081234567813', 'reza.pahlevi13@mail.com', 13, 24, '2026-09-29 19:50:00', 'Lunas', '[{"waktu": "19:50", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(14, 'AYO-2609-014', 14, 'Mutiara Putri', '081234567814', 'mutiara.putri14@mail.com', 14, 25, '2026-09-30 12:05:00', 'Menunggu', '[{"waktu": "12:05", "label": "Transaksi dicatat · Status Menunggu"}]'::jsonb),
(15, 'AYO-2609-015', 15, 'Arif Hidayat', '081234567815', 'arif.hidayat15@mail.com', 15, 26, '2026-09-30 18:30:00', 'Lunas', '[{"waktu": "18:30", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(16, 'AYO-2610-016', 16, 'Sinta Dewi', '081234567816', 'sinta.dewi16@mail.com', 16, 28, '2026-10-02 09:40:00', 'Lunas', '[{"waktu": "09:40", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(17, 'AYO-2610-017', 17, 'Bima Mahendra', '081234567817', 'bima.mahendra17@mail.com', 17, 30, '2026-10-05 14:10:00', 'Lunas', '[{"waktu": "14:10", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(18, 'AYO-2610-018', 18, 'Kirana Larasati', '081234567818', 'kirana.larasati18@mail.com', 17, 31, '2026-10-08 16:55:00', 'Kedaluwarsa', '[{"waktu": "16:55", "label": "Transaksi dicatat · Status Kedaluwarsa"}]'::jsonb),
(19, 'AYO-2610-019', 19, 'Rizky Firmansyah', '081234567819', 'rizky.firmansyah19@mail.com', 18, 32, '2026-10-10 11:20:00', 'Lunas', '[{"waktu": "11:20", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(20, 'AYO-2610-020', 20, 'Anisa Wulandari', '081234567820', 'anisa.wulandari20@mail.com', 19, 34, '2026-10-13 19:00:00', 'Lunas', '[{"waktu": "19:00", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(21, 'AYO-2610-021', 21, 'Galih Setiawan', '081234567821', 'galih.setiawan21@mail.com', 19, 35, '2026-10-15 08:30:00', 'Lunas', '[{"waktu": "08:30", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(22, 'AYO-2610-022', 22, 'Nabila Zahra', '081234567822', 'nabila.zahra22@mail.com', 20, 36, '2026-10-18 13:45:00', 'Dibatalkan', '[{"waktu": "13:45", "label": "Transaksi dicatat · Status Dibatalkan"}]'::jsonb),
(23, 'AYO-2610-023', 23, 'Taufik Rahman', '081234567823', 'taufik.rahman23@mail.com', 20, 37, '2026-10-20 17:15:00', 'Lunas', '[{"waktu": "17:15", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(24, 'AYO-2610-024', 24, 'Vina Oktaviani', '081234567824', 'vina.oktaviani24@mail.com', 1, 2, '2026-10-22 20:20:00', 'Lunas', '[{"waktu": "20:20", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(25, 'AYO-2610-025', 25, 'Bayu Aditya', '081234567825', 'bayu.aditya25@mail.com', 2, 4, '2026-10-25 10:50:00', 'Lunas', '[{"waktu": "10:50", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(26, 'AYO-2610-026', 26, 'Lestari Susanti', '081234567826', 'lestari.susanti26@mail.com', 3, 6, '2026-10-27 15:05:00', 'Lunas', '[{"waktu": "15:05", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(27, 'AYO-2610-027', 27, 'Ilham Maulana', '081234567827', 'ilham.maulana27@mail.com', 4, 8, '2026-10-29 18:40:00', 'Menunggu', '[{"waktu": "18:40", "label": "Transaksi dicatat · Status Menunggu"}]'::jsonb),
(28, 'AYO-2610-028', 28, 'Maya Safitri', '081234567828', 'maya.safitri28@mail.com', 5, 10, '2026-10-30 12:30:00', 'Lunas', '[{"waktu": "12:30", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(29, 'AYO-2610-029', 29, 'Eko Prasetyo', '081234567829', 'eko.prasetyo29@mail.com', 6, 12, '2026-10-31 19:25:00', 'Lunas', '[{"waktu": "19:25", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(30, 'AYO-2610-030', 30, 'Putri Amelia', '081234567830', 'putri.amelia30@mail.com', 7, 14, '2026-10-31 21:00:00', 'Lunas', '[{"waktu": "21:00", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(31, 'AYO-2611-031', 31, 'Hafiz Alfarizi', '081234567831', 'hafiz.alfarizi31@mail.com', 8, 16, '2026-11-02 09:00:00', 'Lunas', '[{"waktu": "09:00", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(32, 'AYO-2611-032', 32, 'Dewi Anggraeni', '081234567832', 'dewi.anggraeni32@mail.com', 9, 18, '2026-11-04 14:35:00', 'Lunas', '[{"waktu": "14:35", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(33, 'AYO-2611-033', 33, 'Satria Permana', '081234567833', 'satria.permana33@mail.com', 10, 20, '2026-11-06 16:20:00', 'Lunas', '[{"waktu": "16:20", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(34, 'AYO-2611-034', 34, 'Rina Marlina', '081234567834', 'rina.marlina34@mail.com', 12, 23, '2026-11-08 11:10:00', 'Kedaluwarsa', '[{"waktu": "11:10", "label": "Transaksi dicatat · Status Kedaluwarsa"}]'::jsonb),
(35, 'AYO-2611-035', 35, 'Fikri Haikal', '081234567835', 'fikri.haikal35@mail.com', 15, 27, '2026-11-10 18:50:00', 'Lunas', '[{"waktu": "18:50", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(36, 'AYO-2611-036', 36, 'Salma Salsabila', '081234567836', 'salma.salsabila36@mail.com', 16, 29, '2026-11-12 08:45:00', 'Lunas', '[{"waktu": "08:45", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(37, 'AYO-2611-037', 37, 'Daffa Hakim', '081234567837', 'daffa.hakim37@mail.com', 18, 33, '2026-11-14 13:15:00', 'Dibatalkan', '[{"waktu": "13:15", "label": "Transaksi dicatat · Status Dibatalkan"}]'::jsonb),
(38, 'AYO-2611-038', 38, 'Novianti Sari', '081234567838', 'novianti.sari38@mail.com', 1, 1, '2026-11-15 17:30:00', 'Lunas', '[{"waktu": "17:30", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(39, 'AYO-2611-039', 39, 'Gilang Ramadhan', '081234567839', 'gilang.ramadhan39@mail.com', 4, 7, '2026-11-16 19:45:00', 'Lunas', '[{"waktu": "19:45", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(40, 'AYO-2611-040', 40, 'Yuniar Cahyani', '081234567840', 'yuniar.cahyani40@mail.com', 5, 9, '2026-11-17 10:25:00', 'Lunas', '[{"waktu": "10:25", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(41, 'AYO-2611-041', 41, 'Aldiansyah Putra', '081234567841', 'aldiansyah.putra41@mail.com', 9, 17, '2026-11-18 15:40:00', 'Lunas', '[{"waktu": "15:40", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(42, 'AYO-2611-042', 42, 'Kamelia Azzahra', '081234567842', 'kamelia.azzahra42@mail.com', 16, 28, '2026-11-18 20:10:00', 'Menunggu', '[{"waktu": "20:10", "label": "Transaksi dicatat · Status Menunggu"}]'::jsonb),
(43, 'AYO-2611-043', 43, 'Wahyu Hermawan', '081234567843', 'wahyu.hermawan43@mail.com', 17, 30, '2026-11-19 09:30:00', 'Lunas', '[{"waktu": "09:30", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(44, 'AYO-2611-044', 44, 'Intan Permatasari', '081234567844', 'intan.permatasari44@mail.com', 19, 35, '2026-11-19 16:00:00', 'Lunas', '[{"waktu": "16:00", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb),
(45, 'AYO-2611-045', 45, 'Kevin Kurniawan', '081234567845', 'kevin.kurniawan45@mail.com', 20, 37, '2026-11-20 11:45:00', 'Lunas', '[{"waktu": "11:45", "label": "Transaksi dicatat · Status Lunas"}]'::jsonb)
ON CONFLICT (booking_id) DO NOTHING;

INSERT INTO public.jadwalslot (slot_id, lapangan_id, booking_id, tanggal, jam_mulai, jam_selesai, status, alasan) VALUES
(1001, 101, 1001, '2026-11-27', '19:00', '20:00', 'Dipesan', NULL),
(1002, 101, 1002, '2026-11-27', '12:00', '13:00', 'Dipesan', NULL),
(1003, 101, 1003, '2026-11-27', '13:00', '14:00', 'Dipesan', NULL),
(1004, 101, 1004, '2026-11-27', '17:00', '18:00', 'Dipesan', NULL),
(1005, 101, 1005, '2026-11-27', '21:00', '22:00', 'Dipesan', NULL),
(1006, 102, 1006, '2026-11-27', '12:00', '13:00', 'Dipesan', NULL),
(1007, 102, 1007, '2026-11-27', '14:00', '15:00', 'Dipesan', NULL),
(1008, 102, 1008, '2026-11-27', '16:00', '17:00', 'Dipesan', NULL),
(1009, 102, 1009, '2026-11-27', '18:00', '19:00', 'Dipesan', NULL),
(1010, 102, 1010, '2026-11-27', '20:00', '21:00', 'Dipesan', NULL),
(1011, 102, 1011, '2026-11-28', '18:00', '19:00', 'Terkunci', NULL),
(1012, 101, 1012, '2026-11-28', '20:00', '21:00', 'Terkunci', NULL),
(1091, 101, NULL, '2026-11-27', '15:00', '16:00', 'Ditutup', 'Perawatan rumput sintetis'),
(1092, 102, NULL, '2026-11-27', '15:00', '16:00', 'Terkunci', 'Checkout berlangsung'),
(1, 1, 1, '2026-09-02', '10:00', '11:00', 'Dipesan', NULL),
(2, 3, 2, '2026-09-04', '15:00', '17:00', 'Dipesan', NULL),
(3, 5, 3, '2026-09-07', '19:00', '20:00', 'Tersedia', NULL),
(4, 7, 4, '2026-09-10', '13:00', '15:00', 'Dipesan', NULL),
(5, 9, 5, '2026-09-12', '17:00', '18:00', 'Dipesan', NULL),
(6, 11, 6, '2026-09-15', '20:00', '21:00', 'Tersedia', NULL),
(7, 13, 7, '2026-09-18', '09:00', '11:00', 'Dipesan', NULL),
(8, 15, 8, '2026-09-20', '14:00', '15:00', 'Dipesan', NULL),
(9, 17, 9, '2026-09-23', '18:00', '20:00', 'Dipesan', NULL),
(10, 19, 10, '2026-09-25', '21:00', '22:00', 'Tersedia', NULL),
(11, 21, 11, '2026-09-27', '11:00', '12:00', 'Dipesan', NULL),
(12, 22, 12, '2026-09-28', '16:00', '17:00', 'Dipesan', NULL),
(13, 24, 13, '2026-09-29', '20:00', '21:00', 'Dipesan', NULL),
(14, 25, 14, '2026-09-30', '13:00', '14:00', 'Terkunci', NULL),
(15, 26, 15, '2026-09-30', '19:00', '21:00', 'Dipesan', NULL),
(16, 28, 16, '2026-10-02', '10:00', '12:00', 'Dipesan', NULL),
(17, 30, 17, '2026-10-05', '15:00', '16:00', 'Dipesan', NULL),
(18, 31, 18, '2026-10-08', '17:00', '19:00', 'Tersedia', NULL),
(19, 32, 19, '2026-10-10', '12:00', '13:00', 'Dipesan', NULL),
(20, 34, 20, '2026-10-13', '20:00', '21:00', 'Dipesan', NULL),
(21, 35, 21, '2026-10-15', '09:00', '10:00', 'Dipesan', NULL),
(22, 36, 22, '2026-10-18', '14:00', '16:00', 'Tersedia', NULL),
(23, 37, 23, '2026-10-20', '18:00', '19:00', 'Dipesan', NULL),
(24, 2, 24, '2026-10-22', '21:00', '22:00', 'Dipesan', NULL),
(25, 4, 25, '2026-10-25', '11:00', '12:00', 'Dipesan', NULL),
(26, 6, 26, '2026-10-27', '16:00', '17:00', 'Dipesan', NULL),
(27, 8, 27, '2026-10-29', '19:00', '21:00', 'Terkunci', NULL),
(28, 10, 28, '2026-10-30', '13:00', '14:00', 'Dipesan', NULL),
(29, 12, 29, '2026-10-31', '20:00', '21:00', 'Dipesan', NULL),
(30, 14, 30, '2026-10-31', '08:00', '10:00', 'Dipesan', NULL),
(31, 16, 31, '2026-11-02', '10:00', '11:00', 'Dipesan', NULL),
(32, 18, 32, '2026-11-04', '15:00', '17:00', 'Dipesan', NULL),
(33, 20, 33, '2026-11-06', '17:00', '18:00', 'Dipesan', NULL),
(34, 23, 34, '2026-11-08', '12:00', '13:00', 'Tersedia', NULL),
(35, 27, 35, '2026-11-10', '19:00', '20:00', 'Dipesan', NULL),
(36, 29, 36, '2026-11-12', '09:00', '11:00', 'Dipesan', NULL),
(37, 33, 37, '2026-11-14', '14:00', '15:00', 'Tersedia', NULL),
(38, 1, 38, '2026-11-15', '18:00', '20:00', 'Dipesan', NULL),
(39, 7, 39, '2026-11-16', '20:00', '22:00', 'Dipesan', NULL),
(40, 9, 40, '2026-11-17', '11:00', '12:00', 'Dipesan', NULL),
(41, 17, 41, '2026-11-18', '16:00', '18:00', 'Dipesan', NULL),
(42, 28, 42, '2026-11-18', '21:00', '22:00', 'Terkunci', NULL),
(43, 30, 43, '2026-11-19', '10:00', '11:00', 'Dipesan', NULL),
(44, 35, 44, '2026-11-19', '17:00', '18:00', 'Dipesan', NULL),
(45, 37, 45, '2026-11-20', '12:00', '13:00', 'Dipesan', NULL)
ON CONFLICT (slot_id) DO NOTHING;

INSERT INTO public.pembayaran (pembayaran_id, booking_id, metode_bayar, jumlah_bayar, status_bayar) VALUES
(1001, 1001, 'QRIS', 180000, 'Berhasil'),
(1002, 1002, 'QRIS', 180000, 'Berhasil'),
(1003, 1003, 'QRIS', 180000, 'Berhasil'),
(1004, 1004, 'Virtual Account', 180000, 'Berhasil'),
(1005, 1005, 'QRIS', 180000, 'Berhasil'),
(1006, 1006, 'Virtual Account', 180000, 'Berhasil'),
(1007, 1007, 'QRIS', 180000, 'Berhasil'),
(1008, 1008, 'E-Wallet', 180000, 'Berhasil'),
(1009, 1009, 'Virtual Account', 180000, 'Berhasil'),
(1010, 1010, 'QRIS', 180000, 'Berhasil'),
(1011, 1011, 'QRIS', 180000, 'Menunggu'),
(1012, 1012, 'Virtual Account', 180000, 'Menunggu'),
(1, 1, 'QRIS', 120000.0, 'Berhasil'),
(2, 2, 'Virtual Account', 130000.0, 'Berhasil'),
(3, 3, 'E-Wallet', 150000.0, 'Gagal'),
(4, 4, 'QRIS', 900000.0, 'Berhasil'),
(5, 5, 'Saldo AYO', 220000.0, 'Berhasil'),
(6, 6, 'Virtual Account', 125000.0, 'Kedaluwarsa'),
(7, 7, 'E-Wallet', 280000.0, 'Berhasil'),
(8, 8, 'QRIS', 115000.0, 'Berhasil'),
(9, 9, 'Virtual Account', 120000.0, 'Berhasil'),
(10, 10, 'E-Wallet', 425000.0, 'Gagal'),
(11, 11, 'QRIS', 160000.0, 'Berhasil'),
(12, 12, 'Saldo AYO', 110000.0, 'Berhasil'),
(13, 13, 'Virtual Account', 155000.0, 'Berhasil'),
(14, 14, 'E-Wallet', 410000.0, 'Menunggu'),
(15, 15, 'QRIS', 110000.0, 'Berhasil'),
(16, 16, 'Virtual Account', 260000.0, 'Berhasil'),
(17, 17, 'E-Wallet', 145000.0, 'Berhasil'),
(18, 18, 'QRIS', 780000.0, 'Kedaluwarsa'),
(19, 19, 'Saldo AYO', 70000.0, 'Berhasil'),
(20, 20, 'Virtual Account', 155000.0, 'Berhasil'),
(21, 21, 'E-Wallet', 125000.0, 'Berhasil'),
(22, 22, 'QRIS', 270000.0, 'Gagal'),
(23, 23, 'Virtual Account', 420000.0, 'Berhasil'),
(24, 24, 'Saldo AYO', 135000.0, 'Berhasil'),
(25, 25, 'QRIS', 65000.0, 'Berhasil'),
(26, 26, 'E-Wallet', 110000.0, 'Berhasil'),
(27, 27, 'Virtual Account', 800000.0, 'Menunggu'),
(28, 28, 'QRIS', 220000.0, 'Berhasil'),
(29, 29, 'Saldo AYO', 95000.0, 'Berhasil'),
(30, 30, 'E-Wallet', 280000.0, 'Berhasil'),
(31, 31, 'QRIS', 130000.0, 'Berhasil'),
(32, 32, 'Virtual Account', 120000.0, 'Berhasil'),
(33, 33, 'E-Wallet', 380000.0, 'Berhasil'),
(34, 34, 'QRIS', 110000.0, 'Kedaluwarsa'),
(35, 35, 'Saldo AYO', 60000.0, 'Berhasil'),
(36, 36, 'Virtual Account', 260000.0, 'Berhasil'),
(37, 37, 'E-Wallet', 155000.0, 'Gagal'),
(38, 38, 'QRIS', 240000.0, 'Berhasil'),
(39, 39, 'Virtual Account', 900000.0, 'Berhasil'),
(40, 40, 'Saldo AYO', 220000.0, 'Berhasil'),
(41, 41, 'QRIS', 120000.0, 'Berhasil'),
(42, 42, 'E-Wallet', 130000.0, 'Menunggu'),
(43, 43, 'Virtual Account', 425000.0, 'Berhasil'),
(44, 44, 'Saldo AYO', 125000.0, 'Berhasil'),
(45, 45, 'QRIS', 420000.0, 'Berhasil')
ON CONFLICT (pembayaran_id) DO NOTHING;

INSERT INTO public.kas_komunitas (kas_id, host_user_id, nama_komunitas, saldo_awal, total_saldo, rencana_sewa) VALUES
(100, 102, 'Kas Cendana FC', 240000, 270000, 'Rencana sewa Futsal 1 Rp180.000. Hanya pengurus yang dapat mengajukan pencairan.'),
(1, 1, 'Futsal Malam Jumat Bandung', 850000.0, 850000.0, 'Transparansi kas komunitas terbuka untuk seluruh anggota.'),
(2, 7, 'Dago Mini Soccer Club', 1450000.0, 1450000.0, 'Transparansi kas komunitas terbuka untuk seluruh anggota.'),
(3, 2, 'Badminton Ceria Siliwangi', 420000.0, 420000.0, 'Transparansi kas komunitas terbuka untuk seluruh anggota.')
ON CONFLICT (kas_id) DO NOTHING;

INSERT INTO public.mutasi_kas (mutasi_id, kas_id, aktor_user_id, aktor_nama, jenis_mutasi, nominal, judul, keterangan_tujuan, rekening, tgl_mutasi) VALUES
(101, 100, 101, 'Dita Pramesti', 'Masuk', 30000, 'Iuran mabar · Dita Pramesti', 'Untuk futsal Jumat malam', 'QRIS AYO Escrow', '27 Nov 2026 · 17.35 WIB'),
(102, 100, 102, 'Bendahara Raka', 'Masuk', 240000, 'Saldo awal tim', 'Kas akumulasi iuran rutin November', 'Kas Cendana FC', '26 Nov 2026 · 19.00 WIB'),
(1, 1, 1, 'Raka Pratama', 'Masuk', 500000.0, 'Setoran · Raka Pratama', 'Iuran patungan anggota bulan Oktober', 'Kas Komunitas', '2026-10-01 19:00:00'),
(2, 1, 3, 'Bagas Wijaya', 'Masuk', 590000.0, 'Setoran · Bagas Wijaya', 'Iuran patungan anggota bulan November', 'Kas Komunitas', '2026-11-01 19:15:00'),
(3, 1, 1, 'Raka Pratama', 'Keluar', 240000.0, 'Pencairan · Raka Pratama', 'Pembayaran sewa Gor Futsal Merdeka (2 jam)', 'Transfer Venue', '2026-11-15 17:30:00'),
(4, 2, 7, 'Dimas Saputra', 'Masuk', 2350000.0, 'Setoran · Dimas Saputra', 'Setoran kas awal musim Dago Mini Soccer', 'Kas Komunitas', '2026-11-05 10:00:00'),
(5, 2, 7, 'Dimas Saputra', 'Keluar', 900000.0, 'Pencairan · Dimas Saputra', 'Pelunasan booking Mini Soccer Dago Highland', 'Transfer Venue', '2026-11-16 19:45:00'),
(6, 3, 2, 'Nadia Kusuma', 'Masuk', 550000.0, 'Setoran · Nadia Kusuma', 'Patungan shuttlecock dan sewa lapangan', 'Kas Komunitas', '2026-09-01 12:00:00'),
(7, 3, 2, 'Nadia Kusuma', 'Keluar', 130000.0, 'Pencairan · Nadia Kusuma', 'Booking Court Badminton Siliwangi', 'Transfer Venue', '2026-09-04 14:20:00')
ON CONFLICT (mutasi_id) DO NOTHING;

INSERT INTO public.formasi_taktik (formasi_id, pembuat_user_id, nama_formasi, skema, tim, data_koordinat_json, file_gambar_url, tgl_dibuat) VALUES
(100, 102, 'Formasi menyerang', '1-2-1', 'Cendana FC', '[{"no": 9, "pos": "Pivot", "nama": "Fajar", "x": 50, "y": 14}, {"no": 10, "pos": "Playmaker", "nama": "Dita", "x": 50, "y": 34}, {"no": 4, "pos": "Flank L", "nama": "Raka", "x": 27, "y": 58}, {"no": 8, "pos": "Flank R", "nama": "Bagas", "x": 73, "y": 58}, {"no": 1, "pos": "GK", "nama": "Andi", "x": 50, "y": 83}]'::jsonb, NULL, '2026-11-27 17:30:00'),
(1, 1, 'Formasi Futsal Diamond 1-2-1', '1-2-1', 'Futsal Malam Jumat', '[{"no": 1, "pos": "GK", "nama": "GK", "x": 50, "y": 88}, {"no": 4, "pos": "Anchor", "nama": "Anchor", "x": 50, "y": 70}, {"no": 7, "pos": "Flank L", "nama": "Flank L", "x": 20, "y": 45}, {"no": 10, "pos": "Flank R", "nama": "Flank R", "x": 80, "y": 45}, {"no": 9, "pos": "Pivot", "nama": "Pivot", "x": 50, "y": 20}]'::jsonb, 'https://cdn.ayo.co.id/taktik/futsal_diamond.png', '2026-10-12 21:00:00'),
(2, 7, 'Mini Soccer Pressing 2-3-1', '2-3-1', 'Dago Mini Soccer', '[{"no": 1, "pos": "GK", "nama": "GK", "x": 50, "y": 88}, {"no": 2, "pos": "CB L", "nama": "CB L", "x": 30, "y": 72}, {"no": 3, "pos": "CB R", "nama": "CB R", "x": 70, "y": 72}, {"no": 6, "pos": "CM", "nama": "CM", "x": 50, "y": 48}, {"no": 7, "pos": "LW", "nama": "LW", "x": 15, "y": 40}, {"no": 11, "pos": "RW", "nama": "RW", "x": 85, "y": 40}, {"no": 9, "pos": "ST", "nama": "ST", "x": 50, "y": 18}]'::jsonb, NULL, '2026-11-09 20:30:00')
ON CONFLICT (formasi_id) DO NOTHING;

INSERT INTO public.turnamen (turnamen_id, nama_turnamen, batas_pendaftaran, batas_label, status_turnamen, nama_tim, roster_submitted, roster_locked, terakhir_diubah) VALUES
(100, 'Bandung Futsal Cup', '2026-11-28 18:00:00', '28 Nov · 18.00', 'Buka Pendaftaran', 'Cendana FC', FALSE, FALSE, 'Diubah Raka · 27 Nov, 16.30 WIB'),
(1, 'Bandung Futsal Championship 2026', '2026-10-15 23:59:59', '2026-10-15 23:59', 'Selesai', 'Garuda Muda FC', TRUE, TRUE, '2026-10-14 20:15:00'),
(2, 'AYO Mini Soccer Cup Vol. 4', '2026-11-25 23:59:59', '2026-11-25 23:59', 'Berlangsung', 'Dago United', TRUE, FALSE, '2026-11-10 12:30:00'),
(3, 'Siliwangi Badminton Open 2026', '2026-12-20 23:59:59', '2026-12-20 23:59', 'Buka Pendaftaran', 'Siliwangi Smash', FALSE, FALSE, '2026-12-05 09:20:00')
ON CONFLICT (turnamen_id) DO NOTHING;

INSERT INTO public.roster_turnamen (roster_id, turnamen_id, user_id, nama_pemain, nama_tim, status_roster, terakhir_diubah_oleh, waktu_perubahan) VALUES
(101, 100, 101, 'Dita Pramesti', 'Cendana FC', 'Aktif', 102, '2026-11-27 16:30:00'),
(102, 100, 102, 'Raka Putra', 'Cendana FC', 'Aktif', 102, '2026-11-27 16:30:00'),
(103, 100, 103, 'Fajar Maulana', 'Cendana FC', 'Aktif', 102, '2026-11-27 16:30:00'),
(104, 100, 3, 'Bagas Wijaya', 'Cendana FC', 'Aktif', 102, '2026-11-27 16:30:00'),
(105, 100, 21, 'Andi Setiawan', 'Cendana FC', 'Aktif', 102, '2026-11-27 16:30:00'),
(1, 1, 1, 'Raka Pratama', 'Garuda Muda FC', 'Terkunci', 1, '2026-10-14 20:15:00'),
(2, 1, 3, 'Bagas Wijaya', 'Garuda Muda FC', 'Terkunci', 1, '2026-10-14 20:16:00'),
(3, 1, 5, 'Fajar Nugroho', 'Garuda Muda FC', 'Terkunci', 1, '2026-10-14 20:18:00'),
(4, 2, 7, 'Dimas Saputra', 'Dago United', 'Aktif', 7, '2026-11-10 12:30:00'),
(5, 2, 9, 'Hendra Gunawan', 'Dago United', 'Aktif', 7, '2026-11-10 12:35:00'),
(6, 2, 11, 'Yoga Santoso', 'Dago United', 'Cadangan', 7, '2026-11-12 18:00:00'),
(7, 3, 2, 'Nadia Kusuma', 'Siliwangi Smash', 'Aktif', 2, '2026-12-05 09:20:00'),
(8, 3, 4, 'Salsa Maharani', 'Siliwangi Smash', 'Aktif', 2, '2026-12-05 09:22:00')
ON CONFLICT (roster_id) DO NOTHING;

INSERT INTO public.verifikasi_identitas (verifikasi_id, user_id, nik, foto_ktp_url, status_verifikasi, tgl_verifikasi) VALUES
(101, 101, '', '', 'Belum verifikasi', NULL),
(102, 102, '3273091408980102', 'ktp_raka.jpg', 'Terverifikasi', '2026-10-12 09:30:00'),
(103, 103, '3273092205970103', 'ktp_fajar.jpg', 'Terverifikasi', '2026-10-14 14:20:00'),
(104, 21, '3273091103960021', 'ktp_andi.jpg', 'Terverifikasi', '2026-10-15 11:00:00'),
(1, 1, '3273011205980001', 'https://cdn.ayo.co.id/kyc/ktp_user_01.jpg', 'Terverifikasi', '2026-08-20 10:15:00'),
(2, 2, '3273025408990002', 'https://cdn.ayo.co.id/kyc/ktp_user_02.jpg', 'Terverifikasi', '2026-08-21 14:30:00'),
(3, 3, '3273031503970003', 'https://cdn.ayo.co.id/kyc/ktp_user_03.jpg', 'Terverifikasi', '2026-08-22 09:45:00'),
(4, 4, '3273046211000004', 'https://cdn.ayo.co.id/kyc/ktp_user_04.jpg', 'Menunggu', NULL),
(5, 5, '3273050907960005', 'https://cdn.ayo.co.id/kyc/ktp_user_05.jpg', 'Terverifikasi', '2026-08-25 16:20:00'),
(6, 7, '3273072101990007', 'https://cdn.ayo.co.id/kyc/ktp_user_07.jpg', 'Ditolak', '2026-08-26 11:05:00'),
(7, 11, '3273111809950011', 'https://cdn.ayo.co.id/kyc/ktp_user_11.jpg', 'Terverifikasi', '2026-09-01 13:10:00'),
(8, 15, '3273150404980015', 'https://cdn.ayo.co.id/kyc/ktp_user_15.jpg', 'Terverifikasi', '2026-09-03 17:00:00')
ON CONFLICT (verifikasi_id) DO NOTHING;

INSERT INTO public.klub (club_id, nama_klub, kota, olahraga, tahun_berdiri, logo, deskripsi, anggota) VALUES
(1, 'CENDANA FC', 'Bandung', 'Futsal', 2023, 'assets/images/logo-cendana-fc.png', 'Komunitas futsal rutin Jumat malam area Cicendo & Cendana Bandung.', '[{"userID": 102, "nama": "Raka Putra", "peran": "Manajer", "avatar": "assets/images/avatar-raka.png", "posisi": "Anchor", "nomor": 4}, {"userID": 101, "nama": "Dita Pramesti", "peran": "Pemain", "avatar": "assets/images/avatar-dita.png", "posisi": "Flank", "nomor": 10}, {"userID": 103, "nama": "Fajar Maulana", "peran": "Host", "avatar": "assets/images/avatar-fajar.png", "posisi": "Pivot", "nomor": 9}, {"userID": 3, "nama": "Bagas Wijaya", "peran": "Pemain", "avatar": "", "posisi": "Flank", "nomor": 8}, {"userID": 21, "nama": "Andi Setiawan", "peran": "Pemain", "avatar": "", "posisi": "GK", "nomor": 1}, {"userID": 19, "nama": "Rizky Firmansyah", "peran": "Pemain", "avatar": "", "posisi": "Anchor", "nomor": 6}, {"userID": 39, "nama": "Gilang Ramadhan", "peran": "Pemain", "avatar": "", "posisi": "Flank", "nomor": 7}, {"userID": 25, "nama": "Bayu Aditya", "peran": "Pemain", "avatar": "", "posisi": "Pivot", "nomor": 11}, {"userID": 15, "nama": "Arif Hidayat", "peran": "Pemain", "avatar": "", "posisi": "GK", "nomor": 12}, {"userID": 23, "nama": "Taufik Rahman", "peran": "Pemain", "avatar": "", "posisi": "Flank", "nomor": 5}]'::jsonb)
ON CONFLICT (club_id) DO NOTHING;

INSERT INTO public.mabar (mabar_id, judul, olahraga, venue_id, nama_venue, lapangan_nama, tanggal, jam_mulai, jam_selesai, tingkat, host_user_id, host_nama, kuota, iuran, peserta, foto) VALUES
(1, 'Futsal santai Cendana', 'Futsal', 0, 'Arena Cendana Bandung', 'Futsal 1', '2026-11-27', '19:00', '20:00', 'Semua tingkat kemampuan', 103, 'Fajar Maulana', 10, 30000, '["Raka","Fajar","Andi","Bagas","Rizky","Gilang","Bayu"]'::jsonb, 'assets/images/arena-cendana.png'),
(2, 'Fun Futsal Malam Minggu', 'Futsal', 1, 'Gor Futsal Merdeka Bandung', 'Lapangan Futsal A (Vinyl)', '2026-11-27', '20:00', '21:00', 'Menengah', 1, 'Raka Pratama', 10, 35000, '["Raka","Bagas","Fajar","Dimas","Hendra","Yoga","Reza","Arif","Bima","Galih"]'::jsonb, 'assets/images/arena-cendana.png'),
(3, 'Badminton Ceria Siliwangi', 'Badminton', 2, 'Arena Badminton Siliwangi', 'Court Badminton 1 (Karpet BWF)', '2026-11-28', '08:00', '10:00', 'Pemula - Menengah', 2, 'Nadia Kusuma', 8, 25000, '["Nadia","Salsa","Aulia","Tari","Citra"]'::jsonb, 'assets/images/arena-cendana.png'),
(4, 'Mini Soccer Dago Pressing', 'Mini Soccer', 4, 'Mini Soccer Dago Highland', 'Mini Soccer Pitch 1 (FIFA Quality)', '2026-11-29', '16:00', '18:00', 'Kompetitif', 7, 'Dimas Saputra', 14, 55000, '["Dimas","Hendra","Yoga","Reza","Arif","Bima","Rizky","Galih","Taufik","Bayu"]'::jsonb, 'assets/images/arena-cendana.png')
ON CONFLICT (mabar_id) DO NOTHING;

INSERT INTO public.sparring (sparring_id, arah, lawan, pengirim, tanggal, waktu, venue, catatan, status) VALUES
(1, 'masuk', 'GARUDA FC', 'Cendana FC', '2026-11-27', '19.00–20.00', 'Arena Cendana', 'Yuk tanding persahabatan. Siap bermain sportif!', 'Menunggu respons'),
(2, 'terkirim', 'RAJAWALI FC', 'Cendana FC', '2026-12-04', '20.00–21.00', 'Gor Futsal Merdeka Bandung', 'Latih tanding persiapan Bandung Futsal Cup.', 'Menunggu respons')
ON CONFLICT (sparring_id) DO NOTHING;

INSERT INTO public.chat_pertandingan (chat_id, sparring_id, pengirim, is_mine, waktu, status, teks, tactic_card) VALUES
(1, 1, 'Raka · Manajer Cendana', TRUE, '17.25', 'Terkirim', 'Kita pakai formasi 1-2-1. Dita, coba geser ke kanan untuk buka ruang.', NULL),
(2, 1, 'Bima · Garuda FC', FALSE, '17.26', '', 'Siap. Sampai jumpa di lapangan!', NULL)
ON CONFLICT (chat_id) DO NOTHING;

INSERT INTO public.gametime_match (match_id, tim_a, tim_b, tanggal, jenis, skor_a, skor_b, gol_dita, assist_dita, kartu_kuning, confirmed) VALUES
(1, 'CENDANA FC', 'GARUDA FC', '27 Nov 2026', 'Futsal persahabatan', 3, 2, 2, 1, 0, FALSE)
ON CONFLICT (match_id) DO NOTHING;

INSERT INTO public.leaderboard_tim (tim, main, menang, seri, kalah, poin) VALUES
('Cendana FC', 8, 6, 1, 1, 19),
('Garuda FC', 8, 5, 1, 2, 16),
('Rajawali FC', 8, 4, 2, 2, 14),
('Pusaka FC', 8, 3, 2, 3, 11)
ON CONFLICT (tim) DO NOTHING;

INSERT INTO public.leaderboard_pemain (nama, tim, main, gol, assist, rating) VALUES
('Dita Pramesti', 'Cendana FC', 8, 11, 6, 8.9),
('Fajar Maulana', 'Cendana FC', 8, 9, 4, 8.5),
('Bima Saputra', 'Garuda FC', 8, 8, 5, 8.4),
('Raka Putra', 'Cendana FC', 8, 4, 9, 8.6),
('Bagas Wijaya', 'Cendana FC', 7, 6, 3, 8.1)
ON CONFLICT (nama) DO NOTHING;

INSERT INTO public.matchcam_klip (clip_id, judul, sub, durasi, durasi_detik, pertandingan, thumb, downloaded) VALUES
(1, 'Gol Dita · menit 24', 'Futsal 1 · 19.24 WIB · 00.28', '00.28', 28, 'Cendana FC 3–2 Garuda FC · 27 Nov 2026', 'assets/images/arena-cendana.png', FALSE),
(2, 'Peluang terbaik · 00.42', 'Futsal 1 · 19.38 WIB · 00.42', '00.42', 42, 'Cendana FC 3–2 Garuda FC · 27 Nov 2026', 'assets/images/arena-cendana.png', FALSE),
(3, 'Assist Raka ke Fajar · menit 11', 'Futsal 1 · 19.11 WIB · 00.19', '00.19', 19, 'Cendana FC 3–2 Garuda FC · 27 Nov 2026', 'assets/images/arena-cendana.png', FALSE)
ON CONFLICT (clip_id) DO NOTHING;

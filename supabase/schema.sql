-- ============================================================================
-- AYO Indonesia PWA — Supabase (PostgreSQL) Migration Schema
-- Converted & extended from ayo_indonesia.sql (MariaDB) for Supabase
-- Paste this into Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.users (
  user_id SERIAL PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  nomor_hp VARCHAR(20),
  kata_sandi VARCHAR(255) NOT NULL DEFAULT '',
  peran VARCHAR(30) NOT NULL DEFAULT 'Pemain',
  saldo_ayo NUMERIC(12, 2) NOT NULL DEFAULT 50000.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.venue (
  venue_id SERIAL PRIMARY KEY,
  nama_venue VARCHAR(100) NOT NULL,
  lokasi VARCHAR(255),
  jam_operasional VARCHAR(50),
  rating NUMERIC(2, 1) DEFAULT 4.8,
  foto_url TEXT,
  status_buka BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.lapangan (
  lapangan_id SERIAL PRIMARY KEY,
  venue_id INT NOT NULL REFERENCES public.venue(venue_id) ON DELETE CASCADE,
  nama_lapangan VARCHAR(100) NOT NULL,
  jenis_olahraga VARCHAR(50),
  tarif_per_jam NUMERIC(12, 2) NOT NULL CHECK (tarif_per_jam > 0)
);

CREATE TABLE IF NOT EXISTS public.booking (
  booking_id SERIAL PRIMARY KEY,
  kode_booking VARCHAR(30) UNIQUE,
  user_id INT NOT NULL REFERENCES public.users(user_id),
  tgl_transaksi TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status_booking VARCHAR(20) NOT NULL DEFAULT 'Menunggu'
);

CREATE TABLE IF NOT EXISTS public.jadwalslot (
  slot_id SERIAL PRIMARY KEY,
  lapangan_id INT NOT NULL REFERENCES public.lapangan(lapangan_id) ON DELETE CASCADE,
  booking_id INT REFERENCES public.booking(booking_id) ON DELETE SET NULL,
  tanggal DATE NOT NULL,
  jam_mulai TIME NOT NULL,
  jam_selesai TIME NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Tersedia'
);

CREATE TABLE IF NOT EXISTS public.pembayaran (
  pembayaran_id SERIAL PRIMARY KEY,
  booking_id INT NOT NULL UNIQUE REFERENCES public.booking(booking_id) ON DELETE CASCADE,
  metode_bayar VARCHAR(30),
  jumlah_bayar NUMERIC(12, 2) NOT NULL,
  status_bayar VARCHAR(20) NOT NULL DEFAULT 'Menunggu'
);

CREATE TABLE IF NOT EXISTS public.kas_komunitas (
  kas_id SERIAL PRIMARY KEY,
  host_user_id INT NOT NULL REFERENCES public.users(user_id),
  nama_komunitas VARCHAR(100) NOT NULL,
  total_saldo NUMERIC(12, 2) NOT NULL DEFAULT 0.00
);

CREATE TABLE IF NOT EXISTS public.mutasi_kas (
  mutasi_id SERIAL PRIMARY KEY,
  kas_id INT NOT NULL REFERENCES public.kas_komunitas(kas_id) ON DELETE CASCADE,
  aktor_user_id INT NOT NULL REFERENCES public.users(user_id),
  jenis_mutasi VARCHAR(20) NOT NULL CHECK (jenis_mutasi IN ('Masuk', 'Keluar')),
  nominal NUMERIC(12, 2) NOT NULL CHECK (nominal > 0),
  keterangan_tujuan VARCHAR(255) NOT NULL,
  tgl_mutasi TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.formasi_taktik (
  formasi_id SERIAL PRIMARY KEY,
  pembuat_user_id INT NOT NULL REFERENCES public.users(user_id),
  nama_formasi VARCHAR(100) NOT NULL,
  data_koordinat_json JSONB NOT NULL,
  file_gambar_url VARCHAR(255),
  tgl_dibuat TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.turnamen (
  turnamen_id SERIAL PRIMARY KEY,
  nama_turnamen VARCHAR(100) NOT NULL,
  batas_pendaftaran TIMESTAMPTZ NOT NULL,
  status_turnamen VARCHAR(30) NOT NULL DEFAULT 'Buka Pendaftaran'
);

CREATE TABLE IF NOT EXISTS public.roster_turnamen (
  roster_id SERIAL PRIMARY KEY,
  turnamen_id INT NOT NULL REFERENCES public.turnamen(turnamen_id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES public.users(user_id),
  nama_tim VARCHAR(100) NOT NULL,
  status_roster VARCHAR(20) NOT NULL DEFAULT 'Aktif',
  terakhir_diubah_oleh INT NOT NULL REFERENCES public.users(user_id),
  waktu_perubahan TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.verifikasi_identitas (
  verifikasi_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL UNIQUE REFERENCES public.users(user_id),
  nik VARCHAR(16) NOT NULL UNIQUE,
  foto_ktp_url VARCHAR(255) NOT NULL,
  status_verifikasi VARCHAR(20) NOT NULL DEFAULT 'Menunggu',
  tgl_verifikasi TIMESTAMPTZ
);

-- Extended tables for Figma Mabar, Sparring & MatchCam
CREATE TABLE IF NOT EXISTS public.mabar (
  mabar_id SERIAL PRIMARY KEY,
  host_user_id INT NOT NULL REFERENCES public.users(user_id),
  venue_id INT NOT NULL REFERENCES public.venue(venue_id),
  judul VARCHAR(120) NOT NULL,
  olahraga VARCHAR(40) NOT NULL,
  tanggal DATE NOT NULL,
  jam_mulai TIME NOT NULL,
  jam_selesai TIME NOT NULL,
  kuota INT NOT NULL CHECK (kuota > 1),
  iuran NUMERIC(12, 2) NOT NULL CHECK (iuran > 0)
);

-- Enable Row Level Security (configure policies before production launch)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lapangan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jadwalslot ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pembayaran ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kas_komunitas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mutasi_kas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.formasi_taktik ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.turnamen ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roster_turnamen ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verifikasi_identitas ENABLE ROW LEVEL SECURITY;

-- Sample public read policies for venue catalog & tournaments
CREATE POLICY "Public venues readable" ON public.venue FOR SELECT USING (true);
CREATE POLICY "Public fields readable" ON public.lapangan FOR SELECT USING (true);
CREATE POLICY "Public tournaments readable" ON public.turnamen FOR SELECT USING (true);

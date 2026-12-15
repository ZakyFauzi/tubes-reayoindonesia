import { SQL_SEED } from './sqlSeed.js';
import {
  isSupabaseConfigured,
  fetchAllFromSupabase,
  sbUpsert,
  sbPatch,
  sbDelete,
  mappers,
} from './supabaseAdapter.js';

const STORAGE_KEY = 'ayo_indonesia_pwa_state_v2';

// Helper to parse HH:MM from time string
export function formatRp(amount) {
  const n = Math.round(Number(amount) || 0);
  return 'Rp' + n.toLocaleString('id-ID');
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '-';
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const parts = isoDate.split('-').map(Number);
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatLongDate(isoDate) {
  if (!isoDate) return '-';
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const parts = isoDate.split('-').map(Number);
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function maskPhone(hp) {
  if (!hp) return '0812 •••• 7421';
  const s = String(hp).replace(/\s+/g, '');
  if (s.length < 8) return s;
  return `${s.slice(0, 4)} •••• ${s.slice(-4)}`;
}

export function maskEmail(email) {
  if (!email || !email.includes('@')) return 'dita.p•••@contoh.id';
  const [user, dom] = email.split('@');
  const shown = user.slice(0, Math.min(6, user.length));
  return `${shown}•••@${dom}`;
}

function buildInitialState() {
  // 1. Users: SQL 50 users + canonical Figma demo actors (IDs 101..104)
  const demoUsers = [
    {
      userID: 101,
      nama: 'Dita Pramesti',
      email: 'dita.pramesti@contoh.id',
      nomorHp: '081234567421',
      avatar: 'assets/images/avatar-dita.png',
      accountType: 'player',
      clubRole: 'Pemain',
      saldoAyo: 50000,
    },
    {
      userID: 102,
      nama: 'Raka Putra',
      email: 'raka.putra@contoh.id',
      nomorHp: '081298765432',
      avatar: 'assets/images/avatar-raka.png',
      accountType: 'player',
      clubRole: 'Manajer',
      saldoAyo: 85000,
    },
    {
      userID: 103,
      nama: 'Fajar Maulana',
      email: 'fajar.maulana@contoh.id',
      nomorHp: '081277665544',
      avatar: 'assets/images/avatar-fajar.png',
      accountType: 'player',
      clubRole: 'Host',
      saldoAyo: 120000,
    },
    {
      userID: 104,
      nama: 'Budi Santoso',
      email: 'budi.santoso@ayo.co.id',
      nomorHp: '081122334455',
      avatar: '',
      accountType: 'admin',
      clubRole: 'Pengelola Venue',
      saldoAyo: 250000,
    },
  ];

  const sqlUsers = SQL_SEED.users.map((u) => ({
    ...u,
    avatar: '',
    accountType: 'player',
    clubRole: 'Pemain',
    saldoAyo: 150000,
  }));

  const users = [...demoUsers, ...sqlUsers];

  // 2. Venues: Featured Arena Cendana Bandung (ID 0) + 20 Bandung/Cimahi SQL venues
  const cendanaVenue = {
    venueID: 0,
    namaVenue: 'Arena Cendana Bandung',
    lokasi: 'Jl. Cendana No. 18, Cicendo, Bandung',
    kota: 'Bandung',
    jamOperasional: '12:00 - 22:00',
    jamBuka: '12:00',
    jamTutup: '22:00',
    rating: 4.9,
    ulasan: 128,
    fasilitas: ['Rumput sintetis', 'Parkir', 'Toilet', 'Kantin'],
    statusBuka: true,
    foto: 'assets/images/arena-cendana.png',
  };

  const facilitySets = [
    ['Vinyl Pro', 'Parkir Luas', 'Toilet', 'Mushola'],
    ['Karpet BWF', 'Kantin', 'Toilet', 'Parkir'],
    ['Indoor AC', 'Tribun', 'Loker', 'Parkir'],
    ['Rumput FIFA', 'Lampu LED', 'Kafe', 'Parkir'],
    ['Panoramic Glass', 'Pro Shop', 'Shower', 'Kafe'],
  ];

  const sqlVenues = SQL_SEED.venue.map((v, idx) => {
    const [buka = '07:00', tutup = '22:00'] = (v.jamOperasional || '07:00 - 22:00').split('-').map((s) => s.trim());
    return {
      ...v,
      kota: v.lokasi && v.lokasi.includes('Cimahi') ? 'Cimahi' : 'Bandung',
      jamBuka: buka,
      jamTutup: tutup,
      rating: Number((4.6 + ((idx % 4) * 0.1)).toFixed(1)),
      ulasan: 42 + idx * 9,
      fasilitas: facilitySets[idx % facilitySets.length],
      statusBuka: true,
      foto: 'assets/images/arena-cendana.png',
    };
  });

  const venues = [cendanaVenue, ...sqlVenues];

  // 3. Lapangan: Arena Cendana Futsal 1 & 2 (IDs 101, 102) + 37 SQL fields
  const cendanaFields = [
    { lapanganID: 101, venueID: 0, namaLapangan: 'Futsal 1', jenisOlahraga: 'Futsal', tarifPerJam: 180000 },
    { lapanganID: 102, venueID: 0, namaLapangan: 'Futsal 2', jenisOlahraga: 'Futsal', tarifPerJam: 180000 },
  ];

  const lapangan = [...cendanaFields, ...SQL_SEED.lapangan];

  // 4. Bookings, Slots, Payments: Arena Cendana 27 Nov 2026 demo bookings + 45 SQL bookings
  const cendanaBookingsRaw = [
    { code: 'AYO-2511-014', nama: 'Dita Pramesti', userID: 101, lapanganID: 101, tanggal: '2026-11-27', jamMulai: '19:00', jamSelesai: '20:00', metode: 'QRIS', statusBooking: 'Lunas', statusBayar: 'Berhasil', statusSlot: 'Dipesan', tglTransaksi: '2026-11-27 18:44:00', hp: '081234567421', email: 'dita.pramesti@contoh.id' },
    { code: 'AYO-2511-001', nama: 'Rina Kartika', userID: 34, lapanganID: 101, tanggal: '2026-11-27', jamMulai: '12:00', jamSelesai: '13:00', metode: 'QRIS', statusBooking: 'Lunas', statusBayar: 'Berhasil', statusSlot: 'Dipesan', tglTransaksi: '2026-11-27 10:12:00', hp: '081234567834', email: 'rina.kartika@mail.com' },
    { code: 'AYO-2511-002', nama: 'Andi Setiawan', userID: 21, lapanganID: 101, tanggal: '2026-11-27', jamMulai: '13:00', jamSelesai: '14:00', metode: 'QRIS', statusBooking: 'Lunas', statusBayar: 'Berhasil', statusSlot: 'Dipesan', tglTransaksi: '2026-11-27 10:40:00', hp: '081234567821', email: 'andi.setiawan@mail.com' },
    { code: 'AYO-2511-003', nama: 'Rafi Nugraha', userID: 5, lapanganID: 101, tanggal: '2026-11-27', jamMulai: '17:00', jamSelesai: '18:00', metode: 'Virtual Account', statusBooking: 'Lunas', statusBayar: 'Berhasil', statusSlot: 'Dipesan', tglTransaksi: '2026-11-27 14:20:00', hp: '081234567805', email: 'rafi.nugraha@mail.com' },
    { code: 'AYO-2511-013', nama: 'Nadia Putri', userID: 2, lapanganID: 101, tanggal: '2026-11-27', jamMulai: '21:00', jamSelesai: '22:00', metode: 'QRIS', statusBooking: 'Lunas', statusBayar: 'Berhasil', statusSlot: 'Dipesan', tglTransaksi: '2026-11-27 17:10:00', hp: '081234567802', email: 'nadia.putri@mail.com' },
    { code: 'AYO-2511-004', nama: 'Bima Saputra', userID: 17, lapanganID: 102, tanggal: '2026-11-27', jamMulai: '12:00', jamSelesai: '13:00', metode: 'Virtual Account', statusBooking: 'Lunas', statusBayar: 'Berhasil', statusSlot: 'Dipesan', tglTransaksi: '2026-11-27 09:30:00', hp: '081234567817', email: 'bima.saputra@mail.com' },
    { code: 'AYO-2511-005', nama: 'Rini Anggraeni', userID: 32, lapanganID: 102, tanggal: '2026-11-27', jamMulai: '14:00', jamSelesai: '15:00', metode: 'QRIS', statusBooking: 'Lunas', statusBayar: 'Berhasil', statusSlot: 'Dipesan', tglTransaksi: '2026-11-27 11:05:00', hp: '081234567832', email: 'rini.anggraeni@mail.com' },
    { code: 'AYO-2511-006', nama: 'Adit Firmansyah', userID: 19, lapanganID: 102, tanggal: '2026-11-27', jamMulai: '16:00', jamSelesai: '17:00', metode: 'E-Wallet', statusBooking: 'Lunas', statusBayar: 'Berhasil', statusSlot: 'Dipesan', tglTransaksi: '2026-11-27 13:15:00', hp: '081234567819', email: 'adit.firmansyah@mail.com' },
    { code: 'AYO-2511-007', nama: 'Fauzan Akbar', userID: 35, lapanganID: 102, tanggal: '2026-11-27', jamMulai: '18:00', jamSelesai: '19:00', metode: 'Virtual Account', statusBooking: 'Lunas', statusBayar: 'Berhasil', statusSlot: 'Dipesan', tglTransaksi: '2026-11-27 15:40:00', hp: '081234567835', email: 'fauzan.akbar@mail.com' },
    { code: 'AYO-2511-012', nama: 'Raka Wijaya', userID: 1, lapanganID: 102, tanggal: '2026-11-27', jamMulai: '20:00', jamSelesai: '21:00', metode: 'QRIS', statusBooking: 'Lunas', statusBayar: 'Berhasil', statusSlot: 'Dipesan', tglTransaksi: '2026-11-27 16:50:00', hp: '081234567801', email: 'raka.wijaya@mail.com' },
    // 2 Pending Follow-up bookings from Figma D01 ("Perlu ditindaklanjuti")
    { code: 'AYO-2511-015', nama: 'Yoga Saputra', userID: 11, lapanganID: 102, tanggal: '2026-11-28', jamMulai: '18:00', jamSelesai: '19:00', metode: 'QRIS', statusBooking: 'Menunggu', statusBayar: 'Menunggu', statusSlot: 'Terkunci', tglTransaksi: '2026-11-27 18:50:00', hp: '081234567811', email: 'yoga.saputra@mail.com' },
    { code: 'AYO-2511-016', nama: 'Sari Lestari', userID: 26, lapanganID: 101, tanggal: '2026-11-28', jamMulai: '20:00', jamSelesai: '21:00', metode: 'Virtual Account', statusBooking: 'Menunggu', statusBayar: 'Menunggu', statusSlot: 'Terkunci', tglTransaksi: '2026-11-27 18:55:00', hp: '081234567826', email: 'sari.lestari@mail.com' },
  ];

  const bookings = [];
  const slots = [];
  const payments = [];

  cendanaBookingsRaw.forEach((b, i) => {
    const bid = 1001 + i;
    const sid = 1001 + i;
    const pid = 1001 + i;
    bookings.push({
      bookingID: bid,
      kodeBooking: b.code,
      userID: b.userID,
      pemesanNama: b.nama,
      pemesanHp: b.hp,
      pemesanEmail: b.email,
      venueID: 0,
      lapanganID: b.lapanganID,
      tglTransaksi: b.tglTransaksi,
      statusBooking: b.statusBooking,
      riwayat: b.statusBooking === 'Lunas'
        ? [
            { waktu: '18.42', label: 'Slot Terkunci · Booking Menunggu' },
            { waktu: '18.44', label: `Pembayaran ${b.metode} Berhasil · Booking Lunas · Slot Dipesan` },
          ]
        : [
            { waktu: '18.50', label: 'Slot Terkunci · Booking Menunggu Pembayaran (batas 15 menit)' },
          ],
    });
    slots.push({
      slotID: sid,
      lapanganID: b.lapanganID,
      bookingID: bid,
      tanggal: b.tanggal,
      jamMulai: b.jamMulai,
      jamSelesai: b.jamSelesai,
      status: b.statusSlot,
    });
    payments.push({
      pembayaranID: pid,
      bookingID: bid,
      metodeBayar: b.metode,
      jumlahBayar: 180000,
      statusBayar: b.statusBayar,
    });
  });

  // Add closed & temporary locked slots on Arena Cendana 27 Nov 2026 matching Figma D02
  slots.push(
    { slotID: 1091, lapanganID: 101, bookingID: null, tanggal: '2026-11-27', jamMulai: '15:00', jamSelesai: '16:00', status: 'Ditutup', alasan: 'Perawatan rumput sintetis' },
    { slotID: 1092, lapanganID: 102, bookingID: null, tanggal: '2026-11-27', jamMulai: '15:00', jamSelesai: '16:00', status: 'Terkunci', alasan: 'Checkout berlangsung' },
  );

  // Merge all 45 SQL bookings, slots, and payments!
  const userMap = new Map(users.map((u) => [u.userID, u]));
  const fieldMap = new Map(lapangan.map((f) => [f.lapanganID, f]));

  SQL_SEED.booking.forEach((b) => {
    const u = userMap.get(b.userID);
    const s = SQL_SEED.jadwalslot.find((x) => x.bookingID === b.bookingID);
    const f = s ? fieldMap.get(s.lapanganID) : null;
    const p = SQL_SEED.pembayaran.find((x) => x.bookingID === b.bookingID);
    const monthPart = (b.tglTransaksi || '2026-11-01').slice(5, 7);
    const code = `AYO-26${monthPart}-${String(b.bookingID).padStart(3, '0')}`;

    bookings.push({
      bookingID: b.bookingID,
      kodeBooking: code,
      userID: b.userID,
      pemesanNama: u ? u.nama : `User #${b.userID}`,
      pemesanHp: u ? u.nomorHp : '081200000000',
      pemesanEmail: u ? u.email : 'user@mail.com',
      venueID: f ? f.venueID : 1,
      lapanganID: s ? s.lapanganID : 1,
      tglTransaksi: b.tglTransaksi,
      statusBooking: b.statusBooking,
      riwayat: [
        { waktu: (b.tglTransaksi || '').slice(11, 16) || '10:00', label: `Transaksi dicatat · Status ${b.statusBooking}` },
      ],
    });

    if (s) {
      slots.push({
        slotID: s.slotID,
        lapanganID: s.lapanganID,
        bookingID: s.bookingID,
        tanggal: s.tanggal,
        jamMulai: (s.jamMulai || '10:00:00').slice(0, 5),
        jamSelesai: (s.jamSelesai || '11:00:00').slice(0, 5),
        status: s.status === 'Booked' ? 'Dipesan' : s.status,
      });
    }

    if (p) {
      payments.push({
        pembayaranID: p.pembayaranID,
        bookingID: p.bookingID,
        metodeBayar: p.metodeBayar,
        jumlahBayar: Number(p.jumlahBayar),
        statusBayar: p.statusBayar,
      });
    }
  });

  // 5. Club & Members (Cendana FC from Figma M09)
  const club = {
    clubID: 1,
    namaKlub: 'CENDANA FC',
    kota: 'Bandung',
    olahraga: 'Futsal',
    tahunBerdiri: 2023,
    logo: 'assets/images/logo-cendana-fc.png',
    deskripsi: 'Komunitas futsal rutin Jumat malam area Cicendo & Cendana Bandung.',
    anggota: [
      { userID: 102, nama: 'Raka Putra', peran: 'Manajer', avatar: 'assets/images/avatar-raka.png', posisi: 'Anchor', nomor: 4 },
      { userID: 101, nama: 'Dita Pramesti', peran: 'Pemain', avatar: 'assets/images/avatar-dita.png', posisi: 'Flank', nomor: 10 },
      { userID: 103, nama: 'Fajar Maulana', peran: 'Host', avatar: 'assets/images/avatar-fajar.png', posisi: 'Pivot', nomor: 9 },
      { userID: 3, nama: 'Bagas Wijaya', peran: 'Pemain', avatar: '', posisi: 'Flank', nomor: 8 },
      { userID: 21, nama: 'Andi Setiawan', peran: 'Pemain', avatar: '', posisi: 'GK', nomor: 1 },
      { userID: 19, nama: 'Rizky Firmansyah', peran: 'Pemain', avatar: '', posisi: 'Anchor', nomor: 6 },
      { userID: 39, nama: 'Gilang Ramadhan', peran: 'Pemain', avatar: '', posisi: 'Flank', nomor: 7 },
      { userID: 25, nama: 'Bayu Aditya', peran: 'Pemain', avatar: '', posisi: 'Pivot', nomor: 11 },
      { userID: 15, nama: 'Arif Hidayat', peran: 'Pemain', avatar: '', posisi: 'GK', nomor: 12 },
      { userID: 23, nama: 'Taufik Rahman', peran: 'Pemain', avatar: '', posisi: 'Flank', nomor: 5 },
    ],
  };

  // 6. Main Bareng (Mabar) Sessions (M10, M11, M12)
  const mabarList = [
    {
      mabarID: 1,
      judul: 'Futsal santai Cendana',
      olahraga: 'Futsal',
      venueID: 0,
      namaVenue: 'Arena Cendana Bandung',
      lapanganNama: 'Futsal 1',
      tanggal: '2026-11-27',
      jamMulai: '19:00',
      jamSelesai: '20:00',
      tingkat: 'Semua tingkat kemampuan',
      hostUserID: 103,
      hostNama: 'Fajar Maulana',
      kuota: 10,
      iuran: 30000,
      peserta: ['Raka', 'Fajar', 'Andi', 'Bagas', 'Rizky', 'Gilang', 'Bayu'],
      foto: 'assets/images/arena-cendana.png',
    },
    {
      mabarID: 2,
      judul: 'Fun Futsal Malam Minggu',
      olahraga: 'Futsal',
      venueID: 1,
      namaVenue: 'Gor Futsal Merdeka Bandung',
      lapanganNama: 'Lapangan Futsal A (Vinyl)',
      tanggal: '2026-11-27',
      jamMulai: '20:00',
      jamSelesai: '21:00',
      tingkat: 'Menengah',
      hostUserID: 1,
      hostNama: 'Raka Pratama',
      kuota: 10,
      iuran: 35000,
      peserta: ['Raka', 'Bagas', 'Fajar', 'Dimas', 'Hendra', 'Yoga', 'Reza', 'Arif', 'Bima', 'Galih'],
      foto: 'assets/images/arena-cendana.png',
    },
    {
      mabarID: 3,
      judul: 'Badminton Ceria Siliwangi',
      olahraga: 'Badminton',
      venueID: 2,
      namaVenue: 'Arena Badminton Siliwangi',
      lapanganNama: 'Court Badminton 1 (Karpet BWF)',
      tanggal: '2026-11-28',
      jamMulai: '08:00',
      jamSelesai: '10:00',
      tingkat: 'Pemula - Menengah',
      hostUserID: 2,
      hostNama: 'Nadia Kusuma',
      kuota: 8,
      iuran: 25000,
      peserta: ['Nadia', 'Salsa', 'Aulia', 'Tari', 'Citra'],
      foto: 'assets/images/arena-cendana.png',
    },
    {
      mabarID: 4,
      judul: 'Mini Soccer Dago Pressing',
      olahraga: 'Mini Soccer',
      venueID: 4,
      namaVenue: 'Mini Soccer Dago Highland',
      lapanganNama: 'Mini Soccer Pitch 1 (FIFA Quality)',
      tanggal: '2026-11-29',
      jamMulai: '16:00',
      jamSelesai: '18:00',
      tingkat: 'Kompetitif',
      hostUserID: 7,
      hostNama: 'Dimas Saputra',
      kuota: 14,
      iuran: 55000,
      peserta: ['Dimas', 'Hendra', 'Yoga', 'Reza', 'Arif', 'Bima', 'Rizky', 'Galih', 'Taufik', 'Bayu'],
      foto: 'assets/images/arena-cendana.png',
    },
  ];

  // 7. Sparring Challenges & Match Chat (M13, M14)
  const sparringList = [
    {
      sparringID: 1,
      arah: 'masuk',
      lawan: 'GARUDA FC',
      pengirim: 'Cendana FC',
      tanggal: '2026-11-27',
      waktu: '19.00–20.00',
      venue: 'Arena Cendana',
      catatan: 'Yuk tanding persahabatan. Siap bermain sportif!',
      status: 'Menunggu respons', // Menunggu respons | Diterima | Ditolak
    },
    {
      sparringID: 2,
      arah: 'terkirim',
      lawan: 'RAJAWALI FC',
      pengirim: 'Cendana FC',
      tanggal: '2026-12-04',
      waktu: '20.00–21.00',
      venue: 'Gor Futsal Merdeka Bandung',
      catatan: 'Latih tanding persiapan Bandung Futsal Cup.',
      status: 'Menunggu respons',
    },
  ];

  const chatMessages = [
    {
      id: 1,
      sparringID: 1,
      pengirim: 'Raka · Manajer Cendana',
      isMine: true,
      waktu: '17.25',
      status: 'Terkirim',
      teks: 'Kita pakai formasi 1-2-1. Dita, coba geser ke kanan untuk buka ruang.',
      tacticCard: null,
    },
    {
      id: 2,
      sparringID: 1,
      pengirim: 'Bima · Garuda FC',
      isMine: false,
      waktu: '17.26',
      status: '',
      teks: 'Siap. Sampai jumpa di lapangan!',
      tacticCard: null,
    },
  ];

  // 8. Tactical Formations (Figma M15 + SQL formasi_taktik)
  const formations = [
    {
      formasiID: 100,
      pembuatUserID: 102,
      namaFormasi: 'Formasi menyerang',
      skema: '1-2-1',
      tim: 'Cendana FC',
      tglDibuat: '2026-11-27 17:30:00',
      pemain: [
        { no: 9, pos: 'Pivot', nama: 'Fajar', x: 50, y: 14 },
        { no: 10, pos: 'Playmaker', nama: 'Dita', x: 50, y: 34 },
        { no: 4, pos: 'Flank L', nama: 'Raka', x: 27, y: 58 },
        { no: 8, pos: 'Flank R', nama: 'Bagas', x: 73, y: 58 },
        { no: 1, pos: 'GK', nama: 'Andi', x: 50, y: 83 },
      ],
    },
    ...SQL_SEED.formasi_taktik.map((ft) => {
      let parsed = { skema: '1-2-1', pemain: [] };
      try { parsed = JSON.parse(ft.dataKoordinatJson); } catch (_) {}
      // Rotate horizontal SQL coords (x:10..85, y:15..85) to vertical pitch view
      return {
        formasiID: ft.formasiID,
        pembuatUserID: ft.pembuatUserID,
        namaFormasi: ft.namaFormasi,
        skema: parsed.skema || 'Custom',
        tim: ft.formasiID === 1 ? 'Futsal Malam Jumat' : 'Dago Mini Soccer',
        tglDibuat: ft.tglDibuat,
        pemain: (parsed.pemain || []).map((p) => ({
          no: p.no,
          pos: p.pos,
          nama: p.pos,
          x: Math.max(12, Math.min(88, p.y)),
          y: Math.max(12, Math.min(88, 100 - p.x)),
        })),
      };
    }),
  ];

  // 9. Gametime, Leaderboard, MatchCam (M16, M17, M18)
  const gametime = {
    matchID: 1,
    timA: 'CENDANA FC',
    timB: 'GARUDA FC',
    tanggal: '27 Nov 2026',
    jenis: 'Futsal persahabatan',
    skorA: 3,
    skorB: 2,
    golDita: 2,
    assistDita: 1,
    kartuKuning: 0,
    confirmed: false,
  };

  const leaderboardTeams = [
    { tim: 'Cendana FC', main: 8, menang: 6, seri: 1, kalah: 1, poin: 19 },
    { tim: 'Garuda FC', main: 8, menang: 5, seri: 1, kalah: 2, poin: 16 },
    { tim: 'Rajawali FC', main: 8, menang: 4, seri: 2, kalah: 2, poin: 14 },
    { tim: 'Pusaka FC', main: 8, menang: 3, seri: 2, kalah: 3, poin: 11 },
  ];

  const leaderboardPlayers = [
    { nama: 'Dita Pramesti', tim: 'Cendana FC', main: 8, gol: 11, assist: 6, rating: 8.9 },
    { nama: 'Fajar Maulana', tim: 'Cendana FC', main: 8, gol: 9, assist: 4, rating: 8.5 },
    { nama: 'Bima Saputra', tim: 'Garuda FC', main: 8, gol: 8, assist: 5, rating: 8.4 },
    { nama: 'Raka Putra', tim: 'Cendana FC', main: 8, gol: 4, assist: 9, rating: 8.6 },
    { nama: 'Bagas Wijaya', tim: 'Cendana FC', main: 7, gol: 6, assist: 3, rating: 8.1 },
  ];

  const matchcamClips = [
    {
      clipID: 1,
      judul: 'Gol Dita · menit 24',
      sub: 'Futsal 1 · 19.24 WIB · 00.28',
      durasi: '00.28',
      durasiDetik: 28,
      pertandingan: 'Cendana FC 3–2 Garuda FC · 27 Nov 2026',
      thumb: 'assets/images/arena-cendana.png',
      downloaded: false,
    },
    {
      clipID: 2,
      judul: 'Peluang terbaik · 00.42',
      sub: 'Futsal 1 · 19.38 WIB · 00.42',
      durasi: '00.42',
      durasiDetik: 42,
      pertandingan: 'Cendana FC 3–2 Garuda FC · 27 Nov 2026',
      thumb: 'assets/images/arena-cendana.png',
      downloaded: false,
    },
    {
      clipID: 3,
      judul: 'Assist Raka ke Fajar · menit 11',
      sub: 'Futsal 1 · 19.11 WIB · 00.19',
      durasi: '00.19',
      durasiDetik: 19,
      pertandingan: 'Cendana FC 3–2 Garuda FC · 27 Nov 2026',
      thumb: 'assets/images/arena-cendana.png',
      downloaded: false,
    },
  ];

  // 10. Tournaments, Roster & KYC Identity Verification (M19, M20 + SQL tables)
  const tournaments = [
    {
      turnamenID: 100,
      namaTurnamen: 'Bandung Futsal Cup',
      batasPendaftaran: '2026-11-28 18:00:00',
      batasLabel: '28 Nov · 18.00',
      statusTurnamen: 'Buka Pendaftaran',
      namaTim: 'Cendana FC',
      rosterSubmitted: false,
      rosterLocked: false,
      terakhirDiubah: 'Diubah Raka · 27 Nov, 16.30 WIB',
      anggotaRoster: [
        { userID: 101, nama: 'Dita Pramesti', statusRoster: 'Aktif' },
        { userID: 102, nama: 'Raka Putra', statusRoster: 'Aktif' },
        { userID: 103, nama: 'Fajar Maulana', statusRoster: 'Aktif' },
        { userID: 3, nama: 'Bagas Wijaya', statusRoster: 'Aktif' },
        { userID: 21, nama: 'Andi Setiawan', statusRoster: 'Aktif' },
      ],
    },
    ...SQL_SEED.turnamen.map((t) => {
      const roster = SQL_SEED.roster_turnamen.filter((r) => r.turnamenID === t.turnamenID);
      return {
        ...t,
        batasLabel: t.batasPendaftaran.slice(0, 16),
        namaTim: roster[0]?.namaTim || 'Cendana FC',
        rosterSubmitted: t.statusTurnamen !== 'Buka Pendaftaran',
        rosterLocked: t.statusTurnamen === 'Selesai',
        terakhirDiubah: roster[0]?.waktuPerubahan || t.batasPendaftaran,
        anggotaRoster: roster.map((r) => {
          const u = userMap.get(r.userID);
          return {
            userID: r.userID,
            nama: u ? u.nama : `Pemain #${r.userID}`,
            statusRoster: r.statusRoster,
          };
        }),
      };
    }),
  ];

  const verifications = [
    // Dita starts unverified per Figma M19/M20 demo flow so user can run KYC live!
    { verifikasiID: 101, userID: 101, nik: '', fotoKtpUrl: '', statusVerifikasi: 'Belum verifikasi', tglVerifikasi: null },
    { verifikasiID: 102, userID: 102, nik: '3273091408980102', fotoKtpUrl: 'ktp_raka.jpg', statusVerifikasi: 'Terverifikasi', tglVerifikasi: '2026-10-12 09:30:00' },
    { verifikasiID: 103, userID: 103, nik: '3273092205970103', fotoKtpUrl: 'ktp_fajar.jpg', statusVerifikasi: 'Terverifikasi', tglVerifikasi: '2026-10-14 14:20:00' },
    { verifikasiID: 104, userID: 21, nik: '3273091103960021', fotoKtpUrl: 'ktp_andi.jpg', statusVerifikasi: 'Terverifikasi', tglVerifikasi: '2026-10-15 11:00:00' },
    ...SQL_SEED.verifikasi_identitas,
  ];

  // 11. Kas Komunitas & Mutasi Kas (M21, M22 + SQL tables)
  const kasKomunitas = [
    {
      kasID: 100,
      hostUserID: 102,
      namaKomunitas: 'Kas Cendana FC',
      saldoAwal: 240000,
      totalSaldo: 270000,
      rencanaSewa: 'Rencana sewa Futsal 1 Rp180.000. Hanya pengurus yang dapat mengajukan pencairan.',
    },
    ...SQL_SEED.kas_komunitas.map((k) => ({
      ...k,
      saldoAwal: Number(k.totalSaldo),
      totalSaldo: Number(k.totalSaldo),
      rencanaSewa: 'Transparansi kas komunitas terbuka untuk seluruh anggota.',
    })),
  ];

  const mutasiKas = [
    {
      mutasiID: 101,
      kasID: 100,
      aktorUserID: 101,
      aktorNama: 'Dita Pramesti',
      jenisMutasi: 'Masuk',
      nominal: 30000,
      judul: 'Iuran mabar · Dita Pramesti',
      keteranganTujuan: 'Untuk futsal Jumat malam',
      rekening: 'QRIS AYO Escrow',
      tglMutasi: '27 Nov 2026 · 17.35 WIB',
    },
    {
      mutasiID: 102,
      kasID: 100,
      aktorUserID: 102,
      aktorNama: 'Bendahara Raka',
      jenisMutasi: 'Masuk',
      nominal: 240000,
      judul: 'Saldo awal tim',
      keteranganTujuan: 'Kas akumulasi iuran rutin November',
      rekening: 'Kas Cendana FC',
      tglMutasi: '26 Nov 2026 · 19.00 WIB',
    },
    ...SQL_SEED.mutasi_kas.map((m) => {
      const u = userMap.get(m.aktorUserID);
      return {
        ...m,
        nominal: Number(m.nominal),
        aktorNama: u ? u.nama : `Anggota #${m.aktorUserID}`,
        judul: m.jenisMutasi === 'Masuk' ? `Setoran · ${u ? u.nama : 'Anggota'}` : `Pencairan · ${u ? u.nama : 'Pengurus'}`,
        rekening: m.jenisMutasi === 'Keluar' ? 'Transfer Venue' : 'Kas Komunitas',
      };
    }),
  ];

  return {
    session: {
      isAuthenticated: false,
      mode: 'player', // 'player' | 'admin'
      playerPersona: 'pemain', // 'pemain' | 'host' | 'manajer'
      currentUserID: null,
      selectedCity: 'Bandung',
      adminVenueID: 0,
      adminDate: '2026-11-27',
      beforePaymentDemo: false,
    },
    draftBooking: {
      venueID: 0,
      lapanganID: 101,
      tanggal: '2026-11-27',
      selectedHours: ['20:00'], // Default available slot ready for quick booking
      activeBookingID: 1001, // Dita's AYO-2511-014
      paymentMethod: 'QRIS',
      paymentContext: 'booking', // 'booking' | 'mabar'
      mabarID: null,
    },
    users,
    venues,
    lapangan,
    bookings,
    slots,
    payments,
    club,
    mabarList,
    sparringList,
    chatMessages,
    formations,
    gametime,
    leaderboardTeams,
    leaderboardPlayers,
    matchcamClips,
    tournaments,
    verifications,
    kasKomunitas,
    mutasiKas,
    nextIds: {
      booking: 2000,
      slot: 2000,
      payment: 2000,
      lapangan: 200,
      mabar: 10,
      sparring: 10,
      chat: 10,
      formasi: 200,
      mutasi: 200,
      verifikasi: 200,
    },
  };
}

function maxId(list, key, floor) {
  let max = floor;
  for (const item of list || []) {
    const val = Number(item?.[key]);
    if (!Number.isNaN(val) && val >= max) max = val + 1;
  }
  return max;
}

class AyoStore {
  constructor() {
    this.listeners = new Set();
    this.state = this.load();
    this.dbStatus = isSupabaseConfigured() ? 'syncing' : 'local';
    this.dbError = null;
    this.lastSyncAt = 0;
    this._hydrating = null;
    this._writeQueue = Promise.resolve();
  }

  enqueueSync(taskFn) {
    if (!isSupabaseConfigured()) return Promise.resolve();
    this._writeQueue = this._writeQueue
      .then(() => taskFn())
      .catch((err) => console.warn('[AYO DB] Sync task error:', err));
    return this._writeQueue;
  }

  async hydrateFromSupabase(force = false) {
    if (!isSupabaseConfigured()) {
      this.dbStatus = 'local';
      return false;
    }
    const now = Date.now();
    if (!force && now - this.lastSyncAt < 4000) return false;
    if (this._hydrating) return this._hydrating;

    this._hydrating = (async () => {
      try {
        await this._writeQueue;
        const remote = await fetchAllFromSupabase();
        if (!remote || !remote.users?.length || !remote.venues?.length) {
          this.dbStatus = 'empty';
          console.warn('[AYO DB] Supabase terhubung, namun tabel masih kosong. Jalankan supabase/schema.sql di SQL Editor.');
          return false;
        }

        // Preserve active session user if created offline before sync
        let mergedUsers = remote.users;
        if (this.state.session.isAuthenticated && this.state.session.currentUserID) {
          const existsRemote = remote.users.some((u) => u.userID === this.state.session.currentUserID);
          if (!existsRemote) {
            const localUser = this.state.users.find((u) => u.userID === this.state.session.currentUserID);
            if (localUser) {
              mergedUsers = [localUser, ...remote.users];
              sbUpsert('users', mappers.toDbUser(localUser), 'user_id');
            }
          }
        }

        this.state.users = mergedUsers;
        this.state.venues = remote.venues;
        this.state.lapangan = remote.lapangan;
        this.state.bookings = remote.bookings;
        this.state.slots = remote.slots;
        this.state.payments = remote.payments;
        this.state.kasKomunitas = remote.kasKomunitas;
        this.state.mutasiKas = remote.mutasiKas;
        this.state.formations = remote.formations;
        this.state.tournaments = remote.tournaments;
        this.state.verifications = remote.verifications;
        if (remote.club) this.state.club = remote.club;
        this.state.mabarList = remote.mabarList;
        this.state.sparringList = remote.sparringList;
        this.state.chatMessages = remote.chatMessages;
        if (remote.gametime) this.state.gametime = remote.gametime;
        if (remote.leaderboardTeams?.length) this.state.leaderboardTeams = remote.leaderboardTeams;
        if (remote.leaderboardPlayers?.length) this.state.leaderboardPlayers = remote.leaderboardPlayers;
        if (remote.matchcamClips?.length) this.state.matchcamClips = remote.matchcamClips;

        // Recompute nextIds safely above highest DB IDs to prevent multi-device PK collisions
        this.state.nextIds = {
          booking: maxId(this.state.bookings, 'bookingID', 2000),
          slot: maxId(this.state.slots, 'slotID', 2000),
          payment: maxId(this.state.payments, 'pembayaranID', 2000),
          lapangan: maxId(this.state.lapangan, 'lapanganID', 200),
          mabar: maxId(this.state.mabarList, 'mabarID', 10),
          sparring: maxId(this.state.sparringList, 'sparringID', 10),
          chat: maxId(this.state.chatMessages, 'id', 10),
          formasi: maxId(this.state.formations, 'formasiID', 200),
          mutasi: maxId(this.state.mutasiKas, 'mutasiID', 200),
          verifikasi: maxId(this.state.verifications, 'verifikasiID', 200),
        };

        this.dbStatus = 'connected';
        this.dbError = null;
        this.lastSyncAt = Date.now();
        this.save();
        return true;
      } catch (err) {
        this.dbStatus = 'error';
        this.dbError = err.message;
        console.warn('[AYO DB] Gagal sinkronisasi Supabase (berjalan dengan cache lokal):', err.message);
        return false;
      } finally {
        this._hydrating = null;
      }
    })();

    return this._hydrating;
  }

  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.venues && parsed.bookings && parsed.session) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Resetting corrupted state:', err);
    }
    return buildInitialState();
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.warn('localStorage quota exceeded:', err);
    }
    this.listeners.forEach((fn) => fn(this.state));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  resetDemo() {
    this.state = buildInitialState();
    this.save();
  }

  // ---- Selectors ----
  getCurrentUser() {
    return this.state.users.find((u) => u.userID === this.state.session.currentUserID) || this.state.users[0];
  }

  getVenue(venueID) {
    return this.state.venues.find((v) => v.venueID === Number(venueID)) || this.state.venues[0];
  }

  getVenueFields(venueID) {
    return this.state.lapangan.filter((f) => f.venueID === Number(venueID));
  }

  getField(lapanganID) {
    return this.state.lapangan.find((f) => f.lapanganID === Number(lapanganID));
  }

  getUserVerification(userID) {
    return this.state.verifications.find((v) => v.userID === Number(userID)) || {
      userID,
      nik: '',
      statusVerifikasi: 'Belum verifikasi',
      tglVerifikasi: null,
    };
  }

  getBookingFull(bookingID) {
    const b = this.state.bookings.find((x) => x.bookingID === Number(bookingID));
    if (!b) return null;
    const bookingSlots = this.state.slots.filter((s) => s.bookingID === b.bookingID);
    const payment = this.state.payments.find((p) => p.bookingID === b.bookingID);
    const venue = this.getVenue(b.venueID);
    const field = this.getField(b.lapanganID);
    return { ...b, slots: bookingSlots, payment, venue, field };
  }

  getOperationalHours(venue) {
    const buka = parseInt((venue?.jamBuka || '12:00').split(':')[0], 10) || 12;
    const tutup = parseInt((venue?.jamTutup || '22:00').split(':')[0], 10) || 22;
    const start = Math.max(6, Math.min(buka, 20));
    const end = Math.max(start + 2, Math.min(tutup, 23));
    const hours = [];
    for (let h = start; h < end; h++) {
      hours.push(`${String(h).padStart(2, '0')}:00`);
    }
    return hours;
  }

  getSlotStatus(lapanganID, tanggal, jamMulai) {
    // Check if beforePaymentDemo hides Dita's AYO-2511-014 as pending/locked
    const slot = this.state.slots.find(
      (s) => s.lapanganID === Number(lapanganID) && s.tanggal === tanggal && s.jamMulai === jamMulai && s.status !== 'Tersedia'
    );
    if (!slot) {
      return { status: 'Tersedia', slot: null, booking: null };
    }
    const booking = slot.bookingID ? this.state.bookings.find((b) => b.bookingID === slot.bookingID) : null;
    if (this.state.session.beforePaymentDemo && booking?.kodeBooking === 'AYO-2511-014') {
      return { status: 'Terkunci', slot: { ...slot, status: 'Terkunci' }, booking: { ...booking, statusBooking: 'Menunggu' } };
    }
    return { status: slot.status, slot, booking };
  }

  // ---- Auth & Session ----
  isAuthenticated() {
    return Boolean(this.state.session.isAuthenticated && this.state.session.currentUserID);
  }

  logout() {
    this.state.session.isAuthenticated = false;
    this.state.session.currentUserID = null;
    this.save();
  }

  topUpSaldo(amount) {
    const num = Number(amount);
    if (isNaN(num) || num < 10000) return { ok: false, error: 'Minimal isi saldo Rp10.000.' };
    const user = this.getCurrentUser();
    user.saldoAyo = (user.saldoAyo || 0) + num;
    this.save();
    this.enqueueSync(() => sbPatch('users', `user_id=eq.${user.userID}`, { saldo_ayo: user.saldoAyo }));
    return { ok: true, saldo: user.saldoAyo };
  }

  login(identifier, password) {
    const clean = (identifier || '').trim().toLowerCase();
    const digits = clean.replace(/\D/g, '');
    if (!clean || (!clean.includes('@') && !/^08\d{7,}$/.test(digits))) {
      return { ok: false, error: 'Masukkan email atau nomor ponsel yang valid (contoh: dita.pramesti@contoh.id).' };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
    }
    const user = this.state.users.find(
      (u) => u.email.toLowerCase() === clean || (u.nomorHp && u.nomorHp.replace(/\D/g, '') === digits)
    );
    if (!user) {
      return { ok: false, error: 'Akun tidak ditemukan. Periksa email/nomor ponsel atau daftar akun baru.' };
    }
    this.state.session.isAuthenticated = true;
    this.state.session.currentUserID = user.userID;
    const isAdmin = user.accountType === 'admin' || user.userID === 104 || user.clubRole === 'Pengelola Venue';
    if (isAdmin) {
      this.state.session.mode = 'admin';
    } else {
      this.state.session.mode = 'player';
      this.state.session.playerPersona =
        user.clubRole === 'Manajer' ? 'manajer' : user.clubRole === 'Host' ? 'host' : 'pemain';
    }
    this.save();
    return { ok: true, user, isAdmin };
  }

  register({ nama, email, nomorHp, kataSandi, accountType = 'player' }) {
    if (!nama || nama.trim().length < 3) return { ok: false, error: 'Nama lengkap minimal 3 karakter.' };
    if (!email || !email.includes('@')) return { ok: false, error: 'Format email tidak valid.' };
    if (!kataSandi || kataSandi.length < 6) return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
    const exists = this.state.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) return { ok: false, error: 'Email sudah terdaftar. Silakan masuk.' };

    const isAdmin = accountType === 'admin';
    const newID = Math.max(...this.state.users.map((u) => u.userID)) + 1;
    const newUser = {
      userID: newID,
      nama: nama.trim(),
      email: email.trim(),
      nomorHp: (nomorHp || '081200009999').trim(),
      avatar: '',
      accountType: isAdmin ? 'admin' : 'player',
      clubRole: isAdmin ? 'Pengelola Venue' : 'Pemain',
      saldoAyo: 100000,
    };
    this.state.users.unshift(newUser);
    const newVerif = {
      verifikasiID: this.state.nextIds.verifikasi++,
      userID: newID,
      nik: '',
      fotoKtpUrl: '',
      statusVerifikasi: 'Belum verifikasi',
      tglVerifikasi: null,
    };
    this.state.verifications.push(newVerif);
    this.state.session.isAuthenticated = true;
    this.state.session.mode = isAdmin ? 'admin' : 'player';
    this.state.session.playerPersona = 'pemain';
    this.state.session.currentUserID = newID;
    this.save();
    this.enqueueSync(async () => {
      const res = await sbUpsert('users', mappers.toDbUser(newUser), 'user_id');
      if (res?.ok) {
        await sbUpsert('verifikasi_identitas', mappers.toDbVerifikasi(newVerif), 'user_id');
      }
    });
    return { ok: true, user: newUser, isAdmin };
  }

  // ---- Booking & Payment (UC-04, UC-06, FR-02..FR-05) ----
  setDraftBooking(patch) {
    this.state.draftBooking = { ...this.state.draftBooking, ...patch };
    this.save();
  }

  createPendingBooking({ venueID, lapanganID, tanggal, hours }) {
    if (!hours || !hours.length) {
      return { ok: false, error: 'Pilih minimal 1 slot jam terlebih dahulu.' };
    }
    // Check slot conflicts
    for (const h of hours) {
      const check = this.getSlotStatus(lapanganID, tanggal, h);
      if (check.status !== 'Tersedia') {
        return {
          ok: false,
          conflict: true,
          error: `Slot ${h} sudah ${check.status.toLowerCase()}. Pilih jam lain yang masih tersedia.`,
        };
      }
    }

    const user = this.getCurrentUser();
    const field = this.getField(lapanganID);
    const total = (field?.tarifPerJam || 180000) * hours.length;
    const bid = this.state.nextIds.booking++;
    const pid = this.state.nextIds.payment++;
    const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const timeLabel = new Date().toTimeString().slice(0, 5).replace(':', '.');
    const code = `AYO-2511-${String(bid - 1980).padStart(3, '0')}`;

    const newBooking = {
      bookingID: bid,
      kodeBooking: code,
      userID: user.userID,
      pemesanNama: user.nama,
      pemesanHp: user.nomorHp || '081234567421',
      pemesanEmail: user.email,
      venueID: Number(venueID),
      lapanganID: Number(lapanganID),
      tglTransaksi: nowStr,
      statusBooking: 'Menunggu',
      riwayat: [
        { waktu: timeLabel, label: `Slot Terkunci (${hours.length} jam) · Booking Menunggu Pembayaran` },
      ],
    };
    this.state.bookings.unshift(newBooking);

    const createdSlots = [];
    hours.sort().forEach((h) => {
      const endH = `${String(parseInt(h.split(':')[0], 10) + 1).padStart(2, '0')}:00`;
      const newSlot = {
        slotID: this.state.nextIds.slot++,
        lapanganID: Number(lapanganID),
        bookingID: bid,
        tanggal,
        jamMulai: h,
        jamSelesai: endH,
        status: 'Terkunci',
      };
      this.state.slots.push(newSlot);
      createdSlots.push(newSlot);
    });

    const newPayment = {
      pembayaranID: pid,
      bookingID: bid,
      metodeBayar: this.state.draftBooking.paymentMethod || 'QRIS',
      jumlahBayar: total,
      statusBayar: 'Menunggu',
    };
    this.state.payments.unshift(newPayment);

    this.state.draftBooking.activeBookingID = bid;
    this.state.draftBooking.paymentContext = 'booking';
    this.save();
    this.enqueueSync(async () => {
      const res = await sbUpsert('booking', mappers.toDbBooking(newBooking), 'booking_id');
      if (res?.ok) {
        await Promise.all([
          sbUpsert('jadwalslot', createdSlots.map(mappers.toDbSlot), 'slot_id'),
          sbUpsert('pembayaran', mappers.toDbPayment(newPayment), 'pembayaran_id'),
        ]);
      }
    });
    return { ok: true, booking: newBooking, payment: newPayment };
  }

  completePayment(bookingID, method) {
    const b = this.state.bookings.find((x) => x.bookingID === Number(bookingID));
    const p = this.state.payments.find((x) => x.bookingID === Number(bookingID));
    if (!b || !p) return { ok: false, error: 'Data booking tidak ditemukan.' };

    const user = this.getCurrentUser();
    if (method === 'Saldo AYO' && (user.saldoAyo || 0) < p.jumlahBayar) {
      return {
        ok: false,
        insufficientBalance: true,
        error: `Saldo AYO (${formatRp(user.saldoAyo)}) tidak mencukupi untuk tagihan ${formatRp(p.jumlahBayar)}.`,
      };
    }

    if (method === 'Saldo AYO') {
      user.saldoAyo -= p.jumlahBayar;
    }

    const timeLabel = new Date().toTimeString().slice(0, 5).replace(':', '.');
    b.statusBooking = 'Lunas';
    p.metodeBayar = method;
    p.statusBayar = 'Berhasil';
    this.state.slots.forEach((s) => {
      if (s.bookingID === b.bookingID) s.status = 'Dipesan';
    });
    b.riwayat.push({
      waktu: timeLabel,
      label: `Pembayaran ${method} Berhasil · Booking Lunas · Slot Dipesan`,
    });
    this.save();
    this.enqueueSync(async () => {
      const tasks = [
        sbPatch('booking', `booking_id=eq.${b.bookingID}`, { status_booking: b.statusBooking, riwayat: b.riwayat }),
        sbPatch('pembayaran', `booking_id=eq.${b.bookingID}`, { metode_bayar: p.metodeBayar, status_bayar: p.statusBayar }),
        sbPatch('jadwalslot', `booking_id=eq.${b.bookingID}`, { status: 'Dipesan' }),
      ];
      if (method === 'Saldo AYO') {
        tasks.push(sbPatch('users', `user_id=eq.${user.userID}`, { saldo_ayo: user.saldoAyo }));
      }
      await Promise.all(tasks);
    });
    return { ok: true, booking: b };
  }

  markPaymentChecking(bookingID, method) {
    const b = this.state.bookings.find((x) => x.bookingID === Number(bookingID));
    const p = this.state.payments.find((x) => x.bookingID === Number(bookingID));
    if (!b || !p) return;
    p.metodeBayar = method;
    p.statusBayar = 'Menunggu';
    b.statusBooking = 'Menunggu';
    b.riwayat.push({
      waktu: new Date().toTimeString().slice(0, 5).replace(':', '.'),
      label: `Pembayaran ${method} sedang diperiksa sistem`,
    });
    this.save();
    this.enqueueSync(() => Promise.all([
      sbPatch('booking', `booking_id=eq.${b.bookingID}`, { status_booking: b.statusBooking, riwayat: b.riwayat }),
      sbPatch('pembayaran', `booking_id=eq.${b.bookingID}`, { metode_bayar: p.metodeBayar, status_bayar: p.statusBayar }),
    ]));
  }

  expireBooking(bookingID) {
    const b = this.state.bookings.find((x) => x.bookingID === Number(bookingID));
    const p = this.state.payments.find((x) => x.bookingID === Number(bookingID));
    if (!b || !p) return;
    b.statusBooking = 'Kedaluwarsa';
    p.statusBayar = 'Kedaluwarsa';
    // Release locked slot back to Tersedia!
    this.state.slots.forEach((s) => {
      if (s.bookingID === b.bookingID) s.status = 'Tersedia';
    });
    b.riwayat.push({
      waktu: new Date().toTimeString().slice(0, 5).replace(':', '.'),
      label: 'Batas waktu 15 menit habis · Booking Kedaluwarsa · Slot dilepas kembali',
    });
    this.save();
    this.enqueueSync(() => Promise.all([
      sbPatch('booking', `booking_id=eq.${b.bookingID}`, { status_booking: b.statusBooking, riwayat: b.riwayat }),
      sbPatch('pembayaran', `booking_id=eq.${b.bookingID}`, { status_bayar: p.statusBayar }),
      sbPatch('jadwalslot', `booking_id=eq.${b.bookingID}`, { status: 'Tersedia' }),
    ]));
  }

  // ---- Venue Manager / Admin (D01–D06, UC-05, UC-19, FR-06..FR-08) ----
  setAdminVenue(venueID) {
    this.state.session.adminVenueID = Number(venueID);
    this.save();
  }

  setAdminDate(dateStr) {
    this.state.session.adminDate = dateStr;
    this.save();
  }

  toggleBeforePaymentDemo() {
    this.state.session.beforePaymentDemo = !this.state.session.beforePaymentDemo;
    this.save();
  }

  toggleSlotAvailability({ lapanganID, tanggal, jamMulai, action, alasan }) {
    const check = this.getSlotStatus(lapanganID, tanggal, jamMulai);
    // Strict integrity guard (Figma D02 Konflik perubahan jadwal)
    if (action === 'close' && (check.status === 'Dipesan' || check.status === 'Terkunci')) {
      return {
        ok: false,
        conflict: true,
        booking: check.booking,
        error: `Slot ${jamMulai} tidak dapat ditutup karena sudah ${check.status.toLowerCase()} oleh ${check.booking?.pemesanNama || 'pemain'}.`,
      };
    }

    let closedSlot = null;
    let reopenedSlotID = null;
    if (action === 'close') {
      const endH = `${String(parseInt(jamMulai.split(':')[0], 10) + 1).padStart(2, '0')}:00`;
      closedSlot = {
        slotID: this.state.nextIds.slot++,
        lapanganID: Number(lapanganID),
        bookingID: null,
        tanggal,
        jamMulai,
        jamSelesai: endH,
        status: 'Ditutup',
        alasan: alasan || 'Perawatan lapangan',
      };
      this.state.slots.push(closedSlot);
    } else if (action === 'open' && check.slot && check.status === 'Ditutup') {
      reopenedSlotID = check.slot.slotID;
      this.state.slots = this.state.slots.filter((s) => s.slotID !== check.slot.slotID);
    }

    this.save();
    this.enqueueSync(async () => {
      if (closedSlot) await sbUpsert('jadwalslot', mappers.toDbSlot(closedSlot), 'slot_id');
      if (reopenedSlotID !== null) await sbDelete('jadwalslot', `slot_id=eq.${reopenedSlotID}`);
    });
    return { ok: true };
  }

  updateVenueMaster({ venueID, namaVenue, lokasi, jamBuka, jamTutup, lapanganID, namaLapangan, jenisOlahraga, tarifPerJam, foto }) {
    const tarifNum = Number(String(tarifPerJam).replace(/[^\d.-]/g, ''));
    if (!namaVenue || namaVenue.trim().length < 3) {
      return { ok: false, field: 'namaVenue', error: 'Nama venue wajib diisi (minimal 3 karakter).' };
    }
    if (isNaN(tarifNum) || tarifNum <= 0) {
      return { ok: false, field: 'tarifPerJam', error: 'Tarif per jam harus lebih besar dari Rp0.' };
    }
    const v = this.getVenue(venueID);
    if (v) {
      v.namaVenue = namaVenue.trim();
      v.lokasi = lokasi.trim();
      v.jamBuka = jamBuka;
      v.jamTutup = jamTutup;
      v.jamOperasional = `${jamBuka} - ${jamTutup}`;
      if (foto) v.foto = foto;
    }
    const f = this.getField(lapanganID);
    if (f) {
      f.namaLapangan = namaLapangan.trim();
      f.jenisOlahraga = jenisOlahraga;
      f.tarifPerJam = tarifNum;
    }
    this.save();
    this.enqueueSync(async () => {
      if (v) await sbUpsert('venue', mappers.toDbVenue(v), 'venue_id');
      if (f) await sbUpsert('lapangan', mappers.toDbLapangan(f), 'lapangan_id');
    });
    return { ok: true };
  }

  addFieldToVenue({ venueID, namaLapangan, jenisOlahraga, tarifPerJam }) {
    const tarifNum = Number(String(tarifPerJam).replace(/[^\d.-]/g, ''));
    if (!namaLapangan || !namaLapangan.trim()) return { ok: false, error: 'Nama lapangan wajib diisi.' };
    if (isNaN(tarifNum) || tarifNum <= 0) return { ok: false, error: 'Tarif harus lebih dari Rp0.' };
    const newField = {
      lapanganID: this.state.nextIds.lapangan++,
      venueID: Number(venueID),
      namaLapangan: namaLapangan.trim(),
      jenisOlahraga: jenisOlahraga || 'Futsal',
      tarifPerJam: tarifNum,
    };
    this.state.lapangan.push(newField);
    this.save();
    this.enqueueSync(() => sbUpsert('lapangan', mappers.toDbLapangan(newField), 'lapangan_id'));
    return { ok: true, field: newField };
  }

  // ---- Club & Mabar (UC-02, UC-07, UC-08) ----
  updateClubProfile({ namaKlub, kota, olahraga, deskripsi, logo }) {
    if (!namaKlub || namaKlub.trim().length < 2) return { ok: false, error: 'Nama klub tidak boleh kosong.' };
    this.state.club.namaKlub = namaKlub.trim().toUpperCase();
    this.state.club.kota = kota.trim() || 'Bandung';
    this.state.club.olahraga = olahraga || 'Futsal';
    this.state.club.deskripsi = deskripsi || this.state.club.deskripsi;
    if (logo) this.state.club.logo = logo;
    this.save();
    this.enqueueSync(() => sbUpsert('klub', mappers.toDbKlub(this.state.club), 'club_id'));
    return { ok: true };
  }

  createMabar({ judul, olahraga, venueID, lapanganNama, tanggal, jamMulai, jamSelesai, kuota, iuran, tingkat }) {
    const q = Number(kuota);
    const fee = Number(String(iuran).replace(/[^\d]/g, ''));
    if (!judul || judul.trim().length < 3) return { ok: false, error: 'Nama aktivitas minimal 3 karakter.' };
    if (isNaN(q) || q <= 1) return { ok: false, error: 'Kuota peserta harus lebih dari 1.' };
    if (isNaN(fee) || fee <= 0) return { ok: false, error: 'Iuran per pemain harus lebih dari Rp0.' };

    const venue = this.getVenue(venueID);
    const host = this.getCurrentUser();
    const newMabar = {
      mabarID: this.state.nextIds.mabar++,
      judul: judul.trim(),
      olahraga: olahraga || 'Futsal',
      venueID: Number(venueID),
      namaVenue: venue.namaVenue,
      lapanganNama: lapanganNama || 'Lapangan Utama',
      tanggal,
      jamMulai,
      jamSelesai,
      tingkat: tingkat || 'Semua tingkat kemampuan',
      hostUserID: host.userID,
      hostNama: host.nama,
      kuota: q,
      iuran: fee,
      peserta: [host.nama.split(' ')[0]],
      foto: venue.foto || 'assets/images/arena-cendana.png',
    };
    this.state.mabarList.unshift(newMabar);
    this.save();
    this.enqueueSync(() => sbUpsert('mabar', mappers.toDbMabar(newMabar), 'mabar_id'));
    return { ok: true, mabar: newMabar };
  }

  joinMabar(mabarID, method) {
    const m = this.state.mabarList.find((x) => x.mabarID === Number(mabarID));
    if (!m) return { ok: false, error: 'Aktivitas tidak ditemukan.' };
    if (m.peserta.length >= m.kuota) return { ok: false, full: true, error: 'Kuota peserta sudah penuh.' };

    const user = this.getCurrentUser();
    const firstName = user.nama.split(' ')[0];
    if (m.peserta.includes(firstName)) {
      return { ok: true, alreadyJoined: true, mabar: m };
    }
    if (method === 'Saldo AYO' && (user.saldoAyo || 0) < m.iuran) {
      return { ok: false, insufficientBalance: true, error: 'Saldo AYO tidak mencukupi untuk iuran mabar.' };
    }
    if (method === 'Saldo AYO') user.saldoAyo -= m.iuran;

    m.peserta.push(firstName);

    // Record contribution transparently into Kas Cendana FC!
    const kas = this.state.kasKomunitas[0];
    let newMutasi = null;
    if (kas) {
      kas.totalSaldo += m.iuran;
      newMutasi = {
        mutasiID: this.state.nextIds.mutasi++,
        kasID: kas.kasID,
        aktorUserID: user.userID,
        aktorNama: user.nama,
        jenisMutasi: 'Masuk',
        nominal: m.iuran,
        judul: `Iuran mabar · ${user.nama}`,
        keteranganTujuan: `Iuran ${m.judul}`,
        rekening: method || 'QRIS',
        tglMutasi: '27 Nov 2026 · ' + new Date().toTimeString().slice(0, 5).replace(':', '.') + ' WIB',
      };
      this.state.mutasiKas.unshift(newMutasi);
    }
    this.save();
    this.enqueueSync(() => {
      const tasks = [sbPatch('mabar', `mabar_id=eq.${m.mabarID}`, { peserta: m.peserta })];
      if (method === 'Saldo AYO') {
        tasks.push(sbPatch('users', `user_id=eq.${user.userID}`, { saldo_ayo: user.saldoAyo }));
      }
      if (kas && newMutasi) {
        tasks.push(
          sbPatch('kas_komunitas', `kas_id=eq.${kas.kasID}`, { total_saldo: kas.totalSaldo }),
          sbUpsert('mutasi_kas', mappers.toDbMutasi(newMutasi), 'mutasi_id')
        );
      }
      return Promise.all(tasks);
    });
    return { ok: true, mabar: m };
  }

  // ---- Sparring, Chat, Tactics, Gametime (UC-09..UC-13) ----
  respondSparring(sparringID, status) {
    const sp = this.state.sparringList.find((s) => s.sparringID === Number(sparringID));
    if (sp) {
      sp.status = status;
      this.save();
      this.enqueueSync(() => sbPatch('sparring', `sparring_id=eq.${sp.sparringID}`, { status }));
    }
  }

  createSparring({ lawan, tanggal, waktu, venue, catatan }) {
    if (!lawan || lawan.trim().length < 2) return { ok: false, error: 'Nama tim lawan wajib diisi.' };
    const sp = {
      sparringID: this.state.nextIds.sparring++,
      arah: 'terkirim',
      lawan: lawan.trim().toUpperCase(),
      pengirim: this.state.club.namaKlub,
      tanggal: tanggal || '2026-12-05',
      waktu: waktu || '19.00–20.00',
      venue: venue || 'Arena Cendana Bandung',
      catatan: catatan || 'Yuk tanding persahabatan!',
      status: 'Menunggu respons',
    };
    this.state.sparringList.unshift(sp);
    this.save();
    this.enqueueSync(() => sbUpsert('sparring', mappers.toDbSparring(sp), 'sparring_id'));
    return { ok: true, sparring: sp };
  }

  sendChatMessage(teks, tacticCard = null) {
    const user = this.getCurrentUser();
    const msg = {
      id: this.state.nextIds.chat++,
      sparringID: 1,
      pengirim: `${user.nama.split(' ')[0]} · ${user.clubRole || 'Cendana FC'}`,
      isMine: true,
      waktu: new Date().toTimeString().slice(0, 5).replace(':', '.'),
      status: 'Terkirim',
      teks: teks || 'Formasi terbaru dibagikan ke ruang pertandingan.',
      tacticCard,
    };
    this.state.chatMessages.push(msg);
    this.save();
    this.enqueueSync(() => sbUpsert('chat_pertandingan', mappers.toDbChat(msg), 'chat_id'));
    return msg;
  }

  saveFormation(formasiID, pemain, namaFormasi, skema) {
    const f = this.state.formations.find((x) => x.formasiID === Number(formasiID));
    if (f) {
      f.pemain = pemain;
      if (namaFormasi) f.namaFormasi = namaFormasi;
      if (skema) f.skema = skema;
      f.tglDibuat = new Date().toISOString().slice(0, 19).replace('T', ' ');
      this.save();
      this.enqueueSync(() => sbUpsert('formasi_taktik', mappers.toDbFormasi(f), 'formasi_id'));
      return f;
    }
    return null;
  }

  confirmGametime({ skorA, skorB, golDita, assistDita, kartuKuning }) {
    const a = Math.max(0, parseInt(skorA, 10) || 0);
    const b = Math.max(0, parseInt(skorB, 10) || 0);
    const g = Math.max(0, parseInt(golDita, 10) || 0);
    const as = Math.max(0, parseInt(assistDita, 10) || 0);
    const kk = Math.max(0, parseInt(kartuKuning, 10) || 0);

    const wasConfirmed = this.state.gametime.confirmed;
    this.state.gametime = { ...this.state.gametime, skorA: a, skorB: b, golDita: g, assistDita: as, kartuKuning: kk, confirmed: true };

    if (!wasConfirmed) {
      const cendana = this.state.leaderboardTeams.find((t) => t.tim === 'Cendana FC');
      const garuda = this.state.leaderboardTeams.find((t) => t.tim === 'Garuda FC');
      if (cendana && garuda) {
        cendana.main += 1;
        garuda.main += 1;
        if (a > b) { cendana.menang += 1; cendana.poin += 3; garuda.kalah += 1; }
        else if (a < b) { garuda.menang += 1; garuda.poin += 3; cendana.kalah += 1; }
        else { cendana.seri += 1; cendana.poin += 1; garuda.seri += 1; garuda.poin += 1; }
        this.state.leaderboardTeams.sort((x, y) => y.poin - x.poin);
      }
      const ditaRow = this.state.leaderboardPlayers.find((p) => p.nama === 'Dita Pramesti');
      if (ditaRow) {
        ditaRow.main += 1;
        ditaRow.gol += g;
        ditaRow.assist += as;
      }
    }
    this.save();
    this.enqueueSync(() => {
      const tasks = [sbUpsert('gametime_match', mappers.toDbGametime(this.state.gametime), 'match_id')];
      if (!wasConfirmed) {
        tasks.push(
          sbUpsert('leaderboard_tim', this.state.leaderboardTeams, 'tim'),
          sbUpsert('leaderboard_pemain', this.state.leaderboardPlayers, 'nama')
        );
      }
      return Promise.all(tasks);
    });
    return { ok: true };
  }

  markClipDownloaded(clipID) {
    const c = this.state.matchcamClips.find((x) => x.clipID === Number(clipID));
    if (c) {
      c.downloaded = true;
      this.save();
      this.enqueueSync(() => sbPatch('matchcam_klip', `clip_id=eq.${c.clipID}`, { downloaded: true }));
    }
  }

  // ---- KYC & Tournament Roster Integrity (UC-14, UC-15) ----
  submitIdentityVerification({ userID, nik, fotoKtpName }) {
    const cleanNik = String(nik || '').replace(/\D/g, '');
    if (cleanNik.length !== 16) {
      return { ok: false, error: 'NIK e-KTP harus terdiri dari tepat 16 digit angka.' };
    }
    const duplicate = this.state.verifications.find(
      (v) => v.nik === cleanNik && v.userID !== Number(userID) && v.statusVerifikasi === 'Terverifikasi'
    );
    if (duplicate) {
      return {
        ok: false,
        duplicate: true,
        error: 'NIK ini sudah terdaftar pada akun pemain lain. Satu identitas hanya berlaku untuk satu pemain.',
      };
    }

    let rec = this.state.verifications.find((v) => v.userID === Number(userID));
    if (!rec) {
      rec = { verifikasiID: this.state.nextIds.verifikasi++, userID: Number(userID) };
      this.state.verifications.push(rec);
    }
    rec.nik = cleanNik;
    rec.fotoKtpUrl = fotoKtpName || 'ekTP_terverifikasi.jpg';
    rec.statusVerifikasi = 'Terverifikasi';
    rec.tglVerifikasi = new Date().toISOString().slice(0, 19).replace('T', ' ');
    this.save();
    this.enqueueSync(() => sbUpsert('verifikasi_identitas', mappers.toDbVerifikasi(rec), 'user_id'));
    return { ok: true, verification: rec };
  }

  submitTournamentRoster(turnamenID) {
    const t = this.state.tournaments.find((x) => x.turnamenID === Number(turnamenID));
    if (!t) return { ok: false, error: 'Turnamen tidak ditemukan.' };
    const unverified = t.anggotaRoster.filter((a) => this.getUserVerification(a.userID).statusVerifikasi !== 'Terverifikasi');
    if (unverified.length > 0) {
      return {
        ok: false,
        error: `${unverified[0].nama} belum terverifikasi. Semua pemain wajib menyelesaikan verifikasi identitas terlebih dahulu.`,
      };
    }
    t.rosterSubmitted = true;
    t.rosterLocked = true;
    t.anggotaRoster.forEach((a) => { a.statusRoster = 'Terkunci'; });
    t.terakhirDiubah = `Dikirim & dikunci · ${new Date().toTimeString().slice(0, 5).replace(':', '.')} WIB`;
    this.save();
    this.enqueueSync(() => Promise.all([
      sbPatch('turnamen', `turnamen_id=eq.${t.turnamenID}`, {
        roster_submitted: true,
        roster_locked: true,
        terakhir_diubah: t.terakhirDiubah,
      }),
      sbPatch('roster_turnamen', `turnamen_id=eq.${t.turnamenID}`, { status_roster: 'Terkunci' }),
    ]));
    return { ok: true, tournament: t };
  }

  // ---- Community Treasury & Disbursement (UC-16, UC-17) ----
  disburseKas({ kasID, nominal, rekening, tujuan, pin }) {
    const kas = this.state.kasKomunitas.find((k) => k.kasID === Number(kasID));
    if (!kas) return { ok: false, error: 'Data kas komunitas tidak ditemukan.' };
    const amount = Number(String(nominal).replace(/[^\d]/g, ''));
    if (isNaN(amount) || amount <= 0) return { ok: false, error: 'Nominal pencairan harus lebih dari Rp0.' };
    if (amount > kas.totalSaldo) {
      return {
        ok: false,
        insufficient: true,
        error: `Saldo kas (${formatRp(kas.totalSaldo)}) tidak mencukupi untuk pencairan ${formatRp(amount)}.`,
      };
    }
    if (!tujuan || tujuan.trim().length < 4) return { ok: false, error: 'Tujuan penggunaan dana wajib dijelaskan.' };
    if (pin !== undefined && String(pin).replace(/\D/g, '').length !== 6) {
      return { ok: false, error: 'PIN keamanan pengurus harus 6 digit.' };
    }

    const actor = this.getCurrentUser();
    kas.totalSaldo -= amount;
    kas.rencanaSewa = 'Pencairan telah dicatat secara transparan di riwayat mutasi.';

    const mutasi = {
      mutasiID: this.state.nextIds.mutasi++,
      kasID: kas.kasID,
      aktorUserID: actor.userID,
      aktorNama: `${actor.nama} (Pengurus)`,
      jenisMutasi: 'Keluar',
      nominal: amount,
      judul: `Pencairan · ${tujuan.trim()}`,
      keteranganTujuan: tujuan.trim(),
      rekening: rekening || 'BCA •••• 4821 · Raka P.',
      tglMutasi: '27 Nov 2026 · ' + new Date().toTimeString().slice(0, 5).replace(':', '.') + ' WIB',
    };
    this.state.mutasiKas.unshift(mutasi);
    this.save();
    this.enqueueSync(() => Promise.all([
      sbPatch('kas_komunitas', `kas_id=eq.${kas.kasID}`, {
        total_saldo: kas.totalSaldo,
        rencana_sewa: kas.rencanaSewa,
      }),
      sbUpsert('mutasi_kas', mappers.toDbMutasi(mutasi), 'mutasi_id'),
    ]));
    return { ok: true, mutasi, sisaSaldo: kas.totalSaldo };
  }
}

export const store = new AyoStore();

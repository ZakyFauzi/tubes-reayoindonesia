/**
 * Bidirectional Supabase PostgREST Adapter — AYO Indonesia PWA
 *
 * Mendukung:
 * - Publishable key baru (`sb_publishable_...`) maupun legacy JWT `anon` key (`eyJ...`)
 * - Initial & periodic hydration dari 20 tabel PostgreSQL di Supabase
 * - Live write (upsert / patch / delete) setiap mutasi transaksi lintas perangkat
 * - Fallback otomatis ke localStorage saat offline atau sebelum dikonfigurasi
 */

export function getSupabaseConfig() {
  const cfg = window.AYO_SUPABASE_CONFIG;
  if (!cfg || !cfg.url || !cfg.anonKey) return null;
  const url = String(cfg.url).trim().replace(/\/$/, '');
  const anonKey = String(cfg.anonKey).trim();
  if (!url.startsWith('http') || !anonKey) return null;
  return { url, anonKey };
}

export function isSupabaseConfigured() {
  return Boolean(getSupabaseConfig());
}

function buildHeaders(cfg, extra = {}) {
  const headers = {
    apikey: cfg.anonKey,
    'Content-Type': 'application/json',
    ...extra,
  };
  // Legacy anon keys are JWTs (eyJ...); new sb_publishable_ keys must NOT be sent as Bearer JWTs
  if (cfg.anonKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${cfg.anonKey}`;
  }
  return headers;
}

async function sbGet(cfg, table, query = 'select=*') {
  const res = await fetch(`${cfg.url}/rest/v1/${table}?${query}`, {
    method: 'GET',
    headers: buildHeaders(cfg),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`GET ${table} failed (${res.status}): ${txt}`);
  }
  return res.json();
}

export async function sbUpsert(table, payload, onConflict = '') {
  const cfg = getSupabaseConfig();
  if (!cfg) return { skipped: true };
  try {
    const qs = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
    const res = await fetch(`${cfg.url}/rest/v1/${table}${qs}`, {
      method: 'POST',
      headers: buildHeaders(cfg, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      console.warn(`[Supabase upsert ${table}] HTTP ${res.status}:`, await res.text().catch(() => ''));
      return { ok: false, status: res.status };
    }
    return { ok: true };
  } catch (err) {
    console.warn(`[Supabase upsert ${table}] offline:`, err.message);
    return { ok: false, offline: true };
  }
}

export async function sbPatch(table, filterQuery, payload) {
  const cfg = getSupabaseConfig();
  if (!cfg) return { skipped: true };
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${table}?${filterQuery}`, {
      method: 'PATCH',
      headers: buildHeaders(cfg, { Prefer: 'return=minimal' }),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      console.warn(`[Supabase patch ${table}] HTTP ${res.status}:`, await res.text().catch(() => ''));
      return { ok: false, status: res.status };
    }
    return { ok: true };
  } catch (err) {
    console.warn(`[Supabase patch ${table}] offline:`, err.message);
    return { ok: false, offline: true };
  }
}

export async function sbDelete(table, filterQuery) {
  const cfg = getSupabaseConfig();
  if (!cfg) return { skipped: true };
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${table}?${filterQuery}`, {
      method: 'DELETE',
      headers: buildHeaders(cfg, { Prefer: 'return=minimal' }),
    });
    if (!res.ok) {
      console.warn(`[Supabase delete ${table}] HTTP ${res.status}:`, await res.text().catch(() => ''));
      return { ok: false, status: res.status };
    }
    return { ok: true };
  } catch (err) {
    console.warn(`[Supabase delete ${table}] offline:`, err.message);
    return { ok: false, offline: true };
  }
}

// ---- DB <-> App Row Mappers ----
export const mappers = {
  toDbUser: (u) => ({
    user_id: u.userID,
    nama: u.nama,
    email: u.email,
    nomor_hp: u.nomorHp || '',
    avatar: u.avatar || '',
    account_type: u.accountType || 'player',
    club_role: u.clubRole || 'Pemain',
    saldo_ayo: Number(u.saldoAyo || 0),
  }),
  fromDbUser: (r) => ({
    userID: Number(r.user_id),
    nama: r.nama,
    email: r.email,
    nomorHp: r.nomor_hp || '',
    avatar: r.avatar || '',
    accountType: r.account_type || 'player',
    clubRole: r.club_role || 'Pemain',
    saldoAyo: Number(r.saldo_ayo || 0),
  }),

  toDbVenue: (v) => ({
    venue_id: v.venueID,
    nama_venue: v.namaVenue,
    lokasi: v.lokasi,
    kota: v.kota || 'Bandung',
    jam_operasional: v.jamOperasional,
    jam_buka: v.jamBuka || '07:00',
    jam_tutup: v.jamTutup || '22:00',
    rating: Number(v.rating || 4.8),
    ulasan: Number(v.ulasan || 50),
    fasilitas: v.fasilitas || [],
    status_buka: Boolean(v.statusBuka),
    foto: v.foto || 'assets/images/arena-cendana.png',
  }),
  fromDbVenue: (r) => ({
    venueID: Number(r.venue_id),
    namaVenue: r.nama_venue,
    lokasi: r.lokasi || '',
    kota: r.kota || 'Bandung',
    jamOperasional: r.jam_operasional || '07:00 - 22:00',
    jamBuka: r.jam_buka || '07:00',
    jamTutup: r.jam_tutup || '22:00',
    rating: Number(r.rating || 4.8),
    ulasan: Number(r.ulasan || 50),
    fasilitas: Array.isArray(r.fasilitas) ? r.fasilitas : ['Parkir', 'Toilet'],
    statusBuka: r.status_buka !== false,
    foto: r.foto || 'assets/images/arena-cendana.png',
  }),

  toDbLapangan: (f) => ({
    lapangan_id: f.lapanganID,
    venue_id: f.venueID,
    nama_lapangan: f.namaLapangan,
    jenis_olahraga: f.jenisOlahraga || 'Futsal',
    tarif_per_jam: Number(f.tarifPerJam),
  }),
  fromDbLapangan: (r) => ({
    lapanganID: Number(r.lapangan_id),
    venueID: Number(r.venue_id),
    namaLapangan: r.nama_lapangan,
    jenisOlahraga: r.jenis_olahraga || 'Futsal',
    tarifPerJam: Number(r.tarif_per_jam),
  }),

  toDbBooking: (b) => ({
    booking_id: b.bookingID,
    kode_booking: b.kodeBooking,
    user_id: b.userID,
    pemesan_nama: b.pemesanNama,
    pemesan_hp: b.pemesanHp || '',
    pemesan_email: b.pemesanEmail || '',
    venue_id: b.venueID,
    lapangan_id: b.lapanganID,
    tgl_transaksi: b.tglTransaksi,
    status_booking: b.statusBooking,
    riwayat: b.riwayat || [],
  }),
  fromDbBooking: (r) => ({
    bookingID: Number(r.booking_id),
    kodeBooking: r.kode_booking,
    userID: Number(r.user_id),
    pemesanNama: r.pemesan_nama,
    pemesanHp: r.pemesan_hp || '',
    pemesanEmail: r.pemesan_email || '',
    venueID: Number(r.venue_id),
    lapanganID: Number(r.lapangan_id),
    tglTransaksi: r.tgl_transaksi,
    statusBooking: r.status_booking,
    riwayat: Array.isArray(r.riwayat) ? r.riwayat : [],
  }),

  toDbSlot: (s) => ({
    slot_id: s.slotID,
    lapangan_id: s.lapanganID,
    booking_id: s.bookingID ?? null,
    tanggal: s.tanggal,
    jam_mulai: s.jamMulai,
    jam_selesai: s.jamSelesai,
    status: s.status,
    alasan: s.alasan || null,
  }),
  fromDbSlot: (r) => ({
    slotID: Number(r.slot_id),
    lapanganID: Number(r.lapangan_id),
    bookingID: r.booking_id !== null && r.booking_id !== undefined ? Number(r.booking_id) : null,
    tanggal: String(r.tanggal).slice(0, 10),
    jamMulai: String(r.jam_mulai).slice(0, 5),
    jamSelesai: String(r.jam_selesai).slice(0, 5),
    status: r.status,
    alasan: r.alasan || undefined,
  }),

  toDbPayment: (p) => ({
    pembayaran_id: p.pembayaranID,
    booking_id: p.bookingID,
    metode_bayar: p.metodeBayar || 'QRIS',
    jumlah_bayar: Number(p.jumlahBayar),
    status_bayar: p.statusBayar,
  }),
  fromDbPayment: (r) => ({
    pembayaranID: Number(r.pembayaran_id),
    bookingID: Number(r.booking_id),
    metodeBayar: r.metode_bayar || 'QRIS',
    jumlahBayar: Number(r.jumlah_bayar),
    statusBayar: r.status_bayar,
  }),

  toDbKas: (k) => ({
    kas_id: k.kasID,
    host_user_id: k.hostUserID,
    nama_komunitas: k.namaKomunitas,
    saldo_awal: Number(k.saldoAwal || 0),
    total_saldo: Number(k.totalSaldo || 0),
    rencana_sewa: k.rencanaSewa || '',
  }),
  fromDbKas: (r) => ({
    kasID: Number(r.kas_id),
    hostUserID: Number(r.host_user_id),
    namaKomunitas: r.nama_komunitas,
    saldoAwal: Number(r.saldo_awal || 0),
    totalSaldo: Number(r.total_saldo || 0),
    rencanaSewa: r.rencana_sewa || '',
  }),

  toDbMutasi: (m) => ({
    mutasi_id: m.mutasiID,
    kas_id: m.kasID,
    aktor_user_id: m.aktorUserID,
    aktor_nama: m.aktorNama || '',
    jenis_mutasi: m.jenisMutasi,
    nominal: Number(m.nominal),
    judul: m.judul || '',
    keterangan_tujuan: m.keteranganTujuan,
    rekening: m.rekening || '',
    tgl_mutasi: m.tglMutasi,
  }),
  fromDbMutasi: (r) => ({
    mutasiID: Number(r.mutasi_id),
    kasID: Number(r.kas_id),
    aktorUserID: Number(r.aktor_user_id),
    aktorNama: r.aktor_nama || '',
    jenisMutasi: r.jenis_mutasi,
    nominal: Number(r.nominal),
    judul: r.judul || '',
    keteranganTujuan: r.keterangan_tujuan,
    rekening: r.rekening || '',
    tglMutasi: r.tgl_mutasi,
  }),

  toDbFormasi: (f) => ({
    formasi_id: f.formasiID,
    pembuat_user_id: f.pembuatUserID,
    nama_formasi: f.namaFormasi,
    skema: f.skema || '1-2-1',
    tim: f.tim || 'Cendana FC',
    data_koordinat_json: f.pemain || [],
    file_gambar_url: f.fileGambarUrl || null,
    tgl_dibuat: f.tglDibuat,
  }),
  fromDbFormasi: (r) => ({
    formasiID: Number(r.formasi_id),
    pembuatUserID: Number(r.pembuat_user_id),
    namaFormasi: r.nama_formasi,
    skema: r.skema || '1-2-1',
    tim: r.tim || 'Cendana FC',
    pemain: Array.isArray(r.data_koordinat_json) ? r.data_koordinat_json : [],
    fileGambarUrl: r.file_gambar_url || null,
    tglDibuat: r.tgl_dibuat,
  }),

  toDbVerifikasi: (v) => ({
    verifikasi_id: v.verifikasiID,
    user_id: v.userID,
    nik: v.nik || '',
    foto_ktp_url: v.fotoKtpUrl || '',
    status_verifikasi: v.statusVerifikasi,
    tgl_verifikasi: v.tglVerifikasi || null,
  }),
  fromDbVerifikasi: (r) => ({
    verifikasiID: Number(r.verifikasi_id),
    userID: Number(r.user_id),
    nik: r.nik || '',
    fotoKtpUrl: r.foto_ktp_url || '',
    statusVerifikasi: r.status_verifikasi,
    tglVerifikasi: r.tgl_verifikasi || null,
  }),

  toDbKlub: (c) => ({
    club_id: c.clubID,
    nama_klub: c.namaKlub,
    kota: c.kota,
    olahraga: c.olahraga,
    tahun_berdiri: c.tahunBerdiri,
    logo: c.logo,
    deskripsi: c.deskripsi,
    anggota: c.anggota || [],
  }),
  fromDbKlub: (r) => ({
    clubID: Number(r.club_id),
    namaKlub: r.nama_klub,
    kota: r.kota,
    olahraga: r.olahraga,
    tahunBerdiri: Number(r.tahun_berdiri),
    logo: r.logo,
    deskripsi: r.deskripsi || '',
    anggota: Array.isArray(r.anggota) ? r.anggota : [],
  }),

  toDbMabar: (m) => ({
    mabar_id: m.mabarID,
    judul: m.judul,
    olahraga: m.olahraga,
    venue_id: m.venueID,
    nama_venue: m.namaVenue,
    lapangan_nama: m.lapanganNama,
    tanggal: m.tanggal,
    jam_mulai: m.jamMulai,
    jam_selesai: m.jamSelesai,
    tingkat: m.tingkat,
    host_user_id: m.hostUserID,
    host_nama: m.hostNama,
    kuota: Number(m.kuota),
    iuran: Number(m.iuran),
    peserta: m.peserta || [],
    foto: m.foto || 'assets/images/arena-cendana.png',
  }),
  fromDbMabar: (r) => ({
    mabarID: Number(r.mabar_id),
    judul: r.judul,
    olahraga: r.olahraga,
    venueID: Number(r.venue_id),
    namaVenue: r.nama_venue,
    lapanganNama: r.lapangan_nama,
    tanggal: String(r.tanggal).slice(0, 10),
    jamMulai: String(r.jam_mulai).slice(0, 5),
    jamSelesai: String(r.jam_selesai).slice(0, 5),
    tingkat: r.tingkat,
    hostUserID: Number(r.host_user_id),
    hostNama: r.host_nama,
    kuota: Number(r.kuota),
    iuran: Number(r.iuran),
    peserta: Array.isArray(r.peserta) ? r.peserta : [],
    foto: r.foto || 'assets/images/arena-cendana.png',
  }),

  toDbSparring: (s) => ({
    sparring_id: s.sparringID,
    arah: s.arah,
    lawan: s.lawan,
    pengirim: s.pengirim,
    tanggal: s.tanggal,
    waktu: s.waktu,
    venue: s.venue,
    catatan: s.catatan || '',
    status: s.status,
  }),
  fromDbSparring: (r) => ({
    sparringID: Number(r.sparring_id),
    arah: r.arah,
    lawan: r.lawan,
    pengirim: r.pengirim,
    tanggal: String(r.tanggal).slice(0, 10),
    waktu: r.waktu,
    venue: r.venue,
    catatan: r.catatan || '',
    status: r.status,
  }),

  toDbChat: (c) => ({
    chat_id: c.id,
    sparring_id: c.sparringID || 1,
    pengirim: c.pengirim,
    is_mine: Boolean(c.isMine),
    waktu: c.waktu,
    status: c.status || '',
    teks: c.teks,
    tactic_card: c.tacticCard || null,
  }),
  fromDbChat: (r) => ({
    id: Number(r.chat_id),
    sparringID: Number(r.sparring_id || 1),
    pengirim: r.pengirim,
    isMine: Boolean(r.is_mine),
    waktu: r.waktu,
    status: r.status || '',
    teks: r.teks,
    tacticCard: r.tactic_card || null,
  }),

  toDbGametime: (g) => ({
    match_id: g.matchID,
    tim_a: g.timA,
    tim_b: g.timB,
    tanggal: g.tanggal,
    jenis: g.jenis,
    skor_a: Number(g.skorA),
    skor_b: Number(g.skorB),
    gol_dita: Number(g.golDita),
    assist_dita: Number(g.assistDita),
    kartu_kuning: Number(g.kartuKuning),
    confirmed: Boolean(g.confirmed),
  }),
  fromDbGametime: (r) => ({
    matchID: Number(r.match_id),
    timA: r.tim_a,
    timB: r.tim_b,
    tanggal: r.tanggal,
    jenis: r.jenis,
    skorA: Number(r.skor_a),
    skorB: Number(r.skor_b),
    golDita: Number(r.gol_dita),
    assistDita: Number(r.assist_dita),
    kartuKuning: Number(r.kartu_kuning),
    confirmed: Boolean(r.confirmed),
  }),
};

export async function fetchAllFromSupabase() {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;

  const [
    users,
    venues,
    lapangan,
    bookings,
    slots,
    payments,
    kasKomunitas,
    mutasiKas,
    formations,
    tournaments,
    rosters,
    verifications,
    klubs,
    mabarList,
    sparringList,
    chatMessages,
    gametimeRows,
    lbTeams,
    lbPlayers,
    clips,
  ] = await Promise.all([
    sbGet(cfg, 'users', 'select=*&order=user_id.desc'),
    sbGet(cfg, 'venue', 'select=*&order=venue_id.asc'),
    sbGet(cfg, 'lapangan', 'select=*&order=lapangan_id.asc'),
    sbGet(cfg, 'booking', 'select=*&order=booking_id.desc'),
    sbGet(cfg, 'jadwalslot', 'select=*&order=slot_id.asc'),
    sbGet(cfg, 'pembayaran', 'select=*&order=pembayaran_id.desc'),
    sbGet(cfg, 'kas_komunitas', 'select=*&order=kas_id.desc'),
    sbGet(cfg, 'mutasi_kas', 'select=*&order=mutasi_id.desc'),
    sbGet(cfg, 'formasi_taktik', 'select=*&order=formasi_id.desc'),
    sbGet(cfg, 'turnamen', 'select=*&order=turnamen_id.desc'),
    sbGet(cfg, 'roster_turnamen', 'select=*&order=roster_id.asc'),
    sbGet(cfg, 'verifikasi_identitas', 'select=*&order=verifikasi_id.asc'),
    sbGet(cfg, 'klub', 'select=*&order=club_id.asc'),
    sbGet(cfg, 'mabar', 'select=*&order=mabar_id.desc'),
    sbGet(cfg, 'sparring', 'select=*&order=sparring_id.desc'),
    sbGet(cfg, 'chat_pertandingan', 'select=*&order=chat_id.asc'),
    sbGet(cfg, 'gametime_match', 'select=*&order=match_id.asc'),
    sbGet(cfg, 'leaderboard_tim', 'select=*&order=poin.desc'),
    sbGet(cfg, 'leaderboard_pemain', 'select=*&order=gol.desc'),
    sbGet(cfg, 'matchcam_klip', 'select=*&order=clip_id.asc'),
  ]);

  const mappedTournaments = tournaments.map((t) => ({
    turnamenID: Number(t.turnamen_id),
    namaTurnamen: t.nama_turnamen,
    batasPendaftaran: t.batas_pendaftaran,
    batasLabel: t.batas_label || String(t.batas_pendaftaran).slice(0, 16),
    statusTurnamen: t.status_turnamen,
    namaTim: t.nama_tim || 'Cendana FC',
    rosterSubmitted: Boolean(t.roster_submitted),
    rosterLocked: Boolean(t.roster_locked),
    terakhirDiubah: t.terakhir_diubah || '',
    anggotaRoster: rosters
      .filter((r) => Number(r.turnamen_id) === Number(t.turnamen_id))
      .map((r) => ({
        rosterID: Number(r.roster_id),
        userID: Number(r.user_id),
        nama: r.nama_pemain,
        statusRoster: r.status_roster,
      })),
  }));

  // Put Arena Cendana (0) first, Kas Cendana (100) first, Bandung Futsal Cup (100) first
  const mappedVenues = venues.map(mappers.fromDbVenue).sort((a, b) => a.venueID - b.venueID);
  const mappedFields = lapangan.map(mappers.fromDbLapangan).sort((a, b) => {
    if (a.venueID === 0 && b.venueID !== 0) return -1;
    if (b.venueID === 0 && a.venueID !== 0) return 1;
    return a.lapanganID - b.lapanganID;
  });

  return {
    users: users.map(mappers.fromDbUser),
    venues: mappedVenues,
    lapangan: mappedFields,
    bookings: bookings.map(mappers.fromDbBooking),
    slots: slots.map(mappers.fromDbSlot),
    payments: payments.map(mappers.fromDbPayment),
    kasKomunitas: kasKomunitas.map(mappers.fromDbKas),
    mutasiKas: mutasiKas.map(mappers.fromDbMutasi),
    formations: formations.map(mappers.fromDbFormasi),
    tournaments: mappedTournaments,
    verifications: verifications.map(mappers.fromDbVerifikasi),
    club: klubs[0] ? mappers.fromDbKlub(klubs[0]) : null,
    mabarList: mabarList.map(mappers.fromDbMabar),
    sparringList: sparringList.map(mappers.fromDbSparring),
    chatMessages: chatMessages.map(mappers.fromDbChat),
    gametime: gametimeRows[0] ? mappers.fromDbGametime(gametimeRows[0]) : null,
    leaderboardTeams: lbTeams.map((t) => ({
      tim: t.tim,
      main: Number(t.main),
      menang: Number(t.menang),
      seri: Number(t.seri),
      kalah: Number(t.kalah),
      poin: Number(t.poin),
    })),
    leaderboardPlayers: lbPlayers.map((p) => ({
      nama: p.nama,
      tim: p.tim,
      main: Number(p.main),
      gol: Number(p.gol),
      assist: Number(p.assist),
      rating: Number(p.rating),
    })),
    matchcamClips: clips.map((c) => ({
      clipID: Number(c.clip_id),
      judul: c.judul,
      sub: c.sub,
      durasi: c.durasi,
      durasiDetik: Number(c.durasi_detik),
      pertandingan: c.pertandingan,
      thumb: c.thumb || 'assets/images/arena-cendana.png',
      downloaded: Boolean(c.downloaded),
    })),
  };
}

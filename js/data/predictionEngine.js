/**
 * Predictive Analytics & Decision Support Engine — AYO Indonesia PWA
 *
 * Seluruh prediksi dihitung secara real-time dari data historis di store/Supabase:
 * 1. Prediksi Pemasukan & Booking Bulan Depan (Simple Linear Regression OLS: y = a + bx)
 * 2. Prediksi Jam Sibuk / Okupansi Slot (Bayesian Historical Slot Probability)
 * 3. Prediksi Risiko Booking Gagal / Kedaluwarsa (Historical Drop-off & Revenue-at-Risk)
 * 4. Prediksi Permintaan Slot untuk Pemain di M04 (Peak-Hour Demand Indicator)
 * 5. Prediksi Kecukupan Kas Komunitas di M21 (Cashflow Runway & Monthly Projection)
 */

/**
 * 1. Simple Linear Regression (OLS) untuk proyeksi pemasukan & booking bulan depan (Des 2026)
 * @param {Array<{label: string, val: number, count?: number}>} monthlySeries - [Sep, Okt, Nov]
 */
export function predictNextMonthRevenue(monthlySeries) {
  const n = monthlySeries.length;
  const ys = monthlySeries.map((m) => Number(m.val) || 0);
  const counts = monthlySeries.map((m) => Number(m.count) || 0);
  const nonZeroMonths = ys.filter((v) => v > 0).length;

  let slope = 0;
  let intercept = 0;
  let predictedVal = 0;
  let rSquared = null;
  let rmse = 0;
  let methodName = 'Regresi Linear Sederhana (OLS)';
  let formulaText = '';

  if (nonZeroMonths >= 2 && n >= 2) {
    const xs = monthlySeries.map((_, i) => i + 1); // 1, 2, 3
    const meanX = xs.reduce((a, b) => a + b, 0) / n;
    const meanY = ys.reduce((a, b) => a + b, 0) / n;

    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      num += (xs[i] - meanX) * (ys[i] - meanY);
      den += (xs[i] - meanX) ** 2;
    }

    slope = den > 0 ? num / den : 0;
    intercept = meanY - slope * meanX;
    predictedVal = Math.max(0, Math.round(intercept + slope * (n + 1)));

    let ssRes = 0;
    let ssTot = 0;
    for (let i = 0; i < n; i++) {
      const fitted = intercept + slope * xs[i];
      ssRes += (ys[i] - fitted) ** 2;
      ssTot += (ys[i] - meanY) ** 2;
    }
    rmse = Math.sqrt(ssRes / n);
    rSquared = ssTot > 0 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 1;
    const sign = slope >= 0 ? '+' : '−';
    formulaText = `ŷ = ${Math.round(intercept).toLocaleString('id-ID')} ${sign} ${Math.abs(Math.round(slope)).toLocaleString('id-ID')}x (x = 4 · Des 2026)`;
  } else {
    // Sparse single-month venue fallback: conservative weighted moving average
    methodName = 'Weighted Moving Average (data parsial)';
    const lastVal = ys[n - 1] || Math.max(...ys, 0);
    const meanVal = ys.reduce((a, b) => a + b, 0) / Math.max(1, nonZeroMonths);
    predictedVal = Math.max(0, Math.round(lastVal * 0.65 + meanVal * 0.4));
    slope = predictedVal - lastVal;
    rmse = Math.round(predictedVal * 0.12);
    formulaText = 'ŷ = 0,65 × bulan terakhir + 0,40 × rata-rata aktif';
  }

  // Confidence band (Konservatif - Optimis)
  const margin = Math.max(Math.round(predictedVal * 0.08), Math.round(rmse * 0.85));
  const rangeLow = Math.max(0, predictedVal - margin);
  const rangeHigh = predictedVal + margin;

  // Growth % compared to latest month (Nov)
  const lastMonthVal = ys[n - 1] || 0;
  const growthPct =
    lastMonthVal > 0 ? Math.round(((predictedVal - lastMonthVal) / lastMonthVal) * 100) : predictedVal > 0 ? 100 : 0;

  // Booking count forecast via OLS / average
  let predictedBookings = 0;
  const nonZeroCounts = counts.filter((c) => c > 0).length;
  if (nonZeroCounts >= 2) {
    const xs = counts.map((_, i) => i + 1);
    const meanX = xs.reduce((a, b) => a + b, 0) / n;
    const meanC = counts.reduce((a, b) => a + b, 0) / n;
    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      num += (xs[i] - meanX) * (counts[i] - meanC);
      den += (xs[i] - meanX) ** 2;
    }
    const bCount = den > 0 ? num / den : 0;
    const aCount = meanC - bCount * meanX;
    predictedBookings = Math.max(1, Math.round(aCount + bCount * (n + 1)));
  } else {
    predictedBookings = Math.max(1, Math.round((counts[n - 1] || 1) * 1.05));
  }

  const trendLabel =
    growthPct >= 5 ? 'Naik' : growthPct <= -5 ? 'Menurun' : 'Stabil';

  return {
    nextLabel: 'Des*',
    nextFullLabel: 'Desember 2026',
    predictedVal,
    rangeLow,
    rangeHigh,
    growthPct,
    trendLabel,
    predictedBookings,
    slope: Math.round(slope),
    intercept: Math.round(intercept),
    rSquared,
    methodName,
    formulaText,
  };
}

/**
 * 2. Prediksi Jam Sibuk (Peak Hour & Probabilitas Okupansi) dari historis jadwalslot
 */
export function predictPeakHours({ store, venueID, isAllVenues = false }) {
  const venue = isAllVenues ? null : store.getVenue(Number(venueID));
  const hours = isAllVenues
    ? ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00']
    : store.getOperationalHours(venue);

  // Global network demand per hour across all venues (prior distribution)
  const globalCounts = {};
  store.state.slots.forEach((s) => {
    if (s.status === 'Dipesan' || s.status === 'Booked' || s.status === 'Terkunci') {
      const hh = (s.jamMulai || '').slice(0, 5);
      globalCounts[hh] = (globalCounts[hh] || 0) + 1;
    }
  });
  const maxGlobal = Math.max(1, ...Object.values(globalCounts));

  // Venue-specific slot occupancy
  const targetFieldIds = isAllVenues
    ? new Set(store.state.lapangan.map((f) => f.lapanganID))
    : new Set(store.getVenueFields(Number(venueID)).map((f) => f.lapanganID));

  const activeSlots = store.state.slots.filter(
    (s) =>
      targetFieldIds.has(s.lapanganID) &&
      (s.status === 'Dipesan' || s.status === 'Booked' || s.status === 'Terkunci')
  );

  const venueHourCounts = {};
  const dateTotals = {};
  activeSlots.forEach((s) => {
    const hh = (s.jamMulai || '').slice(0, 5);
    venueHourCounts[hh] = (venueHourCounts[hh] || 0) + 1;
    if (s.tanggal) dateTotals[s.tanggal] = (dateTotals[s.tanggal] || 0) + 1;
  });

  // Count full historical operating days (>= 3 bookings) so partial future dates don't halve rates
  const fullObsDays = Math.max(1, Object.values(dateTotals).filter((c) => c >= 3).length);
  const fieldCount = Math.max(1, targetFieldIds.size);
  const maxLocal = Math.max(1, ...Object.values(venueHourCounts));
  const hasRichVenueHistory = activeSlots.length >= 6;

  const hourly = hours.map((h) => {
    const hInt = parseInt(h.split(':')[0], 10);
    const localCount = venueHourCounts[h] || 0;
    const globalNorm = (globalCounts[h] || 0) / maxGlobal; // 0..1

    // Evening prime-time sports curve prior (18:00-21:00 naturally higher in Indonesia)
    const timePrior =
      hInt >= 19 && hInt <= 20
        ? 0.86
        : hInt === 18 || hInt === 21
          ? 0.78
          : hInt === 17 || hInt === 12
            ? 0.62
            : hInt >= 13 && hInt <= 16
              ? 0.34
              : 0.44;
    const networkPrior = globalNorm * 0.55 + timePrior * 0.45;

    let prob;
    if (isAllVenues) {
      prob = Math.min(0.95, Math.max(0.22, globalNorm * 0.65 + timePrior * 0.35));
    } else if (hasRichVenueHistory) {
      // Empirical occupancy rate per active operating day blended with relative peak & network prior
      const dailyRate = Math.min(1, localCount / Math.max(1, fieldCount * fullObsDays));
      const relativeRate = localCount / maxLocal;
      const localSignal = dailyRate * 0.55 + relativeRate * 0.45;
      prob = localSignal * 0.62 + networkPrior * 0.38;
    } else {
      // Sparse venue history blends local observations with network-wide Bandung/Cimahi pattern
      const localSignal = Math.min(1, localCount / Math.max(1, fieldCount));
      prob = localSignal * 0.32 + networkPrior * 0.68;
    }

    const probPct = Math.min(96, Math.max(18, Math.round(prob * 100)));
    const level = probPct >= 72 ? 'ramai' : probPct >= 48 ? 'sedang' : 'sepi';
    const levelLabel = level === 'ramai' ? 'Ramai' : level === 'sedang' ? 'Sedang' : 'Sepi';

    return {
      hour: h,
      label: h.replace(':', '.'),
      probPct,
      level,
      levelLabel,
      historicalCount: localCount,
    };
  });

  const sortedDesc = [...hourly].sort((a, b) => b.probPct - a.probPct);
  const sortedAsc = [...hourly].sort((a, b) => a.probPct - b.probPct);

  const peakHours = sortedDesc.slice(0, 3);
  const quietHours = sortedAsc.slice(0, 2);
  const avgOccupancyPct = Math.round(hourly.reduce((acc, x) => acc + x.probPct, 0) / Math.max(1, hourly.length));

  const peakStr = peakHours
    .map((x) => x.label)
    .sort()
    .join(', ');
  const quietStr = quietHours
    .map((x) => x.label)
    .sort()
    .join(' & ');

  const recommendation = `Jam ${peakStr} WIB diprediksi paling padat (peluang penuh ${peakHours[0]?.probPct || 80}%+) — pertahankan tarif puncak. Jam ${quietStr} WIB diprediksi sepi (${quietHours[0]?.probPct || 30}%) — cocok untuk promo diskon 15% atau jadwal perawatan lapangan.`;

  return {
    hourly,
    peakHours,
    quietHours,
    avgOccupancyPct,
    sampleSlots: activeSlots.length,
    isNetworkAssisted: !isAllVenues && !hasRichVenueHistory,
    recommendation,
  };
}

/**
 * 3. Prediksi Risiko Booking Gagal / Kedaluwarsa (Drop-off Risk & Revenue-at-Risk)
 */
export function predictDropoffRisk({ store, bookings, forecastedRevenue }) {
  // Use scoped bookings; if too sparse (< 5 rows), supplement with all-venue dataset and mark clearly
  const useFallbackAll = bookings.length < 5;
  const dataset = useFallbackAll
    ? store.state.bookings.map((b) => store.getBookingFull(b.bookingID)).filter(Boolean)
    : bookings;

  const total = Math.max(1, dataset.length);
  const isSuccess = (b) => b.statusBooking === 'Lunas' && b.payment?.statusBayar === 'Berhasil';
  const successList = dataset.filter(isSuccess);
  const riskList = dataset.filter((b) => !isSuccess(b));

  const dropoffRate = riskList.length / total;
  const dropoffPct = Math.round(dropoffRate * 1000) / 10; // 1 decimal
  const successPct = Math.round((1 - dropoffRate) * 1000) / 10;
  const revenueAtRisk = Math.round((Number(forecastedRevenue) || 0) * dropoffRate);

  // Per-payment method breakdown
  const methodMap = {};
  dataset.forEach((b) => {
    const m = b.payment?.metodeBayar || 'QRIS';
    if (!methodMap[m]) methodMap[m] = { method: m, total: 0, success: 0, risk: 0 };
    methodMap[m].total += 1;
    if (isSuccess(b)) methodMap[m].success += 1;
    else methodMap[m].risk += 1;
  });

  const methods = Object.values(methodMap)
    .map((m) => ({
      ...m,
      successPct: Math.round((m.success / Math.max(1, m.total)) * 100),
      riskPct: Math.round((m.risk / Math.max(1, m.total)) * 100),
    }))
    .sort((a, b) => b.riskPct - a.riskPct || b.total - a.total);

  const highestRiskMethod = methods.find((m) => m.risk > 0) || methods[0] || { method: 'Virtual Account', riskPct: 0 };
  const safestMethod =
    [...methods].sort((a, b) => b.successPct - a.successPct || b.total - a.total)[0] || { method: 'QRIS', successPct: 100 };

  const riskLevel = dropoffPct >= 25 ? 'Tinggi' : dropoffPct >= 12 ? 'Sedang' : 'Rendah';

  const recommendation =
    riskList.length === 0
      ? 'Seluruh transaksi pada cakupan ini berhasil lunas. Pertahankan kecepatan konfirmasi pembayaran QRIS.'
      : `${safestMethod.method} memiliki tingkat keberhasilan tertinggi (${safestMethod.successPct}%), sedangkan ${highestRiskMethod.method} paling sering tertunda/gagal (${highestRiskMethod.riskPct}%). Jadikan ${safestMethod.method} opsi utama & aktifkan pengingat otomatis sebelum batas 15 menit.`;

  return {
    totalSample: dataset.length,
    successCount: successList.length,
    riskCount: riskList.length,
    dropoffPct,
    successPct,
    riskLevel,
    revenueAtRisk,
    methods,
    safestMethod,
    highestRiskMethod,
    useFallbackAll,
    recommendation,
  };
}

/**
 * 4. Prediksi Kecukupan Kas Komunitas untuk M21 (Cashflow Runway & Proyeksi Bulanan)
 */
export function predictKasRunway({ kas, mutations, defaultRent = 180000 }) {
  const ins = mutations.filter((m) => m.jenisMutasi === 'Masuk');
  const outs = mutations.filter((m) => m.jenisMutasi === 'Keluar');

  // Parse planned rent from kas.rencanaSewa if present (e.g. "Rp180.000")
  let targetSewa = defaultRent;
  const matchRp = (kas.rencanaSewa || '').match(/Rp\s?([\d.]+)/i);
  if (matchRp) {
    const parsed = Number(matchRp[1].replace(/\./g, ''));
    if (parsed >= 50000) targetSewa = parsed;
  } else if (outs.length > 0) {
    targetSewa = Math.round(outs.reduce((a, b) => a + Number(b.nominal || 0), 0) / outs.length);
  }

  const totalMasuk = ins.reduce((a, b) => a + Number(b.nominal || 0), 0);
  const totalKeluar = outs.reduce((a, b) => a + Number(b.nominal || 0), 0);
  const avgMasuk = ins.length > 0 ? Math.round(totalMasuk / ins.length) : 0;

  // How many upcoming sessions current balance can pay right now
  const saldo = Number(kas.totalSaldo || 0);
  const sessionsCovered = targetSewa > 0 ? Math.floor(saldo / targetSewa) : 0;
  const sisaSetelah1Sewa = saldo - targetSewa;
  const cukupSesiBerikutnya = saldo >= targetSewa;

  // Monthly projection (4 routine sessions / month)
  const kebutuhanSebulan = targetSewa * 4;
  // Estimate monthly inflow based on recent contribution velocity (min 1x average inflow per week if active)
  const estimasiMasukBulan = ins.length > 0 ? Math.max(avgMasuk, Math.round((totalMasuk / Math.max(1, ins.length)) * 4)) : 0;
  const proyeksiAkhirBulan = saldo + estimasiMasukBulan - kebutuhanSebulan;
  const defisitBulanan = proyeksiAkhirBulan < 0 ? Math.abs(proyeksiAkhirBulan) : 0;
  const saranIuranPerAnggota = defisitBulanan > 0 ? Math.ceil(defisitBulanan / 10 / 5000) * 5000 : 0;

  let statusLabel = 'Aman';
  let statusTone = 'success';
  if (!cukupSesiBerikutnya) {
    statusLabel = 'Perlu top-up kas';
    statusTone = 'error';
  } else if (proyeksiAkhirBulan < 0) {
    statusLabel = 'Cukup 1 sesi · Perlu iuran rutin';
    statusTone = 'waiting';
  }

  return {
    targetSewa,
    sessionsCovered,
    sisaSetelah1Sewa,
    cukupSesiBerikutnya,
    kebutuhanSebulan,
    estimasiMasukBulan,
    proyeksiAkhirBulan,
    defisitBulanan,
    saranIuranPerAnggota,
    totalMasuk,
    totalKeluar,
    statusLabel,
    statusTone,
  };
}

import { store, formatRp } from '../../data/store.js';
import { esc } from '../../components/ui.js';
import { renderAdminShell, bindAdminShellEvents } from './shell.js';

// D06 — Analisis Transaksi (6 Dynamic Analytics Cards + Drill-down to D03)
export function renderAdminAnalyticsScreen(root) {
  let scopeVenue = String(store.state.session.adminVenueID); // 'ALL' or venueID string
  let scopePeriod = scopeVenue === '0' ? '2026-11-27' : 'ALL'; // '2026-11-27' | 'ALL'

  function draw() {
    const isAllVenues = scopeVenue === 'ALL';
    const targetVenue = isAllVenues ? null : store.getVenue(Number(scopeVenue));

    const matchingBookings = store.state.bookings
      .filter((b) => isAllVenues || b.venueID === Number(scopeVenue))
      .map((b) => store.getBookingFull(b.bookingID))
      .filter(Boolean)
      .filter((b) => {
        if (scopePeriod === 'ALL') return true;
        return b.slots?.some((s) => s.tanggal === scopePeriod);
      });

    const paid = matchingBookings.filter((b) => b.statusBooking === 'Lunas' && b.payment?.statusBayar === 'Berhasil');
    const totalRev = paid.reduce((acc, b) => acc + (b.payment?.jumlahBayar || 0), 0);

    // 1. Monthly Revenue Trend (Sep, Okt, Nov 2026)
    let monthly = [
      { label: 'Sep', val: 0 },
      { label: 'Okt', val: 0 },
      { label: 'Nov', val: 0 },
    ];
    if (!isAllVenues && Number(scopeVenue) === 0 && scopePeriod === '2026-11-27') {
      // Exact Figma D06 comparison trend for Arena Cendana + live Nov total
      monthly = [
        { label: 'Sep', val: 1260000 },
        { label: 'Okt', val: 1620000 },
        { label: 'Nov', val: totalRev },
      ];
    } else {
      const allForVenue = store.state.bookings
        .filter((b) => isAllVenues || b.venueID === Number(scopeVenue))
        .map((b) => store.getBookingFull(b.bookingID))
        .filter((b) => b && b.statusBooking === 'Lunas' && b.payment?.statusBayar === 'Berhasil');
      allForVenue.forEach((b) => {
        const dt = b.slots?.[0]?.tanggal || b.tglTransaksi || '';
        if (dt.startsWith('2026-09')) monthly[0].val += b.payment.jumlahBayar;
        else if (dt.startsWith('2026-10')) monthly[1].val += b.payment.jumlahBayar;
        else monthly[2].val += b.payment.jumlahBayar;
      });
    }
    const maxMonth = Math.max(1, ...monthly.map((m) => m.val));

    // 2. Revenue by Sport
    const sportTotals = {};
    paid.forEach((b) => {
      const sp = b.field?.jenisOlahraga || 'Futsal';
      sportTotals[sp] = (sportTotals[sp] || 0) + (b.payment?.jumlahBayar || 0);
    });
    const sportEntries = Object.entries(sportTotals).sort((a, b) => b[1] - a[1]);

    // 3. Payment Method Breakdown
    const methodTotals = { QRIS: 0, 'Virtual Account': 0, 'E-Wallet': 0, 'Saldo AYO': 0 };
    paid.forEach((b) => {
      const m = b.payment?.metodeBayar || 'QRIS';
      methodTotals[m] = (methodTotals[m] || 0) + (b.payment?.jumlahBayar || 0);
    });
    const methodEntries = Object.entries(methodTotals).filter(([, v]) => v > 0 || scopePeriod === 'ALL').sort((a, b) => b[1] - a[1]);
    const maxMethod = Math.max(1, ...methodEntries.map(([, v]) => v));

    // 4. Field Utilization
    const fieldsToShow = isAllVenues ? store.state.lapangan.slice(0, 4) : store.getVenueFields(Number(scopeVenue));
    const hoursCount = targetVenue ? store.getOperationalHours(targetVenue).length : 10;
    const fieldStats = fieldsToShow.map((f) => {
      const bookedSlots = paid
        .filter((b) => b.lapanganID === f.lapanganID)
        .reduce((acc, b) => acc + Math.max(1, b.slots?.length || 1), 0);
      return { name: f.namaLapangan, booked: bookedSlots, cap: hoursCount };
    });
    const sumBooked = fieldStats.reduce((a, x) => a + x.booked, 0);
    const sumCap = Math.max(1, fieldStats.reduce((a, x) => a + x.cap, 0));

    // 5. Status Distribution
    const countLunas = matchingBookings.filter((b) => b.statusBooking === 'Lunas').length;
    const countMenunggu = matchingBookings.filter((b) => b.statusBooking === 'Menunggu').length;
    const countKedaluwarsa = matchingBookings.filter((b) => b.statusBooking === 'Kedaluwarsa').length;
    const countDibatalkan = matchingBookings.filter((b) => b.statusBooking === 'Dibatalkan').length;

    const periodText = scopePeriod === 'ALL' ? 'Sep–Nov 2026' : '27 Nov 2026';

    const contentHtml = `
      <div>
        <h1 class="t-page-title">Analisis transaksi</h1>
        <p class="t-secondary" style="margin-top:4px;">Semua angka dapat ditelusuri sampai ke transaksi penyusunnya.</p>
      </div>

      <div class="filter-bar filter-bar-3">
        <select id="d06-venue" class="select-brand" aria-label="Pilih cakupan venue">
          <option value="ALL" ${isAllVenues ? 'selected' : ''}>Semua 21 Venue</option>
          ${store.state.venues
            .map((v) => `<option value="${v.venueID}" ${scopeVenue === String(v.venueID) ? 'selected' : ''}>${esc(v.namaVenue)}</option>`)
            .join('')}
        </select>

        <select id="d06-period" class="select-brand" aria-label="Pilih periode analisis">
          <option value="2026-11-27" ${scopePeriod === '2026-11-27' ? 'selected' : ''}>27 November 2026</option>
          <option value="ALL" ${scopePeriod === 'ALL' ? 'selected' : ''}>Sep–Nov 2026 (Semua periode)</option>
        </select>

        <a href="#/d03" class="btn btn-primary btn-full">Lihat rincian data</a>
      </div>

      <section class="analytics-grid">
        <!-- 1. Tren pemasukan bulanan -->
        <article class="chart-card" data-drill-d03="1">
          <div>
            <h2 class="t-card-title">Tren pemasukan bulanan</h2>
            <p class="t-meta">Rp juta · Sep–Nov 2026 · pembayaran berhasil</p>
          </div>
          <div class="vbar-chart">
            ${monthly
              .map((m) => {
                const pct = Math.max(12, Math.round((m.val / maxMonth) * 100));
                const juta = (m.val / 1000000).toFixed(2).replace('.', ',');
                return `
                <div class="vbar-col">
                  <span class="vbar-val">${juta}</span>
                  <div class="vbar-fill ${m.val === maxMonth && m.val > 0 ? 'is-peak' : ''}" style="height:${pct}%;"></div>
                  <span class="t-meta">${m.label}</span>
                </div>
              `;
              })
              .join('')}
          </div>
        </article>

        <!-- 2. Pemasukan per olahraga -->
        <article class="chart-card" data-drill-d03="1">
          <div>
            <h2 class="t-card-title">Pemasukan per olahraga</h2>
            <p class="t-meta">${periodText} · Rupiah</p>
          </div>
          <div class="hbar-list">
            ${
              sportEntries.length === 0
                ? `<p class="t-meta">Belum ada pemasukan pada periode ini.</p>`
                : sportEntries
                    .slice(0, 4)
                    .map(([sp, val]) => {
                      const pct = totalRev > 0 ? Math.round((val / totalRev) * 100) : 0;
                      return `
                      <div class="hbar-item">
                        <div class="hbar-head"><span>${esc(sp)}</span><strong>${formatRp(val)} (${pct}%)</strong></div>
                        <div class="hbar-track"><div class="hbar-fill" style="width:${pct}%;"></div></div>
                      </div>
                    `;
                    })
                    .join('')
            }
          </div>
          <p class="t-label" style="margin-top:auto;">Total ${formatRp(totalRev)} · 100% pemasukan</p>
        </article>

        <!-- 3. Metode pembayaran -->
        <article class="chart-card" data-drill-d03="1">
          <div>
            <h2 class="t-card-title">Metode pembayaran</h2>
            <p class="t-meta">${periodText} · Rupiah</p>
          </div>
          <div class="hbar-list">
            ${methodEntries
              .map(([m, val]) => {
                const pct = Math.round((val / maxMethod) * 100);
                return `
                <div class="hbar-item">
                  <div class="hbar-head"><span>${esc(m)}</span><strong>${formatRp(val)}</strong></div>
                  <div class="hbar-track"><div class="hbar-fill" style="width:${Math.max(4, pct)}%;"></div></div>
                </div>
              `;
              })
              .join('')}
          </div>
        </article>

        <!-- 4. Pemakaian lapangan -->
        <article class="chart-card" data-drill-d03="1">
          <div>
            <h2 class="t-card-title">Pemakaian lapangan</h2>
            <p class="t-meta">${periodText} · Dipesan ÷ operasional</p>
          </div>
          <div class="hbar-list">
            ${fieldStats
              .map((fs) => {
                const pct = Math.min(100, Math.round((fs.booked / Math.max(1, fs.cap)) * 100));
                return `
                <div class="hbar-item">
                  <div class="hbar-head"><span>${esc(fs.name)}</span><span>${fs.booked}/${fs.cap} slot</span></div>
                  <div class="hbar-track"><div class="hbar-fill" style="width:${pct}%;"></div></div>
                </div>
              `;
              })
              .join('')}
          </div>
          <p class="t-meta" style="margin-top:auto;font-weight:600;color:var(--text-primary);">
            Total ${sumBooked}/${sumCap} slot = ${Math.min(100, Math.round((sumBooked / sumCap) * 100))}%
          </p>
        </article>

        <!-- 5. Booking per venue -->
        <article class="chart-card" data-drill-d03="1">
          <div>
            <h2 class="t-card-title">Booking per venue</h2>
            <p class="t-meta">${periodText} · Jumlah kode unik</p>
          </div>
          <div style="margin-top:8px;">
            <div class="t-card-title">${isAllVenues ? 'Semua 21 Venue Bandung & Cimahi' : esc(targetVenue?.namaVenue || '')}</div>
            <div style="font-size:32px;line-height:42px;font-weight:700;margin-top:12px;">${matchingBookings.length} booking</div>
          </div>
          <p class="t-meta" style="margin-top:auto;">Klik kartu ini untuk membuka tabel rincian transaksi.</p>
        </article>

        <!-- 6. Distribusi status booking -->
        <article class="chart-card" data-drill-d03="1">
          <div>
            <h2 class="t-card-title">Distribusi status booking</h2>
            <p class="t-meta">${periodText} · Jumlah booking</p>
          </div>
          <div class="kv-list">
            <div class="kv-row" style="padding:6px 0;"><span class="t-success" style="font-weight:600;">✓ Lunas</span><strong class="t-success">${countLunas}</strong></div>
            <div class="kv-row" style="padding:6px 0;"><span class="t-waiting" style="font-weight:600;">Menunggu</span><strong class="t-waiting">${countMenunggu}</strong></div>
            <div class="kv-row" style="padding:6px 0;"><span class="t-secondary" style="font-weight:600;">Kedaluwarsa</span><strong>${countKedaluwarsa}</strong></div>
            ${countDibatalkan > 0 ? `<div class="kv-row" style="padding:6px 0;"><span class="t-error" style="font-weight:600;">Dibatalkan</span><strong class="t-error">${countDibatalkan}</strong></div>` : ''}
          </div>
          <p class="t-meta" style="margin-top:auto;">Pembayaran berhasil: ${paid.length}</p>
        </article>
      </section>
    `;

    root.innerHTML = renderAdminShell({ activeNav: 'd06', contentHtml });
    bindAdminShellEvents(root, () => {
      scopeVenue = String(store.state.session.adminVenueID);
      scopePeriod = scopeVenue === '0' ? '2026-11-27' : 'ALL';
      draw();
    });

    root.querySelector('#d06-venue')?.addEventListener('change', (e) => {
      scopeVenue = e.target.value;
      if (scopeVenue === 'ALL') scopePeriod = 'ALL';
      else {
        store.setAdminVenue(Number(scopeVenue));
        scopePeriod = scopeVenue === '0' ? '2026-11-27' : 'ALL';
      }
      draw();
    });

    root.querySelector('#d06-period')?.addEventListener('change', (e) => {
      scopePeriod = e.target.value;
      draw();
    });

    root.querySelectorAll('[data-drill-d03]').forEach((card) => {
      card.addEventListener('click', () => {
        window.location.hash = '#/d03';
      });
    });
  }

  draw();
}

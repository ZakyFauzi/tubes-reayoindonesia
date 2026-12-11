import { store, formatRp, formatLongDate, formatShortDate } from '../../data/store.js';
import { esc, statusBadge, showToast } from '../../components/ui.js';
import { renderAdminShell, bindAdminShellEvents } from './shell.js';

// D01 — Ringkasan Venue (Dashboard KPI, Reservasi Terdekat, Tindak Lanjut)
export function renderAdminDashboardScreen(root) {
  function draw() {
    const venueID = store.state.session.adminVenueID;
    const venue = store.getVenue(venueID);
    const fields = store.getVenueFields(venueID);
    const selectedDate = store.state.session.adminDate; // '2026-11-27' or 'ALL'
    const hours = store.getOperationalHours(venue);
    const totalOperationalSlots = Math.max(1, fields.length * hours.length);

    // Collect venue bookings
    const allVenueBookings = store.state.bookings
      .filter((b) => b.venueID === venueID)
      .map((b) => store.getBookingFull(b.bookingID))
      .filter(Boolean);

    // Apply beforePaymentDemo snapshot if toggled
    const mappedBookings = allVenueBookings.map((b) => {
      if (store.state.session.beforePaymentDemo && b.kodeBooking === 'AYO-2511-014') {
        return {
          ...b,
          statusBooking: 'Menunggu',
          payment: b.payment ? { ...b.payment, statusBayar: 'Menunggu' } : null,
        };
      }
      return b;
    });

    const dateBookings = selectedDate === 'ALL'
      ? mappedBookings
      : mappedBookings.filter((b) => b.slots?.some((s) => s.tanggal === selectedDate));

    const paidBookings = dateBookings.filter((b) => b.statusBooking === 'Lunas' && b.payment?.statusBayar === 'Berhasil');
    const paidSlotCount = paidBookings.reduce((acc, b) => acc + Math.max(1, b.slots?.length || 1), 0);
    const totalRevenue = paidBookings.reduce((acc, b) => acc + (b.payment?.jumlahBayar || 0), 0);
    const occupancyPct = Math.min(100, Math.round((paidSlotCount / totalOperationalSlots) * 100));

    // Nearest upcoming paid reservations (prioritize 19:00, 20:00, 21:00 like Figma D01)
    const upcomingPaid = [...paidBookings]
      .sort((a, b) => (b.slots?.[0]?.jamMulai || '').localeCompare(a.slots?.[0]?.jamMulai || ''))
      .slice(0, 5)
      .sort((a, b) => (a.slots?.[0]?.jamMulai || '').localeCompare(b.slots?.[0]?.jamMulai || ''));

    // Pending follow-ups across venue
    const pendingFollowups = mappedBookings.filter((b) => b.statusBooking === 'Menunggu');

    const contentHtml = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:16px;">
        <div>
          <h1 class="t-page-title">Ringkasan venue</h1>
          <p class="t-secondary" style="margin-top:4px;">Pantau operasional, temukan reservasi, dan siapkan lapangan.</p>
        </div>

        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
          <span class="badge ${venue.statusBuka ? 'badge-success' : 'badge-error'}">● ${venue.statusBuka ? 'Buka' : 'Tutup'}</span>
          <select id="d01-date-select" class="select-brand" aria-label="Pilih tanggal dashboard">
            <option value="2026-11-27" ${selectedDate === '2026-11-27' ? 'selected' : ''}>27 Nov 2026</option>
            <option value="2026-11-28" ${selectedDate === '2026-11-28' ? 'selected' : ''}>28 Nov 2026</option>
            <option value="ALL" ${selectedDate === 'ALL' ? 'selected' : ''}>Semua tanggal</option>
          </select>
        </div>
      </div>

      <section class="kpi-grid" aria-label="Indikator kinerja utama venue">
        <a href="#/d03" class="kpi-card">
          <span class="t-label t-secondary">Booking hari ini</span>
          <span class="kpi-value">${paidBookings.length}</span>
          <span class="t-meta">${paidBookings.length} reservasi lunas · ${totalOperationalSlots} slot operasional</span>
        </a>
        <a href="#/d03" class="kpi-card">
          <span class="t-label t-secondary">Pemasukan berhasil</span>
          <span class="kpi-value">${formatRp(totalRevenue)}</span>
          <span class="t-meta">Dari ${paidBookings.length} pembayaran berhasil</span>
        </a>
        <a href="#/d06" class="kpi-card">
          <span class="t-label t-secondary">Pemakaian slot</span>
          <span class="kpi-value">${occupancyPct}%</span>
          <span class="t-meta">${paidSlotCount} slot dipesan / ${totalOperationalSlots} slot operasional</span>
        </a>
      </section>

      <div class="admin-split">
        <section class="card card-lg" style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
            <div>
              <h2 class="t-section-title">Reservasi terdekat</h2>
              <p class="t-meta" style="margin-top:4px;">${selectedDate === 'ALL' ? 'Seluruh tanggal tercatat' : formatLongDate(selectedDate)} · WIB</p>
            </div>
            <a href="#/d03" class="btn btn-secondary btn-sm">Lihat semua</a>
          </div>

          ${
            upcomingPaid.length === 0
              ? `
            <div class="empty-state" style="padding:28px;">
              <p class="t-secondary">Belum ada reservasi lunas untuk tanggal ini pada ${esc(venue.namaVenue)}.</p>
              <button type="button" class="btn btn-outline btn-sm" id="btn-show-all-dates">Tampilkan semua tanggal</button>
            </div>
          `
              : `
            <div class="table-wrap">
              <table class="ayo-table" style="min-width:460px;">
                <thead>
                  <tr><th>Jam</th><th>Lapangan &amp; pemesan</th><th>Status booking</th></tr>
                </thead>
                <tbody>
                  ${upcomingPaid
                    .map((b) => {
                      const s = b.slots?.[0];
                      const jam = s ? `${s.jamMulai.replace(':', '.')}–${s.jamSelesai.replace(':', '.')}` : '-';
                      const isDita = b.kodeBooking === 'AYO-2511-014';
                      return `
                      <tr class="${isDita ? 'is-highlighted' : ''}" data-open-booking="${b.bookingID}">
                        <td style="font-weight:500;white-space:nowrap;">${jam}</td>
                        <td>
                          <div style="font-weight:500;">${esc(b.field?.namaLapangan || 'Lapangan 1')}</div>
                          <div class="t-meta">${esc(b.pemesanNama)} · ${esc(b.kodeBooking)}</div>
                        </td>
                        <td>${statusBadge(b.statusBooking)}</td>
                      </tr>
                    `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          `
          }
        </section>

        <section class="card card-lg" style="display:flex;flex-direction:column;gap:14px;">
          <h2 class="t-section-title">Perlu ditindaklanjuti</h2>
          <div><span class="badge badge-waiting">${pendingFollowups.length} menunggu</span></div>
          <p class="t-label">Pembayaran belum selesai</p>

          ${
            pendingFollowups.length === 0
              ? `<p class="t-meta">Semua transaksi venue ini sudah terselesaikan.</p>`
              : `
            <div style="display:flex;flex-direction:column;gap:12px;">
              ${pendingFollowups
                .slice(0, 3)
                .map((b, idx) => {
                  const s = b.slots?.[0];
                  return `
                  ${idx > 0 ? `<hr class="divider" style="margin:0;" />` : ''}
                  <a href="#/d04/${b.bookingID}" style="display:flex;flex-direction:column;gap:2px;">
                    <span class="t-label">${esc(b.kodeBooking)} · ${esc(b.pemesanNama)}</span>
                    <span class="t-meta">${esc(b.field?.namaLapangan || 'Lapangan')} · ${s ? `${formatShortDate(s.tanggal)}, ${s.jamMulai.replace(':', '.')}` : '-'}</span>
                    <span class="t-meta">${formatRp(b.payment?.jumlahBayar || 180000)} · ${esc(b.payment?.metodeBayar || 'QRIS')}</span>
                  </a>
                `;
                })
                .join('')}
            </div>
          `
          }

          <a href="#/d03" class="btn btn-secondary btn-full" style="margin-top:auto;">Periksa pembayaran</a>
        </section>
      </div>

      <p class="t-meta">Pemasukan hanya menghitung pembayaran berhasil. Booking menunggu tidak menambah pemakaian.</p>
    `;

    root.innerHTML = renderAdminShell({ activeNav: 'd01', contentHtml });
    bindAdminShellEvents(root, () => {
      // If switching to one of the 20 SQL venues, default to ALL dates so user immediately sees its SQL bookings!
      if (store.state.session.adminVenueID !== 0 && store.state.session.adminDate === '2026-11-27') {
        store.setAdminDate('ALL');
      } else if (store.state.session.adminVenueID === 0) {
        store.setAdminDate('2026-11-27');
      }
      draw();
    });

    root.querySelector('#d01-date-select')?.addEventListener('change', (e) => {
      store.setAdminDate(e.target.value);
      draw();
    });

    root.querySelector('#btn-show-all-dates')?.addEventListener('click', () => {
      store.setAdminDate('ALL');
      draw();
    });

    root.querySelector('#btn-toggle-snapshot')?.addEventListener('click', () => {
      store.toggleBeforePaymentDemo();
      showToast(
        store.state.session.beforePaymentDemo
          ? 'Menampilkan snapshot Sebelum Pembayaran (9/20 · 45%)'
          : 'Menampilkan kondisi Sesudah Pembayaran Lunas (10/20 · 50%)',
        'waiting'
      );
      draw();
    });

    root.querySelectorAll('[data-open-booking]').forEach((row) => {
      row.addEventListener('click', () => {
        window.location.hash = `#/d04/${row.dataset.openBooking}`;
      });
    });
  }

  draw();
}

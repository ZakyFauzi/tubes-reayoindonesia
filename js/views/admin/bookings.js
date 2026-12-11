import { store, formatRp, formatLongDate, maskPhone, maskEmail } from '../../data/store.js';
import { esc, statusBadge, openModal, closeModal, showToast } from '../../components/ui.js';
import { renderAdminShell, bindAdminShellEvents } from './shell.js';

// D03 — Booking & Pembayaran Table (Search, Multi-Filter, Empty State)
export function renderAdminBookingsScreen(root) {
  let filters = {
    query: '',
    date: store.state.session.adminVenueID === 0 ? '2026-11-27' : 'ALL',
    fieldID: 'ALL',
    status: 'ALL',
  };

  function draw() {
    const venueID = store.state.session.adminVenueID;
    const venue = store.getVenue(venueID);
    const fields = store.getVenueFields(venueID);

    const allVenueBookings = store.state.bookings
      .filter((b) => b.venueID === venueID)
      .map((b) => store.getBookingFull(b.bookingID))
      .filter(Boolean);

    const filtered = allVenueBookings.filter((b) => {
      const q = filters.query.trim().toLowerCase();
      if (q && !b.kodeBooking.toLowerCase().includes(q) && !b.pemesanNama.toLowerCase().includes(q)) {
        return false;
      }
      if (filters.date !== 'ALL' && !b.slots?.some((s) => s.tanggal === filters.date)) return false;
      if (filters.fieldID !== 'ALL' && b.lapanganID !== Number(filters.fieldID)) return false;
      if (filters.status !== 'ALL' && b.statusBooking !== filters.status) return false;
      return true;
    });

    const totalPaid = filtered
      .filter((b) => b.payment?.statusBayar === 'Berhasil')
      .reduce((acc, b) => acc + (b.payment?.jumlahBayar || 0), 0);

    const contentHtml = `
      <div>
        <h1 class="t-page-title">Booking &amp; pembayaran</h1>
        <p class="t-secondary" style="margin-top:4px;">
          ${filtered.length} booking · ${filters.date === 'ALL' ? 'Semua tanggal' : formatLongDate(filters.date)} · ${esc(venue.namaVenue)}
        </p>
      </div>

      <div class="filter-bar">
        <input id="d03-search" class="input-brand" type="search" value="${esc(filters.query)}" placeholder="Cari kode booking atau pemesan" />
        <select id="d03-date" class="select-brand" aria-label="Filter tanggal">
          <option value="2026-11-27" ${filters.date === '2026-11-27' ? 'selected' : ''}>27 Nov 2026</option>
          <option value="2026-11-28" ${filters.date === '2026-11-28' ? 'selected' : ''}>28 Nov 2026</option>
          <option value="ALL" ${filters.date === 'ALL' ? 'selected' : ''}>Semua tanggal</option>
        </select>
        <select id="d03-field" class="select-brand" aria-label="Filter lapangan">
          <option value="ALL" ${filters.fieldID === 'ALL' ? 'selected' : ''}>Semua lapangan</option>
          ${fields
            .map((f) => `<option value="${f.lapanganID}" ${String(filters.fieldID) === String(f.lapanganID) ? 'selected' : ''}>${esc(f.namaLapangan)}</option>`)
            .join('')}
        </select>
        <select id="d03-status" class="select-brand" aria-label="Filter status">
          <option value="ALL" ${filters.status === 'ALL' ? 'selected' : ''}>Semua status</option>
          <option value="Lunas" ${filters.status === 'Lunas' ? 'selected' : ''}>Lunas · Berhasil</option>
          <option value="Menunggu" ${filters.status === 'Menunggu' ? 'selected' : ''}>Menunggu</option>
          <option value="Kedaluwarsa" ${filters.status === 'Kedaluwarsa' ? 'selected' : ''}>Kedaluwarsa</option>
          <option value="Dibatalkan" ${filters.status === 'Dibatalkan' ? 'selected' : ''}>Dibatalkan</option>
        </select>
      </div>

      ${
        filtered.length === 0
          ? `
        <div class="empty-state">
          <h2 class="t-card-title">Tidak ada transaksi sesuai filter</h2>
          <p class="t-secondary">Ubah kata kunci pencarian, tanggal, atau status untuk menampilkan daftar booking.</p>
          <button type="button" class="btn btn-primary" id="btn-d03-reset">Hapus filter</button>
        </div>
      `
          : `
        <section class="card" style="padding:0;overflow:hidden;">
          <div class="table-wrap">
            <table class="ayo-table">
              <thead>
                <tr>
                  <th>Kode booking</th>
                  <th>Pemesan</th>
                  <th>Lapangan / jadwal WIB</th>
                  <th>Nominal</th>
                  <th>Metode</th>
                  <th>Booking</th>
                  <th>Bayar</th>
                </tr>
              </thead>
              <tbody>
                ${filtered
                  .map((b) => {
                    const jamStr = (b.slots || [])
                      .map((s) => `${s.jamMulai.replace(':', '.')}–${s.jamSelesai.replace(':', '.')}`)
                      .join(', ');
                    const metodeShort = b.payment?.metodeBayar === 'Virtual Account' ? 'VA' : b.payment?.metodeBayar || 'QRIS';
                    const isHighlight = b.kodeBooking === 'AYO-2511-014';
                    return `
                    <tr class="${isHighlight ? 'is-highlighted' : ''}" data-row-booking="${b.bookingID}">
                      <td><strong>${esc(b.kodeBooking)}</strong></td>
                      <td>${esc(b.pemesanNama)}</td>
                      <td>${esc(b.field?.namaLapangan || 'Lapangan')} · ${jamStr || '-'}</td>
                      <td>${formatRp(b.payment?.jumlahBayar || 0)}</td>
                      <td>${esc(metodeShort)}</td>
                      <td><span class="${b.statusBooking === 'Lunas' ? 't-success' : b.statusBooking === 'Menunggu' ? 't-waiting' : 't-error'}" style="font-weight:500;">${esc(b.statusBooking)}</span></td>
                      <td><span class="${b.payment?.statusBayar === 'Berhasil' ? 't-success' : b.payment?.statusBayar === 'Menunggu' ? 't-waiting' : 't-error'}" style="font-weight:500;">${esc(b.payment?.statusBayar || '-')}</span></td>
                    </tr>
                  `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <p class="t-meta">Total pembayaran berhasil (terfilter): <strong>${formatRp(totalPaid)}</strong> · ${filtered.length} kode booking unik</p>
      `
      }
    `;

    root.innerHTML = renderAdminShell({ activeNav: 'd03', contentHtml });
    bindAdminShellEvents(root, () => {
      filters.fieldID = 'ALL';
      filters.date = store.state.session.adminVenueID === 0 ? '2026-11-27' : 'ALL';
      draw();
    });

    const sInput = root.querySelector('#d03-search');
    sInput?.addEventListener('input', (e) => {
      filters.query = e.target.value;
      const pos = e.target.selectionStart;
      draw();
      const el = root.querySelector('#d03-search');
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });

    root.querySelector('#d03-date')?.addEventListener('change', (e) => {
      filters.date = e.target.value;
      draw();
    });
    root.querySelector('#d03-field')?.addEventListener('change', (e) => {
      filters.fieldID = e.target.value;
      draw();
    });
    root.querySelector('#d03-status')?.addEventListener('change', (e) => {
      filters.status = e.target.value;
      draw();
    });
    root.querySelector('#btn-d03-reset')?.addEventListener('click', () => {
      filters = { query: '', date: 'ALL', fieldID: 'ALL', status: 'ALL' };
      draw();
    });

    root.querySelectorAll('[data-row-booking]').forEach((tr) => {
      tr.addEventListener('click', () => {
        window.location.hash = `#/d04/${tr.dataset.rowBooking}`;
      });
    });
  }

  draw();
}

// D04 — Detail Booking (Full Audit Info, Masked Contact, Timeline, Conflict Guard)
export function renderAdminBookingDetailScreen(root, bookingIDParam) {
  function draw() {
    const booking = store.getBookingFull(bookingIDParam || 1001) || store.getBookingFull(1001);
    const slot = booking.slots?.[0];
    const slotTimes = (booking.slots || [])
      .map((s) => `${s.jamMulai.replace(':', '.')}–${s.jamSelesai.replace(':', '.')} WIB`)
      .join(', ');

    const contentHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
        <a href="#/d03" class="btn btn-secondary">‹  Kembali ke booking</a>
        <button type="button" class="btn btn-secondary" id="btn-d04-close-slot">Tutup slot ini</button>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;">
        <div>
          <h1 class="t-page-title">Detail booking</h1>
          <p class="t-card-title t-secondary" style="margin-top:4px;">${esc(booking.kodeBooking)}</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${statusBadge(`Booking · ${booking.statusBooking}`)}
          ${statusBadge(`Pembayaran · ${booking.payment?.statusBayar || booking.statusBooking}`)}
        </div>
      </div>

      <div class="admin-split">
        <section class="card card-lg" style="display:flex;flex-direction:column;gap:14px;">
          <h2 class="t-section-title">Informasi reservasi</h2>
          <div class="kv-list">
            <div class="kv-row"><span class="kv-key">Pemesan</span><span class="kv-val">${esc(booking.pemesanNama)}</span></div>
            <div class="kv-row"><span class="kv-key">Venue</span><span class="kv-val">${esc(booking.venue?.namaVenue || '-')}</span></div>
            <div class="kv-row"><span class="kv-key">Lapangan</span><span class="kv-val">${esc(booking.field?.namaLapangan || '-')}</span></div>
            <div class="kv-row"><span class="kv-key">Tanggal</span><span class="kv-val">${formatLongDate(slot?.tanggal || '2026-11-27')}</span></div>
            <div class="kv-row"><span class="kv-key">Waktu</span><span class="kv-val">${slotTimes || '-'}</span></div>
            <div class="kv-row"><span class="kv-key">Status slot</span><span class="kv-val">${esc(slot?.status || 'Dipesan')}</span></div>
            <div class="kv-row"><span class="kv-key">Kode booking</span><span class="kv-val">${esc(booking.kodeBooking)}</span></div>
          </div>
        </section>

        <div style="display:flex;flex-direction:column;gap:20px;">
          <section class="card card-lg" style="display:flex;flex-direction:column;gap:10px;">
            <h2 class="t-section-title">Pembayaran</h2>
            <p class="t-label">${esc(booking.payment?.metodeBayar || 'QRIS')} · ${esc(booking.payment?.statusBayar || 'Berhasil')}</p>
            <div style="margin-top:6px;">
              <div class="t-meta">Total dibayar</div>
              <div style="font-size:28px;line-height:36px;font-weight:700;">${formatRp(booking.payment?.jumlahBayar || 180000)}</div>
            </div>
            ${
              booking.statusBooking === 'Menunggu'
                ? `<button type="button" class="btn btn-primary btn-full" id="btn-d04-confirm-pay" style="margin-top:8px;">Konfirmasi pembayaran berhasil</button>`
                : ''
            }
          </section>

          <section class="card card-lg" style="display:flex;flex-direction:column;gap:8px;">
            <h2 class="t-section-title">Kontak pemesan</h2>
            <div style="font-weight:500;">${esc(booking.pemesanNama)}</div>
            <div class="t-secondary">${esc(maskPhone(booking.pemesanHp))}</div>
            <div class="t-secondary">${esc(maskEmail(booking.pemesanEmail))}</div>
            <p class="t-meta" style="margin-top:4px;">Hanya untuk tindak lanjut reservasi.</p>
          </section>
        </div>
      </div>

      <section class="card card-lg" style="display:flex;flex-direction:column;gap:12px;">
        <h3 class="t-card-title">Riwayat perubahan status</h3>
        <div class="timeline-row">
          ${(booking.riwayat || [])
            .map(
              (r, i) => `
            ${i > 0 ? `<span class="t-secondary">→</span>` : ''}
            <span class="timeline-step"><strong>${esc(r.waktu)}</strong> <span>${esc(r.label)}</span></span>
          `
            )
            .join('')}
        </div>
        <p class="t-meta">${formatLongDate(slot?.tanggal || '2026-11-27')} · Waktu Indonesia Barat · Data tersinkron lintas peran</p>
      </section>
    `;

    root.innerHTML = renderAdminShell({ activeNav: 'd03', contentHtml });
    bindAdminShellEvents(root, () => {
      window.location.hash = '#/d03';
    });

    root.querySelector('#btn-d04-confirm-pay')?.addEventListener('click', () => {
      store.completePayment(booking.bookingID, booking.payment?.metodeBayar || 'QRIS');
      showToast(`Pembayaran ${booking.kodeBooking} dikonfirmasi Lunas!`, 'success');
      draw();
    });

    root.querySelector('#btn-d04-close-slot')?.addEventListener('click', () => {
      openModal({
        title: 'Konflik perubahan jadwal',
        bodyHtml: `
          <div class="alert alert-error">
            <span class="alert-title">Slot tidak dapat ditutup</span>
            <span>Slot ${esc(booking.field?.namaLapangan)} (${slotTimes}) sedang digunakan oleh reservasi aktif <strong>${esc(booking.kodeBooking)} (${esc(booking.pemesanNama)})</strong>. Pengelola tidak dapat menimpa slot yang sudah dipesan.</span>
          </div>
        `,
        actionsHtml: `
          <a href="#/d02" class="btn btn-primary btn-full" id="d04-go-sched">Kembali ke jadwal</a>
          <button type="button" class="btn btn-outline btn-full" id="d04-stay">Tetap di detail booking</button>
        `,
        onMount: (ov) => {
          ov.querySelector('#d04-go-sched')?.addEventListener('click', closeModal);
          ov.querySelector('#d04-stay')?.addEventListener('click', closeModal);
        },
      });
    });
  }

  draw();
}

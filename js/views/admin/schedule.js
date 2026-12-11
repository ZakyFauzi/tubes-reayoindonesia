import { store, formatLongDate } from '../../data/store.js';
import { esc, openModal, closeModal, showToast } from '../../components/ui.js';
import { renderAdminShell, bindAdminShellEvents } from './shell.js';

// D02 — Jadwal Lapangan (Slot Availability Matrix + Conflict Guard)
export function renderAdminScheduleScreen(root) {
  let selectedDate = store.state.session.adminDate === 'ALL' ? '2026-11-27' : store.state.session.adminDate;

  function draw() {
    const venueID = store.state.session.adminVenueID;
    const venue = store.getVenue(venueID);
    const fields = store.getVenueFields(venueID);
    const hours = store.getOperationalHours(venue);

    const gridTemplate = `116px repeat(${Math.max(1, fields.length)}, minmax(220px, 1fr))`;

    const contentHtml = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:14px;">
        <div>
          <h1 class="t-page-title">Jadwal lapangan</h1>
          <p class="t-secondary" style="margin-top:4px;">Kelola ketersediaan tanpa mengubah reservasi yang sudah masuk.</p>
        </div>

        <select id="d02-date" class="select-brand" aria-label="Pilih tanggal jadwal">
          <option value="2026-11-25" ${selectedDate === '2026-11-25' ? 'selected' : ''}>Rabu, 25 Nov 2026</option>
          <option value="2026-11-26" ${selectedDate === '2026-11-26' ? 'selected' : ''}>Kamis, 26 Nov 2026</option>
          <option value="2026-11-27" ${selectedDate === '2026-11-27' ? 'selected' : ''}>Jumat, 27 Nov 2026</option>
          <option value="2026-11-28" ${selectedDate === '2026-11-28' ? 'selected' : ''}>Sabtu, 28 Nov 2026</option>
          <option value="2026-11-29" ${selectedDate === '2026-11-29' ? 'selected' : ''}>Minggu, 29 Nov 2026</option>
        </select>
      </div>

      <div class="schedule-legend">
        <span class="legend-pill legend-tersedia">Tersedia</span>
        <span class="legend-pill legend-terkunci">Terkunci</span>
        <span class="legend-pill legend-dipesan">Dipesan</span>
        <span class="legend-pill legend-ditutup">Ditutup pengelola</span>
      </div>

      <section class="card card-lg">
        <div class="table-wrap">
          <div class="schedule-matrix">
            <div class="schedule-row" style="grid-template-columns:${gridTemplate};padding-bottom:8px;border-bottom:1px solid var(--border-default);">
              <span class="t-meta" style="font-weight:600;">Waktu · WIB</span>
              ${fields.map((f) => `<span class="t-card-title">${esc(f.namaLapangan)}</span>`).join('')}
            </div>

            ${hours
              .map((h) => {
                const endH = `${String(parseInt(h.split(':')[0], 10) + 1).padStart(2, '0')}.00`;
                const rangeLabel = `${h.replace(':', '.')}–${endH}`;
                return `
                <div class="schedule-row" style="grid-template-columns:${gridTemplate};">
                  <span class="schedule-time">${rangeLabel}</span>
                  ${fields
                    .map((f) => {
                      const info = store.getSlotStatus(f.lapanganID, selectedDate, h);
                      if (info.status === 'Dipesan' || info.status === 'Booked') {
                        const codePart = info.booking?.kodeBooking === 'AYO-2511-014' ? ` · ${info.booking.kodeBooking}` : '';
                        return `
                          <button type="button" class="schedule-cell status-dipesan" data-slot-action="booked" data-field="${f.lapanganID}" data-hour="${h}" data-booking-id="${info.booking?.bookingID || ''}">
                            <span>Dipesan · ${esc(info.booking?.pemesanNama || 'Pemain')}${esc(codePart)}</span>
                          </button>
                        `;
                      }
                      if (info.status === 'Terkunci') {
                        return `
                          <button type="button" class="schedule-cell status-terkunci" data-slot-action="locked" data-field="${f.lapanganID}" data-hour="${h}" data-booking-id="${info.booking?.bookingID || ''}">
                            <span>Terkunci sementara${info.booking ? ` · ${esc(info.booking.pemesanNama)}` : ''}</span>
                          </button>
                        `;
                      }
                      if (info.status === 'Ditutup') {
                        return `
                          <button type="button" class="schedule-cell status-ditutup" data-slot-action="closed" data-field="${f.lapanganID}" data-hour="${h}">
                            <span>Ditutup pengelola</span>
                            <span class="t-meta">Buka ›</span>
                          </button>
                        `;
                      }
                      return `
                        <button type="button" class="schedule-cell status-tersedia" data-slot-action="available" data-field="${f.lapanganID}" data-hour="${h}">
                          <span>Tersedia · Atur slot</span>
                        </button>
                      `;
                    })
                    .join('')}
                </div>
              `;
              })
              .join('')}
          </div>
        </div>
      </section>
    `;

    root.innerHTML = renderAdminShell({ activeNav: 'd02', contentHtml });
    bindAdminShellEvents(root, () => draw());

    root.querySelector('#d02-date')?.addEventListener('change', (e) => {
      selectedDate = e.target.value;
      draw();
    });

    root.querySelectorAll('[data-slot-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const actionType = btn.dataset.slotAction;
        const fieldID = Number(btn.dataset.field);
        const hour = btn.dataset.hour;
        const bookingID = btn.dataset.bookingId;
        const field = store.getField(fieldID);
        const endH = `${String(parseInt(hour.split(':')[0], 10) + 1).padStart(2, '0')}.00`;
        const range = `${hour.replace(':', '.')}–${endH} WIB`;

        if (actionType === 'available') {
          openModal({
            title: 'Atur ketersediaan slot',
            bodyHtml: `
              <div style="display:flex;flex-direction:column;gap:12px;">
                <p class="t-secondary">${esc(venue.namaVenue)} · <strong>${esc(field?.namaLapangan)}</strong></p>
                <p class="t-label">${formatLongDate(selectedDate)} · ${range}</p>
                <div class="field">
                  <label class="field-label" for="slot-close-reason">Alasan penutupan slot</label>
                  <input id="slot-close-reason" class="input" value="Perawatan rumput / lampu lapangan" />
                </div>
              </div>
            `,
            actionsHtml: `
              <button type="button" class="btn btn-primary btn-full" id="btn-confirm-close-slot">Tutup slot untuk perawatan</button>
              <button type="button" class="btn btn-outline btn-full" id="btn-cancel-slot-modal">Batal</button>
            `,
            onMount: (ov) => {
              ov.querySelector('#btn-cancel-slot-modal')?.addEventListener('click', closeModal);
              ov.querySelector('#btn-confirm-close-slot')?.addEventListener('click', () => {
                const alasan = ov.querySelector('#slot-close-reason').value;
                const res = store.toggleSlotAvailability({ lapanganID: fieldID, tanggal: selectedDate, jamMulai: hour, action: 'close', alasan });
                closeModal();
                if (!res.ok) return showToast(res.error, 'error');
                showToast(`Slot ${range} ditutup untuk perawatan (otomatis terblokir di sisi Pemain).`, 'success');
                draw();
              });
            },
          });
        } else if (actionType === 'closed') {
          openModal({
            title: 'Buka kembali slot',
            bodyHtml: `<p class="t-secondary">Slot <strong>${esc(field?.namaLapangan)} · ${range}</strong> saat ini ditutup pengelola. Buka kembali agar dapat dipesan pemain?</p>`,
            actionsHtml: `
              <button type="button" class="btn btn-primary btn-full" id="btn-open-slot">Buka slot menjadi Tersedia</button>
              <button type="button" class="btn btn-outline btn-full" id="btn-cancel-open">Batal</button>
            `,
            onMount: (ov) => {
              ov.querySelector('#btn-cancel-open')?.addEventListener('click', closeModal);
              ov.querySelector('#btn-open-slot')?.addEventListener('click', () => {
                store.toggleSlotAvailability({ lapanganID: fieldID, tanggal: selectedDate, jamMulai: hour, action: 'open' });
                closeModal();
                showToast(`Slot ${range} kembali Tersedia!`, 'success');
                draw();
              });
            },
          });
        } else {
          // Booked or Locked -> offer direct navigation to D04 OR demonstrate Conflict Guard!
          openModal({
            title: 'Slot sudah memiliki reservasi',
            bodyHtml: `
              <div style="display:flex;flex-direction:column;gap:12px;">
                <div class="alert alert-error">
                  <span class="alert-title">Konflik perubahan jadwal</span>
                  <span>Slot ${esc(field?.namaLapangan)} (${range}) tidak dapat ditutup karena sedang ${actionType === 'booked' ? 'Dipesan (Lunas)' : 'Terkunci sementara'}.</span>
                </div>
                <p class="t-meta">Peraturan operasional AYO melindungi reservasi pemain yang sudah tercatat.</p>
              </div>
            `,
            actionsHtml: `
              ${bookingID ? `<a href="#/d04/${bookingID}" class="btn btn-primary btn-full" id="btn-go-d04-conflict">Lihat booking terkait</a>` : ''}
              <button type="button" class="btn btn-outline btn-full" id="btn-back-sched">Kembali ke jadwal</button>
            `,
            onMount: (ov) => {
              ov.querySelector('#btn-back-sched')?.addEventListener('click', closeModal);
              ov.querySelector('#btn-go-d04-conflict')?.addEventListener('click', closeModal);
            },
          });
        }
      });
    });
  }

  draw();
}

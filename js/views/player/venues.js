import { store, formatRp } from '../../data/store.js';
import { predictPeakHours } from '../../data/predictionEngine.js';
import { esc, renderPlayerShell, openModal, closeModal, showToast } from '../../components/ui.js';

// M03 — Cari Venue
export function renderVenueSearchScreen(root) {
  let filters = {
    query: '',
    sport: 'Semua',
    maxPrice: 0, // 0 = all, 200000 = <= 200rb
    onlyOpen: false,
    city: store.state.session.selectedCity === 'Semua Kota' ? '' : store.state.session.selectedCity,
  };

  const sports = ['Semua', 'Futsal', 'Badminton', 'Basket', 'Mini Soccer', 'Padel', 'Voli', 'Tenis'];

  function getFilteredVenues() {
    return store.state.venues.filter((v) => {
      const fields = store.getVenueFields(v.venueID);
      const minPrice = fields.length ? Math.min(...fields.map((f) => f.tarifPerJam)) : 0;
      const q = filters.query.trim().toLowerCase();
      if (q && !v.namaVenue.toLowerCase().includes(q) && !v.lokasi.toLowerCase().includes(q)) {
        return false;
      }
      if (filters.city && v.kota !== filters.city) return false;
      if (filters.sport !== 'Semua' && !fields.some((f) => f.jenisOlahraga === filters.sport)) return false;
      if (filters.maxPrice > 0 && minPrice > filters.maxPrice) return false;
      if (filters.onlyOpen && !v.statusBuka) return false;
      return true;
    });
  }

  function draw() {
    const list = getFilteredVenues();

    const contentHtml = `
      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="field">
          <label class="field-label" for="venue-search-q">Cari lokasi atau nama venue</label>
          <input id="venue-search-q" class="input" type="search" value="${esc(filters.query)}" placeholder="Contoh: Arena Cendana, Dago, Futsal Merdeka..." />
        </div>

        <div class="chip-scroll" role="group" aria-label="Filter cabang olahraga">
          ${sports
            .map(
              (sp) => `
            <button type="button" class="chip ${filters.sport === sp ? 'is-active' : ''}" data-sport="${esc(sp)}">${esc(sp)}</button>
          `
            )
            .join('')}
        </div>

        <div class="chip-row">
          <button type="button" class="chip ${filters.maxPrice === 200000 ? 'is-active' : ''}" id="chip-price">≤ Rp200 rb</button>
          <button type="button" class="chip ${filters.onlyOpen ? 'is-active' : ''}" id="chip-open">Buka sekarang</button>
          <button type="button" class="chip" id="btn-more-filters">Filter lebih lengkap</button>
        </div>
      </section>

      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;">
        <div>
          <h2 class="t-section-title">Venue untuk kamu</h2>
          <p class="t-meta">${list.length} venue ditemukan · Harga per jam</p>
        </div>
        ${
          filters.query || filters.sport !== 'Semua' || filters.maxPrice > 0 || filters.onlyOpen
            ? `<button type="button" class="btn btn-text btn-sm" id="btn-clear-inline">Hapus filter</button>`
            : ''
        }
      </div>

      ${
        list.length === 0
          ? `
        <div class="empty-state">
          <h3 class="t-card-title">Belum ada venue yang cocok</h3>
          <p class="t-secondary" style="max-width:340px;">Coba ubah kata kunci pencarian, cabang olahraga, atau rentang tarif per jam.</p>
          <button type="button" class="btn btn-primary" id="btn-clear-empty">Hapus filter</button>
        </div>
      `
          : `
        <div class="grid-2">
          ${list
            .map((v) => {
              const fields = store.getVenueFields(v.venueID);
              const minPrice = fields.length ? Math.min(...fields.map((f) => f.tarifPerJam)) : 0;
              const sportTags = [...new Set(fields.map((f) => f.jenisOlahraga))];
              return `
              <article class="card" style="display:flex;flex-direction:column;gap:12px;">
                <img src="${esc(v.foto)}" alt="${esc(v.namaVenue)}" class="venue-card-img" />
                <div style="display:flex;flex-direction:column;gap:4px;">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                    <h3 style="font-size:18px;line-height:24px;font-weight:600;">${esc(v.namaVenue)}</h3>
                    <span class="badge ${v.statusBuka ? 'badge-success' : 'badge-neutral'}">${v.statusBuka ? 'Buka' : 'Tutup'}</span>
                  </div>
                  <p class="t-meta">${esc(v.lokasi)} · ★ ${v.rating}</p>
                  <div class="chip-row" style="margin-top:4px;">
                    ${sportTags.map((st) => `<span class="badge badge-neutral">${esc(st)}</span>`).join('')}
                  </div>
                  <p style="font-size:18px;font-weight:600;color:var(--brand-primary);margin-top:8px;">${formatRp(minPrice)} / jam</p>
                </div>
                <a href="#/m04/${v.venueID}" class="btn btn-primary btn-full" style="margin-top:auto;">Lihat venue &amp; jadwal</a>
              </article>
            `;
            })
            .join('')}
        </div>
      `
      }
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Cari venue',
      activeTab: 'beranda',
      showBack: true,
      backHash: '#/m02',
      contentHtml,
    });

    const searchInput = root.querySelector('#venue-search-q');
    searchInput?.addEventListener('input', (e) => {
      filters.query = e.target.value;
      const pos = e.target.selectionStart;
      draw();
      const el = root.querySelector('#venue-search-q');
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });

    root.querySelectorAll('[data-sport]').forEach((b) => {
      b.addEventListener('click', () => {
        filters.sport = b.dataset.sport;
        draw();
      });
    });

    root.querySelector('#chip-price')?.addEventListener('click', () => {
      filters.maxPrice = filters.maxPrice === 200000 ? 0 : 200000;
      draw();
    });

    root.querySelector('#chip-open')?.addEventListener('click', () => {
      filters.onlyOpen = !filters.onlyOpen;
      draw();
    });

    const resetAll = () => {
      filters = { query: '', sport: 'Semua', maxPrice: 0, onlyOpen: false, city: '' };
      draw();
    };
    root.querySelector('#btn-clear-inline')?.addEventListener('click', resetAll);
    root.querySelector('#btn-clear-empty')?.addEventListener('click', resetAll);

    root.querySelector('#btn-more-filters')?.addEventListener('click', () => {
      openModal({
        title: 'Filter lebih lengkap',
        bodyHtml: `
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="field">
              <label class="field-label" for="mf-city">Kota</label>
              <select id="mf-city" class="select">
                <option value="" ${!filters.city ? 'selected' : ''}>Semua Kota</option>
                <option value="Bandung" ${filters.city === 'Bandung' ? 'selected' : ''}>Bandung</option>
                <option value="Cimahi" ${filters.city === 'Cimahi' ? 'selected' : ''}>Cimahi</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label" for="mf-price">Batas tarif maksimal</label>
              <select id="mf-price" class="select">
                <option value="0" ${filters.maxPrice === 0 ? 'selected' : ''}>Semua tarif</option>
                <option value="100000" ${filters.maxPrice === 100000 ? 'selected' : ''}>≤ Rp100.000 / jam</option>
                <option value="200000" ${filters.maxPrice === 200000 ? 'selected' : ''}>≤ Rp200.000 / jam</option>
                <option value="400000" ${filters.maxPrice === 400000 ? 'selected' : ''}>≤ Rp400.000 / jam</option>
              </select>
            </div>
          </div>
        `,
        actionsHtml: `
          <button type="button" class="btn btn-primary btn-full" id="mf-apply">Terapkan filter</button>
          <button type="button" class="btn btn-outline btn-full" id="mf-reset-modal">Reset filter</button>
        `,
        onMount: (overlay) => {
          overlay.querySelector('#mf-apply')?.addEventListener('click', () => {
            filters.city = overlay.querySelector('#mf-city').value;
            filters.maxPrice = Number(overlay.querySelector('#mf-price').value);
            closeModal();
            draw();
          });
          overlay.querySelector('#mf-reset-modal')?.addEventListener('click', () => {
            filters = { query: '', sport: 'Semua', maxPrice: 0, onlyOpen: false, city: '' };
            closeModal();
            draw();
          });
        },
      });
    });
  }

  draw();
}

// M04 — Detail Venue & Slot Picker (Single & Multi-slot, Conflict Guard, Loading)
export function renderVenueDetailScreen(root, venueIDParam) {
  const venue = store.getVenue(venueIDParam ?? store.state.draftBooking.venueID ?? 0);
  const fields = store.getVenueFields(venue.venueID);
  let selectedFieldID = fields[0]?.lapanganID || 101;
  let selectedDate = '2026-11-27';
  let selectedHours = [];
  let isLoadingSlots = false;

  const dates = [
    { iso: '2026-11-25', day: 'Rab', num: '25' },
    { iso: '2026-11-26', day: 'Kam', num: '26' },
    { iso: '2026-11-27', day: 'Jum', num: '27' },
    { iso: '2026-11-28', day: 'Sab', num: '28' },
    { iso: '2026-11-29', day: 'Min', num: '29' },
  ];

  function draw() {
    const field = store.getField(selectedFieldID) || fields[0];
    const hours = store.getOperationalHours(venue);
    const totalPrice = (field?.tarifPerJam || 0) * selectedHours.length;
    const peakData = predictPeakHours({ store, venueID: venue.venueID, isAllVenues: false });
    const hourDemandMap = new Map(peakData.hourly.map((x) => [x.hour, x]));
    const availableHighDemand = hours.filter((h) => {
      const st = store.getSlotStatus(selectedFieldID, selectedDate, h).status;
      return st === 'Tersedia' && (hourDemandMap.get(h)?.probPct || 0) >= 70;
    });

    const contentHtml = `
      <section class="card" style="padding:0;overflow:hidden;">
        <img src="${esc(venue.foto)}" alt="${esc(venue.namaVenue)}" class="venue-hero-img" style="border-radius:0;" />
        <div style="padding:20px;display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
            <h2 style="font-size:22px;line-height:30px;font-weight:600;">${esc(venue.namaVenue)}</h2>
            <span class="badge ${venue.statusBuka ? 'badge-success' : 'badge-error'}">${venue.statusBuka ? '● Buka' : 'Tutup'}</span>
          </div>
          <p class="t-meta">${esc(venue.kota)} · ${esc(field?.jenisOlahraga || 'Olahraga')} · ★ ${venue.rating} (${venue.ulasan} ulasan)</p>
          <p class="t-secondary" style="font-size:13px;">${venue.fasilitas.map(esc).join('  ·  ')}</p>
          <p class="t-meta">📍 ${esc(venue.lokasi)} · Jam operasional ${esc(venue.jamOperasional)} WIB</p>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:18px;">
        <div>
          <h3 class="t-card-title" style="margin-bottom:10px;">Pilih lapangan</h3>
          <div class="chip-row">
            ${fields
              .map(
                (f) => `
              <button type="button" class="btn ${f.lapanganID === selectedFieldID ? 'btn-primary' : 'btn-secondary'}" style="flex:1;min-width:140px;" data-field-id="${f.lapanganID}">
                ${esc(f.namaLapangan)}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div>
          <h3 class="t-card-title" style="margin-bottom:10px;">November 2026</h3>
          <div class="chip-scroll">
            ${dates
              .map(
                (d) => `
              <button type="button" class="chip chip-date ${d.iso === selectedDate ? 'is-active' : ''}" data-date="${d.iso}">
                <span>${d.day} ${d.num}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
            <h3 class="t-card-title">Pilih jam · WIB</h3>
            <span class="t-meta">Bisa pilih lebih dari 1 slot sekaligus</span>
          </div>

          ${
            availableHighDemand.length > 0 && !isLoadingSlots
              ? `
            <div class="alert alert-waiting" style="margin-bottom:12px;padding:10px 12px;">
              <span class="alert-title">Prediksi jam cepat penuh</span>
              <span>Berdasarkan pola booking historis, jam <strong>${availableHighDemand.slice(0, 3).map((x) => x.replace(':', '.')).join(', ')} WIB</strong> paling cepat habis — disarankan pesan lebih awal.</span>
            </div>
          `
              : ''
          }

          ${
            isLoadingSlots
              ? `
            <div class="slot-grid">
              ${Array.from({ length: 6 })
                .map(() => `<div class="skeleton" style="height:52px;"></div>`)
                .join('')}
            </div>
          `
              : `
            <div class="slot-grid">
              ${hours
                .map((h) => {
                  const endH = `${String(parseInt(h.split(':')[0], 10) + 1).padStart(2, '0')}.00`;
                  const labelRange = `${h.replace(':', '.')}–${endH}`;
                  const info = store.getSlotStatus(selectedFieldID, selectedDate, h);
                  const isSel = selectedHours.includes(h);

                  if (info.status === 'Dipesan' || info.status === 'Booked') {
                    return `<button type="button" class="slot-btn is-booked" data-conflict-hour="${h}" title="Slot sudah dipesan">${h.replace(':', '.')} · Dipesan</button>`;
                  }
                  if (info.status === 'Ditutup') {
                    return `<button type="button" class="slot-btn is-closed" disabled>${h.replace(':', '.')} · Ditutup</button>`;
                  }
                  if (info.status === 'Terkunci') {
                    return `<button type="button" class="slot-btn is-locked" data-conflict-hour="${h}">${h.replace(':', '.')} · Terkunci</button>`;
                  }
                  const demand = hourDemandMap.get(h);
                  const isHighDemand = (demand?.probPct || 0) >= 70;
                  return `
                    <button type="button" class="slot-btn ${isSel ? 'is-selected' : ''}" data-hour="${h}" title="${isHighDemand ? `Prediksi peluang penuh ${demand.probPct}%` : 'Slot tersedia'}">
                      <span>${labelRange}${isSel ? ' ✓' : ''}</span>
                      ${isHighDemand ? `<span class="slot-demand-tag">Cepat penuh · ${demand.probPct}%</span>` : ''}
                    </button>
                  `;
                })
                .join('')}
            </div>
          `
          }
        </div>

        <div class="card-subtle" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span class="t-label">${formatRp(field?.tarifPerJam || 0)} / jam · ${selectedHours.length} slot dipilih</span>
            ${selectedHours.length > 0 ? `<span style="font-size:18px;font-weight:600;color:var(--brand-primary);">${formatRp(totalPrice)}</span>` : ''}
          </div>
          <button type="button" class="btn btn-primary btn-full" id="btn-continue-booking" ${selectedHours.length === 0 ? 'disabled' : ''}>
            ${selectedHours.length > 0 ? `Lanjutkan · ${formatRp(totalPrice)}` : 'Pilih jam terlebih dahulu'}
          </button>
        </div>
      </section>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Detail venue',
      activeTab: 'beranda',
      showBack: true,
      backHash: '#/m03',
      contentHtml,
    });

    root.querySelectorAll('[data-field-id]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedFieldID = Number(b.dataset.fieldId);
        selectedHours = [];
        draw();
      });
    });

    root.querySelectorAll('[data-date]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedDate = b.dataset.date;
        selectedHours = [];
        isLoadingSlots = true;
        draw();
        setTimeout(() => {
          isLoadingSlots = false;
          draw();
        }, 260);
      });
    });

    root.querySelectorAll('[data-hour]').forEach((b) => {
      b.addEventListener('click', () => {
        const hr = b.dataset.hour;
        if (selectedHours.includes(hr)) {
          selectedHours = selectedHours.filter((x) => x !== hr);
        } else {
          selectedHours = [...selectedHours, hr].sort();
        }
        draw();
      });
    });

    root.querySelectorAll('[data-conflict-hour]').forEach((b) => {
      b.addEventListener('click', () => {
        openModal({
          title: 'Slot sudah tidak tersedia',
          bodyHtml: `
            <div class="alert alert-error">
              <span class="alert-title">Jadwal bentrok (${b.dataset.conflictHour.replace(':', '.')} WIB)</span>
              <span>Slot ini sedang dikunci atau sudah dipesan pemain lain. Pilih slot lain yang masih berwarna putih.</span>
            </div>
          `,
          actionsHtml: `<button type="button" class="btn btn-primary btn-full" id="m-close-conflict">Pilih jam lain</button>`,
          onMount: (ov) => ov.querySelector('#m-close-conflict')?.addEventListener('click', closeModal),
        });
      });
    });

    root.querySelector('#btn-continue-booking')?.addEventListener('click', () => {
      store.setDraftBooking({
        venueID: venue.venueID,
        lapanganID: selectedFieldID,
        tanggal: selectedDate,
        selectedHours,
        paymentContext: 'booking',
      });
      window.location.hash = '#/m05';
    });
  }

  draw();
}

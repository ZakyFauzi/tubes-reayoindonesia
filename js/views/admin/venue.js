import { store, formatRp } from '../../data/store.js';
import { esc, openModal, closeModal, showToast } from '../../components/ui.js';
import { renderAdminShell, bindAdminShellEvents } from './shell.js';

// D05 — Venue & Lapangan (Master Data Editor, Tariff Validation, Catalog Upload)
export function renderAdminVenueScreen(root) {
  let selectedFieldID = null;
  let savedBanner = false;
  let errorState = { field: '', message: '' };
  let pendingPhoto = '';

  function draw() {
    const venueID = store.state.session.adminVenueID;
    const venue = store.getVenue(venueID);
    const fields = store.getVenueFields(venueID);
    if (!selectedFieldID || !fields.some((f) => f.lapanganID === selectedFieldID)) {
      selectedFieldID = fields[0]?.lapanganID;
    }
    const activeField = store.getField(selectedFieldID) || fields[0];

    const contentHtml = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
        <div>
          <h1 class="t-page-title">Venue &amp; lapangan</h1>
          <p class="t-secondary" style="margin-top:4px;">Atur informasi katalog dan operasional ${esc(venue.namaVenue)}.</p>
        </div>
        <button type="button" class="btn btn-secondary" id="btn-add-field">+ Tambah lapangan baru</button>
      </div>

      ${
        savedBanner
          ? `
        <div class="alert alert-success" style="flex-direction:row;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <span class="alert-title">✓ Perubahan tersimpan</span>
            <span style="display:block;">Data venue, tarif, dan foto katalog langsung aktif pada sisi Pemain (M03/M04).</span>
          </div>
          <a href="#/d02" class="btn btn-secondary btn-sm">Periksa jadwal</a>
        </div>
      `
          : ''
      }

      ${
        errorState.message
          ? `
        <div class="alert alert-error">
          <span class="alert-title">Validasi gagal</span>
          <span>${esc(errorState.message)}</span>
        </div>
      `
          : ''
      }

      <div class="admin-split">
        <form id="d05-venue-form" class="card card-lg" style="display:flex;flex-direction:column;gap:16px;" novalidate>
          <div class="field">
            <label class="field-label" for="v-nama">Nama venue</label>
            <input id="v-nama" class="input ${errorState.field === 'namaVenue' ? 'is-error' : ''}" value="${esc(venue.namaVenue)}" required />
          </div>

          <div class="field">
            <label class="field-label" for="v-lokasi">Lokasi</label>
            <input id="v-lokasi" class="input" value="${esc(venue.lokasi)}" required />
          </div>

          <div class="grid-2-always">
            <div class="field">
              <label class="field-label" for="v-buka">Jam buka (WIB)</label>
              <input id="v-buka" class="input" type="time" value="${esc(venue.jamBuka || '12:00')}" />
            </div>
            <div class="field">
              <label class="field-label" for="v-tutup">Jam tutup (WIB)</label>
              <input id="v-tutup" class="input" type="time" value="${esc(venue.jamTutup || '22:00')}" />
            </div>
          </div>

          <hr class="divider" />

          <div class="field">
            <label class="field-label" for="v-field-picker">Pilih lapangan yang diatur (${fields.length} lapangan)</label>
            <select id="v-field-picker" class="select">
              ${fields
                .map(
                  (f) => `<option value="${f.lapanganID}" ${f.lapanganID === activeField?.lapanganID ? 'selected' : ''}>${esc(f.namaLapangan)} · ${esc(f.jenisOlahraga)} (${formatRp(f.tarifPerJam)}/jam)</option>`
                )
                .join('')}
            </select>
          </div>

          <div class="grid-2-always">
            <div class="field">
              <label class="field-label" for="v-sport">Cabang olahraga</label>
              <select id="v-sport" class="select">
                ${['Futsal', 'Badminton', 'Basket', 'Mini Soccer', 'Padel', 'Voli', 'Tenis']
                  .map((sp) => `<option value="${sp}" ${activeField?.jenisOlahraga === sp ? 'selected' : ''}>${sp}</option>`)
                  .join('')}
              </select>
            </div>
            <div class="field">
              <label class="field-label" for="v-field-name">Nama lapangan</label>
              <input id="v-field-name" class="input" value="${esc(activeField?.namaLapangan || 'Futsal 1')}" required />
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="v-tarif">Tarif per jam (Rp)</label>
            <input id="v-tarif" class="input ${errorState.field === 'tarifPerJam' ? 'is-error' : ''}" type="number" step="5000" value="${activeField?.tarifPerJam || 180000}" required />
            ${errorState.field === 'tarifPerJam' ? `<span class="field-error">${esc(errorState.message)}</span>` : `<span class="field-hint">Masukkan angka positif, contoh: 180000 untuk Rp180.000/jam.</span>`}
          </div>

          <div>
            <button type="submit" class="btn btn-primary btn-full">Simpan perubahan</button>
          </div>
        </form>

        <section class="card card-lg" style="display:flex;flex-direction:column;gap:14px;align-self:start;">
          <h2 class="t-section-title">Foto katalog</h2>
          <img id="d05-photo-preview" src="${esc(pendingPhoto || venue.foto)}" alt="Foto katalog ${esc(venue.namaVenue)}" class="venue-card-img" style="height:190px;" />
          <p class="t-meta">Foto katalog tampil pada halaman pencarian dan detail venue untuk pemain.</p>
          <label class="btn btn-secondary btn-full" style="cursor:pointer;">
            Unggah foto baru
            <input id="d05-photo-input" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" />
          </label>
          <p class="t-meta">JPG / PNG · Maksimal 5 MB<br/>Rasio lanskap disarankan.</p>
        </section>
      </div>
    `;

    root.innerHTML = renderAdminShell({ activeNav: 'd05', contentHtml });
    bindAdminShellEvents(root, () => {
      selectedFieldID = null;
      savedBanner = false;
      errorState = { field: '', message: '' };
      pendingPhoto = '';
      draw();
    });

    root.querySelector('#v-field-picker')?.addEventListener('change', (e) => {
      selectedFieldID = Number(e.target.value);
      savedBanner = false;
      errorState = { field: '', message: '' };
      draw();
    });

    root.querySelector('#d05-photo-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        pendingPhoto = reader.result;
        const img = root.querySelector('#d05-photo-preview');
        if (img) img.src = pendingPhoto;
        showToast('Foto katalog siap disimpan — klik Simpan perubahan.', 'success');
      };
      reader.readAsDataURL(file);
    });

    root.querySelector('#btn-test-tariff-err')?.addEventListener('click', () => {
      const el = root.querySelector('#v-tarif');
      if (el) el.value = '0';
      errorState = { field: 'tarifPerJam', message: 'Tarif per jam harus lebih besar dari Rp0.' };
      savedBanner = false;
      draw();
    });

    root.querySelector('#d05-venue-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.updateVenueMaster({
        venueID,
        namaVenue: root.querySelector('#v-nama').value,
        lokasi: root.querySelector('#v-lokasi').value,
        jamBuka: root.querySelector('#v-buka').value,
        jamTutup: root.querySelector('#v-tutup').value,
        lapanganID: activeField.lapanganID,
        namaLapangan: root.querySelector('#v-field-name').value,
        jenisOlahraga: root.querySelector('#v-sport').value,
        tarifPerJam: root.querySelector('#v-tarif').value,
        foto: pendingPhoto || undefined,
      });
      if (!res.ok) {
        errorState = { field: res.field || '', message: res.error };
        savedBanner = false;
        draw();
        return;
      }
      errorState = { field: '', message: '' };
      savedBanner = true;
      pendingPhoto = '';
      showToast('Perubahan venue & lapangan tersimpan!', 'success');
      draw();
    });

    root.querySelector('#btn-add-field')?.addEventListener('click', () => {
      openModal({
        title: `Tambah lapangan · ${venue.namaVenue}`,
        bodyHtml: `
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="field">
              <label class="field-label" for="af-name">Nama lapangan baru</label>
              <input id="af-name" class="input" placeholder="Contoh: Futsal 3 (Vinyl)" />
            </div>
            <div class="field">
              <label class="field-label" for="af-sport">Cabang olahraga</label>
              <select id="af-sport" class="select">
                ${['Futsal', 'Badminton', 'Basket', 'Mini Soccer', 'Padel', 'Voli', 'Tenis'].map((s) => `<option>${s}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label class="field-label" for="af-tarif">Tarif per jam (Rp)</label>
              <input id="af-tarif" class="input" type="number" value="180000" min="10000" step="5000" />
            </div>
          </div>
        `,
        actionsHtml: `<button type="button" class="btn btn-primary btn-full" id="af-save">Tambahkan lapangan</button>`,
        onMount: (ov) => {
          ov.querySelector('#af-save')?.addEventListener('click', () => {
            const res = store.addFieldToVenue({
              venueID,
              namaLapangan: ov.querySelector('#af-name').value,
              jenisOlahraga: ov.querySelector('#af-sport').value,
              tarifPerJam: ov.querySelector('#af-tarif').value,
            });
            if (!res.ok) return showToast(res.error, 'error');
            selectedFieldID = res.field.lapanganID;
            closeModal();
            showToast(`Lapangan "${res.field.namaLapangan}" berhasil ditambahkan!`, 'success');
            draw();
          });
        },
      });
    });
  }

  draw();
}

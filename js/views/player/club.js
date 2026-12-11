import { store, formatRp, formatShortDate, formatLongDate } from '../../data/store.js';
import { esc, avatarHtml, renderPlayerShell, openModal, closeModal, showToast } from '../../components/ui.js';

// M09 — Klub & Anggota + M09-EDIT
export function renderClubScreen(root) {
  let showAllMembers = false;

  function draw() {
    const club = store.state.club;
    const shownMembers = showAllMembers ? club.anggota : club.anggota.slice(0, 3);
    const remaining = club.anggota.length - 3;

    const contentHtml = `
      <div class="grid-2" style="align-items:start;">
        <div style="display:flex;flex-direction:column;gap:12px;">
          <section class="card" style="display:flex;flex-direction:column;gap:12px;">
            <img src="${esc(club.logo)}" alt="Logo ${esc(club.namaKlub)}" width="52" height="52" style="width:52px;height:52px;border-radius:12px;object-fit:cover;border:1px solid var(--border-default);" />
            <div><span class="badge badge-neutral">Manajer tim</span></div>
            <h2 style="font-size:28px;line-height:36px;font-weight:700;">${esc(club.namaKlub)}</h2>
            <p class="t-secondary">${esc(club.kota)} · ${esc(club.olahraga)} · Berdiri ${club.tahunBerdiri}</p>
            <p class="t-meta">${esc(club.deskripsi)}</p>
            <div class="kv-row">
              <span class="kv-key">Anggota aktif</span>
              <span class="kv-val">${club.anggota.length} pemain</span>
            </div>
            <button type="button" class="btn btn-outline btn-full" id="btn-edit-club">Ubah profil &amp; logo</button>
          </section>

          <div class="grid-2-always">
            <a href="#/m21" class="btn btn-outline btn-full">Kas bersama</a>
            <a href="#/m19" class="btn btn-outline btn-full">Turnamen</a>
          </div>

          <a href="#/m13" class="card card-interactive" style="display:flex;flex-direction:column;gap:4px;">
            <div class="t-card-title">Sparring &amp; taktik  ›</div>
            <p class="t-secondary">Tantangan, chat pertandingan, dan papan formasi tim</p>
          </a>

          <a href="#/m10" class="card card-interactive" style="display:flex;flex-direction:column;gap:4px;">
            <div class="t-card-title">Main bareng komunitas  ›</div>
            <p class="t-secondary">Cari sesi terbuka atau buat aktivitas sebagai host</p>
          </a>
        </div>

        <section class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 class="t-card-title">Anggota tim</h3>
            <span class="t-meta">${club.anggota.length} orang</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${shownMembers
              .map(
                (m) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 0;">
                <div style="display:flex;align-items:center;gap:10px;">
                  ${avatarHtml(m.nama, m.avatar, 32)}
                  <div>
                    <div class="t-label" style="color:var(--text-primary);">${esc(m.nama)}</div>
                    <div class="t-meta">#${m.nomor} · ${esc(m.posisi)}</div>
                  </div>
                </div>
                <span class="badge ${m.peran === 'Manajer' ? 'badge-brand' : m.peran === 'Host' ? 'badge-waiting' : 'badge-neutral'}">${esc(m.peran)}</span>
              </div>
            `
              )
              .join('')}
          </div>
          ${
            remaining > 0
              ? `<button type="button" class="btn btn-text btn-sm" style="align-self:flex-start;" id="btn-toggle-members">
                  ${showAllMembers ? 'Tampilkan lebih ringkas' : `+${remaining} anggota lainnya`}
                </button>`
              : ''
          }
        </section>
      </div>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Klub & anggota',
      activeTab: 'klub',
      showBack: true,
      backHash: '#/m02',
      contentHtml,
    });

    root.querySelector('#btn-toggle-members')?.addEventListener('click', () => {
      showAllMembers = !showAllMembers;
      draw();
    });

    root.querySelector('#btn-edit-club')?.addEventListener('click', () => {
      let uploadedLogo = '';
      openModal({
        title: 'Ubah profil & logo klub',
        bodyHtml: `
          <form id="club-edit-form" style="display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;align-items:center;gap:14px;">
              <img id="club-logo-prev" src="${esc(club.logo)}" alt="Pratinjau logo" width="56" height="56" style="width:56px;height:56px;border-radius:12px;object-fit:cover;border:1px solid var(--border-default);" />
              <div class="field">
                <label class="field-label" for="club-logo-file">Unggah logo baru (JPG/PNG)</label>
                <input id="club-logo-file" type="file" accept="image/*" class="input" style="padding:8px;" />
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="ce-name">Nama klub</label>
              <input id="ce-name" class="input" value="${esc(club.namaKlub)}" required />
            </div>
            <div class="grid-2-always">
              <div class="field">
                <label class="field-label" for="ce-city">Kota</label>
                <input id="ce-city" class="input" value="${esc(club.kota)}" />
              </div>
              <div class="field">
                <label class="field-label" for="ce-sport">Olahraga</label>
                <select id="ce-sport" class="select">
                  ${['Futsal', 'Mini Soccer', 'Badminton', 'Basket', 'Padel']
                    .map((s) => `<option value="${s}" ${club.olahraga === s ? 'selected' : ''}>${s}</option>`)
                    .join('')}
                </select>
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="ce-desc">Deskripsi singkat</label>
              <textarea id="ce-desc" class="textarea">${esc(club.deskripsi)}</textarea>
            </div>
          </form>
        `,
        actionsHtml: `
          <button type="button" class="btn btn-primary btn-full" id="ce-save">Simpan profil &amp; logo</button>
          <button type="button" class="btn btn-outline btn-full" id="ce-cancel">Batal</button>
        `,
        onMount: (ov) => {
          ov.querySelector('#club-logo-file')?.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              uploadedLogo = reader.result;
              ov.querySelector('#club-logo-prev').src = uploadedLogo;
            };
            reader.readAsDataURL(file);
          });
          ov.querySelector('#ce-cancel')?.addEventListener('click', closeModal);
          ov.querySelector('#ce-save')?.addEventListener('click', () => {
            const res = store.updateClubProfile({
              namaKlub: ov.querySelector('#ce-name').value,
              kota: ov.querySelector('#ce-city').value,
              olahraga: ov.querySelector('#ce-sport').value,
              deskripsi: ov.querySelector('#ce-desc').value,
              logo: uploadedLogo || undefined,
            });
            if (!res.ok) return showToast(res.error, 'error');
            closeModal();
            showToast('Profil & logo klub berhasil diperbarui!', 'success');
            draw();
          });
        },
      });
    });
  }

  draw();
}

// M10 — Main Bareng (Mabar)
export function renderMabarListScreen(root) {
  let selectedDate = '2026-11-27';
  let selectedSport = 'Semua';

  const dateChips = [
    { iso: '2026-11-26', label: 'Kam 26' },
    { iso: '2026-11-27', label: 'Jum 27' },
    { iso: '2026-11-28', label: 'Sab 28' },
    { iso: '2026-11-29', label: 'Min 29' },
  ];

  function draw() {
    const filtered = store.state.mabarList.filter((m) => {
      if (selectedDate && m.tanggal !== selectedDate) return false;
      if (selectedSport !== 'Semua' && m.olahraga !== selectedSport) return false;
      return true;
    });

    const fullExample = store.state.mabarList.find((m) => m.peserta.length >= m.kuota);

    const contentHtml = `
      <div style="display:flex;flex-direction:column;gap:4px;">
        <h2 class="t-section-title">Cari teman main.</h2>
        <p class="t-secondary">Bandung, Jawa Barat</p>
      </div>

      <div class="chip-scroll">
        ${['Semua', 'Futsal', 'Badminton', 'Mini Soccer']
          .map(
            (sp) => `
          <button type="button" class="chip ${selectedSport === sp ? 'is-active' : ''}" data-mb-sport="${sp}">${sp}</button>
        `
          )
          .join('')}
        <button type="button" class="chip" id="btn-mb-all-dates">Semua tanggal</button>
      </div>

      <div class="chip-scroll">
        ${dateChips
          .map(
            (d) => `
          <button type="button" class="chip ${selectedDate === d.iso ? 'is-active' : ''}" data-mb-date="${d.iso}">${d.label}</button>
        `
          )
          .join('')}
      </div>

      ${
        filtered.length === 0
          ? `
        <div class="empty-state">
          <h3 class="t-card-title">Belum ada aktivitas mabar di tanggal ini</h3>
          <p class="t-secondary">Coba pilih tanggal Jum 27 atau buat aktivitas baru sebagai host komunitas.</p>
          <div class="chip-row">
            <button type="button" class="btn btn-primary" id="btn-mb-reset">Lihat Jum 27</button>
            <a href="#/m12" class="btn btn-secondary">Buat aktivitas sebagai host</a>
          </div>
        </div>
      `
          : `
        <div class="grid-2">
          ${filtered
            .map((m) => {
              const sisa = Math.max(0, m.kuota - m.peserta.length);
              return `
              <article class="card" style="display:flex;flex-direction:column;gap:10px;">
                <img src="${esc(m.foto)}" alt="${esc(m.judul)}" class="mabar-card-img" />
                <div>
                  <span class="badge ${sisa > 0 ? 'badge-success' : 'badge-error'}">
                    ${sisa > 0 ? `${sisa} tempat tersisa` : 'Kuota penuh'}
                  </span>
                </div>
                <div style="font-size:18px;font-weight:700;">${m.jamMulai.replace(':', '.')}–${m.jamSelesai.replace(':', '.')} WIB</div>
                <h3 class="t-card-title">${esc(m.judul)}</h3>
                <p class="t-meta">${esc(m.namaVenue)} · ${esc(m.lapanganNama)}</p>
                <div class="kv-list">
                  <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Host ${esc(m.hostNama)}</span><span class="kv-val">${m.peserta.length}/${m.kuota} peserta</span></div>
                  <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Iuran per pemain</span><span class="kv-val t-brand" style="font-weight:600;">${formatRp(m.iuran)}</span></div>
                </div>
                <a href="#/m11/${m.mabarID}" class="btn ${sisa > 0 ? 'btn-primary' : 'btn-outline'} btn-full" style="margin-top:auto;">Lihat aktivitas</a>
              </article>
            `;
            })
            .join('')}
        </div>
      `
      }

      <div>
        <a href="#/m12" class="btn btn-secondary btn-full">Buat aktivitas sebagai host</a>
      </div>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Main bareng',
      activeTab: 'beranda',
      showBack: true,
      backHash: '#/m02',
      contentHtml,
    });

    root.querySelectorAll('[data-mb-sport]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedSport = b.dataset.mbSport;
        draw();
      });
    });

    root.querySelectorAll('[data-mb-date]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedDate = b.dataset.mbDate;
        draw();
      });
    });

    root.querySelector('#btn-mb-all-dates')?.addEventListener('click', () => {
      selectedDate = '';
      selectedSport = 'Semua';
      draw();
    });

    root.querySelector('#btn-mb-reset')?.addEventListener('click', () => {
      selectedDate = '2026-11-27';
      selectedSport = 'Semua';
      draw();
    });
  }

  draw();
}

// M11 — Detail Mabar (Terbuka / Terdaftar / Penuh / Host)
export function renderMabarDetailScreen(root, mabarIDParam) {
  const m = store.state.mabarList.find((x) => x.mabarID === Number(mabarIDParam)) || store.state.mabarList[0];
  const user = store.getCurrentUser();
  const firstName = user.nama.split(' ')[0];
  const isJoined = m.peserta.includes(firstName);
  const sisa = Math.max(0, m.kuota - m.peserta.length);
  const isFull = sisa === 0;

  const contentHtml = `
    <div style="display:flex;flex-direction:column;gap:8px;">
      <div>
        ${
          isJoined
            ? `<span class="badge badge-success">✓ Kamu terdaftar di sesi ini</span>`
            : isFull
            ? `<span class="badge badge-error">Kuota penuh (${m.peserta.length}/${m.kuota})</span>`
            : `<span class="badge badge-success">Pendaftaran dibuka</span>`
        }
      </div>
      <h2 class="t-page-title">${esc(m.judul)}</h2>
      <p class="t-secondary">${formatLongDate(m.tanggal)}</p>
    </div>

    <section class="card" style="display:flex;flex-direction:column;gap:10px;">
      <div style="font-size:20px;font-weight:700;">${m.jamMulai.replace(':', '.')}–${m.jamSelesai.replace(':', '.')} WIB</div>
      <div class="t-card-title">${esc(m.namaVenue)}</div>
      <p class="t-meta">${esc(m.lapanganNama)} · ${esc(m.tingkat)}</p>
      <hr class="divider" />
      <div class="kv-list">
        <div class="kv-row"><span class="kv-key">Host</span><span class="kv-val">${esc(m.hostNama)}</span></div>
        <div class="kv-row"><span class="kv-key">Iuran per pemain</span><span class="kv-val t-brand" style="font-weight:700;">${formatRp(m.iuran)}</span></div>
      </div>
    </section>

    <section class="card" style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="t-card-title">Peserta terdaftar</span>
        <span class="t-label">${m.peserta.length}/${m.kuota}</span>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        ${avatarHtml('Raka', 'assets/images/avatar-raka.png', 32)}
        ${avatarHtml('Fajar', 'assets/images/avatar-fajar.png', 32)}
        ${isJoined ? avatarHtml(user.nama, user.avatar, 32) : ''}
        <span class="t-meta">+${Math.max(0, m.peserta.length - (isJoined ? 3 : 2))} pemain lainnya</span>
      </div>
      <p class="t-secondary">${m.peserta.map(esc).join(' · ')}</p>
      <p class="t-meta">${
        isJoined
          ? 'Iuran sudah tercatat transparan pada Kas Bersama komunitas.'
          : isFull
          ? 'Kuota peserta sudah penuh. Kamu bisa mencari aktivitas mabar lainnya.'
          : `Tersisa ${sisa} tempat. Tempat aman setelah iuran dibayarkan.`
      }</p>
    </section>

    <div style="display:flex;flex-direction:column;gap:10px;">
      ${
        isJoined
          ? `
        <a href="#/m21" class="btn btn-primary btn-full">Lihat kas tim (mutasi iuran)</a>
        <a href="#/m08" class="btn btn-outline btn-full">Kembali ke Aktivitas Saya</a>
      `
          : isFull
          ? `
        <a href="#/m10" class="btn btn-primary btn-full">Cari aktivitas lain</a>
      `
          : `
        <button type="button" class="btn btn-primary btn-full" id="btn-join-mabar">Gabung · Bayar ${formatRp(m.iuran)}</button>
        <a href="#/m10" class="btn btn-outline btn-full">Kembali ke daftar</a>
      `
      }
    </div>
  `;

  root.innerHTML = renderPlayerShell({
    title: 'Detail mabar',
    activeTab: 'klub',
    showBack: true,
    backHash: '#/m10',
    narrow: true,
    contentHtml,
  });

  root.querySelector('#btn-join-mabar')?.addEventListener('click', () => {
    store.setDraftBooking({ paymentContext: 'mabar', mabarID: m.mabarID });
    window.location.hash = '#/m06-iuran';
  });
}

// M12 — Buat Mabar (Peran Host) + Pratinjau M12-REVIEW
export function renderCreateMabarScreen(root) {
  let step = 'form'; // form | review
  let form = {
    judul: 'Futsal santai Cendana Vol. 2',
    olahraga: 'Futsal',
    venueID: 0,
    lapanganNama: 'Futsal 1',
    tanggal: '2026-11-27',
    jamMulai: '20:00',
    jamSelesai: '21:00',
    kuota: 10,
    iuran: 30000,
    tingkat: 'Semua tingkat kemampuan',
  };
  let err = '';

  function draw() {
    const venue = store.getVenue(form.venueID);
    const fields = store.getVenueFields(venue.venueID);

    const contentHtml =
      step === 'form'
        ? `
      <div>
        <span class="badge badge-waiting">Peran Host · Buat aktivitas</span>
        <h2 class="t-section-title" style="margin-top:8px;">Ajak komunitas bermain</h2>
        <p class="t-meta">Pratinjau akan ditampilkan sebelum aktivitas diterbitkan ke daftar mabar.</p>
      </div>

      ${err ? `<div class="alert alert-error"><span class="alert-title">Periksa form mabar</span><span>${esc(err)}</span></div>` : ''}

      <form id="mabar-create-form" class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="field">
          <label class="field-label" for="mb-judul">Nama aktivitas</label>
          <input id="mb-judul" class="input" value="${esc(form.judul)}" required />
        </div>

        <div class="field">
          <label class="field-label" for="mb-venue">Venue</label>
          <select id="mb-venue" class="select">
            ${store.state.venues
              .map((v) => `<option value="${v.venueID}" ${v.venueID === Number(form.venueID) ? 'selected' : ''}>${esc(v.namaVenue)}</option>`)
              .join('')}
          </select>
        </div>

        <div class="grid-2-always">
          <div class="field">
            <label class="field-label" for="mb-field">Lapangan</label>
            <select id="mb-field" class="select">
              ${fields
                .map((f) => `<option value="${esc(f.namaLapangan)}" ${form.lapanganNama === f.namaLapangan ? 'selected' : ''}>${esc(f.namaLapangan)}</option>`)
                .join('')}
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="mb-date">Tanggal</label>
            <input id="mb-date" class="input" type="date" value="${esc(form.tanggal)}" />
          </div>
        </div>

        <div class="grid-2-always">
          <div class="field">
            <label class="field-label" for="mb-start">Jam mulai</label>
            <input id="mb-start" class="input" type="time" value="${esc(form.jamMulai)}" />
          </div>
          <div class="field">
            <label class="field-label" for="mb-end">Jam selesai</label>
            <input id="mb-end" class="input" type="time" value="${esc(form.jamSelesai)}" />
          </div>
        </div>

        <div class="grid-2-always">
          <div class="field">
            <label class="field-label" for="mb-kuota">Kuota (pemain)</label>
            <input id="mb-kuota" class="input" type="number" min="2" max="30" value="${form.kuota}" />
          </div>
          <div class="field">
            <label class="field-label" for="mb-iuran">Iuran / pemain (Rp)</label>
            <input id="mb-iuran" class="input" type="number" min="1000" step="1000" value="${form.iuran}" />
          </div>
        </div>

        <p class="field-hint">Kuota dan iuran harus lebih dari 0. Jadwal harus sesuai jam operasional venue.</p>

        <button type="submit" class="btn btn-primary btn-full">Tinjau &amp; terbitkan</button>
        <a href="#/m10" class="btn btn-outline btn-full">Batal</a>
      </form>
    `
        : `
      <div>
        <span class="badge badge-brand">Pratinjau aktivitas</span>
        <h2 class="t-section-title" style="margin-top:8px;">Tinjau aktivitas sebelum terbit</h2>
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="kv-list">
          <div class="kv-row"><span class="kv-key">Nama aktivitas</span><span class="kv-val">${esc(form.judul)}</span></div>
          <div class="kv-row"><span class="kv-key">Venue &amp; lapangan</span><span class="kv-val">${esc(venue.namaVenue)} · ${esc(form.lapanganNama)}</span></div>
          <div class="kv-row"><span class="kv-key">Jadwal</span><span class="kv-val">${formatShortDate(form.tanggal)} · ${form.jamMulai}–${form.jamSelesai} WIB</span></div>
          <div class="kv-row"><span class="kv-key">Kuota</span><span class="kv-val">${form.kuota} pemain</span></div>
          <div class="kv-row"><span class="kv-key">Iuran / pemain</span><span class="kv-val t-brand">${formatRp(form.iuran)}</span></div>
        </div>
        <button type="button" class="btn btn-primary btn-full" id="btn-publish-mabar">Terbitkan aktivitas</button>
        <button type="button" class="btn btn-outline btn-full" id="btn-back-mabar-form">Ubah rincian</button>
      </div>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Buat mabar',
      activeTab: 'klub',
      showBack: true,
      backHash: '#/m10',
      narrow: true,
      contentHtml,
    });

    root.querySelector('#mb-venue')?.addEventListener('change', (e) => {
      form.venueID = Number(e.target.value);
      const nf = store.getVenueFields(form.venueID);
      form.lapanganNama = nf[0]?.namaLapangan || 'Lapangan 1';
      form.olahraga = nf[0]?.jenisOlahraga || 'Futsal';
      draw();
    });

    root.querySelector('#mabar-create-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      form.judul = root.querySelector('#mb-judul').value.trim();
      form.venueID = Number(root.querySelector('#mb-venue').value);
      form.lapanganNama = root.querySelector('#mb-field').value;
      form.tanggal = root.querySelector('#mb-date').value;
      form.jamMulai = root.querySelector('#mb-start').value;
      form.jamSelesai = root.querySelector('#mb-end').value;
      form.kuota = Number(root.querySelector('#mb-kuota').value);
      form.iuran = Number(root.querySelector('#mb-iuran').value);

      if (form.judul.length < 3 || form.kuota < 2 || form.iuran <= 0) {
        err = 'Pastikan nama aktivitas, kuota (> 1), dan iuran (> Rp0) terisi dengan benar.';
        draw();
        return;
      }
      err = '';
      step = 'review';
      draw();
    });

    root.querySelector('#btn-back-mabar-form')?.addEventListener('click', () => {
      step = 'form';
      draw();
    });

    root.querySelector('#btn-publish-mabar')?.addEventListener('click', () => {
      const res = store.createMabar(form);
      if (!res.ok) return showToast(res.error, 'error');
      showToast('Aktivitas mabar berhasil diterbitkan sebagai Host!', 'success');
      window.location.hash = `#/m11/${res.mabar.mabarID}`;
    });
  }

  draw();
}

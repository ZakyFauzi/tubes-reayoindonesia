import { store, formatRp } from '../../data/store.js';
import { esc, renderPlayerShell, openModal, closeModal, showToast } from '../../components/ui.js';

export function renderHomeScreen(root) {
  const user = store.getCurrentUser();
  const city = store.state.session.selectedCity || 'Bandung';
  const pendingChallenge = store.state.sparringList.find((s) => s.arah === 'masuk' && s.status === 'Menunggu respons');
  const openMabar = store.state.mabarList[0];
  const featuredVenues = store.state.venues.filter((v) => city === 'Semua Kota' || v.kota === city).slice(0, 4);

  const canInstall = Boolean(window.__ayoDeferredInstallPrompt);

  const contentHtml = `
    ${
      canInstall
        ? `
      <div class="pwa-banner">
        <div>
          <div class="t-label t-brand">Pasang AYO Indonesia PWA</div>
          <div class="t-meta">Akses lebih cepat dari layar utama ponsel &amp; desktop, tetap jalan offline.</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-install-pwa">Pasang Aplikasi</button>
      </div>
    `
        : ''
    }

    <section class="card card-lg" style="display:flex;flex-direction:column;gap:20px;">
      <div>
        <p class="t-meta">Lokasi mainmu</p>
        <button type="button" id="btn-pick-city" style="display:inline-flex;align-items:center;gap:8px;margin-top:4px;font-size:24px;line-height:32px;font-weight:600;color:var(--text-primary);">
          <span>${esc(city)}</span>
          <span style="font-size:18px;color:var(--brand-primary);">⌄</span>
        </button>
        <h2 class="t-section-title" style="margin-top:10px;">Halo, ${esc(user.nama.split(' ')[0])}. AYO main!</h2>
      </div>

      <div class="grid-2-always">
        <a href="#/m03" class="btn btn-primary btn-full">Sewa Lapangan</a>
        <a href="#/m10" class="btn btn-secondary btn-full">Main Bareng</a>
        <a href="#/m13" class="btn btn-secondary btn-full">Sparring</a>
        <a href="#/m09" class="btn btn-secondary btn-full">Klub saya</a>
      </div>

      <div class="grid-2" style="align-items:center;gap:20px;">
        <img src="assets/images/arena-cendana.png" alt="Arena Cendana Bandung" class="venue-hero-img" />
        <div style="display:flex;flex-direction:column;gap:10px;">
          <h3 style="font-size:21px;line-height:30px;font-weight:600;">Lapangan siap, tinggal main.</h3>
          <p class="t-secondary">Temukan jadwal terbaik di kotamu dari ${store.state.venues.length} venue &amp; ${store.state.lapangan.length} lapangan aktif.</p>
          <a href="#/m03" class="btn btn-primary btn-full" style="margin-top:4px;">Cari venue sekarang</a>
          <a href="#/m13" class="card-subtle card-interactive" style="display:flex;flex-direction:column;gap:3px;">
            <span style="font-size:13px;font-weight:500;">Agenda klub mendatang</span>
            <span class="t-meta">${
              pendingChallenge
                ? `27 Nov · Tantangan sparring masuk dari ${esc(pendingChallenge.lawan)}`
                : '27 Nov · Pertandingan Cendana FC × Garuda FC (19.00 WIB)'
            }</span>
          </a>
        </div>
      </div>
    </section>

    <section style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 class="t-section-title">Venue populer di ${esc(city)}</h3>
        <a href="#/m03" class="btn btn-text btn-sm">Lihat semua ›</a>
      </div>
      <div class="grid-2">
        ${featuredVenues
          .map((v) => {
            const fields = store.getVenueFields(v.venueID);
            const minPrice = fields.length ? Math.min(...fields.map((f) => f.tarifPerJam)) : 120000;
            const sports = [...new Set(fields.map((f) => f.jenisOlahraga))].join(', ');
            return `
            <a href="#/m04/${v.venueID}" class="card card-interactive" style="display:flex;flex-direction:column;gap:10px;">
              <img src="${esc(v.foto)}" alt="${esc(v.namaVenue)}" class="venue-card-img" />
              <div>
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div class="t-card-title">${esc(v.namaVenue)}</div>
                  <span class="badge badge-neutral">★ ${v.rating}</span>
                </div>
                <p class="t-meta" style="margin-top:2px;">${esc(v.lokasi)} · ${esc(sports)}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
                  <span style="font-size:16px;font-weight:600;color:var(--brand-primary);">${formatRp(minPrice)} / jam</span>
                  <span class="t-meta">${fields.length} lapangan</span>
                </div>
              </div>
            </a>
          `;
          })
          .join('')}
      </div>
    </section>

    ${
      openMabar
        ? `
      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <span class="badge badge-success">${Math.max(0, openMabar.kuota - openMabar.peserta.length)} tempat tersisa</span>
            <h3 class="t-card-title" style="margin-top:6px;">Main Bareng: ${esc(openMabar.judul)}</h3>
            <p class="t-meta">${esc(openMabar.namaVenue)} · ${openMabar.jamMulai.replace(':', '.')}–${openMabar.jamSelesai.replace(':', '.')} WIB · ${openMabar.peserta.length}/${openMabar.kuota} peserta</p>
          </div>
          <div style="display:flex;gap:8px;">
            <a href="#/m11/${openMabar.mabarID}" class="btn btn-primary btn-sm">Gabung · ${formatRp(openMabar.iuran)}</a>
            <a href="#/m12" class="btn btn-outline btn-sm">Jadi Host</a>
          </div>
        </div>
      </section>
    `
        : ''
    }
  `;

  root.innerHTML = renderPlayerShell({
    title: 'Beranda',
    activeTab: 'beranda',
    showLogo: true,
    contentHtml,
  });

  root.querySelector('#btn-pick-city')?.addEventListener('click', () => {
    openModal({
      title: 'Pilih lokasi mainmu',
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${['Bandung', 'Cimahi', 'Semua Kota']
            .map(
              (c) => `
            <button type="button" class="btn ${c === city ? 'btn-primary' : 'btn-outline'} btn-full" data-city-opt="${c}">${c}</button>
          `
            )
            .join('')}
        </div>
      `,
      onMount: (overlay) => {
        overlay.querySelectorAll('[data-city-opt]').forEach((b) => {
          b.addEventListener('click', () => {
            store.state.session.selectedCity = b.dataset.cityOpt;
            store.save();
            closeModal();
            showToast(`Lokasi diubah ke ${b.dataset.cityOpt}`);
            renderHomeScreen(root);
          });
        });
      },
    });
  });

  root.querySelector('#btn-install-pwa')?.addEventListener('click', async () => {
    const promptEv = window.__ayoDeferredInstallPrompt;
    if (promptEv) {
      promptEv.prompt();
      await promptEv.userChoice;
      window.__ayoDeferredInstallPrompt = null;
      renderHomeScreen(root);
    }
  });
}

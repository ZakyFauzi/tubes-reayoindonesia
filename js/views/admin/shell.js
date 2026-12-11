import { store } from '../../data/store.js';
import { esc, openModal, closeModal } from '../../components/ui.js';

export function renderAdminShell({ activeNav = 'd01', contentHtml }) {
  const venue = store.getVenue(store.state.session.adminVenueID);
  const user = store.getCurrentUser();
  const navItems = [
    { id: 'd01', label: 'Ringkasan', hash: '#/d01' },
    { id: 'd02', label: 'Jadwal', hash: '#/d02' },
    { id: 'd03', label: 'Booking & Pembayaran', hash: '#/d03' },
    { id: 'd05', label: 'Venue & Lapangan', hash: '#/d05' },
    { id: 'd06', label: 'Analisis', hash: '#/d06' },
  ];

  return `
    <div class="admin-shell">
      <div class="admin-drawer-backdrop" id="admin-drawer-backdrop"></div>
      <aside class="admin-sidebar" id="admin-sidebar" aria-label="Navigasi Pengelola Venue">
        <div class="admin-sidebar-top">
          <div class="admin-brand-block">
            <a href="#/d01" aria-label="AYO Venue Management">
              <img src="assets/icons/ayo-logo.svg" alt="AYO Indonesia" width="72" height="38" class="ayo-logo-lg" />
            </a>
            <span class="admin-brand-sub">VENUE MANAGEMENT</span>
          </div>

          <nav class="admin-nav">
            ${navItems
              .map(
                (item) => `
              <a href="${item.hash}" class="admin-nav-btn ${activeNav === item.id ? 'is-active' : ''}">
                <span>${item.label}</span>
              </a>
            `
              )
              .join('')}
          </nav>
        </div>

        <div class="admin-sidebar-footer">
          <div>
            <div style="font-size:13px;font-weight:500;color:var(--text-primary);">${esc(venue.namaVenue)}</div>
            <div class="t-meta">Akses pengelola venue</div>
          </div>
          <button type="button" class="btn btn-secondary btn-full" id="btn-admin-help">Pusat bantuan</button>
          <button type="button" class="btn btn-outline btn-sm btn-full" data-logout="1">Keluar</button>
        </div>
      </aside>

      <div class="admin-main">
        <header class="admin-header">
          <div class="admin-header-left">
            <button type="button" class="admin-menu-toggle" id="btn-admin-menu" aria-label="Buka menu navigasi">☰</button>
            <div style="min-width:0;">
              <div class="admin-venue-kicker">VENUE DIKELOLA</div>
              <select id="admin-venue-switcher" class="admin-venue-select" aria-label="Pilih venue yang dikelola">
                ${store.state.venues
                  .map(
                    (v) => `
                  <option value="${v.venueID}" ${v.venueID === venue.venueID ? 'selected' : ''}>${esc(v.namaVenue)}</option>
                `
                  )
                  .join('')}
              </select>
            </div>
          </div>

          <div class="admin-header-user">
            <div style="font-weight:500;">${esc(user?.nama || 'Budi Santoso')}</div>
            <div class="admin-header-user-role">Pengelola venue</div>
          </div>
        </header>

        <main class="admin-content">
          ${contentHtml}
        </main>
      </div>
    </div>
  `;
}

export function bindAdminShellEvents(root, onVenueChange) {
  const sidebar = root.querySelector('#admin-sidebar');
  const backdrop = root.querySelector('#admin-drawer-backdrop');
  const toggleBtn = root.querySelector('#btn-admin-menu');

  const closeDrawer = () => {
    sidebar?.classList.remove('is-open');
    backdrop?.classList.remove('is-open');
  };

  toggleBtn?.addEventListener('click', () => {
    sidebar?.classList.toggle('is-open');
    backdrop?.classList.toggle('is-open');
  });
  backdrop?.addEventListener('click', closeDrawer);

  root.querySelector('#admin-venue-switcher')?.addEventListener('change', (e) => {
    store.setAdminVenue(Number(e.target.value));
    if (typeof onVenueChange === 'function') onVenueChange();
  });

  root.querySelector('#btn-admin-help')?.addEventListener('click', () => {
    openModal({
      title: 'Pusat bantuan · AYO Venue Management',
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:12px;">
          <p class="t-secondary">Panduan operasional pengelola venue AYO Indonesia:</p>
          <div class="card-subtle kv-list">
            <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Sinkronisasi reservasi</span><span class="kv-val">Booking pemain tercatat otomatis</span></div>
            <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Proteksi jadwal</span><span class="kv-val">Slot Dipesan tidak dapat ditutup sepihak</span></div>
            <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Rumus pemakaian</span><span class="kv-val">Slot dipesan ÷ slot operasional × 100%</span></div>
            <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Dukungan mitra</span><span class="kv-val">mitra@ayo.co.id · 0800-1500-296</span></div>
          </div>
        </div>
      `,
      actionsHtml: `<button type="button" class="btn btn-primary btn-full" id="help-ok">Mengerti</button>`,
      onMount: (ov) => ov.querySelector('#help-ok')?.addEventListener('click', closeModal),
    });
  });
}

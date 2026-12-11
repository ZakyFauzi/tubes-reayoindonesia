import { store } from '../data/store.js';

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function statusBadge(status) {
  const s = String(status || '').toLowerCase();
  if (['lunas', 'berhasil', 'terverifikasi', 'dipesan', 'booked', 'buka', 'diterima', 'terbuka', 'selesai', 'aktif'].some((k) => s.includes(k))) {
    return `<span class="badge badge-success">✓ ${esc(status)}</span>`;
  }
  if (['menunggu', 'terkunci', 'diperiksa', 'cadangan', 'berlangsung'].some((k) => s.includes(k))) {
    return `<span class="badge badge-waiting">${esc(status)}</span>`;
  }
  if (['gagal', 'ditolak', 'dibatalkan', 'kedaluwarsa', 'belum', 'penuh'].some((k) => s.includes(k))) {
    return `<span class="badge badge-error">${esc(status)}</span>`;
  }
  return `<span class="badge badge-neutral">${esc(status)}</span>`;
}

export function avatarHtml(name, imgSrc, size = 32) {
  if (imgSrc) {
    return `<img class="avatar avatar-${size}" src="${esc(imgSrc)}" alt="${esc(name)}" width="${size}" height="${size}" />`;
  }
  const initials = String(name || 'AY')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
  return `<span class="avatar avatar-${size}" aria-hidden="true">${esc(initials)}</span>`;
}

export function renderQrSvg(seedText = 'AYO-2511-014') {
  // Deterministic crisp dot-matrix QR SVG matching Figma M06 style
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  const size = 15;
  const cell = 10;
  const pad = 10;
  const total = size * cell + pad * 2;
  const circles = [];

  const isFinder = (r, c) =>
    (r < 5 && c < 5) || (r < 5 && c >= size - 5) || (r >= size - 5 && c < 5);

  const drawFinder = (sr, sc) => {
    for (let dr = 0; dr < 5; dr++) {
      for (let dc = 0; dc < 5; dc++) {
        const border = dr === 0 || dr === 4 || dc === 0 || dc === 4;
        const center = dr === 2 && dc === 2;
        if (border || center) {
          const cx = pad + (sc + dc) * cell + cell / 2;
          const cy = pad + (sr + dr) * cell + cell / 2;
          circles.push(`<circle cx="${cx}" cy="${cy}" r="3.8" fill="#25282B" />`);
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c)) continue;
      const bit = ((hash >>> ((r * 7 + c * 3) % 24)) ^ (r * 13 + c * 17)) & 1;
      if (bit) {
        const cx = pad + c * cell + cell / 2;
        const cy = pad + r * cell + cell / 2;
        circles.push(`<circle cx="${cx}" cy="${cy}" r="3.4" fill="#25282B" />`);
      }
    }
  }

  return `<svg viewBox="0 0 ${total} ${total}" width="168" height="168" role="img" aria-label="QR Code ${esc(seedText)}">${circles.join('')}</svg>`;
}

export function showToast(message, type = 'default') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${type !== 'default' ? `toast-${type}` : ''}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, 3000);
}

export function openModal({ title, bodyHtml, actionsHtml = '', onMount = null }) {
  closeModal();
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `
    <div class="overlay" id="ayo-modal-overlay" role="dialog" aria-modal="true">
      <div class="modal-card">
        <div class="modal-handle" aria-hidden="true"></div>
        <div class="modal-header">
          <h3 class="t-section-title">${esc(title)}</h3>
          <button type="button" class="btn-icon" id="ayo-modal-close" aria-label="Tutup">&times;</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${actionsHtml ? `<div class="modal-actions">${actionsHtml}</div>` : ''}
      </div>
    </div>
  `;
  const overlay = document.getElementById('ayo-modal-overlay');
  const closeBtn = document.getElementById('ayo-modal-close');
  closeBtn?.addEventListener('click', closeModal);
  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
  if (typeof onMount === 'function') onMount(overlay);
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
}

export function renderPlayerShell({ title, activeTab = 'beranda', showBack = false, backHash = '#/m02', showLogo = false, narrow = false, headerRight = '', contentHtml }) {
  const user = store.getCurrentUser();
  const personaLabel = user.clubRole || 'Pemain';

  const navItems = [
    { id: 'beranda', label: 'Beranda', hash: '#/m02', icon: 'assets/icons/nav-beranda.svg', activeIcon: 'assets/icons/nav-beranda-active.svg' },
    { id: 'aktivitas', label: 'Aktivitas Saya', hash: '#/m08', icon: 'assets/icons/nav-aktivitas.svg', activeIcon: 'assets/icons/nav-aktivitas-active.svg' },
    { id: 'klub', label: 'Klub', hash: '#/m09', icon: 'assets/icons/nav-klub.svg', activeIcon: 'assets/icons/nav-klub-active.svg' },
    { id: 'profil', label: 'Profil', hash: '#/m20', icon: 'assets/icons/nav-profil.svg', activeIcon: 'assets/icons/nav-profil-active.svg' },
  ];

  const featureShortcuts = [
    { label: 'Cari Venue', hash: '#/m03' },
    { label: 'Main Bareng', hash: '#/m10' },
    { label: 'Buat Mabar (Host)', hash: '#/m12' },
    { label: 'Tantangan Sparring', hash: '#/m13' },
    { label: 'Papan Taktik', hash: '#/m15' },
    { label: 'Gametime & Skor', hash: '#/m16' },
    { label: 'Leaderboard', hash: '#/m17' },
    { label: 'MatchCam', hash: '#/m18' },
    { label: 'Turnamen & Roster', hash: '#/m19' },
    { label: 'Kas Bersama', hash: '#/m21' },
  ];

  return `
    <div class="player-shell">
      <aside class="player-desktop-rail" aria-label="Navigasi desktop">
        <div class="player-rail-brand">
          <a href="#/m02" aria-label="AYO Indonesia Beranda">
            <img src="assets/icons/ayo-logo.svg" alt="AYO Indonesia" width="72" height="38" class="ayo-logo-lg" />
          </a>
          <span class="t-meta">Olahraga &amp; Komunitas</span>
        </div>

        <nav class="player-rail-nav">
          ${navItems
            .map(
              (item) => `
            <a href="${item.hash}" class="player-rail-link ${activeTab === item.id ? 'is-active' : ''}">
              <img src="${activeTab === item.id ? item.activeIcon : item.icon}" alt="" width="20" height="20" class="player-nav-icon" />
              <span>${item.label}</span>
            </a>
          `
            )
            .join('')}
        </nav>

        <div>
          <div class="player-rail-section">Layanan &amp; Komunitas</div>
          <nav class="player-rail-nav">
            ${featureShortcuts
              .map(
                (s) => `
              <a href="${s.hash}" class="player-rail-link ${window.location.hash.startsWith(s.hash) ? 'is-active' : ''}">
                <span>${s.label}</span>
              </a>
            `
              )
              .join('')}
          </nav>
        </div>

        <div style="margin-top:auto;padding-top:12px;border-top:1px solid var(--border-default);display:flex;flex-direction:column;gap:8px;">
          <a href="#/m20" style="display:flex;align-items:center;gap:10px;padding:4px 6px;border-radius:8px;">
            ${avatarHtml(user.nama, user.avatar, 32)}
            <div style="min-width:0;">
              <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(user.nama)}</div>
              <div class="t-meta">${esc(personaLabel)}</div>
            </div>
          </a>
          <button type="button" class="btn btn-outline btn-sm btn-full" data-logout="1">Keluar</button>
        </div>
      </aside>

      <div class="player-main-wrap">
        <header class="player-topbar">
          <div class="player-topbar-left">
            ${
              showBack
                ? `<a href="${backHash}" class="btn-icon" aria-label="Kembali">‹</a>`
                : showLogo
                ? `<img src="assets/icons/ayo-logo.svg" alt="AYO Indonesia" width="64" height="34" class="ayo-logo-md" />`
                : ''
            }
            <h1 class="player-topbar-title">${esc(title)}</h1>
          </div>
          <div class="player-topbar-right">
            ${
              headerRight ||
              `<a href="#/m20" style="display:inline-flex;align-items:center;gap:8px;">
                ${avatarHtml(user.nama, user.avatar, 32)}
                <span class="t-label" style="font-size:13px;">${esc(user.nama.split(' ')[0])}</span>
              </a>`
            }
          </div>
        </header>

        <main class="player-content ${narrow ? 'is-narrow' : ''}">
          ${contentHtml}
        </main>
      </div>

      <nav class="player-bottom-nav" aria-label="Navigasi utama mobile">
        ${navItems
          .map(
            (item) => `
          <a href="${item.hash}" class="player-nav-item ${activeTab === item.id ? 'is-active' : ''}">
            <img src="${activeTab === item.id ? item.activeIcon : item.icon}" alt="" width="20" height="20" class="player-nav-icon" />
            <span>${item.label}</span>
          </a>
        `
          )
          .join('')}
      </nav>
    </div>
  `;
}

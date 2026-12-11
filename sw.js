const CACHE_NAME = 'ayo-indonesia-pwa-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/components.css',
  './css/layout.css',
  './css/screens.css',
  './js/app.js',
  './js/data/sqlSeed.js',
  './js/data/store.js',
  './js/data/supabaseAdapter.js',
  './js/components/ui.js',
  './js/views/player/auth.js',
  './js/views/player/home.js',
  './js/views/player/venues.js',
  './js/views/player/booking.js',
  './js/views/player/club.js',
  './js/views/player/match.js',
  './js/views/player/governance.js',
  './js/views/admin/shell.js',
  './js/views/admin/dashboard.js',
  './js/views/admin/schedule.js',
  './js/views/admin/bookings.js',
  './js/views/admin/venue.js',
  './js/views/admin/analytics.js',
  './assets/icons/ayo-logo.svg',
  './assets/icons/pwa-192.png',
  './assets/icons/pwa-512.png',
  './assets/icons/nav-beranda.svg',
  './assets/icons/nav-beranda-active.svg',
  './assets/icons/nav-aktivitas.svg',
  './assets/icons/nav-aktivitas-active.svg',
  './assets/icons/nav-klub.svg',
  './assets/icons/nav-klub-active.svg',
  './assets/icons/nav-profil.svg',
  './assets/icons/nav-profil-active.svg',
  './assets/images/arena-cendana.png',
  './assets/images/logo-cendana-fc.png',
  './assets/images/avatar-raka.png',
  './assets/images/avatar-dita.png',
  './assets/images/avatar-fajar.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

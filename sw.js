const CACHE_NAME = 'ayo-indonesia-pwa-v6';
const CORE_ASSETS = [
  './',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/components.css',
  './css/layout.css',
  './css/screens.css',
  './js/config.js',
  './js/app.js',
  './js/data/sqlSeed.js',
  './js/data/store.js',
  './js/data/predictionEngine.js',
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
  './assets/icons/pwa-maskable-512.png',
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

// Chrome rejects redirected responses returned by SW for navigation requests (ERR_FAILED).
// Rebuilding the Response guarantees response.redirected === false.
async function toCleanResponse(response) {
  if (!response) return response;
  const body = await response.clone().arrayBuffer();
  const headers = new Headers(response.headers);
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map(async (assetUrl) => {
          try {
            const res = await fetch(new Request(assetUrl, { cache: 'reload' }));
            if (res && res.ok) {
              const clean = res.redirected ? await toCleanResponse(res) : res;
              await cache.put(assetUrl, clean);
            }
          } catch (_) {
            // Skip individual transient failures during install
          }
        })
      );
    }).then(() => self.skipWaiting())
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

  // Navigation requests: always fetch root shell without redirect flag, fallback to cache offline
  if (event.request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(new Request('./', { cache: 'no-cache' }));
          if (fresh && fresh.ok) {
            const clean = await toCleanResponse(fresh);
            const cache = await caches.open(CACHE_NAME);
            cache.put('./', clean.clone());
            return clean;
          }
        } catch (_) {
          // Offline fallback below
        }
        const cached = await caches.match('./');
        if (cached) return toCleanResponse(cached);
        return fetch(event.request);
      })()
    );
    return;
  }

  // Always fetch js/config.js network-first so updated Supabase credentials apply immediately
  if (url.pathname.endsWith('/js/config.js')) {
    event.respondWith(
      fetch(new Request(event.request, { cache: 'no-cache' }))
        .then(async (res) => {
          if (res && res.status === 200) {
            const clean = res.redirected ? await toCleanResponse(res) : res;
            const cache = await caches.open(CACHE_NAME);
            cache.put(event.request, clean.clone());
            return clean;
          }
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Static assets: cache-first with background refresh
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then(async (res) => {
          if (res && res.status === 200) {
            const clean = res.redirected ? await toCleanResponse(res) : res;
            const cache = await caches.open(CACHE_NAME);
            cache.put(event.request, clean.clone());
            return clean;
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

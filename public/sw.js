// PedalMarket Service Worker
// Extract version from SW registration URL (?v=xxx), set at build time
const swVersion = new URL(self.location.href).searchParams.get('v') || 'local';
const CACHE = `pedalmarket-${swVersion}`;

const PRECACHE_URLS = [
  '/',
  '/anuncios',
  '/offline',
  '/manifest.json',
];

const STATIC_EXTENSIONS = /\.(js|css|png|svg|woff2|ico|jpg|jpeg|webp|gif)(\?.*)?$/;

// ── Install ────────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(PRECACHE_URLS).catch((err) => {
        // Don't fail install if precache resources aren't available yet
        console.warn('[SW] Precache failed for some URLs:', err);
      })
    )
  );
});

// ── Activate ───────────────────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ── Fetch ──────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only handle http/https
  if (!url.protocol.startsWith('http')) return;

  const isSameOrigin = url.origin === self.location.origin;

  if (!isSameOrigin) {
    // Cross-origin: network only
    return;
  }

  // Next.js internals (HMR, static chunks, dev overlay) — never intercept
  if (url.pathname.startsWith('/_next/') || url.pathname.startsWith('/__next')) {
    return;
  }

  // Admin and API routes: always network-only, never cache
  if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(request));
    return;
  }

  const isNavigation =
    request.mode === 'navigate' ||
    (request.method === 'GET' &&
      request.headers.get('accept')?.includes('text/html'));

  const isStaticAsset =
    request.method === 'GET' && STATIC_EXTENSIONS.test(url.pathname);

  if (isNavigation) {
    // Network-first → cache → offline fallback
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            const shouldCache = !url.pathname.startsWith('/admin') &&
                                !url.pathname.startsWith('/anunciar') &&
                                !url.pathname.startsWith('/api/');
            if (shouldCache) {
              caches.open(CACHE).then((cache) => cache.put(request, clone));
            }
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then(
            (cached) =>
              cached ??
              caches.match('/offline') ??
              new Response('Offline', {
                status: 503,
                headers: { 'Content-Type': 'text/plain' },
              })
          )
        )
    );
    return;
  }

  if (isStaticAsset) {
    // Cache-first → network
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ??
          fetch(request).then((response) => {
            if (response.ok) {
              const clone = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, clone));
            }
            return response;
          })
      )
    );
    return;
  }

  // Everything else: network only
});

const CACHE_NAME = 'mahalaxmi-cycles-v10';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-192.svg',
  './assets/icons/icon-512.svg',
  './assets/css/tokens.css',
  './assets/css/base.css',
  './assets/css/public.css',
  './assets/css/admin.css',
  './assets/js/svg-art.js',
  './assets/js/store.js',
  './assets/js/public-views.js',
  './assets/js/admin-core.js',
  './assets/js/admin-catalog.js',
  './assets/js/admin-pos.js',
  './assets/js/admin-repairs.js',
  './assets/js/admin-finance.js',
  './assets/js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first so GitHub Pages updates appear immediately, with offline cache fallback
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

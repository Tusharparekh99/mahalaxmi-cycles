const CACHE_NAME = 'mahalaxmi-cycles-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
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

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

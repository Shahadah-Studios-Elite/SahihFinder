const CACHE_NAME = 'sahihfinder-v2';
const ASSETS = [
  '/',
  'index.html',
  'index.css',
  'Wiki.html',
  'searcher.html',
  'search.css',
  'searcher.js',
  'jumper.html',
  'jumper.css',
  'jumper.js',
  'checker.html',
  'random.html',
  'tasbih.html',
  'tasbih.css',
  'tasbih.js',
  'developers.html',
  'developers.css',
  'Developers.js',
  'playground.html',
  'playground.css',
  'playground.js',
  'auth.js',
  '404.html',
  '503.html',
  'manifest.json',
  'favicon1.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        ASSETS.map((asset) => cache.add(asset))
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  if (url.pathname.startsWith('/api/') || url.hostname.includes('clerk')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && url.origin === self.location.origin) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});

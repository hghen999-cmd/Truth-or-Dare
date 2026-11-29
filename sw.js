// Offline support: caches the whole game on first visit.
// When you change any file, bump VERSION so phones pick up the update.
const VERSION = 'tod-v2';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  "./fredoka-latin-400-normal.woff2",
  "./fredoka-latin-500-normal.woff2",
  "./fredoka-latin-600-normal.woff2",
  "./fredoka-latin-700-normal.woff2",
  "./fredoka-latin-ext-400-normal.woff2",
  "./fredoka-latin-ext-500-normal.woff2",
  "./fredoka-latin-ext-600-normal.woff2",
  "./fredoka-latin-ext-700-normal.woff2",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // The page itself: try the network first so updates show up, fall back to the cached copy offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  // Fonts, icons and the rest: cache first.
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});

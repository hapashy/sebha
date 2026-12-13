/* Sebha service worker — offline first, one cache version */
const CACHE = 'sebha-v20';
const ASSETS = [
  './',
  './amiri-v30-7a-npd8-x-p-rt-7-jk-woff2.woff2',
  './amiri-v30-7a-npd8-x-p-ut-7-woff2.woff2',
  './amiri-v30-7acnpd8-x-p2-ka-6zp5g-bn-woff2.woff2',
  './amiri-v30-7acnpd8-x-p2-ka-zp5g-b-woff2.woff2',
  './adhkar/crowns.json',
  './adhkar/evening.json',
  './adhkar/morning.json',
  './app.css?v=17',
  './audio/istighfar.mp3',
  './audio/salawat.mp3',
  './audio/subhan.mp3',
  './audio/tahmid.mp3',
  './audio/tahlil.mp3',
  './audio/takbir.mp3',
  './audio/tasbih.mp3',
  './app.js?v=17',
  './apple-touch-icon.png',
  './cairo-v31-c1n-6-kvangt-mp-dkhzf-5lk-sc-iy-8p4-woff2.woff2',
  './cairo-v31-c1n-6-kvangt-mp-dkhzf-5lk-sc-yy-8p4-1-woff2.woff2',
  './done.wav',
  './fonts.css?v=16',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './index.html',
  './manifest.webmanifest',
  './tick.wav'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});

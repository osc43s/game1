// Service worker: lets the game open from the home screen and work offline.
// It always tries the network first, so new versions show up as soon as you're online.
const CACHE = 'blackjack-v2';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Voice clips and anything fetched in pieces (Range requests) go straight to the network: Safari can fail to play audio that passes through a service worker.
  if (e.request.destination === 'audio' || e.request.destination === 'video' || e.request.headers.has('range') || /\.(mp3|m4a|wav|ogg)(\?|$)/i.test(e.request.url)) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});

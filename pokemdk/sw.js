/* POKEMDK: funciona sin conexión (excepto el modo online) */
const CACHE = 'pokemdk-v47';
const MEDIA_CACHE = 'pokemdk-media';
const FILES = ['./', './index.html', './peerjs.min.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== MEDIA_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  /* imágenes y sonidos del juego publicado: no cambian nunca, se guardan para siempre */
  if (new URL(req.url).pathname.includes('/juego/m/')) {
    e.respondWith(caches.open(MEDIA_CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok && res.status === 200) c.put(req, res.clone()).catch(() => {}); return res; }))));
    return;
  }
  /* red primero para tener siempre la última versión; si no hay conexión, la copia guardada */
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
});

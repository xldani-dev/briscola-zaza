/* Prima la rete, poi la copia salvata: gli aggiornamenti arrivano subito e da solo si gioca anche offline. */
const C = 'briscola-v2-1';
const F = ['./', 'index.html', 'style.css', 'engine.js', 'art.js', 'net.js', 'frasi.js', 'app.js', 'mqtt.min.js', 'lilita.woff2', 'testo-400.woff2', 'testo-700.woff2', 'testo-900.woff2', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('briscola-v2-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

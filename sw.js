// Service worker : hors-ligne + mise à jour automatique.
// Incrémenter VERSION à chaque publication pour proposer la nouvelle version.
const VERSION = 'levier-2026-12-15-4';
const CORE = ['./', './index.html', './css/app.css', './manifest.webmanifest', './favicon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
// Réseau d'abord (contenu toujours à jour), cache en secours (hors-ligne).
// cache: 'no-cache' : on revalide toujours auprès du serveur, sinon le navigateur ressert
// jusqu'à 10 min l'ancienne version des fichiers après une mise à jour.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isStatic = /\/(vendor|fonts|icons)\//.test(req.url);
  if (isStatic) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(req, cp)); } return res; })));
    return;
  }
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(req, cp)); } return res; }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
});

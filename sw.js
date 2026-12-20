// Garde l'écran de l'application sur le téléphone pour qu'elle s'ouvre tout de suite.
// Les données viennent toujours du serveur ; rien n'est mis en cache côté Google.
const VERSION = 'ayeka-ca-2026-12-20c';
const COQUILLE = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Pages et config : réseau d'abord (mises à jour visibles tout de suite), cache si hors ligne.
  if (req.mode === 'navigate' || /config\.js$/.test(req.url)) {
    e.respondWith(fetch(req).then((r) => {
      const copie = r.clone();
      caches.open(VERSION).then((c) => c.put(req.mode === 'navigate' ? 'index.html' : req, copie));
      return r;
    }).catch(() => caches.match(req.mode === 'navigate' ? 'index.html' : req)));
    return;
  }
  // Icônes et manifest : cache d'abord.
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});

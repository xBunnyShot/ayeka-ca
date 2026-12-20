// Garde l'écran de l'application sur le téléphone pour qu'elle s'ouvre tout de suite,
// et affiche les notifications envoyées par le serveur.
importScripts('config.js');
const VERSION = 'ayeka-ca-2026-12-20g';
const COQUILLE = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== 'ayeka-ca-meta').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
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

// Le push arrive sans contenu : on demande au serveur les notifications en attente.
self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    let notifs = [];
    try {
      const meta = await caches.open('ayeka-ca-meta');
      const r = await meta.match('__jeton');
      const jeton = r ? await r.text() : '';
      if (jeton && self.AYEKA_API) {
        const res = await fetch(self.AYEKA_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'apiNotifs', args: [jeton] }) });
        const j = await res.json();
        if (Array.isArray(j.ok)) notifs = j.ok;
      }
    } catch (err) {}
    if (!notifs.length) notifs = [{ id: 'ayeka', titre: 'Ayeka CA', texte: 'Du nouveau dans l\'application du CA.', lien: '' }];
    await Promise.all(notifs.map((n) => self.registration.showNotification(n.titre, {
      body: n.texte, icon: 'icons/icon-192.png', badge: 'icons/favicon-64.png', tag: n.id || 'ayeka', lang: 'fr', data: { lien: n.lien || '' },
    })));
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL('./' + ((e.notification.data && e.notification.data.lien) || ''), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((fenetres) => {
    for (const f of fenetres) {
      if ('focus' in f) return (f.navigate ? f.navigate(url).catch(() => {}) : Promise.resolve()).then(() => f.focus());
    }
    return self.clients.openWindow(url);
  }));
});

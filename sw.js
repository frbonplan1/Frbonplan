/* Frbonplan — Service Worker
   Stratégie :
   - pages HTML (index, concours…) : réseau d'abord, cache en secours (lisible hors-ligne)
   - concours-config.js             : réseau d'abord, pour que la liste des participants,
                                      le compteur et l'état du tirage soient toujours à jour
   - images / css / js locaux       : cache d'abord, rafraîchi en arrière-plan
   - domaines externes              : jamais mis en cache
   Pour publier une nouvelle version : incrémentez CACHE_VERSION. */

const CACHE_VERSION = 'v40';
const CACHE_NAME = 'frbonplan-' + CACHE_VERSION;

const PRECACHE = [
  './',
  './index.html',
  './concours.html',
  './guide-hacoo.html',
  './formation.html',
  './style.css',
  './site.js',
  './concours-config.js',
  './manifest.json',
  './unnamed.png',
  './icon-192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(PRECACHE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const fresh = await fetch(req, { cache: 'no-store' });
    if (fresh && fresh.ok) cache.put(req, fresh.clone()).catch(() => {});
    return fresh;
  } catch (e) {
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    if (req.mode === 'navigate') {
      const home = await cache.match('./index.html');
      if (home) return home;
      return new Response(
        '<!doctype html><meta charset="utf-8"><title>Hors connexion</title>' +
        '<body style="background:#0b0f14;color:#f5f3ee;font-family:system-ui;text-align:center;padding:60px 24px">' +
        '<h1 style="font-size:1.2rem">Pas de connexion</h1>' +
        '<p style="color:#a8b0bc;font-size:.9rem">Reconnectez-vous puis rouvrez Frbonplan.</p></body>',
        { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    }
    throw e;
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // externes : pas de cache

  // Pages et réglages du concours : toujours la dernière version en ligne
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/concours-config.js') || url.pathname.endsWith('/membres.json')) {
    event.respondWith(networkFirst(req));
    return;
  }

  // Autres ressources du site : cache d'abord, mise à jour silencieuse ensuite
  event.respondWith((async () => {
    const cached = await caches.match(req);
    const network = fetch(req).then((res) => {
      if (res && res.status === 200 && res.type === 'basic') {
        caches.open(CACHE_NAME).then((c) => c.put(req, res.clone())).catch(() => {});
      }
      return res;
    }).catch(() => cached);
    return cached || network;
  })());
});

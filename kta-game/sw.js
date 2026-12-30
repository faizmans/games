const CACHE_NAME = 'ktr-app-shell-20261224g';
const CDN_CACHE = 'ktr-cdn-assets-20261224g';

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/zyrac-logo.png",
  "./css/style.css?cb=20261224g",
  "./js/anime.js?cb=20261224g",
  "./js/audio.js?cb=20261224g",
  "./js/aviation.js?cb=20261224g",
  "./js/businesses.js?cb=20261224g",
  "./js/characters.js?cb=20261224g",
  "./js/cheats.js?cb=20261224g",
  "./js/cinematic.js?cb=20261224g",
  "./js/clinic.js?cb=20261224g",
  "./js/combat.js?cb=20261224g",
  "./js/config.js?cb=20261224g",
  "./js/crowds.js?cb=20261224g",
  "./js/customs.js?cb=20261224g",
  "./js/diagnostics.js?cb=20261224g",
  "./js/dubai-hospital.js?cb=20261224g",
  "./js/dubai-life.js?cb=20261224g",
  "./js/dubai.js?cb=20261224g",
  "./js/flood.js?cb=20261224g",
  "./js/gameplay.js?cb=20261224g",
  "./js/heists.js?cb=20261224g",
  "./js/kankaria.js?cb=20261224g",
  "./js/luxury.js?cb=20261224g",
  "./js/main.js?cb=20261224g",
  "./js/map.js?cb=20261224g",
  "./js/mapdata.js?cb=20261224g",
  "./js/metro.js?cb=20261224g",
  "./js/missions.js?cb=20261224g",
  "./js/multiplayer.js?cb=20261224g",
  "./js/perf.js?cb=20261224g",
  "./js/physics.js?cb=20261224g",
  "./js/police.js?cb=20261224g",
  "./js/preloader.js?cb=20261224g",
  "./js/races.js?cb=20261224g",
  "./js/riverfront.js?cb=20261224g",
  "./js/roadgraph.js?cb=20261224g",
  "./js/sameer.js?cb=20261224g",
  "./js/sprites25d.js?cb=20261224g",
  "./js/streetview.js?cb=20261224g",
  "./js/superheroes.js?cb=20261224g",
  "./js/textures.js?cb=20261224g",
  "./js/traffic.js?cb=20261224g",
  "./js/ui.js?cb=20261224g",
  "./js/vehicles.js?cb=20261224g",
  "./js/weapons.js?cb=20261224g",
  "./js/weather.js?cb=20261224g",
  "./js/zyrac.js?cb=20261224g"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== CDN_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;

  if (sameOrigin) {
    // App Shell: Cache-First with network update + offline index.html fallback
    event.respondWith(
      caches.match(req, { ignoreSearch: false }).then((cached) => {
        if (cached) return cached;
        return caches.match(req, { ignoreSearch: true }).then((looseCached) => {
          const netFetch = fetch(req).then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          }).catch(() => looseCached || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
          return looseCached || netFetch;
        });
      })
    );
    return;
  }

  // External CDN assets (Three.js, Bootstrap, Google Fonts): Stale-While-Revalidate for offline launch
  if (/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url.hostname)) {
    event.respondWith(
      caches.open(CDN_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          const net = fetch(req).then((res) => {
            if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
            return res;
          }).catch(() => cached);
          return cached || net;
        })
      )
    );
  }
});

// The build inserts a new cache name whenever the site or worker changes.
const prefix = 'christmas-card-shell-';
const version = prefix + 'BUILD_VERSION';
const root = new URL(self.registration.scope);
const home = root.href;
const assets = [
  'app.webmanifest',
  'app-192.png',
  'app-512.png',
  'favicon.svg',
  'favicon.ico',
  'favicon-16.png',
  'apple-touch-icon.png',
].map((path) => new URL(path, root).href);

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll([home, ...assets].map((url) => new Request(url, { cache: 'reload' })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(prefix) && key !== version)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== root.origin) return;
  if (assets.includes(url.href)) {
    event.respondWith(caches.match(url.href).then((response) => response || fetch(request)));
    return;
  }
  // Ignore fragments, query strings and unrelated routes when choosing cache keys.
  const routes = [
    root.pathname,
    root.pathname + 'index.html',
    root.pathname + 'sepucuk-natal.html',
  ];
  if (request.mode !== 'navigate' || !routes.includes(url.pathname)) return;
  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        if (response.status < 500) return response;
      } catch {}
      return (await caches.match(home)) || Response.error();
    })(),
  );
});

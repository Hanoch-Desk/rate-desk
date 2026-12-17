'use strict';

/* Offline shell for Rate Desk (GitHub Pages: /rate-desk/).
 * Caches the app page only; the xlsx reader still comes from the CDN on demand. */
const CACHE_NAME = 'rate-desk-shell-v2';
const APP_URL = new URL('./index.html', self.location.href).href;
const SHELL_URLS = [
  new URL('./', self.location.href).href,
  APP_URL
];
const SW_PATH = new URL('./sw.js', self.location.href).pathname;
const MANIFEST_PATH = new URL('./manifest.webmanifest', self.location.href).pathname;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all(SHELL_URLS.map(url => cache.add(url).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('rate-desk-shell-') && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

function isHtmlRequest(request) {
  if (request.mode === 'navigate' || request.destination === 'document') return true;
  return (request.headers.get('accept') || '').includes('text/html');
}

function isHtmlResponse(response) {
  return response && response.ok && (response.headers.get('content-type') || '').toLowerCase().includes('text/html');
}

async function cachedNavigation(cache, request) {
  let hit = await cache.match(request);
  if (!hit) hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  return cache.match(APP_URL);
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === SW_PATH || url.pathname === MANIFEST_PATH) return;
  if (!isHtmlRequest(request)) return;

  const cachePromise = caches.open(CACHE_NAME);
  const networkPromise = fetch(request).then(response => {
    if (!isHtmlResponse(response)) return response;
    return cachePromise
      .then(cache => cache.put(request, response.clone()))
      .catch(() => {})
      .then(() => response);
  }).catch(() => null);

  event.waitUntil(networkPromise.then(() => {}));
  event.respondWith((async () => {
    const cache = await cachePromise;
    const hit = await cachedNavigation(cache, request);
    if (hit) return hit;
    const fresh = await networkPromise;
    return fresh || Response.error();
  })());
});

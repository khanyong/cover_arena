const CACHE = 'cover-arena-offline-v1'
self.addEventListener('install', event => {event.waitUntil(caches.open(CACHE).then(cache => cache.add('/cover-arena/offline.html')).then(() => self.skipWaiting()))})
self.addEventListener('activate', event => {event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('cover-arena-offline-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()))})
// Never cache sessions, API responses, competition state, votes or YouTube media.
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.mode !== 'navigate' || url.origin !== self.location.origin || !['/app','/app/'].includes(url.pathname)) return
  event.respondWith(fetch(event.request).catch(() => caches.match('/cover-arena/offline.html')))
})

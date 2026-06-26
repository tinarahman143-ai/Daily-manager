// service-worker.js - simple cache-first service worker for MVP
const CACHE_NAME = 'daily-manager-cache-v1';
const FILES = [ '/', '/index.html', '/styles.css', '/app.js', '/db.js' ];
self.addEventListener('install', ev=>{
  ev.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', ev=>{ ev.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', ev=>{
  ev.respondWith(caches.match(ev.request).then(r=>r || fetch(ev.request)));
});

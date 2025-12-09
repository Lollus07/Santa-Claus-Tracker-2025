self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('santa-tracker-v1').then((cache) => {
      return cache.addAll([
        '/app/index.html',
        '/app/css/style.css',
        '/app/js/app.js',
        '/app/js/script.js',
        '/app/icon-192.svg',
        '/app/icon-512.svg',
        '/index.html',
        '/js/script.js',
        '/js/time-manager.js',
        '/js/debug-mode.js'
      ]);
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});

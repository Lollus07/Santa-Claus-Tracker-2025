self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('santa-tracker-v2').then((cache) => {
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
        '/js/debug-mode.js',
        '/js/en.json',
        '/js/it.json',
        '/js/es.json',
        '/js/de.json',
        '/js/fr.json',
        '/js/zh.json',
        'https://cdn.tailwindcss.com',
        'https://fonts.googleapis.com/css2?family=Mountains+of+Christmas:wght@400;700&family=Merriweather:wght@400;700&display=swap'
      ]);
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== 'santa-tracker-v2') {
            return caches.delete(cacheName);
          }
        })
      );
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

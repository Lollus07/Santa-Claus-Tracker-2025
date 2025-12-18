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
        'https://fonts.googleapis.com/css2?family=Mountains+of+Christmas:wght@400;700&family=Merriweather:wght@400;700&display=swap'
      ]);
    })
  );
});

self.addEventListener('notificationclick', function(event) {
  console.log('[Service Worker] Notification click Received.');
  event.notification.close();

  const targetUrl = (event.notification.data && event.notification.data.url) ? event.notification.data.url : '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Check if there is already a window/tab open with the target URL
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        // Check if client url matches targetUrl (approximately)
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      // If not, open a new window
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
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
  // Bypass cache for time synchronization requests to avoid interference
  if (event.request.url.includes('worldtimeapi.org') ||
      event.request.url.includes('timeapi.io') ||
      event.request.url.includes('?t=')) {
    event.respondWith(
      fetch(event.request).catch((error) => {
         // Silently fail network requests without crashing the SW promise
         console.log('SW: Network fetch failed for ' + event.request.url);
         // Return a 503 Service Unavailable or similar to client
         return new Response('Network Error', { status: 503, statusText: 'Service Unavailable' });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      // If cache hit, return it. If not, fetch from network.
      // If network fails, return a basic error response or let it fail?
      // "Uncaught (in promise)" usually means the promise rejected.
      // We can catch it here too.
      return response || fetch(event.request).catch((error) => {
          // console.error('SW Fetch failed:', error);
          // throw error; // Re-throw if we want standard behavior, or suppress.
          // For now, let's just return a 404/503 response if offline to avoid the scary red error?
          // But that might break image loading error handling in the app.
          // Better to just let it fail but maybe log it.
          throw error;
      });
    })
  );
});

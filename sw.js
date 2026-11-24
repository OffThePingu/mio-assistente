// Service Worker webApp - Alberto Snidero (v9990)
self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(keys.map((k) => caches.delete(k)));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  // Sempre Network-first per garantire che i file aggiornati arrivino subito
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

// ========================================================
// GESTIONE WEB PUSH NOTIFICATIONS (W3C BACKGROUND PUSH)
// Compatibile al 100% con iOS Safari, Chrome Android, Firefox, macOS, Windows
// ========================================================

self.addEventListener('push', (event) => {
  let data = {
    title: 'webApp - Alberto Snidero',
    body: 'Nuovo aggiornamento disponibile',
    url: '/'
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      data = Object.assign(data, parsed);
    } catch (e) {
      data.body = event.data.text() || data.body;
    }
  }

  const title = data.title || 'webApp - Alberto Snidero';
  const bodyText = data.body || data.message || 'Nuova notifica disponibile.';
  const targetUrl = data.url || '/';

  // Opzioni base ultra-sicure: NO vibrate, NO actions (fanno fallire WebKit su iOS Safari)
  const safeOptions = {
    body: bodyText,
    icon: '/console_logo.jpg',
    badge: '/console_logo.jpg',
    tag: 'snd-notif-' + (data.timestamp || Date.now()),
    renotify: true,
    data: {
      url: targetUrl,
      timestamp: data.timestamp || Date.now()
    }
  };

  const showPromise = self.registration.showNotification(title, safeOptions)
    .catch((err) => {
      // Fallback minimale in caso di restrizioni estreme del sistema operativo
      return self.registration.showNotification(title, {
        body: bodyText
      });
    });

  event.waitUntil(showPromise);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url && 'focus' in client) {
          if ('navigate' in client && targetUrl !== '/') {
            client.navigate(targetUrl);
          }
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

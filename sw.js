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
  // Sempre Network-first
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

// ========================================================
// GESTIONE WEB PUSH NOTIFICATIONS (W3C BACKGROUND PUSH)
// ========================================================

self.addEventListener('push', (event) => {
  let data = {
    title: 'webApp - Alberto Snidero',
    body: 'Nuova notifica disponibile.',
    icon: '/console_logo.jpg',
    badge: '/console_logo.jpg',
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
  const options = {
    body: data.body || data.message || '',
    icon: data.icon || '/console_logo.jpg',
    badge: data.badge || '/console_logo.jpg',
    image: data.image || undefined,
    vibrate: [200, 100, 200, 100, 200],
    tag: 'snd-notif-' + (data.timestamp || Date.now()),
    renotify: true,
    data: {
      url: data.url || '/',
      timestamp: data.timestamp || Date.now()
    },
    actions: [
      { action: 'open', title: 'Apri App' },
      { action: 'dismiss', title: 'Chiudi' }
    ]
  };

  event.waitUntil(self.registration.showNotification(title, options));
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

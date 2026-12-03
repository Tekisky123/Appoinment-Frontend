const CACHE_NAME = 'zp-queue-cache-v3';
const OFFLINE_URL = '/offline.html';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/manifest.json',
  '/zp-logo.png',
  '/national-emblem.png',
  '/favicon.png',
  '/alert.mp3',
  '/icons/icon-192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => { });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => {
        return Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key);
            }
          })
        );
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => {
        return caches.match(request).then((cached) => cached || caches.match(OFFLINE_URL));
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
            }
          })
          .catch(() => { });
        return cachedResponse;
      }

      return fetch(request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseToCache));
          return networkResponse;
        })
        .catch(() => {
          if (request.destination === 'image') {
            return caches.match('/zp-logo.png');
          }
        });
    })
  );
});

// Handle Web Push notifications even when Chrome / mobile browser is closed
self.addEventListener('push', (event) => {
  let payload = {
    type: 'YOUR_TURN',
    title: 'जिल्हा परिषद नांदेड | आपला भेट क्रमांक आला आहे',
    body: 'कृपया मुख्य कार्यकारी अधिकारी (CEO) कार्यालयात यावे.',
    url: '/appointment/zp-ceo-nanded',
    tag: 'zp-turn-alert',
    requireInteraction: true,
    vibrate: [500, 200, 500, 200, 500, 200, 500]
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  const options = {
    body: payload.body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: payload.tag || `zp-alert-${payload.appointmentId || Date.now()}`,
    renotify: true,
    requireInteraction: payload.requireInteraction !== false,
    silent: false,
    vibrate: payload.vibrate || [500, 200, 500, 200, 500],
    data: {
      url: payload.url || '/appointment/zp-ceo-nanded',
      appointmentId: payload.appointmentId || '',
      type: payload.type || 'YOUR_TURN'
    },
    actions:
      payload.type === 'YOUR_TURN'
        ? [{ action: 'open-alert', title: 'Open & Stop Alert' }]
        : [{ action: 'open', title: 'View Status' }]
  };

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(payload.title, options),
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
        for (const client of clients) {
          client.postMessage({
            type: 'ZP_PUSH_RECEIVED',
            payload
          });
        }
      })
    ])
  );
});

// Focus or open the appointment pass page when notification is clicked
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/appointment/zp-ceo-nanded';
  const fullTargetUrl = new URL(targetUrl, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({
            type: 'ZP_NOTIFICATION_CLICKED',
            data: event.notification.data
          });
          if (client.url.includes('/appointment/')) {
            return client.focus();
          }
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(fullTargetUrl);
      }
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Handle incoming Web Push notifications (wakes phone / fires even when tab is closed or screen is off)
self.addEventListener('push', (event) => {
  let data = {
    title: 'जिल्हा परिषद नांदेड | आपला भेट क्रमांक आला आहे',
    body: 'आपली भेटीची वेळ आली आहे. कृपया सीईओ कार्यालयात यावे.',
    url: '/',
    tag: 'zp-turn-alert'
  };

  try {
    if (event.data) {
      const parsed = event.data.json();
      data = { ...data, ...parsed };
    }
  } catch {
    if (event.data) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: data.tag || 'zp-turn-alert',
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: [400, 150, 400, 150, 600],
    data: {
      url: data.url || '/',
      appointmentId: data.appointmentId
    }
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// Focus or open the citizen token screen when the user taps the notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

// StudySync service worker.
// Caches only this app's own same-origin static assets — never the backend API, and never
// anything carrying an Authorization header (the auth token must never land in a cache).
const CACHE_NAME = 'studysync-static-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

function isOwnStaticAsset(request, url) {
  if (request.method !== 'GET') return false;
  if (url.origin !== self.location.origin) return false;
  if (request.headers.has('Authorization')) return false;
  return true;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (!isOwnStaticAsset(request, url)) return; // backend API calls go straight to the network, untouched

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(
          () =>
            caches.match(request).then(
              (cached) =>
                cached ||
                new Response(
                  '<!doctype html><title>StudySync</title><body style="font-family:sans-serif;padding:2rem;text-align:center;color:#1c1a3a">StudySync needs a connection to load right now.</body>',
                  { headers: { 'Content-Type': 'text/html' } }
                )
            )
        )
    );
    return;
  }

  // Stale-while-revalidate for everything else same-origin (JS/CSS/images/fonts/icons).
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response.ok) cache.put(request, response.clone());
            return response;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    )
  );
});

self.addEventListener('push', (event) => {
  let payload = { title: 'StudySync', body: 'Time to study!', url: '/', tag: 'studysync' };
  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      payload.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: payload.tag,
      data: { url: payload.url },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  let target = '/';
  const rawUrl = event.notification.data && event.notification.data.url;
  if (typeof rawUrl === 'string' && rawUrl.startsWith('/') && !rawUrl.startsWith('//')) {
    target = rawUrl; // same-origin relative path only — never an arbitrary external URL
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const targetUrl = new URL(target, self.location.origin).href;
      for (const client of clients) {
        if (client.url === targetUrl && 'focus' in client) return client.focus();
      }
      for (const client of clients) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client) return client.navigate(targetUrl);
          return;
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});

const CACHE_NAME = 'pulseup-v2026.4';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './exercises_data.js',
  './favicon.svg',
  './favicon.ico'
];

// Runtime image cache — separate from core assets
const IMG_CACHE_NAME = 'pulseup-images-v1';
const IMG_CACHE_MAX_ENTRIES = 50;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && key !== IMG_CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Trim image cache to max entries (LRU-style: removes oldest)
async function trimImageCache() {
  const cache = await caches.open(IMG_CACHE_NAME);
  const keys = await cache.keys();
  if (keys.length > IMG_CACHE_MAX_ENTRIES) {
    const deleteCount = keys.length - IMG_CACHE_MAX_ENTRIES;
    for (let i = 0; i < deleteCount; i++) {
      await cache.delete(keys[i]);
    }
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Device-скрипты: network-first (свежие правки важнее), с офлайн-фолбэком
  if (url.pathname.endsWith('/device-core.js') ||
      url.pathname.endsWith('/device-panel.js') ||
      url.pathname.endsWith('/device-analytics.js')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Device API никогда не кэшируем
  if (url.pathname.startsWith('/device/')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Runtime caching for exercise images (assets/ directory)
  if (url.pathname.includes('/assets/') && /\.(jpg|jpeg|png|webp|svg)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(IMG_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;

        try {
          const networkResponse = await fetch(event.request);
          if (networkResponse && networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone());
            // Trim in background — don't block response
            trimImageCache();
          }
          return networkResponse;
        } catch (err) {
          // Offline — return nothing for images
          return new Response('', { status: 404 });
        }
      })
    );
    return;
  }

  // Stale-while-revalidate for core assets
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => cachedResponse);
      return cachedResponse || fetchPromise;
    })
  );
});

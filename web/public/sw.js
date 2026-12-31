const CACHE_NAME = "vibes-pwa-v3";
const PRECACHE_URLS = [
  "/manifest.json",
  "/apple-touch-icon.png",
  "/web-app-manifest-192x192.png",
  "/web-app-manifest-512x512.png",
  "/logo_homepage.png",
  "/offline", 
];

// 1. INSTALL: Only cache static assets (not the homepage!)
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.all(
        PRECACHE_URLS.map(async (url) => {
          try {
            await cache.add(url);
          } catch (error) {
            console.error("SW: Failed to cache", url, error);
          }
        })
      );
      // The offline page needs the styles and fonts of the deploy it came from.
      try {
        const html = await (await cache.match("/offline")).text();
        const assets = new Set(html.match(/\/_next\/static\/[^"'\\\s)]+\.(?:css|woff2)/g) || []);
        await Promise.all([...assets].map((url) => cache.add(url).catch(() => {})));
      } catch (error) {
        console.error("SW: Failed to cache offline styles", error);
      }
    })
  );
  self.skipWaiting();
});

// 2. ACTIVATE: Clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 3. FETCH: Network First for pages
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Strategy A: answer from the cache and refresh it in the background (logo, manifest, icons)
  if (
    url.origin === self.location.origin &&
    PRECACHE_URLS.includes(url.pathname) &&
    event.request.mode !== "navigate"
  ) {
    const refresh = fetch(event.request).then(async (response) => {
      if (response.ok) await (await caches.open(CACHE_NAME)).put(url.pathname, response.clone());
      return response;
    });
    event.waitUntil(refresh.catch(() => {}));
    event.respondWith(caches.match(url.pathname).then((cached) => cached || refresh));
    return;
  }

  // Styles and fonts: the network as usual, the saved copy when offline
  if (url.origin === self.location.origin && /^\/_next\/static\/.*\.(css|woff2)$/.test(url.pathname)) {
    event.respondWith(
      fetch(event.request).catch(async () => (await caches.match(url.pathname)) || Response.error())
    );
    return;
  }

  // Strategy B: Network First -> Fallback to /offline (For all HTML navigations)
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(async () => {
        // NETWORK FAILED? User is offline.
        const cache = await caches.open(CACHE_NAME);
        
        // Serve the specific Offline page, NOT the homepage
        const offlinePage = await cache.match("/offline"); 
        
        return offlinePage || Response.error();
      })
    );
  }
});
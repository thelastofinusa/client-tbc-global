const VERSION = "v4";
const CACHE_NAME = `tbcg-pwa-${VERSION}`; // Bump VERSION on every release
const API_CACHE_NAME = `tbcg-pwa-api-${VERSION}`;
const IMAGE_CACHE_NAME = `tbcg-pwa-images-${VERSION}`;
const META_CACHE_NAME = `tbcg-pwa-meta-${VERSION}`;
const CURRENT_CACHES = new Set([
  CACHE_NAME,
  API_CACHE_NAME,
  IMAGE_CACHE_NAME,
  META_CACHE_NAME,
]);

// Runtime API responses are served from cache only while fresh.
const API_MAX_AGE_MS = 5 * 60 * 1000;

const IS_LOCALHOST =
  self.location.hostname === "localhost" ||
  self.location.hostname === "127.0.0.1" ||
  self.location.hostname === "[::1]";

const STATIC_ASSETS = [
  "/",
  "/manifest.webmanifest",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

const CACHEABLE_PATHS = new Set([
  "/icons/favicon-32x32.png",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/icons/apple-touch-icon.png",
  "/home-01.JPG",
  "/home-02.jpg",
  "/about-01.jpg",
  "/about-02.jpg",
  "/opengraph.webp",
  "/manifest.webmanifest",
]);

function matchesPrefix(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isBypassedPath(pathname) {
  // Never cache Studio or auth/sensitive API routes. Public API routes are
  // handled separately with a short-lived runtime cache below.
  return (
    pathname.startsWith("/studio") ||
    matchesPrefix(pathname, "/api/auth") ||
    matchesPrefix(pathname, "/api/imagekit") ||
    matchesPrefix(pathname, "/api/email")
  );
}

function isApiRequest(pathname) {
  return pathname.startsWith("/api/");
}

async function cacheApiResponse(request, response) {
  if (!response.ok || response.status !== 200) return;
  const cache = await caches.open(API_CACHE_NAME);
  await cache.put(request, response.clone());
  const meta = await caches.open(META_CACHE_NAME);
  await meta.put(request.url, new Response(String(Date.now())));
}

async function handleApiRequest(request) {
  try {
    const response = await fetch(request);
    await cacheApiResponse(request, response);
    return response;
  } catch {
    const cache = await caches.open(API_CACHE_NAME);
    const cached = await cache.match(request);
    if (!cached) return Response.error();

    const meta = await caches.open(META_CACHE_NAME);
    const cachedAtResponse = await meta.match(request.url);
    const cachedAt = cachedAtResponse
      ? Number(await cachedAtResponse.text())
      : 0;
    if (!cachedAt || Date.now() - cachedAt > API_MAX_AGE_MS) {
      return new Response(
        JSON.stringify({ error: "Offline and cached data is out of date." }),
        {
          status: 504,
          headers: { "Content-Type": "application/json" },
        },
      );
    }
    return cached;
  }
}

async function handleSanityImage(request) {
  const cache = await caches.open(IMAGE_CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok || response.type === "opaque") {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    return Response.error();
  }
}

self.addEventListener("install", (event) => {
  if (IS_LOCALHOST) return;

  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        STATIC_ASSETS.map(async (asset) => {
          const response = await fetch(asset, { cache: "no-cache" });
          if (!response.ok) {
            throw new Error(`Failed to cache ${asset}: ${response.status}`);
          }
          await cache.put(asset, response);
        }),
      );
    }),
  );
  // Waits until the user clicks "Update" (via SKIP_WAITING message)
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  if (IS_LOCALHOST) {
    event.waitUntil(
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((key) => key.startsWith("tbcg-pwa-"))
              .map((key) => caches.delete(key)),
          ),
        )
        .then(() => self.registration.unregister()),
    );
    return;
  }

  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith("tbcg-pwa-") && !CURRENT_CACHES.has(key),
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (IS_LOCALHOST) return;
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Sanity CDN images are cached cross-origin, cache-first.
  if (url.hostname === "cdn.sanity.io") {
    event.respondWith(handleSanityImage(event.request));
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (isBypassedPath(url.pathname)) return;

  // Public API responses: network-first, with a short-lived runtime cache.
  if (isApiRequest(url.pathname)) {
    event.respondWith(handleApiRequest(event.request));
    return;
  }

  // Network-first for navigation/HTML so users get fresh pages when online
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request).then((res) => res || caches.match("/")),
        ),
    );
    return;
  }

  // Cache-first for static assets
  if (
    url.pathname.startsWith("/_next/static/") ||
    CACHEABLE_PATHS.has(url.pathname)
  ) {
    event.respondWith(
      caches.match(event.request).then(
        (cached) =>
          cached ||
          fetch(event.request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(event.request, copy));
            }
            return response;
          }),
      ),
    );
  }
});

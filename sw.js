// Service worker: makes the site open even without internet.
// Strategy: network first (so visitors always get the newest files),
// and the saved copy when the network is not available.
//
// When you add or rename files, add them to FILES_TO_SAVE and change CACHE_NAME.

const CACHE_NAME = "tg-v1";

const FILES_TO_SAVE = [
  "./",
  "index.html",
  "manifest.json",
  "css/fonts.css",
  "css/tokens.css",
  "css/base.css",
  "css/components.css",
  "css/home.css",
  "css/cart.css",
  "css/map.css",
  "css/christmas.css",
  "css/responsive.css",
  "vendor/leaflet/leaflet.css",
  "fonts/bricolage-grotesque-latin-wght-normal.woff2",
  "fonts/figtree-latin-wght-normal.woff2",
  "fonts/mountains-of-christmas-latin-700-normal.woff2",
  "js/app.js",
  "js/config.js",
  "js/data/products.js",
  "js/lib/availability.js",
  "js/lib/cart.js",
  "js/lib/dates.js",
  "js/lib/dom.js",
  "js/lib/format.js",
  "js/lib/maps.js",
  "js/lib/message.js",
  "js/lib/season.js",
  "js/lib/stored-data.js",
  "js/lib/validation.js",
  "js/services/geocoding.js",
  "js/services/legacy-storage.js",
  "js/services/storage.js",
  "js/ui/cart-view.js",
  "js/ui/christmas.js",
  "js/ui/counter.js",
  "js/ui/map-view.js",
  "js/ui/parallax.js",
  "js/ui/product-view.js",
  "js/ui/router.js",
  "js/ui/toast.js",
  "img/icon-192.png",
  "img/cupcake-banana.jpg",
  "img/cake-simple.jpg",
  "img/cake-complete.jpg",
  "img/cake-special.jpg",
  "img/christmas-filling.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_SAVE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  // Only our own files. Map tiles and address lookups always go to the network.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request, { cache: "no-cache" })
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((saved) => saved || (request.mode === "navigate" ? caches.match("index.html") : undefined)),
      ),
  );
});

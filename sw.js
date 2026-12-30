const CACHE = "atc-v1";
const FILES = [
  "./", "index.html", "manifest.webmanifest",
  "styles/fonts.css", "styles/logo-style.css", "styles/base.css", "styles/scene.css", "styles/panel.css",
  "javascript/logic.js", "javascript/settings.js", "javascript/sound.js", "javascript/cans.js",
  "javascript/board.js", "javascript/game.js", "javascript/drag.js", "javascript/panel.js",
  "javascript/menu.js", "javascript/main.js",
  "assets/fonts/bungee.woff2", "assets/fonts/outfit.woff2", "assets/fonts/oswald.woff2",
  "assets/fonts/share-tech-mono.woff2", "assets/fonts/josefin-sans.woff2",
  "assets/icons/icon-32x32.png", "assets/icons/icon-192x192.png", "assets/icons/icon-512x512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(event.request);
    const network = fetch(event.request)
      .then((response) => {
        if (response.ok || response.type === "opaque") cache.put(event.request, response.clone());
        return response;
      })
      .catch(() => cached);
    return cached || network;
  }));
});

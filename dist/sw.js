// Service worker: cache-first for Wikimedia Commons images so the quiz
// keeps working offline / on flaky connections after the first load.
// App shell and data JSONs always go to the network (they change on deploy).
const CACHE = "swan-art-images-v1";
const IMAGE_HOSTS = ["commons.wikimedia.org", "upload.wikimedia.org"];

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  const isImage = e.request.method === "GET" && IMAGE_HOSTS.some((h) => url.hostname.endsWith(h));
  if (!isImage) return; // network-first for everything else

  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      });
    })
  );
});

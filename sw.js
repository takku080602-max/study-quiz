// 一度開けば、圏外でも使えるようにする。つながるときは新しい版を取りに行き、3秒で届かなければ前の版を出す
const CACHE = "study-quiz";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "icon.png"]))); });
self.addEventListener("activate", e => e.waitUntil(clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(registration.scope)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request.url;
  const fresh = fetch(key, { cache: "no-cache" }).then(async res => {
    if (!res.ok) throw new Error(res.status);
    await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  const late = new Promise((_, no) => setTimeout(no, 3000));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(Promise.race([fresh, late]).catch(async () => (await caches.match(key)) || fresh));
});

// «المعيد» — عامل الخدمة: الشبكة أولًا، والنسخة المحفوظة عند انقطاع الاتصال.
const C = 'almueed-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  }).catch(async () => (await caches.match(r)) || (await caches.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' ? caches.match('./', { ignoreSearch: true }) : Response.error())));
});

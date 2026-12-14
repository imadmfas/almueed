// «المعيد» — عامل الخدمة: الشبكة أولًا، والنسخة المحفوظة عند انقطاع الاتصال.
// الخصوصية: لا يُحفظ إلا ما هو من نطاق المنصة نفسها وبطلب GET؛ طلبات الحسابات (Supabase) خارج النطاق فلا تُحفظ أبدًا،
// وتقدم الطالب يبقى في متصفحه (localStorage) لا في الذاكرة المؤقتة.
const C = 'almueed-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'assets/img/logo.svg', 'assets/img/icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== C) await caches.delete(k);   // حذف ذاكرة الإصدارات السابقة
  await self.clients.claim();
})()));
// عند حفظ نسخة جديدة من ملف له رقم إصدار (?v=) نحذف نسخه الأقدم، فلا تتضخم الذاكرة مع كل تحديث
async function put(req, res) {
  const c = await caches.open(C); const u = new URL(req.url);
  if (u.searchParams.has('v')) for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) await c.delete(k); }
  await c.put(req, res);
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok && res.type === 'basic') { const cp = res.clone(); e.waitUntil(put(r, cp)); }
    return res;
  }).catch(async () => (await caches.match(r)) || (await caches.match(r, { ignoreSearch: true }))
    || (r.mode === 'navigate' ? (await caches.match('./')) || (await caches.match('index.html')) : Response.error())));
});

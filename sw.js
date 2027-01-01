// XOKO Games: opens from the phone's memory when the internet is slow. New version always wins when it comes in time.
const C = 'xoko-1', WAIT = 900, PAGES = ['/', '/index.html'];
const tag = r => (r.headers.get('etag') || '').replace(/^W\//, '').replace(/"/g, '').replace(/-(gzip|br|zstd)$/, '');
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all(PAGES.map(p => fetch(p).then(r => r.ok && !r.redirected ? c.put(p, r) : 0).catch(() => 0))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || q.mode !== 'navigate' || !PAGES.includes(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(u.pathname); let late = false;
    const net = fetch(q).then(async r => {
      if (!r.ok || r.redirected || !(r.headers.get('content-type') || '').includes('text/html')) { if (old && r.status >= 500) throw new Error('server ' + r.status); return r; }
      await c.put(u.pathname, r.clone());
      if (late && old && tag(r) && tag(r) !== tag(old)) for (const w of await self.clients.matchAll({ type: 'window' })) w.postMessage({ x: 'newver' });
      return r;
    });
    if (!old) return net;
    const mem = () => { late = true; return old.clone(); };
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.catch(mem), new Promise(s => setTimeout(s, WAIT)).then(mem)]);
  })());
});

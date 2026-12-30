/* Furio: apertura veloce e notifiche */
const CACHE = 'furio-13', FILE = ['./', 'index.html', 'manifest.webmanifest', 'icona-180.png', 'icona-192.png', 'icona-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (x) {}
  if (typeof d.n === 'number' && self.navigator.setAppBadge) e.waitUntil((d.n ? self.navigator.setAppBadge(d.n) : self.navigator.clearAppBadge()).catch(() => {}));
  e.waitUntil(self.registration.showNotification(d.titolo || 'Furio', {
    body: d.testo || 'Apri Furio per vedere le scadenze.', tag: d.tag || 'furio', data: d.tag, icon: 'icona-192.png'
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const u = new URL(e.notification.data === 'previsione' ? './#previsione' : './#scadenze', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l =>
    l.length ? l[0].focus().then(c => c.navigate(u)).catch(() => self.clients.openWindow(u)) : self.clients.openWindow(u)));
});

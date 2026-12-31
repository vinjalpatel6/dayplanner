// DayPlanner offline support: keeps a copy of the app's own files so it opens without internet.
// It only ever touches this site's own files and never sees or stores planner data.
const CACHE = 'dayplanner-v10';
const FILES = ['./', './index.html', './styles.css?v=10', './planner.config.js?v=10', './app.js?v=10', './icon.svg', './manifest.webmanifest',
  './gift.html', './gift.css?v=10', './gift.js?v=10'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Network first (so updates arrive), falling back to the cache when offline. Same-origin GET only.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    // The owner's settings file is always checked for a newer copy, so edits reach everyone quickly.
    fetch(url.pathname.endsWith('/planner.config.js') ? new Request(e.request, { cache: 'no-cache' }) : e.request).then(res => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: false }).then(r => r || caches.match('./index.html')))
  );
});
// Tapping a reminder brings the planner to the front.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => new URL(c.url).origin === self.location.origin);
    return open ? open.focus() : self.clients.openWindow('./index.html');
  }));
});

/* Keeps the lessons a learner has opened. The page asks the network first, so a new version shows at once;
   files whose address carries a version (?v=…, or a pinned library) never change and come from the store. */
const STORE = 'mopd-v5';
const LIBRARIES = /^https:\/\/(?:cdn\.jsdelivr\.net\/pyodide\/v|fonts\.gstatic\.com\/)/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
const keep = async (request, answer) => { if (answer.ok || answer.type === 'opaque') { const box = await caches.open(STORE); await box.put(request, answer.clone()).catch(() => {}); } return answer; };
self.addEventListener('fetch', event => {
  const {request} = event, url = new URL(request.url);
  if (request.method !== 'GET') return;
  const own = url.origin === location.origin && url.pathname.includes('/v5/');
  if (own && url.searchParams.has('v') || LIBRARIES.test(request.url)) {
    event.respondWith(caches.match(request).then(hit => hit || fetch(request).then(answer => keep(request, answer))));
  } else if (request.mode === 'navigate' && url.pathname.endsWith('learning-science.html') || url.host === 'fonts.googleapis.com') {
    event.respondWith(fetch(request).then(answer => keep(request, answer)).catch(async problem => { const hit = await caches.match(request, {ignoreSearch: request.mode === 'navigate'}); if (hit) return hit; throw problem; }));
  }
});

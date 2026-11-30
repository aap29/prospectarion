/* MUSIC LIVE STUDIO 360° — funcionamento sem internet.
   Com internet: busca a versão mais nova e guarda uma cópia.
   Sem internet: abre a última cópia guardada.
   As gravações ficam no aparelho (IndexedDB) e nunca passam por aqui. */
var CACHE = 'mls360-v1-0-0';
var ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'lame.min.js', 'icone-192.png', 'icone-512.png', 'icone-maskable-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('mls360-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var u = new URL(e.request.url);
  if (u.origin !== self.location.origin || u.pathname.indexOf(new URL(self.registration.scope).pathname) !== 0) return;
  var chave = e.request.mode === 'navigate' ? new URL('index.html', self.registration.scope).href : e.request.url;
  e.respondWith(
    fetch(e.request.mode === 'navigate' ? new Request(e.request.url, {cache: 'no-cache', credentials: 'same-origin'}) : e.request).then(function (r) {
      if (r && r.ok && !r.redirected) { var copia = r.clone(); caches.open(CACHE).then(function (c) { c.put(chave, copia); }); }
      return r;
    }).catch(function () { return caches.match(chave).then(function (m) { return m || caches.match(e.request); }); })
  );
});

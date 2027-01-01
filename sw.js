/* BraCode service worker: newest files from the network, saved copy when offline */
var CACHE = 'bracode-app-v1';
var FILES = ['./', 'index.html', 'about.md', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('bracode-app-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  /* The sheet and the editing script are never touched */
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  var key = url.origin + url.pathname;
  var network = fetch(e.request.url, { cache: 'no-cache' }).then(function (res) {
    if (!res.ok) return res;
    var copy = res.clone();
    return caches.open(CACHE).then(function (c) { return c.put(key, copy); }).then(function () { return res; });
  });
  e.waitUntil(network.catch(function () {}));

  e.respondWith(caches.match(key).then(function (saved) {
    if (!saved) return network;
    /* On a slow connection do not wait more than 3 seconds */
    return new Promise(function (resolve) {
      var timer = setTimeout(function () { resolve(saved.clone()); }, 3000);
      network.then(function (res) { clearTimeout(timer); resolve(res.ok ? res : saved.clone()); },
                   function () { clearTimeout(timer); resolve(saved.clone()); });
    });
  }));
});

// Guarda la app completa en el teléfono para abrirla sin internet.
// Al publicar cambios, sube el número de VERSION.
const VERSION = 'barra-2';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'fonts/archivo.woff2', 'icons/icono-180.png', 'icons/icono-192.png', 'icons/icono-512.png',
  ...['config', 'nativo', 'figura', 'datos', 'plan', 'retos', 'almacen', 'nube', 'app'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('barra-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./'))); });

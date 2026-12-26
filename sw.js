// Cambiar VERSION al publicar archivos nuevos que deban sustituir a los cacheados.
const VERSION = 'urraca-v3';
const BASE = ['./', './index.html', './estilos.css', './manifest.webmanifest', './icono.svg',
  ...['main', 'motor', 'escenas', 'retratos', 'mapa', 'audio', 'animaciones'].map(n => `./js/${n}.js`),
  ...['ciudades', 'banda', 'textos', 'ilustradas'].map(n => `./js/datos/${n}.js`)];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => Promise.allSettled(BASE.map(u => c.add(new Request(u, { cache: 'reload' })))))
    .then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('urraca-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const propio = url.origin === location.origin;
  const fuente = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!propio && !fuente) return;
  const guardar = async res => {
    if (res.ok || res.type === 'opaque') await (await caches.open(VERSION)).put(req, res.clone());
    return res;
  };
  const enCache = () => caches.match(req, { ignoreVary: true });
  if (fuente || /\.(png|jpe?g|webp|svg)$/.test(url.pathname)) {
    e.respondWith(enCache().then(r => r || fetch(req).then(guardar)));
  } else {
    e.respondWith(fetch(req).then(guardar).catch(async () =>
      (await enCache()) || (req.mode === 'navigate' && await caches.match('./index.html')) || Response.error()));
  }
});

/* Sin internet: guarda el juego en el celular. Con internet siempre se usa la versión más nueva. */
const V = 'buscaminas-2026-12-30.1', BASE = ['./', 'index.html', 'luces.js', 'explosion.js', 'compartir.js', 'reto.js', 'mundos.js', 'menu.js', 'vibra.js',
  ...['ballena.webp', 'barco.webp', 'barco_n.png', 'delfin.webp', 'fondo_bahia.png', 'fondo_sol0.png', 'fondo_sol1.png', 'fondo_tormenta.png', 'fondo_volcan.png', 'galeon.webp', 'galeon_n.png', 'kraken.webp', 'kraken_n.webp', 'mina_1.png', 'mina_2.png', 'mina_3.png', 'mina_sol.png', 'pato.webp', 'pato_n.png', 'remolcador.webp', 'remolcador_n.png', 'tentaculo.webp'].map(f => 'img/' + f)];
const EXTRA = ['config.js', 'records.js', 'manifest.webmanifest', 'icono.png']; // solo existen en el juego público
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(async c => { await c.addAll(BASE.map(u => new Request(u, { cache: 'reload' }))); await Promise.allSettled(EXTRA.map(u => c.add(u))) })) });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('buscaminas-') && k !== V) await caches.delete(k); await self.clients.claim() })()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (q.method !== 'GET' || u.origin !== location.origin && !font) return; // los récords nunca se guardan aquí
  e.respondWith((async () => {
    const c = await caches.open(V), old = await c.match(q, { ignoreSearch: !font });
    if (font && old) return old;
    const net = fetch(q).then(r => { if (r.ok) c.put(q, r.clone()); return r });
    if (!old) return net;
    net.catch(() => {});
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(r, 3000, old))]); // señal muy lenta: usa lo guardado
  })());
});

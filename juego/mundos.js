/* Mundos y niveles.
   n columnas, m filas, b minas, art escenario, p fuerza de la explosión.
   key y best identifican los récords guardados: no cambiarlas.
   Novedades: sonar y rayo y canon (usos), nie (bancos de niebla), vuelve (ms entre nieblas nuevas),
   ten (tentáculos), cada (ms entre movimientos), patos (por rescatar), marea (ms para ganar), fases (etapas del jefe) */
{
const M = [
  { art: 'sol', name: 'Amanecer', sub: 'Para aprender', p: .3, win: '¡Qué bien lo hiciste!', L: [
    { n: 6, m: 6, b: 5, name: 'Amanecer feliz', key: '6x6-5', best: 'bm-best-6x6-5' },
    { n: 6, m: 7, b: 7, name: 'Flores de playa' },
    { n: 7, m: 7, b: 8, name: 'Arcoíris' },
    { n: 7, m: 8, b: 10, name: 'Sol de mañana' },
    { n: 8, m: 8, b: 11, name: 'Patitos perdidos', patos: 3, jefe: 1, win: '¡Rescataste a los patitos!', d: 'Hay 3 patitos escondidos bajo las casillas. Encuéntralos sin tocar minas.' }] },
  { art: '1', name: 'Bahía', sub: 'Usa el sonar', p: 1, win: '¡Mar despejado!', L: [
    { n: 8, m: 8, b: 10, name: 'Bahía tranquila', key: '8x8-10', best: 'bm-best-8' },
    { n: 8, m: 9, b: 12, sonar: 1, name: 'Primer sonar', d: 'Toca Sonar y luego una casilla: revisa 3 por 3 sin riesgo.' },
    { n: 9, m: 9, b: 14, sonar: 1, name: 'Arrecife', d: 'Más minas y un solo sonar.' },
    { n: 8, m: 11, b: 16, sonar: 1, name: 'Canal angosto', d: 'Tablero largo y un solo sonar.' },
    { n: 9, m: 10, b: 16, sonar: 2, marea: 240000, jefe: 1, name: 'Marea alta', win: '¡Le ganaste a la marea!', d: 'El agua sube. Despeja el tablero antes de 4 minutos.' }] },
  { art: '2', name: 'Tormenta', sub: 'Entre la niebla', p: 2, win: '¡Venciste la tormenta!', L: [
    { n: 9, m: 11, b: 16, name: 'La tormenta', key: '9x11-16', best: 'bm-best-9x11-16' },
    { n: 9, m: 11, b: 17, nie: 2, rayo: 2, name: 'Niebla', d: 'La niebla tapa números. Los relámpagos los muestran un momento y el botón Rayo quita un banco.' },
    { n: 9, m: 12, b: 19, nie: 3, rayo: 2, name: 'Mar picado', d: 'Tres bancos de niebla y dos rayos.' },
    { n: 10, m: 11, b: 20, nie: 4, rayo: 2, name: 'Noche cerrada', d: 'Cuatro bancos de niebla y dos rayos.' },
    { n: 10, m: 12, b: 22, nie: 3, rayo: 3, vuelve: 25000, jefe: 1, name: 'El ojo de la tormenta', win: '¡Saliste del ojo de la tormenta!', d: 'Cada 25 segundos entra otro banco de niebla.' }] },
  { art: '3', name: 'Kraken', sub: 'Vence al monstruo', p: 3, win: '¡El kraken retrocede!', L: [
    { n: 10, m: 12, b: 22, name: 'La furia del kraken', key: '10x12-22', best: 'bm-best-10x12-22', win: '¡Derrotaste al kraken!' },
    { n: 10, m: 12, b: 22, ten: 1, cada: 14000, canon: 2, name: 'Primer tentáculo', d: 'Un tentáculo tapa casillas y se mueve. El botón Cañón lo espanta 20 segundos.' },
    { n: 10, m: 12, b: 23, ten: 2, cada: 13000, canon: 2, name: 'El abrazo', d: 'Dos tentáculos a la vez y dos cañones.' },
    { n: 10, m: 12, b: 24, ten: 3, cada: 11000, canon: 2, name: 'Aguas negras', d: 'Tres tentáculos más rápidos.' },
    { n: 10, m: 12, b: 22, ten: 2, cada: 12000, canon: 3, jefe: 1, name: 'La batalla final', win: '¡Venciste al kraken!', d: 'Tres etapas seguidas. Si tocas una mina, repites solo esa etapa.',
      fases: [{ n: 8, m: 8, b: 10, ten: 1 }, { n: 9, m: 10, b: 15, ten: 1 }, { n: 10, m: 12, b: 22, ten: 2 }] }] }];

const NIV = [];
M.forEach((w, k) => w.L.forEach(x => { const i = NIV.length + 1, f = x.fases || [x], c = f.reduce((a, y) => a + y.b * 4.5 + y.n * y.m * .25, 0);
  NIV.push({ art: w.art, p: w.p, win: w.win, key: 'mar-' + i, best: 'bm-best-mar-' + i, ...x, mundo: k, num: i, t3: Math.round(c / 5) * 5e3, t2: Math.round(c / 5) * 1e4 }) }));

const get = k => { try { return localStorage.getItem(k) } catch { return null } }, set = (k, v) => { try { localStorage.setItem(k, v) } catch {} };
const mejor = i => +get(NIV[i - 1]?.best) || 0;
const est = i => { const t = mejor(i), L = NIV[i - 1]; return !t ? 0 : t <= L.t3 ? 3 : t <= L.t2 ? 2 : 1 };
const hechos = w => NIV.filter(x => x.mundo === w && mejor(x.num)).length;
window.Mundos = {
  M, NIV, mejor, est, hechos,
  todo: v => v === undefined ? true : // por ahora todo abierto; para que se abran al ganar: get('bm-todo') === '1'
     set('bm-todo', v ? '1' : '0'),
  mundo(w) { return !w || this.todo() || hechos(w - 1) >= 3 || hechos(w) > 0 },
  abierto(i) { const L = NIV[i - 1]; return !!mejor(i) || this.todo() || this.mundo(L.mundo) && ((i - 1) % 5 === 0 || !!mejor(i - 1)) },
  siguiente() { return NIV.find(x => !mejor(x.num) && this.abierto(x.num))?.num || 1 },
  estrellas: (w = -1) => NIV.reduce((a, x) => a + (w < 0 || x.mundo === w ? est(x.num) : 0), 0),
  tut: v => v ? set('bm-tut', '1') : get('bm-tut') === '1' || NIV.some(x => mejor(x.num))
};

/* ---------- Escenas animadas de los menús, en pixel art a baja resolución ---------- */
/* h: héroe [hoja, ancho, alto, columnas]; o: acompañante; ho y oo: posición x del centro en el fondo; hd y od: cuánto se hunde */
const ESC = {
  sol: { f: 'fondo_sol0.png', mar: 131, cx: 210, h: ['pato', 60, 64, 4], hx: 200, hd: 8, o: ['ballena', 82, 58, 4], ox: 258, od: 5, luz: 200, sea: ['#8fe3dc', '#4fa9b8', '#fffbe0'] },
  1: { f: 'fondo_bahia.png', mar: 138, cx: 300, h: ['remolcador', 104, 88, 4], hx: 300, hd: 10, o: ['delfin', 96, 64, 4], ox: 235, salta: 1, od: 0, luz: 335, sea: ['#1ba0cc', '#075673', '#effdff'] },
  2: { f: 'fondo_tormenta.png', mar: 150, cx: 205, h: ['galeon', 160, 140, 4], hx: 205, hd: 10, luz: 200, sea: ['#2b3488', '#10123a', '#d5daff'], rayo: 1 },
  3: { f: 'fondo_volcan.png', mar: 139, cx: 170, h: ['barco', 160, 96, 4], hx: 130, hd: 10, o: ['kraken', 256, 200, 5], ox: 205, od: 22, atras: 1, luz: 95, sea: ['#5c1424', '#14040b', '#ffb070'] }
};
const mem = {}, img = n => mem[n] ??= (async () => { const b = await (await fetch('img/' + n)).blob(), i = new Image(), u = URL.createObjectURL(b); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = u }); URL.revokeObjectURL(u); return i })().catch(e => { delete mem[n]; throw e });
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, vivas = new Set();
async function escena(c, art, o = {}) {
  const e = ESC[art]; let im; try { im = await Promise.all([img(e.f), img(e.h[0] + '.webp'), e.o && img(e.o[0] + '.webp')]) } catch (x) { console.warn('Escena:', x); return }
  const s = { c, e, im, o, x: c.getContext('2d') }; for (const v of vivas) if (v.c === c) vivas.delete(v); vivas.add(s); pinta(s, 0);
}
function pinta(s, T) {
  const { c, e, im, o, x } = s, r = c.getBoundingClientRect(); if (!r.width || r.bottom < -50 || r.top > innerHeight + 50) return;
  const alto = o.alto || 150, k = r.height / alto, W = Math.round(r.width / k), H = alto; if (c.width !== W || c.height !== H) { c.width = W; c.height = H } x.imageSmoothingEnabled = false;
  const mar = Math.round(H * (o.mar || .8)), ax = Math.round(Math.min(0, Math.max(W - 400, W / 2 - e.cx))), ay = mar - e.mar, fr = Math.floor(T * 7), zoom = W > 400 ? W / 400 : 1;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const top = mar - e.mar * zoom; if (top > 0) { x.save(); x.scale(1, -1); x.drawImage(im[0], 0, 0, 400, 172, zoom > 1 ? 0 : ax, -top, 400 * zoom, 172 * zoom); x.restore() } // cielo en espejo si falta altura
  x.drawImage(im[0], 0, 0, 400, 172, zoom > 1 ? 0 : ax, zoom > 1 ? mar - e.mar * zoom : ay, 400 * zoom, 172 * zoom);
  const dx = zoom > 1 ? W / 2 - e.cx : ax, cel = (i, [, w, h, n], f, cx, y) => x.drawImage(i, f % n * w, (f / n | 0) * h, w, h, Math.round(cx + dx - w / 2), Math.round(y), w, h);
  const bob = Math.round(Math.sin(T * 1.7) * 1.6), ob = Math.round(Math.sin(T * 1.3 + 2) * 1.6);
  const otro = () => { if (!e.o) return; let y = mar + e.od - e.o[2] + ob, f = e.o[0] === 'kraken' ? [0, 1, 2, 3, 4, 3, 2, 1][fr % 8] : e.o[0] === 'ballena' ? fr % 12 : 0, cx = e.ox;
    if (e.salta) { const u = T % 6 / 1.4; if (u > 1) return; y = mar - Math.sin(u * Math.PI) * 62 - 4; cx += u * 40 - 40; f = Math.min(3, u * 4 | 0); x.save(); x.beginPath(); x.rect(0, 0, W, mar); x.clip(); cel(im[2], e.o, f, cx, y); x.restore(); return }
    cel(im[2], e.o, f, cx, y) };
  if (e.atras) otro();
  if (e.rayo && T % 5 < .14) { x.fillStyle = '#dfe2ff99'; x.fillRect(0, 0, W, mar) }
  cel(im[1], e.h, fr % 8, e.hx, mar + e.hd - e.h[2] + bob); if (!e.atras) otro();
  /* agua como en la partida: refleja la escena por filas, se oscurece al fondo y brilla bajo la luz */
  const A = H - mar, [c1, c2, br] = e.sea, lx = e.luz * zoom + (zoom > 1 ? 0 : ax);
  for (let q = 0; q < A; q++) {
    const d = q / A, y = mar + q, v = Math.max(0, mar - 2 - Math.round(q * .92)), dx2 = Math.round(Math.sin(q * .55 / (1 + d * 1.6) - T * 2.4) * (1 + d * 4) + Math.sin(q * .19 + T * 1.3) * d * 3);
    x.globalAlpha = 1; x.drawImage(c, 0, v, W, 1, 0, y, W, 1); if (dx2) x.drawImage(c, 0, v, W, 1, dx2, y, W, 1);
    x.globalAlpha = .3 + d * .3; x.fillStyle = c1; x.fillRect(0, y, W, 1); x.globalAlpha = d * d * .75; x.fillStyle = c2; x.fillRect(0, y, W, 1);
  }
  x.fillStyle = br;
  for (let q = 3; q < A; q += q < 24 ? 2 : 3) { const d = q / A, w = 9 + d * W * .3; // camino de luz
    for (let k = 0; k < 5; k++) { const n = Math.sin(q * 12.9 + k * 78.2) * 43758.5, u = n - Math.floor(n), p = Math.sin(T * (1.6 + u * 2) + u * 40); if (p < .25) continue; x.globalAlpha = p * (.85 - d * .55); x.fillRect(Math.round(lx + (u * 2 - 1) * w), mar + q, 2 + (u * 5 + d * 5 | 0), 1) }
    const n = Math.sin(q * 41.3) * 9871.7, u = n - Math.floor(n), p = Math.sin(T * 1.1 + u * 30); if (p > .5) { x.globalAlpha = (p - .5) * .8; x.fillRect(Math.round((u * W + T * 3) % W), mar + q, 4 + d * 8 | 0, 1) } }
  for (let i = 0; i < W; i += 2) { const y = mar + Math.round(Math.sin(i * .09 + T * 1.6) * 1.2 + Math.sin(i * .04 - T) * 1); x.globalAlpha = .85; x.fillRect(i, y, 2, 1); x.globalAlpha = .3; x.fillRect(i, y + 2, 2, 1) }
  x.globalAlpha = 1;
}
let id = 0, ult = 0;
function bucle(t) { id = requestAnimationFrame(bucle); if (t - ult < 48 || document.hidden) return; ult = t; for (const s of vivas) s.c.isConnected ? pinta(s, t / 1000) : vivas.delete(s) }
Object.assign(window.Mundos, { escena, anima(v) { cancelAnimationFrame(id); id = 0; if (v && !calm) id = requestAnimationFrame(bucle) }, repinta() { for (const s of vivas) pinta(s, 0) } });
}

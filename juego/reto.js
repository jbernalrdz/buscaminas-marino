/* Reto diario: el mismo tablero para todos en cada fecha, siempre con solución por lógica (sin adivinar).
   No cambiar la generación: cambiaría el tablero de los retos ya publicados. */
{
const DIAS = [ // de domingo a sábado: lunes fácil y sube hasta el domingo; n columnas, m filas, b minas, art escenario
  { n: 10, m: 12, b: 24, art: '3', p: 3 }, { n: 7, m: 8, b: 9, art: 'sol', p: .3 }, { n: 8, m: 9, b: 12, art: 'sol', p: .3 }, { n: 8, m: 10, b: 14, art: '1', p: 1 },
  { n: 9, m: 10, b: 16, art: '1', p: 1 }, { n: 9, m: 11, b: 18, art: '2', p: 2 }, { n: 10, m: 11, b: 21, art: '2', p: 2 }].map(x => ({ ...x, win: '¡Reto superado!' }));
const rnd = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const vec = (n, m) => Array.from({ length: n * m }, (_, i) => { const r = i / n | 0, c = i % n, a = []; for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if ((y !== r || x !== c) && y >= 0 && x >= 0 && y < m && x < n) a.push(y * n + x); return a });

/* ¿Se resuelve solo con lógica desde la casilla inicial? */
function facil(V, mines, start, total) {
  const M = new Set(mines), num = V.map(a => a.filter(j => M.has(j)).length), open = new Set(), flag = new Set();
  const abre = i => { const q = [i]; while (q.length) { const k = q.pop(); if (open.has(k)) continue; open.add(k); if (!num[k]) q.push(...V[k]) } };
  abre(start);
  for (;;) {
    if (open.size === V.length - total) return true;
    let go = false; const R = [];
    for (const i of open) { const a = V[i].filter(j => !open.has(j) && !flag.has(j)); if (!a.length) continue; const k = num[i] - V[i].filter(j => flag.has(j)).length;
      if (!k) { a.forEach(abre); go = true; break } if (k === a.length) { a.forEach(j => flag.add(j)); go = true; break } R.push([a, k]) }
    if (go) continue;
    /* comparar dos números vecinos */
    out: for (const [a, k] of R) for (const [b, q] of R) { if (a === b) continue; const s = b.filter(j => !a.includes(j)); if (!s.length) continue; const both = b.length - s.length; if (!both) continue;
      if (q - k === s.length) { s.forEach(j => flag.add(j)); go = true; break out }
      if (both === a.length && q === k) { s.forEach(abre); go = true; break out } }
    if (go) continue;
    if (flag.size === total) { V.forEach((_, i) => flag.has(i) || abre(i)); continue }
    return false;
  }
}
const mem = {};
function tablero(d) {
  if (mem[d]) return mem[d];
  const L = DIAS[(d + 4) % 7], V = vec(L.n, L.m), T = L.n * L.m, r = rnd(d * 7919 + 13); let best = null;
  for (let k = 0; k < 4000; k++) {
    const x = 1 + (r() * (L.n - 2) | 0), y = 2 + (r() * (L.m - 4) | 0), s = y * L.n + x, no = new Set([s, ...V[s]]), p = []; for (let i = 0; i < T; i++) if (!no.has(i)) p.push(i);
    for (let i = p.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]] }
    const mines = p.slice(0, L.b); best = { ...L, d, start: s, mines, k }; if (facil(V, mines, s, L.b)) return mem[d] = { ...best, ok: true };
  }
  return mem[d] = best;
}

/* Fechas: cada quien usa el día de su propio reloj */
const hoy = () => { const t = new Date(); return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5 };
const iso = d => new Date(d * 864e5).toISOString().slice(0, 10);
const texto = (d, o = { day: 'numeric', month: 'long' }) => new Date(d * 864e5).toLocaleDateString('es-MX', { ...o, timeZone: 'UTC' });

/* Avance guardado en este dispositivo */
const get = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
let dia = null, rac = null;
const racha = () => rac ??= (r => ({ dias: Array.isArray(r?.dias) ? r.dias.filter(Number.isInteger) : [], n: +r?.n || 0, max: +r?.max || 0 }))(get('bm-racha'));
window.Reto = {
  tablero, facil, vec, hoy, iso, texto, CASTIGO: 20000,
  dia(d) { if (dia?.d !== d) { const g = get('bm-dia'); dia = g?.d === d ? { d, ms: +g.ms || 0, tries: +g.tries || 0, won: !!g.won, saved: !!g.saved, id: g.id || '', n: g.n || '' } : { d, ms: 0, tries: 0, won: false, saved: false, id: '', n: '' } } return dia },
  guarda(x) { Object.assign(dia, x); set('bm-dia', dia) },
  /* racha vigente: cuenta si jugaste hoy o ayer */
  racha() { const r = racha(), u = r.dias.at(-1); return u >= hoy() - 1 ? r.n : 0 },
  max: () => racha().max,
  gana(d) { const r = racha(); if (r.dias.includes(d)) return r.n; r.n = r.dias.at(-1) === d - 1 ? r.n + 1 : 1; r.max = Math.max(r.max, r.n); r.dias = [...r.dias, d].slice(-60); set('bm-racha', r); return r.n },
  semana() { const h = hoy(), r = racha(); return Array.from({ length: 7 }, (_, i) => { const d = h - 6 + i; return { d, si: r.dias.includes(d), hoy: d === h, l: texto(d, { weekday: 'narrow' }).toUpperCase() } }) }
};
}

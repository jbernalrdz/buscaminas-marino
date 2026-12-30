/* Compartir: tarjeta de 1080 × 1350 con el escenario, el tiempo y las iniciales */
{
const WEB = 'https://buscaminas-marino.netlify.app/', W = 1080, H = 1350, TAU = Math.PI * 2;
/* mar y luz: fila del agua y punto de luz del fondo; h: héroe [hoja, ancho, alto, columnas, cuadro, escala, x]; o: acompañante, con y desde el agua */
const ART = {
  sol: { f: 'fondo_sol0.png', mar: 131, luz: [200, 72], ray: '#fff6c0', pan: '#5a3590', pan2: '#7a4fb5', h: ['pato.webp', 60, 64, 4, 12, 8, 560], o: ['ballena.webp', 82, 58, 4, 9, 4, 890, 26], arco: 1, frase: '¡Qué bien lo hice!' },
  1: { f: 'fondo_bahia.png', mar: 138, luz: [335, 46], x: 292, ray: '#fff4c8', pan: '#06455d', pan2: '#0b7fa6', h: ['remolcador.webp', 104, 88, 4, 5, 6, 500], o: ['delfin.webp', 96, 64, 4, 1, 3, 860, -190], frase: '¡Mar despejado!' },
  2: { f: 'fondo_tormenta.png', mar: 150, luz: [200, 41], ray: '#c9ceff', pan: '#10123a', pan2: '#3a47a8', h: ['galeon.webp', 160, 140, 4, 11, 4.4, 590], o: ['kraken.webp', 256, 200, 5, 2, 4, 400, 40, 1], rayo: 1, frase: '¡Vencí la tormenta!' },
  3: { f: 'fondo_volcan.png', mar: 139, luz: [95, 55], x: 150, ray: '#ff9a4a', pan: '#2a0610', pan2: '#8a1a1c', h: ['barco.webp', 160, 96, 4, 11, 4, 380], o: ['kraken.webp', 256, 200, 5, 19, 3.7, 730, 40], frase: '¡Derroté al kraken!' }
};
const mem = {}, load = n => mem[n] ??= (async () => { const b = await (await fetch('img/' + n)).blob(), i = new Image(), u = URL.createObjectURL(b); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = u }); URL.revokeObjectURL(u); return i })().catch(e => { delete mem[n]; throw e });
const pad = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; f(x, c); return c };
const time = ms => { const d = Math.floor(ms / 100); return (d / 600 | 0) + ':' + String((d % 600) / 10 | 0).padStart(2, '0') + '.' + d % 10 };
const $ = i => document.getElementById(i);
let last = null, job = null, n = 0;

async function card(r) {
  const id = ++n, a = ART[r.art], [bg, he, ot] = await Promise.all([load(a.f), load(a.h[0]), load(a.o[0])]);
  try { await Promise.all(['400 80px "Lilita One"', '800 40px Nunito'].map(f => document.fonts.load(f))) } catch {}
  if (id !== n) return null;
  const k = 5, sea = 716, cx = a.x ?? 200, ox = W / 2 - cx * k, oy = sea - a.mar * k, lx = ox + a.luz[0] * k, ly = oy + a.luz[1] * k;
  const cel = (x, im, [, w, h, c, f, s, px], y) => x.drawImage(im, f % c * w, (f / c | 0) * h, w, h, Math.round(px - w * s / 2), Math.round(y), w * s, h * s);
  /* escena sin agua, para poder reflejarla */
  const sc = pad(W, sea + 60, x => {
    x.drawImage(bg, ox, oy, 400 * k, 172 * k); if (oy > 0) x.drawImage(bg, 0, 0, 400, 1, ox, 0, 400 * k, oy + 1);
    if (a.arco) ['#c3a0ff', '#80c6ff', '#8de89e', '#fff080', '#ffb86a', '#ff8094'].forEach((c, i) => { x.globalAlpha = .75; x.strokeStyle = c; x.lineWidth = 16; x.beginPath(); x.arc(W / 2, oy + 104 * k, 425 + i * 15, Math.PI, TAU); x.stroke() });
    x.globalAlpha = 1; x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) { const q = i * TAU / 16 + .1, g = x.createRadialGradient(lx, ly, 40, lx, ly, 1000); g.addColorStop(0, a.ray + '66'); g.addColorStop(1, a.ray + '00'); x.fillStyle = g; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + Math.cos(q - .07) * 1300, ly + Math.sin(q - .07) * 1300); x.lineTo(lx + Math.cos(q + .07) * 1300, ly + Math.sin(q + .07) * 1300); x.fill() }
    x.globalCompositeOperation = 'source-over';
    const oyy = sea + a.o[7] - a.o[2] * a.o[5];
    if (a.o[8]) { const s = pad(W, sea + 60, y => { cel(y, ot, a.o, oyy); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#0b0a2c'; y.fillRect(0, 0, W, sea + 60) }); x.globalAlpha = .82; x.drawImage(s, 0, 0); x.globalAlpha = 1 }
    else { x.shadowColor = a.ray; x.shadowBlur = 26; cel(x, ot, a.o, oyy); x.shadowBlur = 0 }
    if (a.rayo) { let px = 880, py = 0; const p = [[px, py]]; while (py < sea - 40) { py += 26 + Math.random() * 34; px += (Math.random() - .5) * 92; p.push([px, py]) } for (const [w, c] of [[34, '#b9b6ff44'], [16, '#d8d6ff99'], [6, '#ffffff']]) { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); p.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); x.stroke() } }
    x.shadowColor = '#000a'; x.shadowBlur = 34; cel(x, he, a.h, sea + 34 - a.h[2] * a.h[5]); x.shadowBlur = 0;
  });
  const c = pad(W, H, x => {
    x.fillStyle = a.pan; x.fillRect(0, 0, W, H); x.drawImage(sc, 0, 0, W, sea, 0, 0, W, sea);
    /* reflejo en el agua, por franjas */
    for (let y = 0; y < 150; y += 5) { const d = y / 150, s = Math.sin(y * .33) * (4 + d * 22) + Math.sin(y * .9) * 5; x.globalAlpha = 1; x.drawImage(sc, 0, Math.max(0, sea - 5 - y * 1.9), W, 5, Math.round(s / 5) * 5, sea + y, W, 5); x.globalAlpha = .3 * (1 - d); x.fillStyle = a.pan2; x.fillRect(0, sea + y, W, 5); x.globalAlpha = d; x.fillStyle = a.pan; x.fillRect(0, sea + y, W, 5) }
    x.globalAlpha = .85; x.fillStyle = '#fff'; for (let i = 0; i < 1080; i += 5) x.fillRect(i, sea + Math.round(Math.sin(i * .021) * 1.6) * 5, 5, 5); x.globalAlpha = 1;
    let g = x.createLinearGradient(0, 780, 0, H); g.addColorStop(0, a.pan + '00'); g.addColorStop(.15, a.pan); g.addColorStop(1, a.pan); x.fillStyle = g; x.fillRect(0, 780, W, H - 780);
    g = x.createRadialGradient(W / 2, 1000, 0, W / 2, 1000, 620); g.addColorStop(0, a.pan2 + 'cc'); g.addColorStop(.45, a.pan2 + '55'); g.addColorStop(1, a.pan2 + '00'); x.save(); x.translate(0, 1030); x.scale(1, .42); x.translate(0, -1000); x.fillStyle = g; x.fillRect(0, 380, W, 1240); x.restore();
    g = x.createLinearGradient(0, 0, 0, 230); g.addColorStop(0, '#0008'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, W, 230);
    const t = (s, px, y, size, col, o = {}) => { const f = z => o.b ? `800 ${z}px Nunito,sans-serif` : `400 ${z}px "Lilita One",Nunito,sans-serif`; x.font = f(size); while (x.measureText(s).width > (o.mw || 980) && size > 24) x.font = f(size -= 2); x.textAlign = o.al || 'center'; x.lineJoin = 'round'; if (o.lw !== 0) { x.strokeStyle = o.o || a.pan; x.lineWidth = o.lw || 16; x.strokeText(s, px, y + (o.dy ?? 5)); x.strokeText(s, px, y) } x.fillStyle = col; x.fillText(s, px, y) };
    t('Buscaminas marino', W / 2, 98, 84, '#fff');
    t(a.frase, W / 2, 880, 78, '#ffd23c');
    x.shadowColor = a.ray; x.shadowBlur = 40; t(time(r.ms), W / 2, 1062, 210, '#fff', { lw: 22, dy: 9 }); x.shadowBlur = 0;
    /* nivel y lugar en el ranking */
    const L = r.tag || `Nivel ${r.lv}: ${r.name}`, P = r.extra || (r.place === 1 ? 'Primer lugar' : r.place && r.place <= 10 ? `Lugar ${r.place}` : ''); x.font = '800 38px Nunito,sans-serif';
    const lw = x.measureText(L).width + 64, pw = P ? x.measureText(P).width + 64 : 0, tw = lw + (P ? pw + 20 : 0); let px = (W - tw) / 2;
    for (const [s, w, bgc, fc] of [[L, lw, '#ffffff', a.pan], ...(P ? [[P, pw, '#ffd23c', '#3a2100']] : [])]) { x.fillStyle = bgc; x.beginPath(); x.roundRect ? x.roundRect(px, 1108, w, 72, 36) : x.rect(px, 1108, w, 72); x.fill(); x.fillStyle = fc; x.textAlign = 'center'; x.fillText(s, px + w / 2, 1157); px += w + 20 }
    /* reto */
    x.fillStyle = '#ffd23c'; x.fillRect(0, 1238, W, 112); x.fillStyle = '#fff6cf'; x.fillRect(0, 1238, W, 5);
    t(`¿Le ganas a ${r.n}?`, 40, 1313, 56, '#3a2100', { al: 'left', lw: 0, mw: 440 }); t('buscaminas-marino.netlify.app', W - 40, 1309, 34, '#3a2100', { al: 'right', lw: 0, b: 1, mw: 540 });
  });
  const b = await new Promise(y => c.toBlob(y, 'image/jpeg', .92)); if (id !== n || !b) return null;
  return last = { url: URL.createObjectURL(b), file: new File([b], `Buscaminas ${r.file || 'nivel ' + r.lv} ${r.n}.jpg`, { type: 'image/jpeg' }), txt: `${r.txt || `¡Gané el nivel ${r.lv}, ${r.name}, en ${time(r.ms)}! ¿Me ganas?`} ${WEB}` };
}
window.Compartir = {
  /* Se prepara al registrar el récord, para que al tocar el botón ya esté lista */
  prepara(r) { if (last) { URL.revokeObjectURL(last.url); last = null } this.r = r; return job = card(r).catch(e => (console.warn('Compartir:', e), null)) },
  async abre() {
    const r = this.r, m = $('shM'); if (!r) return;
    m.textContent = 'Preparando tu tarjeta…'; $('shI').hidden = $('shS').hidden = $('shD').hidden = true; $('sh').showModal();
    const t = await (last || job || this.prepara(r)); if (this.r !== r || !$('sh').open) return;
    if (!t) { m.textContent = 'No se pudo crear la tarjeta. Revisa tu conexión e inténtalo otra vez.'; job = null; return }
    $('shI').src = t.url; $('shD').href = t.url; $('shD').download = t.file.name; $('shI').hidden = $('shD').hidden = false;
    let ok = false; try { ok = !!navigator.canShare?.({ files: [t.file] }) } catch {}
    $('shS').hidden = !ok; m.textContent = ok ? '' : 'También puedes mantener presionada la imagen para guardarla.';
  },
  cierra() { this.r = null; job = null; n++; if ($('sh').open) $('sh').close() }
};
addEventListener('DOMContentLoaded', () => {
  $('share').onclick = () => Compartir.abre(); $('shX').onclick = () => $('sh').close();
  $('shS').onclick = async () => { if (!last) return; try { await navigator.share({ files: [last.file], text: last.txt }) } catch (e) { if (e?.name !== 'AbortError') { $('shS').hidden = true; $('shM').textContent = 'Aquí no se puede compartir directo. Mantén presionada la imagen para guardarla o usa Guardar imagen.' } } };
  $('shC').onclick = async () => { const s = last?.txt || WEB; try { await navigator.clipboard.writeText(s); $('shM').textContent = 'Mensaje copiado. Pégalo donde quieras.' } catch { $('shM').textContent = s } };
});
}

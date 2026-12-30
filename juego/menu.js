/* Menús: inicio, mundos en dos columnas, niveles de cada mundo, récords y ajustes */
{
const css = document.createElement('style'); css.textContent = `
#menu{display:none;position:fixed;inset:0;z-index:30;overflow-y:auto;overscroll-behavior:contain;color:#fff;background:linear-gradient(#0b7fa6,#06303f);font-family:Nunito,sans-serif;font-weight:800;-webkit-tap-highlight-color:transparent}
.menu #menu{display:block}.menu #app{display:none}.menu #splash{display:none!important}
#menu button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation}#menu canvas{display:block;image-rendering:pixelated}
#menu h2,#menu .lil{font-family:"Lilita One",Nunito,sans-serif;font-weight:400}
#menu :focus-visible{outline:3px solid #ffd23c;outline-offset:3px}
.pag{min-height:100%;max-width:760px;margin:auto;padding:max(12px,env(safe-area-inset-top)) 14px calc(24px + var(--pie,0px) + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:14px;animation:entra .28s ease-out}@keyframes entra{from{opacity:0;transform:translateY(14px)}}
.cab{display:grid;grid-template-columns:48px 1fr auto;align-items:center;gap:12px;min-height:52px}.cab h2{margin:0;font-size:32px;line-height:1.05;text-shadow:0 3px 0 #0006}.cab .tot{display:flex;align-items:center;gap:5px;font-size:18px}
.vol{width:48px;height:48px;border-radius:15px;display:grid;place-items:center;background:#06455d linear-gradient(#ffffff42,#ffffff0d 46%,#0000 52%,#00000026);box-shadow:inset 0 1.5px 0 #ffffff66,0 3px 0 #04303f,0 7px 12px #0005}.vol svg{width:26px;height:26px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.st1{width:22px;height:22px;fill:#ffd23c;stroke:#8a5b00;stroke-width:1.5}
/* inicio */
.ini0{position:relative;height:100%;min-height:560px;overflow:hidden}.ini0>canvas{position:absolute;inset:0;width:100%;height:100%}
.ini0::after{content:"";position:absolute;inset:60% 0 0;background:linear-gradient(#0000,#04222f73)}
#menu .logo{position:absolute;z-index:1;left:0;right:0;top:max(26px,calc(env(safe-area-inset-top) + 10px));margin:0;text-align:center;font:400 clamp(46px,14vw,84px)/.92 "Lilita One",Nunito,sans-serif;color:#fff;text-shadow:0 2px 0 #cfeaf5,0 5px 0 #0a5f86,0 9px 0 #06303f,0 16px 24px #0007;transform:rotate(-2deg)}#menu .logo span{color:#ffd23c;text-shadow:0 2px 0 #fff0b0,0 5px 0 #b86a00,0 9px 0 #3a2100,0 16px 24px #0007}
.bots{position:absolute;z-index:1;left:0;right:0;bottom:calc(18px + var(--pie,0px) + env(safe-area-inset-bottom));width:min(100% - 32px,420px);margin:auto;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.bt{min-height:56px;border-radius:18px;padding:8px 14px;font-size:18px!important;background:#06607f linear-gradient(#ffffff42,#ffffff0d 46%,#0000 52%,#00000026);box-shadow:inset 0 2px 0 #ffffff66,0 5px 0 #04303f,0 12px 18px #0006;transition:transform .08s}.bt:active,.mapa:active,.niv:active{transform:translateY(3px)}
.bt.gr{grid-column:1/-1;min-height:74px;display:grid;align-content:center;line-height:1.1;background-color:#ffb800;color:#3a2100!important;box-shadow:inset 0 2px 0 #fffc,0 6px 0 #a86a00,0 14px 22px #0007}.bt.gr b{font:400 32px/1 "Lilita One",Nunito,sans-serif}.bt.gr small{font-size:15px}
.bt.re{grid-column:1/-1;min-height:60px;display:flex;align-items:center;justify-content:space-between;text-align:left;line-height:1.15;background-color:#d3301f;box-shadow:inset 0 2px 0 #ffffff80,0 5px 0 #8e1a10,0 12px 18px #0006}.bt.re b{display:block;font:400 22px/1.1 "Lilita One",Nunito,sans-serif}.bt.re small{font-size:14px}
.fue{display:flex;align-items:center;gap:3px;font:400 26px/1 "Lilita One",Nunito,sans-serif}.fue svg{width:32px;height:32px}
/* mundos */
.mapas{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.mapa{position:relative;overflow:hidden;padding:0;border-radius:22px;height:max(270px,calc((100dvh - 126px)/2));max-height:400px;background:#06303f;text-align:left;box-shadow:0 0 0 4px var(--b,#fff),0 0 0 7px #0004,0 14px 22px #0006;transition:transform .08s}.mapa canvas{width:100%;height:100%}
.mapa .pie{position:absolute;inset:auto 0 0;padding:34px 12px 12px;background:linear-gradient(#0000,#031a24d9 45%,#031a24f2)}.mapa .pie small{display:block;font-size:14px;color:#dff5fa}.mapa .pie b{display:block;font:400 clamp(24px,7vw,34px)/1.05 "Lilita One",Nunito,sans-serif;text-shadow:0 3px 0 #0008}
.mapa .cu{display:flex;align-items:center;gap:5px;margin-top:4px;font-size:16px}.mapa.no canvas{filter:grayscale(.75) brightness(.5)}
.mapa .can{position:absolute;inset:0 0 34%;display:grid;place-content:center;justify-items:center;gap:8px;padding:10px;text-align:center;font-size:15px;line-height:1.2}.can svg,.niv .fin svg.ca{width:44px;height:44px;fill:#fff;opacity:.95}.niv .fin svg.ca{width:26px;height:26px}
/* niveles */
.port{position:relative;margin:calc(-1*max(12px,env(safe-area-inset-top))) -14px 0;height:clamp(210px,32vh,300px);overflow:hidden}.port canvas{width:100%;height:100%}.port::after{content:"";position:absolute;inset:45% 0 0;background:linear-gradient(#0000,var(--fo,#06303f))}
.port .vol{position:absolute;z-index:1;left:14px;top:max(12px,env(safe-area-inset-top))}.port div{position:absolute;z-index:1;left:16px;right:16px;bottom:8px;display:flex;align-items:end;justify-content:space-between}.port h2{margin:0;font-size:40px;line-height:1;text-shadow:0 3px 0 #0008}.port h2 small{display:block;font:800 15px/1.4 Nunito,sans-serif}
.nivs{display:grid;gap:12px;margin:0;padding:0;list-style:none}
.niv{width:100%;display:grid;grid-template-columns:54px 1fr auto;gap:12px;align-items:center;text-align:left;padding:11px 14px 11px 11px;border-radius:20px;background:#fffaf0!important;color:#06303f!important;box-shadow:0 5px 0 #0004,0 10px 18px #0004;transition:transform .08s}
.niv .nu{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;font:400 28px/1 "Lilita One",Nunito,sans-serif;color:#fff;background:var(--b) linear-gradient(#ffffff42,#ffffff0d 46%,#0000 52%,#00000026);box-shadow:inset 0 2px 0 #ffffff80,0 3px 0 #0004}
.niv b.lil{display:block;font-size:21px;line-height:1.1}.niv small{display:block;font-size:14px;line-height:1.3;color:#40616d;margin-top:2px}.niv .fin{display:grid;justify-items:end;gap:3px;font-size:15px}
.niv.sig{box-shadow:0 0 0 4px #ffd23c,0 5px 0 4px #0004,0 0 24px 4px #ffd23c80}.niv.no{background:#ffffff2e!important;color:#fff!important;box-shadow:none}.niv.no small{color:#ffffffd0}.niv.no .nu{background:#0005;box-shadow:none}.niv.no .fin svg.ca{fill:#fff}
.niv.je .nu{outline:3px solid #ffd23c;outline-offset:2px}.et{display:inline-block;font:800 13px/1 Nunito,sans-serif;background:#cf2d21;color:#fff;border-radius:8px;padding:4px 7px;margin-left:7px;vertical-align:3px}
#menu .est{display:inline-flex}#menu .niv .est svg{fill:#d8dcd6;stroke:#b0b8b4}#menu .niv .est .si{fill:#ffc21f;stroke:#8a5b00}
/* ajustes y récords */
.caja{display:grid;gap:10px;background:#fffaf0;color:#06303f;border-radius:22px;padding:16px;box-shadow:0 5px 0 #0004}.caja>button,.caja #luz,.caja #vib{margin:0;min-height:54px;border-radius:15px;font-size:17px!important;color:#fff!important;background:#06607f linear-gradient(#ffffff42,#ffffff0d 46%,#0000 52%,#00000026);box-shadow:inset 0 2px 0 #ffffff59,0 4px 0 #04303f}.caja>button[hidden]{display:none}.caja p{margin:4px 0;font-size:15px;line-height:1.4}
.dat{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center}.dat div{background:#06607f;color:#fff;border-radius:16px;padding:12px 4px;font-size:14px}.dat b{display:block;font:400 28px/1.1 "Lilita One",Nunito,sans-serif}
.rec{border-collapse:collapse;width:100%;font-size:16px}.rec th{font:400 21px/1.2 "Lilita One",Nunito,sans-serif;text-align:left;padding:12px 6px 4px}.rec td{padding:8px 6px;border-top:1px solid #06303f22}.rec td:last-child{white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}
@media(prefers-reduced-motion:reduce){.pag{animation:none}}@media(max-height:620px){#menu .logo{font-size:44px}.bt.gr{min-height:62px}.bots{gap:9px}}
`;
document.head.append(css);

const M = Mundos, box = document.getElementById('menu'), B = document.body;
const COL = { sol: '#ff8dbb', 1: '#1ba7d6', 2: '#5a68c8', 3: '#c8371c' }, FON = { sol: '#7a4fb5', 1: '#075673', 2: '#14173f', 3: '#2a0610' };
const EST = '<svg class="st1" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.7 7.3.8-5.4 5 1.500 7.2L12 18l-6.4 3.7 1.500-7.2-5.4-5L9 8.700z"/></svg>';
const CAN = '<svg class="ca" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.500v11h-13V10zm3 0h4V7a2 2 0 0 0-4 0z"/></svg>';
const VOL = (t = 'Volver') => `<button class="vol" data-a="atras" aria-label="${t}"><svg viewBox="0 0 24 24"><path d="M14.500 5L7.500 12l7 7"/></svg></button>`;
const FUE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2c1 5 6 7 6 13a7 7 0 0 1-14 0c0-3 2-5 3-7 1 2 2 3 3 3 1-3 0-6 2-9z" fill="#ffb01f"/><path d="M12 12c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#fff3b8"/></svg>';
/* deja libre el espacio de la etiqueta que Netlify pone abajo a la derecha */
const pie = /\.netlify\.app$/.test(location.hostname); if (pie) box.style.setProperty('--pie', '48px');
let pant = 'inicio', cual = 0, fijo = null;

const P = {
  inicio() {
    const s = M.siguiente(), L = M.NIV[s - 1], viv = Juego.vivo, nuevo = !M.tut(), h = Reto.hoy(), g = Reto.dia(h), won = g.won, n = Reto.racha();
    box.innerHTML = `<div class="ini0"><canvas aria-hidden="true"></canvas><h1 class="logo">Buscaminas<br><span>marino</span></h1><div class="bots">
      <button class="bt gr" data-a="${viv ? 'seguir' : 'jugar'}"><b>${viv ? 'Continuar' : 'Jugar'}</b><small>${viv ? Juego.nombre : nuevo ? 'Aprende en un minuto' : `Nivel ${s}: ${L.name}`}</small></button>
      <button class="bt re" data-a="reto"><span><b>Reto de hoy</b><small>${won ? 'Completado. Mañana hay otro' : Reto.texto(h, { weekday: 'long', day: 'numeric', month: 'long' })}</small></span><span class="fue" role="img" aria-label="Racha: ${n} ${n === 1 ? 'día' : 'días'}">${FUE}${n}</span></button>
      <button class="bt" data-a="mundos">Niveles</button><button class="bt" data-a="records">Mis récords</button><button class="bt" data-a="tutorial">Cómo jugar</button><button class="bt" data-a="ajustes">Ajustes</button></div></div>`;
    M.escena(box.querySelector('canvas'), '1', { alto: 350, mar: pie ? .45 : .5 });
  },
  mundos() {
    box.innerHTML = `<div class="pag"><div class="cab">${VOL()}<h2>Niveles</h2><span class="tot">${EST}${M.estrellas()} de ${M.NIV.length * 3}</span></div><div class="mapas">${M.M.map((w, k) => { const ok = M.mundo(k);
      return `<button class="mapa${ok ? '' : ' no'}" data-w="${k}" style="--b:${COL[w.art]}"${ok ? '' : ' aria-disabled="true"'}><canvas aria-hidden="true"></canvas>${ok ? '' : `<span class="can">${CAN}Gana 3 niveles de ${M.M[k - 1].name}</span>`}<span class="pie"><small>Mundo ${k + 1}</small><b>${w.name}</b><span class="cu">${EST}${M.estrellas(k)} de ${w.L.length * 3}</span></span></button>` }).join('')}</div></div>`;
    box.querySelectorAll('.mapa canvas').forEach((c, k) => M.escena(c, M.M[k].art, { alto: 200, mar: .62 }));
  },
  mundo() {
    const w = M.M[cual], s = M.siguiente();
    box.innerHTML = `<div class="pag"><div class="port" style="--fo:${FON[w.art]}"><canvas aria-hidden="true"></canvas>${VOL('Volver a los mundos')}<div><h2><small>Mundo ${cual + 1}. ${w.sub}</small>${w.name}</h2><span class="tot" style="display:flex;align-items:center;gap:5px;font-size:18px">${EST}${M.estrellas(cual)} de ${w.L.length * 3}</span></div></div>
      <ol class="nivs" style="--b:${COL[w.art]}">${M.NIV.filter(x => x.mundo === cual).map(x => { const ok = M.abierto(x.num), t = M.mejor(x.num), f = x.fases;
        return `<li><button class="niv${ok ? '' : ' no'}${ok && !t && x.num === s ? ' sig' : ''}${x.jefe ? ' je' : ''}" data-n="${x.num}"${ok ? '' : ' aria-disabled="true"'}><span class="nu">${x.num}</span><span><b class="lil">${x.name}${x.jefe ? '<span class="et">Especial</span>' : ''}</b><small>${f ? '3 etapas' : `${x.n} por ${x.m}, ${x.b} minas`}${x.d ? `. ${x.d}` : ''}</small></span><span class="fin">${!ok ? CAN : Juego.estrellas(M.est(x.num)) + (t ? `<span>${Juego.fine(t)}</span>` : '')}</span></button></li>` }).join('')}</ol></div>`;
    M.escena(box.querySelector('canvas'), w.art, { alto: 170, mar: .8 });
  },
  records() {
    box.innerHTML = `<div class="pag"><div class="cab">${VOL()}<h2>Mis récords</h2><span></span></div><div class="caja"><div class="dat"><div><b>${M.NIV.filter(x => M.mejor(x.num)).length}</b>niveles ganados</div><div><b>${M.estrellas()}</b>estrellas</div><div><b>${Reto.max()}</b>mejor racha</div></div>
      <table class="rec">${M.M.map((w, k) => `<tbody><tr><th colspan="3">${w.name}</th></tr>${M.NIV.filter(x => x.mundo === k).map(x => `<tr><td>${x.num}. ${x.name}</td><td>${M.mejor(x.num) ? Juego.estrellas(M.est(x.num)) : ''}</td><td>${M.mejor(x.num) ? Juego.fine(M.mejor(x.num)) : '–'}</td></tr>`).join('')}</tbody>`).join('')}</table><p>La tabla con los tiempos de todos aparece debajo del tablero, en cada nivel.</p></div></div>`;
  },
  ajustes() {
    box.innerHTML = `<div class="pag"><div class="cab">${VOL()}<h2>Ajustes</h2><span></span></div><div class="caja"><button data-a="sonido"></button><p>Baja la calidad de las luces si el juego va lento.</p></div></div>`;
    const c = box.querySelector('.caja'); c.children[0].after(...fijo); c.querySelector('p').before(fijo[1]); rot();
  }
};
const rot = () => { box.querySelector('[data-a=sonido]').textContent = 'Sonido: ' + (Juego.muted ? 'apagado' : 'activado') };

const Menu = window.Menu = {
  abre(p, w) {
    pant = p; if (w !== undefined) cual = w; const v = !B.classList.contains('menu');
    if (fijo) document.getElementById('guarda').append(...fijo);
    B.classList.add('menu'); if (v) window.Boom?.stop(); P[p](); box.scrollTop = 0; M.anima(true);
  },
  cierra() { B.classList.remove('menu'); M.anima(false); box.innerHTML = ''; dispatchEvent(new Event('resize')) },
  /* desde la partida: a la lista de su mundo */
  volver() { const l = Juego.lv; l > 0 && l < Juego.DIA ? this.abre('mundo', M.NIV[l - 1].mundo) : this.abre('inicio') },
  juega(l) { this.cierra(); Juego.level(l) }
};
/* los botones de luces y vibración viven aquí y se muestran en Ajustes */
const g = document.createElement('div'); g.id = 'guarda'; g.hidden = true; g.append(document.getElementById('vib'), document.getElementById('luz')); B.append(g); fijo = [...g.children];

box.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (!b.id) Juego.toque();
  if (b.dataset.w) return M.mundo(+b.dataset.w) ? Menu.abre('mundo', +b.dataset.w) : tiembla(b);
  if (b.dataset.n) return M.abierto(+b.dataset.n) ? Menu.juega(+b.dataset.n) : tiembla(b);
  if (a === 'atras') Menu.abre(pant === 'mundo' ? 'mundos' : 'inicio');
  else if (a === 'jugar') Menu.juega(M.tut() ? M.siguiente() : 0);
  else if (a === 'seguir') Menu.cierra();
  else if (a === 'reto') Menu.juega(Juego.DIA);
  else if (a === 'tutorial') Menu.juega(0);
  else if (a === 'sonido') { Juego.mudo(); rot() }
  else if (P[a]) Menu.abre(a);
});
const tiembla = b => { Vibra.da('no'); b.animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 260) };
addEventListener('resize', () => B.classList.contains('menu') && setTimeout(M.repinta, 60));
addEventListener('keydown', e => { if (e.key === 'Escape' && B.classList.contains('menu') && pant !== 'inicio') Menu.abre(pant === 'mundo' ? 'mundos' : 'inicio') });
Menu.abre('inicio');
}

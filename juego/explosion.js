/* Explosión de la mina: tensión, bola de fuego, humo que se abre y minas en cadena.
   El fuego sale de un shader dibujado a baja resolución, así que cuesta poco en el celular. */
{
const FS = `precision highp float;uniform vec2 uR,uC;uniform float uM,uT,uP,uS,uA,uSd;
float hash(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=0.,k=.5;for(int i=0;i<4;i++){a+=noise(p)*k;p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;k*=.5;}return a/.94;}
float bayer(vec2 p){p=mod(floor(p),4.);float a=mod(p.x+p.y*2.,4.),b=mod(floor(p.x*.5)+floor(p.y*.5)*2.,4.);return (mod(p.x+p.y,2.)*8.+mod(p.y,2.)*4.+mod(floor(p.x*.5)+floor(p.y*.5),2.)*2.+mod(floor(p.y*.5),2.))/16.-.47;}
vec4 boom(vec2 q,float t,vec2 fc){
  if(t<=0.)return vec4(0.);
  float R=(1.-exp(-t*7.))*(1.+t*.1);q.y+=t*t*.07;
  vec2 w=q/(R+.001),s=w*1.9+uSd;float r=length(w);
  float wp=fbm(s*1.2+vec2(t*.25,-t*.5)),n=fbm(s*1.5+wp*1.9+vec2(0.,t*.6)),n2=fbm(s*3.6-wp+vec2(0.,t*.8));
  float er=smoothstep(.4,1.85,t);
  float dn=1.02-r+(n-.5)*1.15+(n2-.5)*.35-er*(.35+n2*1.05+(1.-smoothstep(0.,.95,r))*.9);
  float a=uP>.5?step(.02+bayer(fc)*.05,dn):smoothstep(0.,.16,dn);
  if(a<=0.)return vec4(0.);
  float cv=1.+t*1.9;float h=(1.42-r*.62)*exp(-t*1.75)+((n-.5)*1.45+(n2-.5)*.8)*exp(-t*.95)*min(cv,1.9)*.8-t*.06;
  float l=clamp(.42+(n-.5)*1.5+(n2-.5)*1.1-w.y*.3-w.x*.12,0.,1.);
  if(uP>.5){float d=bayer(fc);h+=d*.05;l=floor((l+d*.1)*5.)/5.;}
  float k=uP>.5?.004:.075;
  vec3 c0=uS>.5?vec3(.80,.72,.92):vec3(.085,.045,.075),c1=uS>.5?vec3(1.,.97,1.):vec3(.40,.27,.29);
  vec3 c=mix(c0,c1,l);c+=(uS>.5?vec3(.1,.0,.05):vec3(.5,.12,.03))*smoothstep(.02,.3,h)*l;
  c=mix(c,uS>.5?vec3(.95,.55,.75):vec3(.50,.06,.09),smoothstep(.24-k,.24+k,h));
  c=mix(c,uS>.5?vec3(1.,.62,.72):vec3(.90,.20,.07),smoothstep(.36-k,.36+k,h));
  c=mix(c,uS>.5?vec3(1.,.76,.62):vec3(1.,.47,.09),smoothstep(.50-k,.50+k,h));
  c=mix(c,uS>.5?vec3(1.,.89,.60):vec3(1.,.74,.20),smoothstep(.67-k,.67+k,h));
  c=mix(c,vec3(1.,.95,.62),smoothstep(.86-k,.86+k,h));
  c=mix(c,vec3(1.,1.,.94),smoothstep(1.06-k,1.06+k,h));
  return vec4(c*a,a);
}
void main(){vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);
  if(uA>.5){vec2 g=uR/4.,c=floor(p/g);gl_FragColor=boom((p-(c+.5)*g)/(g.x*.40),(c.x+c.y*4.+.6)/16.*1.75,p);}
  else gl_FragColor=boom((p-uC)/uM,uT,p);}`;
let gl = null, U = {}, cv = null, atlas = {}, dead = false, raf = 0;
function init() {
  if (gl || dead) return gl;
  cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) { dead = true; return null }
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn('Luces, explosión:', gl.getShaderInfoLog(o)); dead = true; gl = null; return null }
    gl.attachShader(pr, o) }
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  for (const n of ['uR', 'uC', 'uM', 'uT', 'uP', 'uS', 'uA', 'uSd']) U[n] = gl.getUniformLocation(pr, n);
  cv.addEventListener('webglcontextlost', () => { dead = true; gl = null });
  return gl;
}
function shot(w, h, o) {
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
  gl.viewport(0, 0, w, h); gl.uniform2f(U.uR, w, h); gl.uniform2f(U.uC, o.x || 0, o.y || 0);
  for (const [k, v] of [['uM', o.m || 1], ['uT', o.t || 0], ['uP', o.p], ['uS', o.s], ['uA', o.a || 0], ['uSd', o.d || 0]]) gl.uniform1f(U[k], v);
  gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
}
/* 16 cuadros de una explosión chica, para las minas en cadena */
function sheet(p, s) {
  const k = [p, s].join(); if (atlas[k]) return atlas[k]; const z = p ? 192 : 512, c = document.createElement('canvas');
  c.width = c.height = z; c.getContext('2d').drawImage(shot(z, z, { a: 1, p, s, d: 3.7 }), 0, 0); return atlas[k] = c;
}
const PRE = .17, R = Math.random, TAU = Math.PI * 2;
/* o: {pixel, soft, power, colors, cell, chain:[{x,y,t}], app, onBang, onPop} */
window.Boom = (ox, oy, o) => {
  if (!init()) return false;
  cancelAnimationFrame(raf); document.getElementById('blast')?.remove();
  const W = innerWidth, H = innerHeight, px = o.pixel ? 2.5 : 1.5, w = Math.ceil(W / px), h = Math.ceil(H / px), M = Math.hypot(W, H);
  const k = document.createElement('canvas'); k.id = 'blast'; k.width = w; k.height = h; k.setAttribute('aria-hidden', 'true'); if (o.pixel) k.style.imageRendering = 'pixelated'; document.body.append(k);
  const x = k.getContext('2d'), at = sheet(o.pixel ? 1 : 0, o.soft ? 1 : 0), fz = at.width / 4, seed = R() * 40, big = Math.max(W * .62, M * .43) * (o.soft ? .85 : 1.12 + o.power * .07);
  /* esquirlas de casilla que vuelan hacia la pantalla */
  const bits = Array.from({ length: Math.round(26 + o.power * 9) }, (_, i) => { const a = R() * TAU, n = 4 + (R() * 3 | 0), s = 7 + R() * 15;
    return { a, v: M * (.32 + R() * .75), up: M * (.12 + R() * .3), s, r: R() * TAU, w: (R() - .5) * 15, z: R() * .55, c: o.colors[i % o.colors.length], p: Array.from({ length: n }, (_, j) => { const b = j / n * TAU, q = s * (.6 + R() * .55); return [Math.cos(b) * q, Math.sin(b) * q] }) } });
  const spk = Array.from({ length: 70 }, () => ({ a: R() * TAU, v: M * (.35 + R() * 1.25), l: .35 + R() * .75, w: 1 + R() * 2.4 }));
  const emb = Array.from({ length: 46 }, () => ({ x: ox + (R() - .5) * W * 1.1, y: oy + (R() - .35) * H * .7, v: 25 + R() * 80, f: R() * 9, d: .5 + R() * 1.1, l: 1.1 + R() * 1.3 }));
  const hotC = o.soft ? ['#fff', '#ffe9a8', '#ffb3d1'] : ['#fffbe0', '#ffc94a', '#ff6a1c'], end = Math.max(3.1, ...o.chain.map(c => c.t + 1.2));
  let bang = false, t0 = performance.now(); const popped = new Set();
  const glow = (gx, gy, r, a, c) => { if (a <= 0) return; const g = x.createRadialGradient(gx, gy, 0, gx, gy, r); g.addColorStop(0, c + Math.round(Math.min(a, 1) * 255).toString(16).padStart(2, '0')); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(gx - r, gy - r, r * 2, r * 2) };
  const step = now => {
    const t = Math.max(0, (now - t0) / 1000), u = t - PRE; if (t > end) { k.remove(); return }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = !o.pixel; x.setTransform(1 / px, 0, 0, 1 / px, 0, 0);
    if (u < 0) { // tensión: todo se oscurece y la luz se junta en la mina
      const q = t / PRE; x.globalAlpha = .72 * q; x.fillStyle = o.soft ? '#5a3590' : '#12030c'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; x.strokeStyle = hotC[1]; x.lineWidth = 2.5;
      for (const s of spk) { const d = s.v * .5 * (1 - q) ** 1.5 + 8, e = d + 30 * s.w; x.globalAlpha = q; x.beginPath(); x.moveTo(ox + Math.cos(s.a) * d, oy + Math.sin(s.a) * d); x.lineTo(ox + Math.cos(s.a) * e, oy + Math.sin(s.a) * e); x.stroke() }
      x.globalAlpha = 1; glow(ox, oy, 26 + 70 * q, 1, hotC[1]); glow(ox, oy, 14 + 20 * q, 1, '#ffffff');
    } else {
      if (!bang) { bang = true; o.onBang?.() }
      /* resplandor sobre la página */
      x.globalAlpha = .8 * Math.exp(-u * 2.2); x.fillStyle = o.soft ? '#ffd9ea' : '#ff5a14'; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
      if (u < 2.6) x.drawImage(shot(w, h, { x: ox / px, y: oy / px, m: big / px, t: u + .035, p: o.pixel ? 1 : 0, s: o.soft ? 1 : 0, d: seed }), 0, 0, w * px, h * px);
      /* minas en cadena */
      o.chain.forEach((c, i) => { const v = t - c.t; if (v < 0) return; if (!popped.has(i)) { popped.add(i); o.onPop?.(i) } const f = Math.floor(v * 17); if (f > 15) return; const z = o.cell * (3.1 + c.s); x.drawImage(at, f % 4 * fz, (f >> 2) * fz, fz, fz, c.x - z / 2, c.y - z / 2 - v * 12, z, z) });
      /* ondas de choque */
      x.globalCompositeOperation = 'lighter';
      for (const [d, l, lw, s] of [[0, .5, 26, 1], [.09, .7, 9, .8]]) { const q = (u - d) / l; if (q > 0 && q < 1) { x.globalAlpha = (1 - q) ** 1.4 * .9; x.strokeStyle = q < .3 ? '#ffffff' : hotC[1]; x.lineWidth = lw * (1 - q) + 1.5; x.beginPath(); x.arc(ox, oy, M * s * (1 - (1 - q) ** 2.4), 0, TAU); x.stroke() } }
      for (const s of spk) { const q = u / s.l; if (q >= 1) continue; const f = z => s.v * (1 - Math.exp(-z * 3.2)) / 2.4, d = f(u), e = f(Math.max(0, u - .055)), g = M * .16 * u * u; x.globalAlpha = 1 - q * q; x.strokeStyle = hotC[q < .3 ? 0 : q < .6 ? 1 : 2]; x.lineWidth = s.w * (1 - q * .6) + 1; x.beginPath(); x.moveTo(ox + Math.cos(s.a) * e, oy + Math.sin(s.a) * e + g * .85); x.lineTo(ox + Math.cos(s.a) * d, oy + Math.sin(s.a) * d + g); x.stroke() }
      x.globalCompositeOperation = 'source-over';
      /* esquirlas con luz: al rojo vivo y luego se enfrían */
      for (const b of bits) { const z = 1 + b.z * u * 2.4, bx = ox + Math.cos(b.a) * b.v * u * .85 * z, by = oy + (Math.sin(b.a) * b.v * u * .85 - b.up * u) * z + M * .62 * u * u; if (by > H + 60 || bx < -60 || bx > W + 60) continue;
        const heat = Math.max(0, 1 - u / .9), an = b.r + b.w * u, c = Math.cos(an), s = Math.sin(an), P = b.p.map(([m, n]) => [bx + (m * c - n * s) * z, by + (m * s + n * c) * z]);
        const poly = (dx, dy) => { x.beginPath(); P.forEach(([m, n], i) => i ? x.lineTo(m + dx, n + dy) : x.moveTo(m + dx, n + dy)); x.closePath(); x.fill() };
        x.globalAlpha = 1; x.fillStyle = heat > .15 ? hotC[heat > .6 ? 1 : 2] : '#1a0a10'; poly(-1.5 * z, -2 * z); x.fillStyle = '#0d0509'; poly(2 * z, 2.5 * z); x.fillStyle = b.c; poly(0, 0);
        if (heat > 0) { x.globalAlpha = heat * .75; x.fillStyle = hotC[1]; poly(0, 0) } }
      /* brasas */
      x.globalCompositeOperation = 'lighter';
      for (const m of emb) { const v = u - m.d, q = v / m.l; if (v < 0 || q > 1) continue; x.globalAlpha = (1 - q) * (.6 + .4 * Math.sin(v * 14 + m.f)); x.fillStyle = hotC[q < .4 ? 1 : 2]; const s = 4.5 * (1 - q * .5); x.fillRect(m.x + Math.sin(v * 2.4 + m.f) * 16, m.y - m.v * v, s, s) }
      x.globalCompositeOperation = 'source-over';
      /* un solo destello */
      if (u < .2) { x.globalAlpha = (1 - u / .2) ** 1.6; x.fillStyle = '#fffdf2'; x.fillRect(0, 0, W, H) }
    }
    raf = requestAnimationFrame(step) };
  raf = requestAnimationFrame(step); return true;
};
Boom.stop = () => { cancelAnimationFrame(raf); document.getElementById('blast')?.remove() };
/* Se prepara antes para que no se trabe al explotar */
addEventListener('load', () => setTimeout(() => { if (init()) { sheet(1, 0); shot(64, 64, { m: 20, x: 32, y: 32, t: .3, p: 1, s: 0 }) } }, 1200));
}

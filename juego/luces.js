/* Luces y sombras del juego en WebGL.
   Dos lienzos: el tablero (relieve, sombras proyectadas, cáusticas, luces de boyas y dedo)
   y el cielo (rayos de luz, contraluz, reflejo en el agua, relámpagos).
   Ahorro: 30 cuadros por segundo, se detiene fuera de pantalla y baja la resolución si el
   celular no alcanza. Sin WebGL, el juego se ve con el diseño plano de CSS. */
{
const doc = document.documentElement, $ = i => document.getElementById(i);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const get = k => { try { return localStorage.getItem(k) } catch { return null } };
const set = (k, v) => { try { localStorage.setItem(k, v) } catch {} };
const MODES = [['auto', 'automáticas'], ['alta', 'máximas'], ['baja', 'suaves'], ['no', 'apagadas']];
const SCALE = [1.35, 1.1, .85, .65];
let mode = MODES.some(m => m[0] === get('bm-luz')) ? get('bm-luz') : 'auto';
let tier = mode === 'baja' ? 2 : 0, on = false, failed = false;

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
/* sol: color de la luz principal; amb: luz ambiente; src: punto de luz del cielo en el dibujo */
const LOOK = {
  1:   { a: 1, sol: [1, .95, .8],   amb: [.5, .58, .62],  k: .62, sea: '#0b7fa6', src: [560, 62],  lc: [1, .9, .6],    vb: 230, al: 'max' },
  sol: { a: 0, sol: [1, .95, .84],  amb: [.6, .56, .62],  k: .55, sea: '#8fe3dc', src: [440, 92],  lc: [1, .93, .6],   vb: 300, al: 'mid' },
  2:   { a: 2, sol: [.72, .76, 1],  amb: [.66, .65, .72], k: .5, sea: '#2f3a86', src: [430, 60],  lc: [.62, .62, 1],  vb: 300, al: 'max' },
  3:   { a: 3, sol: [1, .62, .34],  amb: [.5, .36, .38],  k: .85, sea: '#5c0f1f', src: [214, 108], lc: [1, .5, .16],   vb: 300, al: 'min' }
};
let look = LOOK[1], art = '1';

/* ---------- WebGL mínimo ---------- */
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const HEAD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
float dn(float a,float b,float x){return 1.-smoothstep(b,a,x);}
float hash(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
function engine(canvas, frag) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, HEAD + frag]]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn('Luces:', gl.getShaderInfoLog(s)); return null }
    gl.attachShader(pr, s);
  }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const loc = {}, tex = {}; let units = 0;
  return {
    gl, canvas,
    u(n, ...x) { const l = loc[n] ??= gl.getUniformLocation(pr, n); if (l) gl['uniform' + x.length + 'f'](l, ...x) },
    tex(n, src, w, h, near) {
      let t = tex[n];
      if (!t) { t = tex[n] = { t: gl.createTexture(), i: units++ }; gl.uniform1i(gl.getUniformLocation(pr, n), t.i) }
      gl.activeTexture(gl.TEXTURE0 + t.i); gl.bindTexture(gl.TEXTURE_2D, t.t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !w);
      if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    },
    draw() { gl.viewport(0, 0, canvas.width, canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  };
}
function fit(c, w, h) {
  const z = Math.min(devicePixelRatio || 1, SCALE[tier]), W = Math.max(2, Math.round(w * z)), H = Math.max(2, Math.round(h * z));
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H }
}

/* ---------- Tablero ---------- */
const BOARD = `
uniform sampler2D uS,uL;uniform vec2 uG,uFp,uRp;uniform float uT,uFl,uRt,uSw,uA,uK;
uniform vec3 uSun,uSc,uAmb,uC1,uC2,uG1,uG2,uFc;
vec4 S(vec2 c){if(c.x<0.||c.y<0.||c.x>=uG.x||c.y>=uG.y)return vec4(.62,0.,0.,0.);return texture2D(uS,(c+.5)/uG);}
float sd(vec2 f){vec2 q=abs(f)-.325;return length(max(q,0.))+min(max(q.x,q.y),0.)-.14;}
float top(vec2 p){vec2 c=floor(p);float h=S(c).r;return h*dn(.03,-.05,sd(p-c-.5)+(1.-h)*.4);}
float web(vec2 p){float a=sin(p.x*1.7+sin(p.y*1.3+uT*.7)*1.4+uT*.5),b=sin(p.y*1.9+sin(p.x*1.5-uT*.6)*1.5-uT*.45),c=sin((p.x+p.y)*1.3+uT*.4+a);return pow(1.-abs(a+b+c)/3.,7.);}
void main(){
  vec2 p=v*uG,c=floor(p),f=p-c-.5;vec4 s=S(c);
  float h=s.r,item=floor(s.g*8.+.5),chk=mod(c.x+c.y,2.),d=sd(f)+(1.-h)*.4,aa=.022;
  float m=dn(aa,-aa,d)*step(.02,h),z=m*h,fl=clamp(uFl,0.,1.);
  vec2 tf=uFp-p;vec3 L=normalize(mix(uSun,vec3(tf/(length(tf)+.6),.42),fl));
  vec3 sc=uSc+uFc*uFl*(1.6/(1.+dot(tf,tf)*.05));
  /* sombras proyectadas: se camina hacia la luz sobre el relieve */
  float sh=1.;vec2 st=L.xy/max(L.z,.32)*.42;
  for(int i=1;i<=6;i++){float k=float(i)/6.;sh=min(sh,1.-clamp((top(p+st*k)-z-k*.82)*3.2,0.,1.));}
  if(item>1.5){float b=length((f+L.xy*.24-vec2(0.,.12))*vec2(1.,1.35));sh*=1.-.62*dn(.4,.1,b);}
  /* luz de contacto en los bordes */
  float ao=1.;
  if(m<.99){ao-=.34*S(c-vec2(1,0)).r*dn(.34,0.,f.x+.5);ao-=.34*S(c+vec2(1,0)).r*dn(.34,0.,.5-f.x);
    ao-=.38*S(c-vec2(0,1)).r*dn(.36,0.,f.y+.5);ao-=.3*S(c+vec2(0,1)).r*dn(.3,0.,.5-f.y);ao=max(ao,.35);}
  vec3 lm=texture2D(uL,v).rgb;vec2 e=.22/uG;float l0=dot(lm,vec3(.4)),gx=dot(texture2D(uL,v+vec2(e.x,0.)).rgb,vec3(.4))-l0,gy=dot(texture2D(uL,v+vec2(0.,e.y)).rgb,vec3(.4))-l0;
  vec2 gd=vec2(gx,gy)*7.;
  float rr=length(p-uRp)-uRt*8.,ring=exp(-rr*rr*2.2)*exp(-uRt*2.4)*step(0.,uRt),w=web(p*1.35);
  /* suelo */
  float gr=hash(floor(p*64.))*.035+noise(p*5.)*.07-.05;
  vec3 g=mix(uG1,uG2,chk)*(1.+gr*(uA>2.5?2.4:1.));
  vec3 cg=g*(uAmb*ao+sc*uK*(.28+.72*sh)*mix(.8,1.,ao));
  if(uA<2.5)cg+=g*uSc*w*.16*sh;
  else{float n=abs(noise(p*2.3+3.)*2.-1.)+abs(noise(p*5.1)*2.-1.)*.35;cg+=vec3(1.,.28,.05)*pow(max(1.-n,0.),7.)*(.32+.2*sin(uT*1.4+p.x+p.y));}
  cg+=g*lm*(uA>2.5?3.2:1.5)*ao+g*uSc*ring*.7;
  vec3 col=cg;
  if(m>0.){
    /* casilla: bisel, brillo y agua por dentro */
    vec2 q=abs(f)-.325;vec2 di=sign(f)*(max(q.x,q.y)>0.?normalize(max(q,0.)+.0001):vec2(0.));
    float bev=smoothstep(-.15,-.01,d);
    vec2 wb=vec2(sin(p.x*4.3+uT*1.5+sin(p.y*3.1+uT)),cos(p.y*4.7-uT*1.2+sin(p.x*2.7-uT*.8)));
    vec3 n=normalize(vec3(di*bev*1.35+wb*(uA<.5?.05:.13)+vec2(-.05),1.));
    vec3 b=mix(uC1,uC2,clamp(f.x*.45+f.y*.75+.5,0.,1.))*(chk>.5?.9:1.04);
    float df=max(dot(n,L),0.),sp=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),uA<.5?26.:42.);
    vec3 ct=b*(uAmb+sc*uK*1.15*df*(.35+.65*sh));
    ct+=sc*sp*(uA>2.5?.35:.5)*sh;
    if(uA<2.5)ct+=uC1*w*(uA>1.5?.42:.3)*(1.-bev*.6);
    else{float k=abs(noise(p*2.1+vec2(0.,uT*.12))*2.-1.)+abs(noise(p*4.6-uT*.05)*2.-1.)*.5;float cr=pow(max(1.-k*.95,0.),3.);
      ct=ct*.62+vec3(1.,.42,.08)*cr*(1.15+.35*sin(uT*1.8+c.x*1.7+c.y*2.3))+vec3(1.,.9,.45)*pow(cr,4.)*.9;}
    /* luz que atraviesa el borde contrario y ventana de reflejo */
    ct+=uC1*max(dot(-di*bev,L.xy),0.)*.38;
    vec2 hl=f-vec2(-.19,-.23)-wb*.012;ct+=vec3(1.)*dn(.075,.02,length(hl*vec2(.62,1.25)))*(.6+.25*sh);
    float tw=hash(c+floor(uT*.5+hash(c)*9.));if(tw>.9){float a=sin(fract(uT*.5+hash(c)*9.)*3.1416);vec2 g2=abs(f-vec2(.2,-.2));ct+=vec3(1.)*a*(.012/(g2.x+.012)*dn(.2,0.,g2.y+g2.x)+.012/(g2.y+.012)*dn(.2,0.,g2.x+g2.y))*.9;}
    ct+=b*lm*1.7*clamp(.75+dot(n.xy,gd)*1.3,.15,2.)+lm*sp*.4+uSc*ring*(.28+.5*bev);
    col=mix(cg,ct,m);
  }
  if(s.a>0.){float r=length(f);col=mix(col,mix(vec3(1.,.75,.25),vec3(.75,.1,.03),smoothstep(0.,.6,r))*(1.05+.2*sin(uT*7.)),s.a*dn(.75,.4,r));}
  float sw=(p.x+p.y)-uSw;col+=(col*.7+.12)*exp(-sw*sw*.7);
  col*=1.+min(uFl,1.)*.25;
  float mx=max(col.r,max(col.g,col.b));if(mx>1.)col=mix(col/mx,vec3(1.),clamp((mx-1.)*.35,0.,.75));
  gl_FragColor=vec4(col,1.);
}`;
/* ---------- Cielo y mar ---------- */
const SKY = `
uniform sampler2D uB,uKr,uO;uniform vec2 uR,uSrc,uE1,uE2;uniform float uT,uW,uFl,uA,uKy,uAn,uBx,uWin;uniform vec4 uBo;uniform vec3 uLc,uSea;
/* Pixel art: hojas de cuadros (tamaño, rejilla, cuadro actual) y mapas de relieve */
uniform sampler2D uKn,uOn;uniform float uP,uKm,uKa,uGa;uniform vec3 uAm,uBg;uniform vec4 uKb,uBb;uniform vec2 uKg,uKi,uKs,uOg,uOi,uOs,uBs;
vec4 at(sampler2D x,vec2 q,vec4 b,vec2 z,vec2 g,vec2 i){vec2 u=(q-b.xy)/b.zw;if(u.x<0.||u.y<0.||u.x>=1.||u.y>=1.)return vec4(0.);
  vec2 t=u*z;if(uP>.5){vec2 o=floor(t-.5)+.5,k=max(b.zw/z*1.6,vec2(1.));t=o+clamp((t-o-.5)*k+.5,0.,1.);}
  return texture2D(x,(i*z+clamp(t,vec2(.5),z-.5))/(g*z));}
vec2 kq(vec2 p){if(uKa==0.)return p;vec2 o=uKb.xy+uKb.zw*.5,q=p-o;float s=sin(uKa),c=cos(uKa);return vec2(c*q.x+s*q.y,-s*q.x+c*q.y)+o;}
vec2 bq(vec2 p){vec2 pv=uBo.xy+uBo.zw*vec2(.5,.82),q=p-pv;float s=sin(uAn),c=cos(uAn);return vec2(c*q.x+s*q.y,-s*q.x+c*q.y)+pv;}
vec3 relief(vec4 n,vec2 p,float k){vec3 m=normalize(vec3(n.r*2.-1.,1.-n.g*2.,max(n.b*2.-1.,.05)));vec2 d=uSrc-p;float r=length(d);
  float a=max(dot(m,normalize(vec3(d,70.))),0.),w=max(dot(m,normalize(vec3(0.,.9,.35))),0.);
  return uAm+uLc*vec3(1.1,1.25,1.5)*(uGa*a*k*exp(-r/uR.x*.8)+.38*w)+uFl*1.1;}
vec4 boat(vec2 p){return at(uO,bq(p),uBo,uOs,uOg,uOi);}
float fk(){return uA>2.5?.8+.2*noise(vec2(uT*5.,1.)):.93+.07*sin(uT*.8);}
vec3 scene(vec2 p){float som=0.;
  vec3 c=at(uB,p,uBb,uBs,vec2(1.),vec2(0.)).rgb;vec2 d=p-uSrc;float r=length(d),a=atan(d.y,d.x),k=fk();
  if(uA>2.5)c+=c*(uP>.5?smoothstep(.28,.6,c.g)*2.2:smoothstep(.3,.75,c.r-c.b))*(.22+.3*noise(vec2(p.x*.05,p.y*.05-uT*1.2)));
  float ray=noise(vec2(a*5.+uT*.09,uT*.05))*noise(vec2(a*12.-uT*.06,3.));ray=smoothstep(.16,.6,ray);
  if(uA>1.5&&uA<2.5)c+=uLc*(exp(-r/uR.y*2.6)*.18+ray*.14*exp(-r/uR.x*2.4));
  else c+=uLc*k*(exp(-r/uR.y*3.)*(uA<.5?.2:.34)+ray*(uP>.5?.26:uA<.5?.34:.42)*exp(-r/uR.x*2.));
  if(uP>.5&&uA<.5){ /* arcoíris */
    float ks=uBb.z/400.;vec2 rc=floor((p-uBb.xy)/ks)-vec2(200.,104.);float rr=(length(rc)-83.)/2.8,b=floor(rr);if(b>=0.&&b<6.){vec3 h=b<1.?vec3(.76,.6,1.):b<2.?vec3(.5,.78,1.):b<3.?vec3(.55,.92,.62):b<4.?vec3(1.,.93,.5):b<5.?vec3(1.,.72,.42):vec3(1.,.5,.58);c=mix(c,h,(.5+.35*uWin)*smoothstep(8.,-30.,rc.y));}
  }
  if(uA>2.5||uKm>.5){
    vec2 q=p-vec2(uP>.5?0.:sin(p.y*.045+uT*1.4)*3.5*dn(uR.y,0.,p.y),uKy);if(uP>.5)q=kq(q);
    if(q.y<uR.y&&q.y>0.){vec4 o=at(uKr,q,uKb,uKs,uKg,uKi);vec2 l=normalize(uSrc-p);float rim=o.a*(1.-at(uKr,q+l*(uP>.5?2.2:5.),uKb,uKs,uKg,uKi).a);
      if(uKm>2.5){o.a*=clamp(uFl*1.3,0.,1.)*.88;o.rgb=vec3(.02,.015,.09)*o.a;rim=0.;som=o.a;}else if(uKm>1.5){o.rgb*=1.02;rim*=.35;}else if(uP>.5){o.rgb*=relief(at(uKn,q,uKb,uKs,uKg,uKi),p,k)*vec3(1.12,.86,1.02);vec2 bc=(p-uBo.xy-uBo.zw*vec2(.5,.62))/uBo.zw;o.rgb*=1.-.5*exp(-dot(bc,bc)*5.);}else o.rgb*=.62+.55*k*exp(-r/uR.x*1.7)+uFl;o.rgb+=uLc*rim*k;c=c*(1.-o.a)+o.rgb;
      float g=exp(-length(q-uE1)*.1)+exp(-length(q-uE2)*.1);c+=vec3(1.,.85,.2)*g*(.5+.18*sin(uT*2.3));}
    if(uA>2.5)for(int i=0;i<2;i++){float f=float(i);vec2 g=p*(.045+f*.02)+vec2(sin(uT*.6+p.y*.02+f)*.6,uT*(1.1+f*.5)),ci=floor(g);float n=hash(ci+f*17.);if(n>.8){float e=length(fract(g)-.5-vec2(hash(ci+3.)-.5,hash(ci+5.)-.5)*.6);c+=vec3(1.,.6,.2)*dn(.12,.0,e)*(.6+.4*sin(uT*6.+n*40.));}}
  }
  if(uA>1.5&&uA<2.5){c+=(c*1.1+vec3(.16,.15,.3)*exp(-abs(p.x-uBx)*.008))*uFl*(1.-som);
    if(uFl>.02){float x=uBx+(noise(vec2(p.y*.045,uBx))-.5)*90.+(noise(vec2(p.y*.17,uBx+9.))-.5)*26.,e=abs(p.x-x);c+=vec3(.92,.9,1.)*(dn(3.2,.6,e)+exp(-e*.09)*.42)*min(uFl*1.4,1.)*step(p.y,uW);
      if(p.y>uR.y*.35){float x2=x+(p.y-uR.y*.35)*.55+(noise(vec2(p.y*.15,uBx+4.))-.5)*24.;c+=vec3(.9,.88,1.)*dn(2.,.4,abs(p.x-x2))*min(uFl,1.)*step(p.y,uW*.85);}}}
  if(uA<1.5)c+=uLc*uWin*.1;
  return c;
}
vec3 full(vec2 p){
  vec3 c=scene(p);vec4 b=boat(p);
  if(b.a>.01){vec2 ce=uBo.xy+uBo.zw*.5,l=normalize(uSrc-ce);float rim=b.a*(1.-boat(p+l*3.5).a),rl=dot((p-ce)/uBo.zw,l);
    float dk=uA<1.5?.9:.74;if(uP>.5){vec4 n=at(uOn,bq(p),uBo,uOs,vec2(1.),vec2(0.));if(n.a>.5)b.rgb*=relief(n,p,fk())*uBg;}
    else b.rgb*=dk+rl*.75*(uA<.5?.5:1.)+uFl*.9;b.rgb+=uLc*rim*(uA<.5?.35:.95)*fk()+vec3(.8,.8,1.)*rim*uFl;c=c*(1.-b.a)+b.rgb;}
  return c;
}
void main(){
  vec2 p=v*uR;float am=uA>1.5?2.1:1.,sf=uW+(sin(p.x*.045+uT*1.4)*2.6+sin(p.x*.098-uT*2.1)*1.4)*am;vec3 c;
  if(p.y<sf)c=full(p);
  else{
    float dp=(p.y-sf)/(uR.y-uW);
    vec2 q=vec2(p.x+sin(p.y*.8+uT*3.6+p.x*.04)*(1.2+dp*6.),sf-(p.y-sf)*1.7-2.);
    vec3 rf=full(q);c=mix(rf,uSea,.3+.4*dp);
    vec4 b=boat(p);float vis=b.a*(1.-smoothstep(.1,.75,dp));c=mix(c,b.rgb/max(b.a,.01)*mix(vec3(1.),uSea,.45)*.85,vis);
    vec2 ce=uBo.xy+uBo.zw*vec2(.5,1.);c*=1.-.35*exp(-pow((p.x-ce.x)/(uBo.z*.5),2.)*2.)*dn(1.,.2,dp)*(1.-vis);
    float gl=noise(vec2(p.x*.11+uT*.9,p.y*.55-uT*.6))*noise(vec2(p.x*.19-uT*.7,p.y*.8+uT*.5));
    float wd=(p.x-uSrc.x)/(uR.x*.13+dp*70.);c+=uLc*smoothstep(.3,.55,gl)*(exp(-wd*wd)*1.5+.16)*fk();
    c+=vec3(.8,.82,1.)*uFl*smoothstep(.28,.5,gl)*.8;
    c=mix(c,uSea,smoothstep(.55,1.,dp));
    c+=(uA>2.5?vec3(1.,.55,.25):vec3(1.))*dn(2.6,.3,p.y-sf)*.62;
  }
  float mx=max(c.r,max(c.g,c.b));if(mx>1.)c=mix(c/mx,vec3(1.),clamp((mx-1.)*.3,0.,.6));
  gl_FragColor=vec4(c,1.);
}`;

/* ---------- Estado ---------- */
let bd = null, sk = null, host = null, N = 5, R = 5, cells = [], data = null, from = 0;
let flash = 0, flashAt = [0, 0], flashCol = [1, .6, .25], heat = 0, rip = [0, 0, -1], sweep = -9, touch = null, hot = 0, end = '', endT = 0;
let pixel = true, px = {}, blink = 0, eyes = 1;
const SEQ = [0, 1, 2, 3, 4, 3, 2, 3, 4, 3, 2, 1, 0];
const load = async u => { const b = await (await fetch(u)).blob(), i = new Image(), o = URL.createObjectURL(b); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = o }); URL.revokeObjectURL(o); return i };
/* Dibujos de PixelLab por escenario.
   mar: fila del fondo donde empieza el agua; luz: punto de luz; x: cómo se recorta el fondo a lo ancho (0 izquierda, .5 centro) */
const PIX = {
  sol: { f: ['fondo_sol0.png', 'fondo_sol1.png'], mar: 131, luz: [200, 72], x: .5, b: 'pato', bs: [60, 64], bw: W => Math.min(W * .27, 150), cx: .705, k: ['ballena', [82, 58], [4, 3]], am: [.86, .84, .84], ga: .42, bg: [1, 1, 1] },
  1: { f: ['fondo_bahia.png'], mar: 138, luz: [335, 46], x: 0, b: 'remolcador', bs: [104, 88], bw: W => Math.min(W * .37, 205), k: ['delfin', [96, 64], [4, 1]], am: [.8, .82, .86], ga: .6, bg: [1, 1, 1] },
  2: { f: ['fondo_tormenta.png'], mar: 150, luz: [200, 41], x: .5, b: 'galeon', bs: [160, 140], bw: W => Math.min(W * .44, 270), k: ['kraken', [256, 200], [5, 5]], am: [.62, .6, .78], ga: 1.15, bg: [1, 1, 1] },
  3: { f: ['fondo_volcan.png'], mar: 139, luz: [95, 55], x: 0, b: 'barco', bs: [160, 96], bw: W => Math.min(W * .4, 200), k: ['kraken', [256, 200], [5, 5]], am: [.5, .5, .5], ga: 1.75, bg: [1.5, 1.62, 1.85] }
};
const isPx = () => pixel && !!PIX[art];
let bolt = 0, boltX = 0, boltNext = 3, lay = null, ready = '', size = [0, 0];
const lm = document.createElement('canvas'), lx = lm.getContext('2d');
const dots = {}, dot = (r, g, b) => dots[[r, g, b]] ??= (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [o, a] of [[0, 1], [.25, .55], [.55, .16], [1, 0]]) gr.addColorStop(o, `rgba(${r},${g},${b},${a})`);
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c })();
const css = n => getComputedStyle(doc).getPropertyValue(n).trim();
const col = n => { const c = css(n); return hex(c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c) };

/* ---------- Capas del cielo: los mismos dibujos SVG del juego, pasados a textura ---------- */
const img = (svg, w, h) => new Promise((ok, no) => {
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', w); svg.setAttribute('height', h); svg.removeAttribute('class');
  const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); ok(c) };
  i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)) });
async function layers() {
  const sky = document.querySelector('.sky'), W = sky.clientWidth, H = sky.clientHeight, cls = art === 'sol' ? 's' : art, key = [art, W, H, isPx()].join();
  if (!W || ready === key || lay === key) return; lay = key;
  if (isPx()) try {
    const c = PIX[art], one = n => px[n] ||= load('img/' + n);
    const [bg, bg2, b, bn, k, kn] = await Promise.all([one(c.f[0]), one(c.f[1] || c.f[0]), one(c.b + '.webp'), one(c.b + '_n.png'), one(c.k[0] + '.webp'), art === '3' ? one('kraken_n.webp') : 0]);
    if (lay !== key || !sk) return;
    for (const [n, x] of [['uB', bg], ['uO', b], ['uOn', bn], ['uKr', k]]) sk.tex(n, x);
    kn ? sk.tex('uKn', kn) : sk.tex('uKn', new Uint8Array(4), 1, 1); sk.fondo = [bg, bg2]; blink = 0; sk.px = true; ready = key; doc.classList.add('gls', 'px'); return tick(true);
  } catch (e) { console.warn('Luces, pixel:', e); pixel = false; lay = null; return layers() }
  const z = Math.min(devicePixelRatio || 1, 2, 2048 / W), w = Math.round(W * z), h = Math.round(H * z);
  const src = sky.querySelector(`:scope>svg.a${cls}`), bg = src.cloneNode(true), bo = document.querySelector(`.boat svg.a${cls}`), bs = bo.cloneNode(true);
  bg.querySelectorAll('.drift1,.drift2,.fly,.rays,.sun,.kraken,.flash,.glow3,.halo').forEach(e => e.remove());
  const vb = bs.getAttribute('viewBox').split(' ').map(Number); bs.setAttribute('viewBox', `-12 -8 ${vb[2] + 24} ${vb[3] + 10}`);
  let kr = null; if (art === '3') { kr = src.cloneNode(true); [...kr.children].forEach(e => e.matches('defs,.kraken') || e.remove()) }
  const bw = document.querySelector('.boat').offsetWidth;
  try {
    const [a, b, k] = await Promise.all([img(bg, w, h), img(bs, Math.round(bw * z * 1.15), Math.round(bw * z * 1.15 * (vb[3] + 10) / (vb[2] + 24))), kr && img(kr, w, h)]);
    if (lay !== key || !sk) return;
    sk.tex('uB', a); sk.tex('uO', b); sk.tex('uKr', k || new Uint8Array(4), k ? 0 : 1, k ? 0 : 1); sk.tex('uKn', new Uint8Array(4), 1, 1); sk.tex('uOn', new Uint8Array(4), 1, 1); sk.px = false; doc.classList.remove('px'); sk.bg = [w, h]; sk.boat = vb; ready = key; doc.classList.add('gls'); tick(true);
  } catch (e) { console.warn('Luces, cielo:', e); lay = null; doc.classList.remove('gls') }
}
/* Coordenadas del dibujo (700 de ancho, recortado) a pantalla */
function map(x, y, W, H) { const vb = look.vb, k = Math.max(W / 700, H / vb), oy = { min: 0, mid: (H - vb * k) / 2, max: H - vb * k }[look.al]; return [(W - 700 * k) / 2 + x * k, oy + y * k] }

function drawSky(t, T) {
  const el = document.querySelector('.sky'), W = el.clientWidth, H = el.clientHeight;
  if (ready !== [art, W, H, isPx()].join()) { layers(); if (!ready.startsWith(art + ',')) return }
  fit(sk.canvas, W, H); if (sk.px) return drawPixel(t, T, W, H);
  const bx = document.querySelector('.boat'), vb = sk.boat, bw = bx.offsetWidth, s = bw / vb[2], bh = vb[3] * s, e = T - endT;
  let y = 0, a = 0;
  const st = art === '2' || art === '3';
  if (!calm) { y = Math.sin(t * (st ? 1.9 : 1.5)) * (st ? 4 : 2.5); a = Math.sin(t * (st ? 1.7 : 1.2) + 1) * (st ? .1 : .045) }
  if (end === 'lost') { const k = Math.min(e / 1.7, 1); if (k < 1 && !calm) { y -= Math.sin(k * Math.PI) * bh * .95; a += k * 6.283 } a += .29 * k; y += bh * .1 * k }
  if (end === 'won' && e < 1.8 && !calm) { y -= Math.abs(Math.sin(e / .6 * Math.PI)) * 16 }
  const top = H - 12 - bh;
  sk.u('uBo', bx.offsetLeft - 12 * s, top - 8 * s + y, (vb[2] + 24) * s, (vb[3] + 10) * s); sk.u('uAn', a);
  const src = map(...look.src, W, H), e1 = map(442, 118, W, H), e2 = map(514, 118, W, H);
  sk.u('uR', W, H); sk.u('uT', t); sk.u('uW', H - 31); sk.u('uA', look.a); sk.u('uSrc', ...src); sk.u('uE1', ...e1); sk.u('uE2', ...e2);
  sk.u('uLc', ...look.lc); sk.u('uSea', ...hex(look.sea)); sk.u('uFl', Math.max(bolt, flash * .5)); sk.u('uBx', boltX);
  const kk = Math.min(e / 2, 1); sk.u('uKy', end === 'won' ? kk * kk * H * 1.1 : end === 'lost' ? -10 * kk : Math.sin(t * .8) * 3); sk.u('uWin', end === 'won' ? 1 : 0);
  sk.u('uP', 0); sk.u('uKm', 0); sk.u('uKa', 0); sk.u('uBb', 0, 0, W, H); sk.u('uBs', ...sk.bg); sk.u('uKb', 0, 0, W, H); sk.u('uKs', ...sk.bg); for (const n of ['uKg', 'uOg']) sk.u(n, 1, 1); for (const n of ['uKi', 'uOi']) sk.u(n, 0, 0); sk.u('uOs', 512, 512);
  sk.draw();
}
function drawPixel(t, T, W, H) {
  const c = PIX[art], e = T - endT, bx = document.querySelector('.boat'), sea = H - 31, won = end === 'won', lost = end === 'lost', storm = art === '2' || art === '3';
  const w = c.bw(W), h = w * c.bs[1] / c.bs[0], cx = c.cx && W < 560 ? W * c.cx : bx.offsetLeft + bx.offsetWidth / 2;
  let y = calm ? 0 : Math.sin(t * (storm ? 1.9 : 1.5)) * (storm ? 3.5 : 2.2), a = calm ? 0 : Math.sin(t * (storm ? 1.7 : 1.2) + 1) * (storm ? .07 : .035), of = calm ? 0 : Math.floor(t * 7) % 8, fire = 0;
  if (lost) { const k = Math.min(Math.max(e - .3, 0) / 1.7, 1); if (k > 0 && k < 1 && !calm) { y -= Math.sin(k * Math.PI) * Math.min(h, H * .55); a += k * 6.283 } a += .2 * k; y += h * .07 * k }
  if (won && !calm) {
    if (e < (art === '3' ? 2.6 : 4.4)) { const n = Math.floor(e * (art === 'sol' ? 10 : 9)) % 8; of = 8 + n; if (storm) fire = n >= 2 && n <= 4 ? .5 : 0 }
    if (!storm && e < 2.4) y -= Math.abs(Math.sin(e / .6 * Math.PI)) * 15 }
  const ks = Math.max(W / 400, sea / c.mar), ox = Math.min(0, W - 400 * ks) * (W > 700 ? .5 : c.x), oy = sea - c.mar * ks, u = (n, ...x) => sk.u(n, ...x);
  if (sk.fondo[0] !== sk.fondo[1]) { const b = !calm && t % 4.3 < .16 ? 1 : 0; if (b !== blink) { blink = b; sk.tex('uB', sk.fondo[b]) } }
  u('uP', 1); u('uR', W, H); u('uT', t); u('uW', sea); u('uA', look.a); u('uAn', a); u('uWin', won ? 1 : 0); u('uBx', boltX);
  u('uBb', ox, oy, 400 * ks, 172 * ks); u('uBs', 400, 172); u('uSrc', ox + c.luz[0] * ks, oy + c.luz[1] * ks);
  u('uBo', cx - w / 2, H - 15 - h + y, w, h); u('uOs', ...c.bs); u('uOg', 4, 4); u('uOi', of % 4, of >> 2);
  u('uAm', ...c.am); u('uGa', c.ga); u('uBg', ...c.bg); u('uKs', ...c.k[1]); u('uKg', ...c.k[2]);
  /* el segundo personaje de cada nivel */
  let km = 0, kf = 0, ka = 0, ky = 0, kb = [0, 0, 1, 1], E1 = [-9999, 0], E2 = E1;
  if (art === '3') {
    kf = calm ? 0 : Math.floor(t * 8) % 16; const n = Math.floor((e - 1.9) * 9); if (lost && n >= 0 && n < SEQ.length && !calm) kf = 16 + SEQ[n];
    const kh = H * .86, kw = kh * 1.28, q = Math.min(e / 2.4, 1); km = 1; ky = won ? q * q * H * 1.1 : 0; kb = [Math.min(cx - kw * .53, W - kw * .84), sea + 9 - kh, kw, kh];
    if (kf < 16) { E1 = [kb[0] + kw * .424, kb[1] + kh * .598]; E2 = [kb[0] + kw * .572, E1[1]] }
  } else if (art === '2') { // solo se ve su sombra cuando cae un relámpago
    const kh = H * .92; km = 3; kf = Math.floor(t * 8) % 16; kb = [Math.max(W * .5 - kh * .75, 10) - (W > 700 ? 200 : 0), sea + 8 - kh, kh * 1.28, kh];
  } else if (art === '1') { // el delfín salta cada seis segundos, y sin parar si ganas
    const P = won ? 2.6 : 6, q = ((calm ? 1.1 : t) % P) / 2.1, dw = Math.min(W * .19, 105), dir = 1 - q * 2;
    if (q < 1) { const X = W > 700 ? cx - 190 : W * .47; km = 2; kf = Math.floor(t * 7) % 4; ka = -.35 + q * -.95 + .55; kb = [X + dir * (W > 700 ? 130 : 62) - dw / 2, sea + 26 - Math.sin(q * Math.PI) * (H * .5 + 26) - dw * .33, dw, dw * 2 / 3] }
  } else { // la ballenita se asoma y echa agua
    const P = 9, q = calm ? 4 : t % P, up = won ? 1 : Math.min(1, Math.max(0, Math.min(q / .7, (7.6 - q) / .7))), dw = Math.min(W * .19, 110), dh = dw * 58 / 82, s = 1 - (1 - up) ** 3;
    if (up > 0) { km = 2; kf = calm ? 0 : Math.floor(t * 6) % 12; kb = [(W < 560 ? W * .9 : cx + w * .95) - dw / 2, sea + 7 - dh * s + Math.sin(t * 1.3) * 1.5, dw, dh] }
  }
  u('uKm', km); u('uKa', ka); u('uKy', ky); u('uKb', ...kb); u('uKi', kf % c.k[2][0], kf / c.k[2][0] | 0); u('uE1', ...E1); u('uE2', ...E2);
  u('uLc', ...look.lc); u('uSea', ...hex(look.sea)); u('uFl', Math.max(bolt, flash * .5, fire)); sk.draw();
}

function lights(t, T) {
  const w = N * 10, h = R * 10; if (lm.width !== w || lm.height !== h) { lm.width = w; lm.height = h }
  lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1; lx.fillStyle = '#000'; lx.fillRect(0, 0, w, h); lx.globalCompositeOperation = 'lighter';
  const put = (x, y, r, a, c) => { if (a > .01) { lx.globalAlpha = Math.min(a, 1); lx.drawImage(dot(...c), (x - r) * 10, (y - r) * 10, r * 20, r * 20) } };
  cells.forEach((c, i) => { const x = i % N + .5, y = (i / N | 0) + .5;
    if (c.item === 3) { const k = end === 'won' ? .75 + .25 * Math.sin(t * 5 + i) : .42 + .4 * Math.max(0, Math.sin(t * 2.6 + i * 1.7)); put(x, y - .35, end === 'won' ? 2 : 1.7, k, end === 'won' ? [255, 205, 90] : [255, 150, 60]) }
    else if (c.item === 4 && T > c.t0) put(x, y, 3.4, Math.exp((c.t0 - T) * 4.5), look.a === 0 ? [255, 200, 225] : [255, 170, 70]), put(x, y, 1.6, .45 + .25 * Math.sin(t * 6 + i), look.a === 0 ? [200, 140, 255] : look.a === 2 ? [150, 130, 255] : [255, 70, 30]);
    else if (c.item === 2 && look.a > 1) put(x, y, 1, .2 + .12 * Math.sin(t * 2 + i), look.a === 3 ? [255, 60, 110] : [255, 200, 90]) });
  if (look.a === 2) { put(N * (.5 + .42 * Math.sin(t * .9)), -.4, 4, .34, [255, 190, 110]) }
  if (look.a === 3) for (let k = 0; k < 3; k++) put(N * (k + .5) / 3, R + .6, 4, .3 + .12 * Math.sin(t * 2.1 + k * 2), [255, 90, 20]);
  if (touch) hot = Math.min(1, hot + .2); else hot *= .82;
  if (hot > .02 && lights.p) put(lights.p[0], lights.p[1], 2.3, hot * .55, look.a === 3 ? [255, 200, 120] : [210, 240, 255]);
  if (heat > .01) put(flashAt[0], flashAt[1], 3.2, heat * (.8 + .2 * Math.sin(t * 9)), look.a === 0 ? [255, 160, 210] : [255, 120, 30]);
  if (touch) lights.p = touch;
}
function drawBoard(t, T) {
  const w = bd.canvas.clientWidth, h = bd.canvas.clientHeight; if (!w) return; fit(bd.canvas, w, h);
  let moving = false;
  cells.forEach((c, i) => {
    const k = calm ? 1 : Math.min(1, Math.max(0, (T - c.t0) / .26)); let v = c.a + (c.b - c.a) * (1 - (1 - k) ** 3); c.h = v; if (k < 1) moving = true;
    if (press === i && c.b === 1) v *= .72;
    data[i * 4] = v * 255; data[i * 4 + 1] = (c.item === 4 && T < c.t0 ? 0 : c.item) * 32; data[i * 4 + 2] = 0; data[i * 4 + 3] = c.hit ? 255 : 0 });
  lights(t, T);
  bd.tex('uS', data, N, R, true); bd.tex('uL', lm);
  const A = look.a, f = A === 3 ? .82 + .18 * Math.sin(t * 7.3) * Math.sin(t * 3.1) : 1;
  const sun = A === 2 ? [Math.sin(t * .9) * .75, -.62, .62] : A === 3 ? [-.62 + .1 * Math.sin(t * 3.7), -.66, .55] : [-.52 + .3 * Math.sin(t * .22), -.62, .66];
  const l = Math.hypot(...sun); bd.u('uSun', ...sun.map(x => x / l)); bd.u('uSc', ...look.sol.map(x => x * f + bolt * .9)); bd.u('uAmb', ...look.amb); bd.u('uK', look.k);
  bd.u('uG', N, R); bd.u('uT', t); bd.u('uA', A); bd.u('uFl', flash); bd.u('uFp', ...flashAt); bd.u('uFc', ...flashCol);
  bd.u('uRp', rip[0], rip[1]); bd.u('uRt', rip[2] < 0 ? -1 : T - rip[2]); bd.u('uSw', sweep < 0 ? -99 : (T - sweep) * 14 - 2);
  bd.draw();
}

/* ---------- Bucle ---------- */
let press = -1, id = 0, lastT = 0, lastR = 0, seeSky = true, seeBd = true, acc = [], frames = 0, gave = false;
const io = new IntersectionObserver(es => es.forEach(e => { if (e.target === host) seeBd = e.isIntersecting; else seeSky = e.isIntersecting }));
/* dt: tiempo entre dos cuadros dibujados; lo ideal son 33 ms */
function adapt(dt) {
  if (mode !== 'auto' || document.hidden || dt > 400) { acc = []; return }
  acc.push(dt); if (acc.length < 36) return;
  const md = acc.sort((a, b) => a - b)[20]; acc = [];
  if (md < 41) return;
  if (tier < SCALE.length - 1) tier++; else if (md > 60) { gave = true; stop() }
}
function tick(force) {
  const now = performance.now(), T = now / 1000, t = calm ? 7 : T % 600, dt = Math.min(.1, T - lastT); lastT = T;
  flash *= Math.exp(-dt * 2.6); heat *= Math.exp(-dt * .55); if (flash < .01) flash = 0;
  if (art === '2' && !calm) { bolt *= Math.exp(-dt * 5.5); if (T > boltNext) strike(T) } else bolt = 0;
  if (sk && (seeSky || force)) drawSky(t, T);
  if (bd && (seeBd || force)) drawBoard(t, T);
}
function loop(now) {
  if (!on) return; id = requestAnimationFrame(loop);
  if (now - lastR < 30) return; if (frames++) adapt(now - lastR); lastR = now; if (!document.hidden) tick();
}
function strike(T) {
  boltNext = T + 4.5 + Math.random() * 5; if (T - strike.at < 1) return; strike.at = T; bolt = 1; const W = innerWidth; boltX = W * (.45 + Math.random() * .5);
  glow('#cfd0ff', .26, 420) }
strike.at = 0;
function glow(c, a, ms) { const l = $('lux'); if (calm || !l) return; l.style.background = c; l.animate([{ opacity: a }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }) }

function start() {
  if (on || failed || gave || mode === 'no' || !host) return;
  const mk = (c, f) => { c ||= Object.assign(document.createElement('canvas'), { className: 'gl' }); c.setAttribute('aria-hidden', 'true'); return c };
  if (!bd) {
    const a = mk(), b = mk(); bd = engine(a, BOARD); sk = bd && engine(b, SKY);
    if (!bd || !sk) { failed = true; bd = sk = null; doc.classList.remove('gl', 'gls'); label(); return }
    for (const c of [a, b]) c.addEventListener('webglcontextlost', e => { e.preventDefault(); failed = true; stop(); label() });
    document.querySelector('.sky').prepend(b); io.observe(document.querySelector('.sky')); io.observe(host);
  }
  host.append(bd.canvas); on = true; doc.classList.add('gl'); paletteNow(); ready = ''; lay = null; layers();
  if (calm) { tick(true); setTimeout(() => tick(true), 400) } else { lastR = performance.now(); frames = 0; id = requestAnimationFrame(loop) }
}
function stop() { on = false; cancelAnimationFrame(id); doc.classList.remove('gl', 'gls') }
function paletteNow() { if (!bd) return; bd.u('uC1', ...col('--t1')); bd.u('uC2', ...col('--t2')); bd.u('uG1', ...col('--g1')); bd.u('uG2', ...col('--g2')) }
function label() { const b = $('luz'); if (b) b.textContent = 'Luces: ' + (failed ? 'no disponibles en este navegador' : MODES.find(m => m[0] === mode)[1]) }

window.Luces = {
  get on() { return on }, get tier() { return tier },
  /* Se llama al armar cada nivel */
  level(board, n, r, a) {
    host = board; art = a; look = LOOK[a]; end = ''; bolt = 0; heat = flash = 0; sweep = -9; boltNext = performance.now() / 1000 + 2;
    if (n * r !== cells.length || n !== N) { N = n; R = r; cells = Array.from({ length: n * r }, () => ({ a: 0, b: 0, h: 0, t0: 0, item: 0, hit: false })); data = new Uint8Array(n * r * 4) }
    if (on) { if (bd.canvas.parentNode !== host) host.append(bd.canvas); paletteNow(); layers() } else start();
  },
  /* Estado de cada casilla: alto (1 cerrada, 0 abierta), objeto y retraso de la animación */
  cell(i, h, item, hit, delay) { const c = cells[i]; if (!c) return; if (c.b !== h || c.item !== item) { c.a = c.h; c.b = h; c.t0 = performance.now() / 1000 + (delay || 0) } c.item = item; c.hit = hit; if (calm && on) { clearTimeout(this.q); this.q = setTimeout(() => tick(true), 20) } },
  state(s) { if (end !== s) { end = s; endT = performance.now() / 1000; if (s === 'won') sweep = endT; if (!s) { heat = 0; sweep = -9 } } },
  ripple(i) { rip = [i % N + .5, (i / N | 0) + .5, performance.now() / 1000] },
  blast(i) { if (calm) return; flashAt = [i % N + .5, (i / N | 0) + .5]; flash = 1.8; heat = 1; flashCol = look.a === 0 ? [1, .8, .6] : [1, .55, .2] },
  press(i) { press = i },
  get pixel() { return isPx() && on },
};
document.addEventListener('DOMContentLoaded', () => {
  label(); const b = $('board'), pos = e => { const r = b.getBoundingClientRect(); return [(e.clientX - r.left - 8) / (r.width - 16) * N, (e.clientY - r.top - 8) / (r.height - 16) * R] };
  b.addEventListener('pointerdown', e => { touch = pos(e); const c = e.target.closest('[data-i]'); press = c ? +c.dataset.i : -1 });
  b.addEventListener('pointermove', e => { if (touch || e.pointerType === 'mouse') touch = pos(e) }, { passive: true });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, e => { press = -1; if (e.pointerType !== 'mouse' || t === 'pointerleave') touch = null });
  $('luz').onclick = () => { if (failed) return; mode = MODES[(MODES.findIndex(m => m[0] === mode) + 1) % MODES.length][0]; set('bm-luz', mode); tier = mode === 'baja' ? 2 : 0; gave = false; acc = []; label(); mode === 'no' ? stop() : start() };
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (on) { layers(); if (calm) tick(true) } }, 150) });
});
}

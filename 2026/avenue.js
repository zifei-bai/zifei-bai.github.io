/* The two drives of the 2026 page, a small WebGL2 world: down Fifth Avenue, then between the Wasatch mountains to
   Yellowstone, and the clouds you fly through to reach them.
   Units are "toy metres": x to the right, y up, z away from the viewer. The page loads this file only when May is near. */

// facades (img/avenue_a.webp, 3 x 2 cells): width / height, ledge colour, awning colour
const FACE = [
  { r: .654, ledge: [.93, .80, .62], awn: [.86, .16, .18] },
  { r: .531, ledge: [.60, .52, .47], awn: [.13, .27, .42] },
  { r: .596, ledge: [.90, .78, .64], awn: [.12, .55, .56] },
  { r: .594, ledge: null, awn: [.36, .20, .13] },
  { r: .602, ledge: [.66, .54, .47], awn: null },
  { r: .577, ledge: null, awn: null }
];
// everything else (img/avenue_b.webp): x, y, width, height
const SHEET = [2048, 2244], CELL = { car: [10, 10, 1029, 1033], tower: [1059, 10, 330, 979], light: [1409, 10, 414, 537], lamp: [1409, 567, 272, 506], cart: [10, 1063, 411, 491], tree: [441, 1063, 365, 486], flag: [826, 1063, 344, 410], bus: [1190, 1093, 345, 393], c2: [826, 1506, 549, 380], suv: [1555, 1093, 365, 342], taxi: [1555, 1455, 338, 316], c1: [10, 1906, 803, 240], c3: [1395, 1791, 375, 218], mail: [1790, 1791, 157, 206], hydrant: [833, 1906, 126, 191], c4: [979, 1906, 296, 173], c5: [1790, 2017, 215, 128], blob: [1295, 2029, 128, 128], sign: [833, 2117, 336, 114] };

// the mountain road: two ranges (img/valley_a.webp) and what stands beside the road (img/valley_b.webp)
const PEAKS = [3072, 1484], RANGE = [[0, 12, 3072, 739], [0, 763, 3072, 706]];
const SIDE = [2048, 1536], THING = { gate: [10, 10, 1093, 905], body: [1123, 10, 887, 830], spruce: [1123, 860, 249, 457], aspen: [1392, 860, 267, 423], pine: [1679, 860, 329, 413], sign: [10, 935, 246, 367], van: [276, 935, 255, 306], arm: [551, 935, 207, 302], bison: [551, 1257, 335, 254], graze: [276, 1261, 236, 222], rocks: [1679, 1293, 352, 222], bloom: [906, 1337, 405, 187], calf: [1392, 1303, 210, 163], blob: [10, 1322, 128, 128] };
const TRIP = 320, LANE = -1.85; // length of the road before it repeats; the middle of the road, so that the car keeps to its lane

const WALL = 12.6, ROAD = 8.4, BLOCK = 52, GAP = 10, STEP = BLOCK + GAP, LOOP = STEP * 3, EYE = 3.2, FOCAL = 95;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), sm = (a, b, v) => ease(clamp((v - a) / (b - a)));

const HEAD = `#version 300 es
precision highp float;
uniform vec3 uBg[3]; uniform vec2 uRes; uniform float uHz;
vec3 sky(){ vec2 q=gl_FragCoord.xy/uRes; q.y=1.-q.y; vec3 c=q.y<.66?mix(uBg[0],uBg[1],q.y/.66):mix(uBg[1],uBg[2],(q.y-.66)/.34);
  return mix(c,uBg[1],1.-clamp(length((q-vec2(.55,.58))/vec2(.9,.6))/.75,0.,1.)); } // the same backdrop as the page
float haze(float d){ float t=clamp((d-26.)/uHz,0.,1.); return 1.-(1.-t)*(1.-t*t); }
float glare(){ return .72*smoothstep(.86,1.,gl_FragCoord.y/uRes.y); } // the light from above, so the bar stays readable
out vec4 o;
`;
const PROJ = `uniform vec4 uP; uniform vec3 uCam; const float A=(900.+.6)/(900.-.6), B=-2.*900.*.6/(900.-.6);
vec4 proj(vec3 p){ return vec4(p.x*uP.x,p.y*uP.y+uP.z*p.z,p.z*A+B,p.z); }
uniform float uK; float bend(float z){ z=max(z,0.); return uK*z*z/(1.+z/120.); }`; // the road curves gently
const bend = (k, z) => z > 0 ? k * z * z / (1 + z / 120) : 0;

const WALLS = [`#version 300 es
in vec3 aPos; in vec3 aUv; in vec4 aCol; out vec3 vUv; out vec4 vCol; out vec2 vY; ${PROJ}
void main(){ vec3 p=aPos-uCam; vUv=aUv; vCol=aCol; vY=vec2(aPos.y,p.z); gl_Position=proj(p); }`, HEAD + `precision highp sampler2DArray; uniform sampler2DArray uT; in vec3 vUv; in vec4 vCol; in vec2 vY;
void main(){ vec3 c=mix(vec3(1),texture(uT,vUv).rgb,vCol.a)*vCol.rgb; c*=mix(.66,1.,smoothstep(-.4,3.6,vY.x)); float t=haze(vY.y); o=vec4(mix(c,sky(),max(t,glare())),1.)*(1.-smoothstep(.80,.99,t)); }`];

const GROUND = [`#version 300 es
in vec3 aPos; out vec3 vP; uniform float uS; ${PROJ}
void main(){ vec3 p=aPos-vec3(uCam.xy,0.); vP=vec3(aPos.x,aPos.z+uS,p.z); gl_Position=proj(p); }`, HEAD + `in vec3 vP;
float box(vec2 p,vec2 h,float r){ vec2 q=abs(p)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  float x=vP.x,ax=abs(x),s=vP.y,sb=mod(s,${STEP.toFixed(1)}),wx=fwidth(x)+.012,ws=fwidth(s)+.012;
  vec3 c=vec3(.455,.475,.555); c*=1.+.035*sin(x*3.74)-.02*sin(s*.7+x);
  float cr=smoothstep(${(BLOCK - .4).toFixed(1)},${(BLOCK + 1.5).toFixed(1)},sb)*(1.-smoothstep(${(STEP - 1.2).toFixed(1)},${STEP.toFixed(1)},sb)); // the cross street
  #define BAND(v,a,b,w) (smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v)))
  float lane=BAND(x,5.2,8.2,wx)*BAND(sb,4.6,46.4,ws); c=mix(c,vec3(.73,.36,.31),lane*.82);
  vec3 paint=vec3(.97,.96,.93); float k=0.;
  float fine=1.-smoothstep(1.2,3.6,ws); // dashes melt together far away
  float dash=mix(.5,BAND(mod(s+1.,6.2),.6,3.6,ws),fine);
  k=max(k,(BAND(ax,1.60,1.80,wx)+BAND(x,-5.14,-4.94,wx))*dash*BAND(sb,4.6,45.6,ws)); k=max(k,BAND(x,4.94,5.16,wx)*BAND(sb,4.6,45.6,ws));
  float zx=mix(.5,smoothstep(.25-wx,.25+wx,abs(fract(x/1.52)-.5)),1.-smoothstep(.5,1.5,wx));
  k=max(k,zx*step(ax,7.95)*(BAND(sb,48.3,51.3,ws)+BAND(sb,.7,3.7,ws))); k=max(k,step(ax,8.1)*BAND(sb,46.5,47.1,ws));
  float zs=mix(.5,smoothstep(.25-ws,.25+ws,abs(fract(s/1.52)-.5)),1.-smoothstep(.5,1.5,ws)); k=max(k,zs*BAND(ax,9.4,12.2,wx)*BAND(sb,53.0,61.0,ws));
  c=mix(c,paint,clamp(k,0.,1.)*.93);
  float d=box(vec2(ax-(${ROAD.toFixed(1)}+30.),sb-${(BLOCK / 2).toFixed(1)}),vec2(30.,${(BLOCK / 2).toFixed(1)}),2.2),wd=max(wx,ws*.7),side=1.-smoothstep(-wd,wd,d);
  vec3 pave=vec3(.86,.83,.80); vec2 g=abs(fract(vec2(ax,s)/1.75)-.5); float j=max(smoothstep(.5-wx*.6-.018,.5,g.x)*(1.-smoothstep(.2,.8,wx)),smoothstep(.5-ws*.6-.018,.5,g.y)*(1.-smoothstep(.2,.8,ws)));
  pave*=1.-.13*j; pave=mix(vec3(.96,.94,.91),pave,smoothstep(.30-wd,.42+wd,-d)); c*=1.-.28*(1.-smoothstep(0.,1.1,d)); c=mix(c,pave,side);
  c*=1.-.30*smoothstep(10.4,12.7,ax)*(1.-cr);
  float shade=(1.-smoothstep(-5.6,-3.2,x+1.3*sin(s*.115)))*(1.-cr); c*=mix(vec3(1.05,1.03,.99),vec3(.77,.80,.89),shade); // the left row keeps the sun off
  float t=haze(vP.z); o=vec4(mix(c,sky(),t),1.)*(1.-smoothstep(.86,1.,t));
}`];

const CARDS = [`#version 300 es
in vec3 aPos; in vec2 aUv; in vec2 aE; out vec2 vUv; out vec2 vE; out float vZ; ${PROJ}
void main(){ vUv=aUv; vE=aE; vZ=aPos.z; gl_Position=proj(aPos); }`, HEAD + `uniform sampler2D uT; uniform float uFog; in vec2 vUv; in vec2 vE; in float vZ;
void main(){ vec4 c=texture(uT,vUv); if(c.a<.004) discard; float t=vE.y>0.?vE.y:uFog*haze(vZ); if(uFog>0.){ t=max(t,glare()*(vE.y<0.?.2:1.)); c.rgb=mix(c.rgb,sky()*c.a,t); } else c.rgb=mix(c.rgb*1.03,vec3(c.a),vE.y); o=c*vE.x; }`];

const HILLS = [`#version 300 es
in vec3 aPos; in vec3 aUv; out vec3 vUv; out vec2 vY; uniform vec2 uHi; ${PROJ}
void main(){ vec3 p=vec3(aPos.xy*uHi,aPos.z)-uCam; p.x+=bend(p.z); vUv=aUv; vY=vec2(aPos.y,p.z); gl_Position=proj(p); }`, HEAD + `uniform sampler2D uT; uniform float uFar; in vec3 vUv; in vec2 vY;
void main(){ vec4 c=texture(uT,vUv.xy); if(c.a<.004) discard; c.rgb*=mix(vec3(.86,.90,1.02),vec3(1.06,1.03,.98),vUv.z);
  float d=clamp((vY.y-60.)/uFar,0.,1.),t=.62*d*(2.-d)+.30*exp(-vY.x/7.)*smoothstep(60.,300.,vY.y); t=max(t,glare()); // thin mist lies in the valley
  o=vec4(mix(c.rgb,sky()*c.a,min(t,1.)),c.a); }`];

const MEADOW = [`#version 300 es
in vec3 aPos; out vec3 vP; uniform float uS; ${PROJ}
void main(){ vec3 p=aPos-vec3(uCam.xy,0.); vP=vec3(aPos.x,aPos.z+uS,p.z); gl_Position=proj(p); }`, HEAD + `in vec3 vP; uniform float uK,uTime;
float hash(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float noise(vec2 p,float c){ float n=${TRIP.toFixed(1)}/c; p/=c; vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); float a=mod(i.y,n),b=mod(i.y+1.,n); return mix(mix(hash(vec2(i.x,a)),hash(vec2(i.x+1.,a)),f.x),mix(hash(vec2(i.x,b)),hash(vec2(i.x+1.,b)),f.x),f.y); }
#define BAND(v,a,b,w) (smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v)))
void main(){
  float z=vP.z,x=vP.x-uK*z*z/(1.+z/120.),s=vP.y,q=6.28318/${TRIP.toFixed(1)},wx=fwidth(x)+.012,ws=fwidth(s)+.012,near=1.-smoothstep(.35,1.6,ws),r=x-(${LANE.toFixed(2)}),ar=abs(r);
  vec2 p=vec2(x,s); float big=noise(p,20.),mid=noise(p+7.,5.),low=noise(p,1.6),tuft=noise(p,.4),fine=1.-smoothstep(.05,.22,ws),blade=.6*noise(vec2(x*1.3,s),.16)+.4*noise(p*1.,.08);
  vec3 c=mix(vec3(.42,.54,.20),vec3(.66,.73,.33),big*.6+mid*.4); c=mix(c,vec3(.80,.77,.44),.45*smoothstep(.62,.86,mid)*big); c*=1.+.24*(low-.5)+.30*(tuft-.5)*near+.42*(blade-.5)*fine;
  vec2 g=vec2(x,s)/.8,gi=floor(g); float gn=mod(gi.y,400.),h1=hash(vec2(gi.x,gn)),h2=hash(vec2(gi.x+9.,gn+3.)); float fl=(1.-smoothstep(.075,.075+ws*1.6+.01,length(g-gi-vec2(.2+.6*h1,.2+.6*h2))))*step(.45,fract(h1*7.7))*smoothstep(.50,.66,noise(p+3.,8.))*(1.-smoothstep(.15,.5,ws)); c=mix(c,h2>.6?vec3(.99,.84,.26):h2>.3?vec3(.97,.96,1.):vec3(.76,.66,.96),fl*.95); // small flowers
  float rv=-17.4+2.3*sin(q*3.*s)+1.2*sin(q*7.*s+1.),rw=2.3+.5*sin(q*5.*s+2.),d=abs(x-rv)-rw+.35*(mid-.5); // the river
  c=mix(c,vec3(.80,.74,.60)*(.92+.16*low),1.-smoothstep(.5-wx,.95+wx,d)); float w=1.-smoothstep(-wx,wx+.06,d);
  vec3 wa=mix(vec3(.16,.58,.66),vec3(.10,.42,.58),smoothstep(0.,-1.7,d)); float rip=noise(vec2(x*2.6+mid,s-uTime*2.4+3.*mid),1.); wa*=.92+.2*noise(vec2(x*1.2,s-uTime*1.6),2.); wa+=vec3(.42,.52,.5)*smoothstep(.72,.86,rip)*(.12+.5*near)*smoothstep(0.,-.4,d); wa=mix(wa,vec3(.93,.97,.96),.8*smoothstep(-.30,-.05,d)*step(.35,low)); c=mix(c,wa,w);
  float edge=4.75+.35*(mid-.5)+.3*(low-.5); vec3 gravel=vec3(.74,.69,.60)*(.88+.24*mix(.5,tuft,near)); c*=1.-.22*(1.-smoothstep(edge,edge+1.2,ar)); c=mix(c,gravel,1.-smoothstep(edge-wx-.05,edge+wx+.05,ar));
  vec3 tar=vec3(.40,.42,.47)*(1.+.10*(low-.5)*near+.05*(mid-.5)); tar*=1.-.09*(BAND(abs(ar-1.85),.55,1.05,.18)); tar*=1.-.16*BAND(mod(s,10.),0.,.10,ws)*near;
  float k=BAND(ar,3.42,3.58,wx); tar=mix(tar,vec3(.96,.95,.92),k*.92); float dash=mix(.44,BAND(mod(s,8.),.4,3.9,ws),1.-smoothstep(1.4,4.,ws)); tar=mix(tar,vec3(1.,.77,.16),BAND(ar,-.1,.09,wx)*dash*.95);
  c=mix(c,tar,1.-smoothstep(3.92-wx,3.92+wx,ar)); c*=1.-.20*smoothstep(.50,.72,noise(p+50.,40.)); // drifting cloud shade
  float t=haze(z); o=vec4(mix(c*vec3(1.05,1.03,.98),sky(),t*.92),1.)*(1.-smoothstep(.90,1.,t));
}`];

const FILL = [`#version 300 es
in vec3 aPos; void main(){ gl_Position=vec4(aPos.xy,0.,1.); }`, HEAD + `uniform float uA; void main(){ o=vec4(mix(sky(),vec3(1.),.78),1.)*uA; }`];

const picture = (src, o) => fetch(new URL(src, import.meta.url)).then(r => { if (!r.ok) throw r.status; return r.blob(); }).then(b => createImageBitmap(b, o));
const rest = () => new Promise(r => requestAnimationFrame(() => r()));

export default async function avenue(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const build = ([v, f]) => {
    const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); });
    ['aPos', 'aUv', 'aCol', 'aE'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u };
  };
  const walls = build(WALLS), ground = build(GROUND), cards = build(CARDS), fill = build(FILL); let hills = null, meadow = null, land = null, asked = 0;

  /* ---- pictures, uploaded a piece per frame so the page does not stutter ---- */
  const [fa, fb] = await Promise.all([picture('img/avenue_a.webp'), picture('img/avenue_b.webp', { premultiplyAlpha: 'premultiply' })]);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic'), sharp = t => { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
  const CW = fa.width / 3, CH = fa.height / 2, cut = document.createElement('canvas'), cg = cut.getContext('2d'); cut.width = CW; cut.height = CH;
  const T0 = gl.createTexture(), T1 = gl.createTexture(), L3 = gl.TEXTURE_2D_ARRAY;
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(L3, T0); gl.texStorage3D(L3, 1 + Math.floor(Math.log2(Math.max(CW, CH))), gl.RGBA8, CW, CH, 6); sharp(L3);
  if (aniso) gl.texParameterf(L3, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  for (let i = 0; i < 6; i++) { await rest(); cg.drawImage(fa, i % 3 * CW, (i / 3 | 0) * CH, CW, CH, 0, 0, CW, CH); gl.activeTexture(gl.TEXTURE0); gl.texSubImage3D(L3, 0, 0, 0, i, CW, CH, 1, gl.RGBA, gl.UNSIGNED_BYTE, cut); }
  await rest(); gl.generateMipmap(L3); fa.close && fa.close(); await rest();
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, fb); sharp(gl.TEXTURE_2D); await rest(); gl.generateMipmap(gl.TEXTURE_2D); fb.close && fb.close();

  /* ---- the two rows of buildings, three blocks long, then it repeats ---- */
  const V = [], quad = (a, b, c, d, uv, l, col) => { const w = [a, b, c, a, c, d], q = [[uv[0], uv[3]], [uv[2], uv[3]], [uv[2], uv[1]], [uv[0], uv[3]], [uv[2], uv[1]], [uv[0], uv[1]]]; w.forEach((p, i) => V.push(...p, q[i][0], q[i][1], l, ...col)); };
  const tint = (c, k, t) => [c[0] * k, c[1] * k, c[2] * k * (t ? 1.09 : 1), 0], ALL = [0, 0, 1, 1], NONE = [0, 0, 0, 0];
  const row = (sg, plan) => {
    const X = sg * WALL, lit = sg > 0 ? [1.06, 1.03, .98, 1] : [.80, .83, .93, 1], face = sg > 0 ? 1 : .8, end = [.90, .91, .97, 1];
    plan.forEach((block, bi) => {
      const sum = block.reduce((a, [l, h]) => a + FACE[l].r * h, 0); let z = bi * STEP;
      block.forEach(([l, h], i) => {
        const w = FACE[l].r * h * BLOCK / sum, z1 = z + w, F = FACE[l], uv = sg < 0 ? ALL : [1, 0, 0, 1];
        quad([X, 0, z], [X, 0, z1], [X, h, z1], [X, h, z], uv, l, lit);
        const body = F.ledge || (l === 3 ? [.42, .35, .32] : [.30, .50, .80]);
        if (!i) for (let j = 0; j < 3; j++) { const m = j ? (l + j * 2) % 6 : l, a = X + sg * j * 13.4, b = a + sg * 13.4, hh = j ? 17 + 4 * ((l + j) % 3) : h; quad([a, 0, z], [b, 0, z], [b, hh, z], [a, hh, z], sg < 0 ? [1, 0, 0, 1] : ALL, m, end); }
        else quad([X, 0, z], [X + sg * 14, 0, z], [X + sg * 14, h, z], [X, h, z], NONE, 0, tint(body, .86));
        if (F.ledge) { // a ledge that sticks out over the street
          const o = X - sg * .75, y0 = h - 1.25, y1 = h + .35, c = F.ledge; quad([o, y0, z], [o, y0, z1], [o, y1, z1], [o, y1, z], NONE, 0, tint(c, face * 1.04, sg < 0)); quad([o, y0, z], [X, y0, z], [X, y1, z], [o, y1, z], NONE, 0, tint(c, .84)); quad([o, y0, z], [o, y0, z1], [X, y0, z1], [X, y0, z], NONE, 0, tint(c, .52));
        }
        if (F.awn) { // a striped awning over the shop windows
          const n = Math.round(w * .74 / 1.05), za = z + (w - n * 1.05) / 2, o = X - sg * 1.9, yt = 5.1, yb = 3.95, cream = [.98, .95, .88];
          for (let j = 0; j < n; j++) { const c = j % 2 ? cream : F.awn, a = za + j * 1.05, b = a + 1.05; quad([o, yb, a], [o, yb, b], [X, yt, b], [X, yt, a], NONE, 0, tint(c, face * 1.12, sg < 0)); quad([o, yb - .5, a], [o, yb - .5, b], [o, yb, b], [o, yb, a], NONE, 0, tint(c, face * .97, sg < 0)); }
          V.push(...[[o, yb - .5, za], [X, yb - .5, za], [X, yt, za], [o, yb - .5, za], [X, yt, za], [o, yb, za]].flatMap(p => [...p, 0, 0, 0, ...tint(F.awn, .74)]));
        }
        z = z1;
      });
    });
  };
  // taller ones behind the front row
  const high = (sg, z, w, h, l, off = 8) => {
    const X = sg * (WALL + off), v = l === 5 ? [0, .56] : l === 2 ? [.20, .74] : [.17, .72], t = w / FACE[l].r * (v[1] - v[0]), col = sg > 0 ? [1, 1, 1, 1] : [.82, .85, .95, 1];
    for (let y = h; y > 0; y -= t) { const b = y - t; quad([X, b, z], [X, b, z + w], [X, y, z + w], [X, y, z], [0, v[0], 1, v[1]], l, col); quad([X, b, z], [X + sg * w, b, z], [X + sg * w, y, z], [X, y, z], [0, v[0], 1, v[1]], l, [.88, .90, .98, 1]); }
    quad([X - sg * .4, h - .2, z - .4], [X + sg * w, h - .2, z - .4], [X + sg * w, h + .9, z - .4], [X - sg * .4, h + .9, z - .4], NONE, 0, tint(l === 5 ? [.80, .88, .96] : [.92, .84, .74], .92)); quad([X - sg * .4, h - .2, z - .4], [X - sg * .4, h - .2, z + w], [X - sg * .4, h + .9, z + w], [X - sg * .4, h + .9, z - .4], NONE, 0, tint(l === 5 ? [.80, .88, .96] : [.92, .84, .74], sg > 0 ? 1.02 : .84));
  };
  row(-1, [[[0, 22], [1, 21], [5, 25], [2, 22]], [[4, 21], [3, 22], [2, 24], [1, 22]], [[5, 24], [0, 22], [4, 21], [2, 23]]]);
  row(1, [[[3, 23], [2, 22], [4, 21], [5, 25]], [[1, 22], [5, 25], [0, 22], [4, 21]], [[2, 23], [1, 22], [3, 22], [0, 23]]]);
  high(-1, 20, 15, 41, 5); high(-1, 74, 14, 35, 1, 10); high(-1, 103, 14, 45, 2); high(-1, 142, 15, 38, 5, 11); high(1, 6, 14, 37, 2, 10); high(1, 47, 15, 46, 5, 11); high(1, 83, 14, 36, 1); high(1, 127, 15, 43, 5); high(1, 160, 14, 37, 2, 10);
  const count = V.length / 10;

  const vao = (data, use) => { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (data) gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); const st = use.reduce((n, u) => n + u[1], 0) * 4; let o = 0; use.forEach(([i, n]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, o); o += n * 4; }); return { a, b }; };
  const city = vao(V, [[0, 3], [1, 3], [2, 4]]), floor = vao([[-75, .7], [75, .7], [75, 400], [-75, .7], [75, 400], [-75, 400]].flatMap(([x, z]) => [x, 0, z]), [[0, 3]]), full = vao([-1, -1, 0, 3, -1, 0, -1, 3, 0], [[0, 3]]), loose = vao(null, [[0, 3], [1, 2], [3, 2]]);

  /* ---- things standing along the street: kind, x, height, z, mirrored ---- */
  const props = [];
  for (let b = 0; b < 3; b++) for (const sg of [-1, 1]) {
    const z = b * STEP, at = (k, x, h, dz, o = {}) => props.push({ k, x: sg * x, h, z: z + dz, flip: sg > 0, ...o });
    at('light', ROAD + .75, 7.6, 47.6, { hang: 1 }); if (sg < 0 || b === 1) props.push({ k: 'sign', x: sg * (ROAD - 1.35), h: .95, z: z + 47.5, y: 5.35, mid: 1 });
    [8, 33].forEach((q, i) => at('lamp', ROAD + .85, 7.4, q + (sg > 0 ? 6 : 0) + i, { hang: 1 })); [3, 21, 39].forEach((q, i) => { if ((b + i + (sg > 0)) % 4) at('tree', ROAD + 1.7, 5.7 + (i + b) % 2 * .7, q + (sg > 0 ? 3 : 0), { mid: 1 }); });
    [[13, 17.5], [27, 31.5, 36], [6, 10.5]][(b + (sg > 0 ? 1 : 0)) % 3].forEach(q => at('flag', WALL - .1, 4.6, q, { y: 6.3, hang: 1, wave: q }));
    at(['cart', 'mail', 'hydrant'][(b + (sg > 0 ? 1 : 0)) % 3], [10.6, 9.5, 9.3][(b + (sg > 0 ? 1 : 0)) % 3], [3.3, 1.7, 1.25][(b + (sg > 0 ? 1 : 0)) % 3], 25.5, { mid: 1 }); at('hydrant', 9.3, 1.25, 44, { mid: 1 });
  }
  const lanes = [[-6.8, 7.6, ['taxi', 'suv', 'taxi']], [-3.4, 9.2, ['suv', 'taxi']], [3.4, 8.4, ['taxi', 'taxi', 'suv']], [6.8, 6.4, ['bus', 'taxi']]], FAR = 226;
  const cars = lanes.flatMap(([x, v, ks], i) => ks.map((k, j) => ({ k, x, v, z: 20 + i * 11 + j * FAR / ks.length, h: k === 'bus' ? 3.5 : k === 'suv' ? 2.35 : 2.2 })));

  /* ---- clouds, one after another past the camera ---- */
  const N = 30, sky = [...Array(N)].map((_, i) => { const a = i * 2.39996 + .6, u = i / N, r = mix(.16, .62, sm(.42, .6, u)) + mix(1.02, .7, u) * Math.sqrt((i * .618 + .3) % 1); return { x: Math.cos(a) * r, y: Math.sin(a) * r, t: i / N, k: 'c' + (1 + i % 3), w: .8 + .5 * ((i * .37) % 1), f: i % 2 }; });

  let buf = new Float32Array(9000), n = 0, D = 1, W = 0, H = 0, dist = 0, T = 0, dead = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; canvas.dispatchEvent(new Event('gone')); });
  const put = (p, uv, a, f) => { if (n + 42 > buf.length) { const b = new Float32Array(buf.length * 2); b.set(buf); buf = b; } for (const i of [0, 1, 2, 0, 2, 3]) { buf[n++] = p[i][0]; buf[n++] = p[i][1]; buf[n++] = p[i][2]; buf[n++] = uv[i][0]; buf[n++] = uv[i][1]; buf[n++] = a; buf[n++] = f; } };
  const corners = (cell, sheet) => { const o = {}; for (const k in cell) { const [x, y, w, h] = cell[k], u0 = x / sheet[0], u1 = (x + w) / sheet[0], v0 = y / sheet[1], v1 = (y + h) / sheet[1]; o[k] = [[[u0, v1], [u1, v1], [u1, v0], [u0, v0]], [[u1, v1], [u0, v1], [u0, v0], [u1, v0]]]; } return o; }, uvs = corners(CELL, SHEET), uvt = corners(THING, SIDE);
  const send = () => { gl.bindVertexArray(loose.a); gl.bindBuffer(gl.ARRAY_BUFFER, loose.b); gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, n), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, n / 7); };
  const use = (q, s, cam) => { gl.useProgram(q.p); gl.uniform3fv(q.u.uBg, s.bg); gl.uniform2f(q.u.uRes, W, H); gl.uniform1f(q.u.uHz, (cam && cam.hz) || 176); if (q.u.uK) gl.uniform1f(q.u.uK, cam.k || 0); if (q.u.uP) gl.uniform4f(q.u.uP, ...cam.p); if (q.u.uCam) gl.uniform3f(q.u.uCam, cam.x, cam.y, cam.z || 0); };

  /* ---- the road to Yellowstone: loaded on its own, before the plane takes off again ---- */
  const T2 = gl.createTexture(), T3 = gl.createTexture(), stand = [];
  const plant = () => { // what stands beside the road, the same every time
    let q = 7; const R = () => (q = (q * 16807) % 2147483647) / 2147483647, add = (k, x, h, z, o = {}) => stand.push({ k, x: x + LANE, h, z: ((z % TRIP) + TRIP) % TRIP, flip: R() > .5 ? 1 : 0, ...o });
    for (const sg of [-1, 1]) for (let z = 0; z < TRIP; z += 5.6) { // the edge of the forest, in loose groups
      const wood = .5 + .5 * Math.sin(z * 6.28318 / TRIP * 3 + (sg > 0 ? 1.2 : 4)); if (R() > .42 + .55 * wood) continue;
      const k = R() < .58 ? 'spruce' : R() < .55 ? 'pine' : 'aspen', far = sg < 0 ? 20.5 + R() * 6 : 11 + (1 - wood) * 7 + R() * 9; add(k, sg * far, (k === 'spruce' ? 8 : 6.4) + R() * 3.4, z + R() * 3);
      if (R() < wood) add('spruce', sg * (far + 2.4 + R() * 2.5), 7.5 + R() * 4, z + 2.4);
    }
    for (let i = 0; i < 26; i++) { const sg = i % 2 ? 1 : -1; add(R() < .62 ? 'bloom' : 'rocks', sg * (6.6 + R() * (sg < 0 ? 4.6 : 6)), 1 + R() * .7, i * TRIP / 26 + R() * 6); }
    for (let i = 0; i < 64; i++) { const sg = i % 2 ? 1 : -1; add('bloom', sg * (5.9 + R() * R() * (sg < 0 ? 6 : 11)), .4 + R() * .42, i * 5 + R() * 4); }
    add('sign', 6.2, 3.1, 96, { flip: 0 }); add('sign', 6.2, 3.1, 256, { flip: 0 });
    [['bison', 11, 3.1, 126], ['calf', 8.8, 1.7, 123], ['graze', 14, 2.7, 131], ['bison', 17.5, 3, 140], ['graze', 10.4, 2.7, 144], ['bison', -8.4, 3.1, 196], ['calf', -10, 1.7, 193], ['graze', 9.6, 2.8, 286], ['bison', 13.5, 3.1, 292], ['graze', -9.4, 2.7, 38]].forEach(([k, x, h, z], i) => add(k, x, h, z, { flip: i % 3 === 1 ? 1 : 0 }));
  };
  // ridges run down into the valley one behind the other, each turned toward the viewer: its foot leans out, its crest leans back
  const slope = () => {
    const L = [[], []], PART = [[0, 0, .6], [1, .4, 1], [0, .4, 1], [1, 0, .6], [0, .2, .8], [1, .22, .82]];
    const lay = (layer, sg, c, z0, H, inner, wide, deep, lean) => {
      const [i, ua, ub] = PART[c], [x, y, w, h] = RANGE[i], l = Math.hypot(wide, deep), nx = deep / l, nz = -wide / l, n = 26, m = 5, V = [];
      // a: 0 at the far inner end .. 1 at the near outer end; the ridge comes down to the meadow at its inner end
      const P = (a, b) => { const u = sg < 0 ? mix(ub, ua, a) : mix(ua, ub, a), t = Math.pow(sm(0, .46, a), .75) * (1 - .5 * sm(.9, 1, a)), f = lean * Math.pow(1 - b, 1.4); return [sg * (inner + wide * a - nx * f), b * H * t, z0 + deep * (1 - a) + nz * f, (x + u * w) / PEAKS[0], (y + h * (1 - b * mix(Math.pow(t, .7), 1, t * t))) / PEAKS[1], sg > 0 ? .85 : .42]; };
      for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { const a = j / n, b = (j + 1) / n, c = k / m, d = (k + 1) / m, A = P(a, c), B = P(b, c), C = P(b, d), D = P(a, d); V.push(...A, ...B, ...C, ...A, ...C, ...D); }
      L[layer].push([z0, V]);
    };
    [0, 3, 4, 1, 2, 5, 3, 1].forEach((c, i) => lay(1, -1, c, i * 40, [42, 46, 40, 38, 58, 42, 48, 40][i], 33 + i % 3 * 3, 92, 62, 13)); [1, 4, 5, 0, 3, 2, 1, 4].forEach((c, i) => lay(1, 1, c, 20 + i * 40, [40, 42, 44, 46, 44, 58, 42, 38][i], 32 + i % 2 * 4, 92, 62, 13));
    [1, 0, 3, 4].forEach((c, i) => lay(0, -1, c, 30 + i * 80, 84 + i % 2 * 10, 74, 190, 100, 20)); [0, 5, 1, 2].forEach((c, i) => lay(0, 1, c, 60 + i * 80, 86 + i % 3 * 8, 72, 190, 100, 20));
    const data = [], part = []; L.forEach(l => { const from = data.length / 6; l.sort((a, b) => b[0] - a[0]); l.forEach(q => data.push(...q[1])); part.push([from, data.length / 6 - from]); });
    // and the head of the valley, square to the road
    const from = data.length / 6; [[1, 560, 104, 84, .5], [0, 500, 76, -56, .75]].forEach(([i, z, H, cx, lit]) => { const [x, y, w, h] = RANGE[i], W2 = H * w / h / 2, u0 = x / PEAKS[0], u1 = (x + w) / PEAKS[0], v0 = y / PEAKS[1], v1 = (y + h) / PEAKS[1], P = (a, b) => [cx + a * W2, b * H, z, a < 0 ? u0 : u1, b ? v0 : v1, lit]; data.push(...[P(-1, 0), P(1, 0), P(1, 1), P(-1, 0), P(1, 1), P(-1, 1)].flat()); });
    return { v: vao(data, [[0, 3], [1, 3]]), part, head: [from, 12] };
  };
  const load2 = async () => {
    const opt = { premultiplyAlpha: 'premultiply' }, [a, b] = await Promise.all([picture('img/valley_a.webp', opt), picture('img/valley_b.webp', opt)]); hills = build(HILLS); await rest(); meadow = build(MEADOW); await rest();
    for (const [t, im, unit] of [[T2, a, gl.TEXTURE2], [T3, b, gl.TEXTURE3]]) { // in strips, one a frame
      gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(im.width)), gl.RGBA8, im.width, im.height); sharp(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      const n = Math.ceil(im.height / 300); for (let i = 0; i < n; i++) { const y = i * 300, h = Math.min(300, im.height - y), bit = await createImageBitmap(im, 0, y, im.width, h, opt); await rest(); gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, bit); bit.close && bit.close(); }
      await rest(); gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); im.close && im.close();
    }
    plant(); const l = slope(); l.floor = vao([[-190, .7], [190, .7], [190, 700], [-190, .7], [190, 700], [-190, 700]].flatMap(([x, z]) => [x, 0, z]), [[0, 3]]); land = l;
  };
  let along = 40, gate = null;
  const valley = s => {
    let go = s.go; // the park gate waits at a fixed place in the scroll, so the road hurries on when it has to
    if (s.gate == null) gate = null; else { if (gate == null) gate = Math.max(s.gate, 0) + 20; gate -= go; if (gate > s.gate) { go += gate - s.gate; gate = s.gate; } }
    along += go; const S = ((along % TRIP) + TRIP) % TRIP, r = s.rise, near = s.portrait ? 3.7 : 6, sway = (Math.sin(T * .33) * .3 + Math.sin(T * .21 + 2) * .18) * (s.portrait ? .6 : 1), eye = EYE + .3 + 15 * r * r, cx = sway * .6 + s.mx * .22;
    const k = .0013 * Math.sin(along * .0105) + .0005 * Math.sin(along * .023 + 1), cam = { p: [2 * FOCAL * s.U / s.vw, 2 * FOCAL * s.U / s.vh, s.portrait ? .02 : .02, 0], x: cx, y: eye, k, hz: 330 };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    const rocks = far => { use(hills, s, cam); gl.uniform1i(hills.u.uT, 2); gl.uniform1f(hills.u.uFar, far); gl.uniform2f(hills.u.uHi, s.portrait ? .84 : 1, s.portrait ? 1.6 : 1); gl.bindVertexArray(land.v.a); };
    n = 0; [['c1', -250, 146, 270, .3], ['c3', 110, 140, 130, .22], ['c2', 330, 142, 200, .3], ['c5', 470, 160, 110, .2]].forEach(([c, x, y, w, f], i) => { const q = CELL[c], h = w * q[3] / q[2], X = ((x + T * (1.2 + i * .5) + 520) % 1040) - 520 + bend(k, 420), a = sm(-520, -400, X) * (1 - sm(400, 520, X)); put([[X - w / 2, y - h / 2, 600], [X + w / 2, y - h / 2, 600], [X + w / 2, y + h / 2, 600], [X - w / 2, y + h / 2, 600]], uvs[c][0], a * .94, f); }); // fair-weather clouds
    use(cards, s, cam); gl.uniform1i(cards.u.uT, 1); gl.uniform1f(cards.u.uFog, 0); send();
    rocks(760); gl.uniform3f(hills.u.uCam, cam.x * .3, cam.y, 0); gl.drawArrays(gl.TRIANGLES, ...land.head);
    use(meadow, s, cam); gl.uniform1f(meadow.u.uS, S); gl.uniform1f(meadow.u.uTime, T); gl.bindVertexArray(land.floor.a); gl.drawArrays(gl.TRIANGLES, 0, 6);
    for (let l = 0; l < 2; l++) { rocks(l ? 560 : 620); for (let c = 2; c >= -1; c--) { gl.uniform3f(hills.u.uCam, cam.x, cam.y, S - c * TRIP); gl.drawArrays(gl.TRIANGLES, ...land.part[l]); } }
    // cards, far to near
    const Q = []; for (const o of stand) for (let c = 0; c < 2; c++) { const z = o.z - S + c * TRIP; if (z > .9 && z < 300) Q.push([z, o]); }
    if (gate != null && gate > .8) for (let i = 3; i >= 0; i--) Q.push([gate + i * .34, { k: 'gate', x: LANE, h: 19.9, flip: 0, a: s.gateA, sh: 0 }]);
    const vz = 50 + 9 * Math.sin(T * .19); Q.push([vz, { k: 'van', x: .15 * Math.sin(T * .7), h: 3.05, flip: 0, y: .03 * Math.abs(Math.sin(T * 7)) }]); Q.push([near, null]); Q.sort((a, b) => b[0] - a[0]); n = 0;
    const flat = (x, z, a, b, o = .9) => put([[x - a - cx, .03 - eye, z - b], [x + a - cx, .03 - eye, z - b], [x + a - cx, .03 - eye, z + b], [x - a - cx, .03 - eye, z + b]], uvt.blob[0], o, 0);
    for (const [z, o] of Q) {
      if (!o) { // our car; the passenger's arm turns at the shoulder
        const u = 2.52 / 887, tilt = -Math.cos(T * .33) * .012 - .004 * Math.sin(T * 5.1), y = .025 * Math.abs(Math.sin(T * 6.4)) + .012 * Math.sin(T * 11), x = sway - cx, c = Math.cos(tilt), q = Math.sin(tilt), P = (a, b) => [x + a * c - b * q, y + a * q + b * c - eye, z], I = (a, b) => P((a - 464.5) * u, (1166 - b) * u);
        flat(sway, z + .5, 1.75, 1.15); const w = s.hand, an = (1 - w) * 1.75 + w * (.06 * Math.sin(T * 2.3) + .035 * Math.sin(T * 5.7 + 1)), ca = Math.cos(an), sa = Math.sin(an), G = (a, b) => { const X = a - 727.3, Y = b - 641.7; return I(727.3 + X * ca - Y * sa, 641.7 + X * sa + Y * ca); };
        put([G(701, 673), G(908, 673), G(908, 371), G(701, 371)], uvt.arm[0], 1, 0); put([I(21, 1166), I(908, 1166), I(908, 336), I(21, 336)], uvt.body[0], 1, 0); continue;
      }
      const c = THING[o.k], ww = o.h * c[2] / c[3], y = (o.y || 0) - eye, x = o.x + bend(k, z) - cx, a = (o.a == null ? 1 : o.a) * sm(300, 262, z); if (o.sh !== 0) flat(o.x + bend(k, z), z + .15, ww * (o.k === 'van' ? .66 : .5), o.k === 'van' ? 1.3 : .6, .8 * a);
      put([[x - ww / 2, y, z], [x + ww / 2, y, z], [x + ww / 2, y + o.h, z], [x - ww / 2, y + o.h, z]], uvt[o.k][o.flip], a, o.k === 'gate' ? -1 : 0);
    }
    use(cards, s, cam); gl.uniform1i(cards.u.uT, 3); gl.uniform1f(cards.u.uFog, 1); send();
  };

  return {
    // the mountain road, asked for once; ready() tells whether it can be drawn
    more() { if (!asked) { asked = 1; load2().catch(e => { console.warn('valley', e); asked = 2; canvas.dispatchEvent(new Event('novalley')); }); } }, ready: () => !!land,
    // s: { vw, vh, U, portrait, bg (9 numbers 0..1), dt, go (distance), street (0, 1 the avenue, 2 the mountains), rise (0 on the road .. 1 up in the clouds), cloud (0..1, covers at .5), mx,
    //      and for the mountains hand (0 on the door .. 1 up), gate (how far off the park gate may be, or null), gateA }
    draw(s) {
      if (dead) return false; const d = Math.min(devicePixelRatio || 1, s.portrait ? 2 : 1.5), w = Math.round(s.vw * d), h = Math.round(s.vh * d);
      if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; } D = d; T += s.dt; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (s.street === 2 && land) valley(s); else if (s.street === 1) {
        dist += s.go; const r = s.rise, near = s.portrait ? 3.7 : 6, sway = (Math.sin(T * .33) * .34 + Math.sin(T * .21 + 2) * .2) * (s.portrait ? .6 : 1), eye = EYE + 13.5 * r * r, cx = sway * .6 + s.mx * .22;
        const cam = { p: [2 * FOCAL * s.U / s.vw, 2 * FOCAL * s.U / s.vh, s.portrait ? .09 : .12, 0], x: cx, y: eye }, S = ((dist % LOOP) + LOOP) % LOOP;
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
        n = 0; { const c = CELL.tower, z = 400, hh = 25 * z / FOCAL * (s.portrait ? 1.5 : 1), ww = hh * c[2] / c[3], x = 4.2 * z / FOCAL, y = 0; put([[x - ww / 2, y, z], [x + ww / 2, y, z], [x + ww / 2, y + hh, z], [x - ww / 2, y + hh, z]], uvs.tower[0], 1, .30); } // the Empire State Building, far down the avenue
        use(cards, s, cam); gl.uniform1i(cards.u.uT, 1); gl.uniform1f(cards.u.uFog, 1); send(); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
        use(walls, s, cam); gl.uniform1i(walls.u.uT, 0); gl.bindVertexArray(city.a); for (let k = 0; k < 2; k++) { gl.uniform3f(walls.u.uCam, cam.x, cam.y, S - k * LOOP); gl.drawArrays(gl.TRIANGLES, 0, count); }
        use(ground, s, cam); gl.uniform1f(ground.u.uS, S); gl.bindVertexArray(floor.a); gl.drawArrays(gl.TRIANGLES, 0, 6);
        // cards, far to near
        gl.depthMask(false); const Q = [];
        for (const o of props) for (let k = 0; k < 2; k++) { const z = o.z - S + k * LOOP; if (z > .9 && z < 215) Q.push([z, o]); }
        for (const c of cars) { c.z += c.v * s.dt - s.go; if (c.z < 1.6) c.z += FAR; else if (c.z > FAR + 1.6) c.z -= FAR; Q.push([c.z, c, 1]); }
        Q.push([near, null, 2]); Q.sort((a, b) => b[0] - a[0]); n = 0;
        const shadow = (x, z, a, b) => put([[x - a - cx, .03 - eye, z - b], [x + a - cx, .03 - eye, z - b], [x + a - cx, .03 - eye, z + b], [x - a - cx, .03 - eye, z + b]], uvs.blob[0], .9, 0);
        for (const [z, o, kind] of Q) {
          if (kind === 2) { // our car
            const hh = 2.52, a = 1.26, tilt = -Math.cos(T * .33) * .012 - .004 * Math.sin(T * 5.1), y = .025 * Math.abs(Math.sin(T * 6.4)) + .012 * Math.sin(T * 11), x = sway - cx, c = Math.cos(tilt), q = Math.sin(tilt), P = (u, v) => [x + u * c - v * q, y + u * q + v * c - eye, z]; shadow(sway, z + .5, 1.75, 1.15); put([P(-a, 0), P(a, 0), P(a, hh), P(-a, hh)], uvs.car[0], 1, 0); continue;
          }
          const c = CELL[o.k], ww = o.h * c[2] / c[3], y = (o.y || 0) + (kind ? .02 * Math.sin(T * 9 + o.x * 3 + o.v * z * .02) : 0) - eye, fl = o.flip ? 1 : 0;
          if (kind) { shadow(o.x, z + .5, ww * .66, 1.3); put([[o.x - ww / 2 - cx, y, z], [o.x + ww / 2 - cx, y, z], [o.x + ww / 2 - cx, y + o.h, z], [o.x - ww / 2 - cx, y + o.h, z]], uvs[o.k][0], sm(FAR + 1.6, 190, z), 0); continue; }
          // poles stand at x and reach over the road; the rest is centred on x
          const lo = o.hang ? (fl ? o.x - ww + .1 * ww : o.x - .1 * ww) : o.x - ww / 2, sway2 = o.wave ? .16 * Math.sin(T * 2.6 + o.wave) : 0; if (!o.wave && o.k !== 'sign') shadow(o.x, z + .1, o.k === 'tree' ? 1.5 : .8, .55);
          put([[lo - cx + (fl ? sway2 : 0), y + (fl ? sway2 : 0), z], [lo + ww - cx + (fl ? 0 : sway2), y + (fl ? 0 : sway2), z], [lo + ww - cx, y + o.h, z], [lo - cx, y + o.h, z]], uvs[o.k][fl], 1, 0);
        }
        use(cards, s, cam); gl.uniform1i(cards.u.uT, 1); gl.uniform1f(cards.u.uFog, 1); send();
      }
      if (s.cloud > 0 && s.cloud < 1) {
        const q = s.cloud, v = sm(.24, .44, q) * (1 - sm(.66, .83, q)); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        if (v > 0) { use(fill, s); gl.uniform1f(fill.u.uA, v); gl.bindVertexArray(full.a); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        n = 0; const big = Math.max(s.vw, s.vh * 1.1), L = [];
        for (const c of sky) { const t = q * 1.86 - c.t * .86; if (t <= 0 || t >= 1) continue; L.push([t, c]); } L.sort((a, b) => a[0] - b[0]);
        for (const [t, c] of L) {
          const z = 1 / mix(.34, 4, t * t), r = CELL[c.k], ww = big * .74 * c.w / z, hh = ww * r[3] / r[2], x = (c.x + .02 * Math.sin(T * .5 + c.t * 40) + s.mx * .02 / z) / z * s.vw * .5, y = c.y / z * s.vh * .5, a = sm(0, .16, t) * (1 - sm(.80, 1, t)), X = 2 / s.vw, Y = 2 / s.vh;
          put([[(x - ww / 2) * X, (y - hh / 2) * Y, 1], [(x + ww / 2) * X, (y - hh / 2) * Y, 1], [(x + ww / 2) * X, (y + hh / 2) * Y, 1], [(x - ww / 2) * X, (y + hh / 2) * Y, 1]], uvs[c.k][c.f], a, .08 + .62 * sm(.35, .8, t));
        }
        if (n) { use(cards, s, { p: [1, 1, 0, 0] }); gl.uniform1i(cards.u.uT, 1); gl.uniform1f(cards.u.uFog, 0); send(); }
      }
      return true;
    }
  };
}

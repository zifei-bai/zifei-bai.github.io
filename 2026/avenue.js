/* Fifth Avenue for the 2026 page: a small WebGL2 street you drive down, and the clouds you fly through to reach it.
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

const WALL = 12.6, ROAD = 8.4, BLOCK = 52, GAP = 10, STEP = BLOCK + GAP, LOOP = STEP * 3, EYE = 3.2, FOCAL = 95;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), sm = (a, b, v) => ease(clamp((v - a) / (b - a)));

const HEAD = `#version 300 es
precision highp float;
uniform vec3 uBg[3]; uniform vec2 uRes;
vec3 sky(){ vec2 q=gl_FragCoord.xy/uRes; q.y=1.-q.y; vec3 c=q.y<.66?mix(uBg[0],uBg[1],q.y/.66):mix(uBg[1],uBg[2],(q.y-.66)/.34);
  return mix(c,uBg[1],1.-clamp(length((q-vec2(.55,.58))/vec2(.9,.6))/.75,0.,1.)); } // the same backdrop as the page
float haze(float d){ float t=clamp((d-26.)/176.,0.,1.); return 1.-(1.-t)*(1.-t*t); }
float glare(){ return .72*smoothstep(.86,1.,gl_FragCoord.y/uRes.y); } // the light from above, so the bar stays readable
out vec4 o;
`;
const PROJ = `uniform vec4 uP; uniform vec3 uCam; const float A=(420.+.6)/(420.-.6), B=-2.*420.*.6/(420.-.6);
vec4 proj(vec3 p){ return vec4(p.x*uP.x,p.y*uP.y+uP.z*p.z,p.z*A+B,p.z); }`;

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
void main(){ vec4 c=texture(uT,vUv); if(c.a<.004) discard; float t=vE.y>0.?vE.y:uFog*haze(vZ); if(uFog>0.){ t=max(t,glare()); c.rgb=mix(c.rgb,sky()*c.a,t); } else c.rgb=mix(c.rgb*1.03,vec3(c.a),vE.y); o=c*vE.x; }`];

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
  const walls = build(WALLS), ground = build(GROUND), cards = build(CARDS), fill = build(FILL);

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
  const uvs = {}; for (const k in CELL) { const [x, y, w, h] = CELL[k], u0 = x / SHEET[0], u1 = (x + w) / SHEET[0], v0 = y / SHEET[1], v1 = (y + h) / SHEET[1]; uvs[k] = [[[u0, v1], [u1, v1], [u1, v0], [u0, v0]], [[u1, v1], [u0, v1], [u0, v0], [u1, v0]]]; }
  const send = () => { gl.bindVertexArray(loose.a); gl.bindBuffer(gl.ARRAY_BUFFER, loose.b); gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, n), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, n / 7); };
  const use = (q, s, cam) => { gl.useProgram(q.p); gl.uniform3fv(q.u.uBg, s.bg); gl.uniform2f(q.u.uRes, W, H); if (q.u.uP) gl.uniform4f(q.u.uP, ...cam.p); if (q.u.uCam) gl.uniform3f(q.u.uCam, cam.x, cam.y, cam.z || 0); };

  return {
    // s: { vw, vh, U, portrait, bg (9 numbers 0..1), dt, go (distance), street (bool), rise (0 on the road .. 1 up in the clouds), cloud (0..1, covers at .5), mx }
    draw(s) {
      if (dead) return false; const d = Math.min(devicePixelRatio || 1, s.portrait ? 2 : 1.5), w = Math.round(s.vw * d), h = Math.round(s.vh * d);
      if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; } D = d; T += s.dt; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (s.street) {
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

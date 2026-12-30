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

// what stands beside the mountain road (img/valley_b.webp); the mountains themselves are modelled further down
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

// toy mountains: real shapes, not pictures. aUv: normal; aCol: height, snow (above 0), light and shade, a soft pattern
const HILLS = [`#version 300 es
in vec3 aPos; in vec3 aUv; in vec4 aCol; out vec3 vN; out vec4 vC; out vec3 vP; uniform vec2 uHi; ${PROJ}
void main(){ vec3 p=vec3(aPos.xy*uHi,aPos.z)-uCam; p.x+=bend(p.z); vN=aUv; vC=aCol; vP=p; gl_Position=proj(p); }`, HEAD + `uniform float uFar; in vec3 vN; in vec4 vC; in vec3 vP;
void main(){
  float h=vC.x,e=vC.y,w=fwidth(e)*.7+.02,snow=smoothstep(-w,w,e),g=9.+5.*(vC.w-.5)-h,wg=fwidth(g)*.8+.03,turf=smoothstep(-wg,wg,g)*(1.-snow); vec3 n=normalize(vN),v=normalize(-vP),L=normalize(vec3(-.46,.62,-.64));
  vec2 fall=n.xz/max(length(n.xz),.001); float lip=snow*(1.-smoothstep(0.,1.7,e))+.6*turf*(1.-smoothstep(0.,1.1,g)); n=normalize(n+vec3(fall.x,.1,fall.y)*lip*vec3(1.2,.3,1.2)*(turf>.5?-.6:1.)); // snow and turf lie on the rock like thick layers
  float d=dot(n,L),sun=smoothstep(-.35,1.,d)*mix(.25,1.,vC.z),up=.5+.5*n.y,ao=mix(.62,1.,vC.z);
  vec3 rock=mix(vec3(.47,.53,.68),vec3(.71,.70,.78),smoothstep(.25,.75,vC.w)),grass=mix(vec3(.44,.66,.26),vec3(.56,.77,.32),smoothstep(.45,.55,vC.w)),c=mix(rock,grass,turf);
  c*=1.-.46*(1.-snow)*exp(min(e,0.)*.85)-.30*(1.-turf)*(1.-snow)*exp(min(g,0.)*1.1);
  c=mix(c,vec3(.98,.985,1.),snow); vec3 amb=mix(vec3(.47,.55,.78),vec3(.66,.77,1.),up)*ao; c*=amb*mix(.74,.86,snow)+vec3(1.,.94,.84)*sun*mix(.60,.52,snow);
  float f=1.-max(dot(n,v),0.); c+=vec3(.55,.68,.95)*.16*f*f*f*ao; c+=vec3(1.,.97,.9)*.12*pow(max(dot(n,normalize(L+v)),0.),18.)*vC.z; // soft vinyl sheen
  float q=clamp((vP.z-70.)/uFar,0.,1.),t=.66*q*(2.-q)+.26*exp(-h/7.)*smoothstep(60.,300.,vP.z); t=max(t,glare());
  o=vec4(mix(min(c,vec3(1.)),sky(),min(t,1.)),1.); }`];

const MEADOW = [`#version 300 es
in vec3 aPos; out vec3 vP; uniform float uS; ${PROJ}
void main(){ vec3 p=aPos-vec3(uCam.xy,0.); vP=vec3(aPos.x,aPos.z+uS,p.z); gl_Position=proj(p); }`, HEAD + `in vec3 vP; uniform float uK,uTime;
float hash(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float noise(vec2 p,float c){ float n=${TRIP.toFixed(1)}/c; p/=c; vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); float a=mod(i.y,n),b=mod(i.y+1.,n); return mix(mix(hash(vec2(i.x,a)),hash(vec2(i.x+1.,a)),f.x),mix(hash(vec2(i.x,b)),hash(vec2(i.x+1.,b)),f.x),f.y); }
#define BAND(v,a,b,w) (smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v)))
void main(){
  float z=vP.z,x=vP.x-uK*z*z/(1.+z/120.),s=vP.y,q=6.28318/${TRIP.toFixed(1)},wx=fwidth(x)+.012,ws=fwidth(s)+.012,near=1.-smoothstep(.35,1.6,ws),r=x-(${LANE.toFixed(2)}),ar=abs(r);
  vec2 p=vec2(x,s); float big=noise(p,20.),mid=noise(p+7.,5.),low=noise(p,2.5);
  float hill=big*.62+mid*.38,sw=fwidth(hill)*1.2+.02; vec3 c=mix(vec3(.43,.64,.25),vec3(.54,.74,.31),smoothstep(.44-sw,.44+sw,hill)); c=mix(c,vec3(.65,.81,.37),smoothstep(.62-sw,.62+sw,hill)); c*=1.+.10*(mid-.5); // two or three flat greens, like painted vinyl
  vec2 g=vec2(x,s)/.8,gi=floor(g); float gn=mod(gi.y,400.),h1=hash(vec2(gi.x,gn)),h2=hash(vec2(gi.x+9.,gn+3.)); float fl=(1.-smoothstep(.075,.075+ws*1.6+.01,length(g-gi-vec2(.2+.6*h1,.2+.6*h2))))*step(.45,fract(h1*7.7))*smoothstep(.50,.66,noise(p+3.,8.))*(1.-smoothstep(.15,.5,ws)); c=mix(c,h2>.6?vec3(.99,.84,.26):h2>.3?vec3(.97,.96,1.):vec3(.76,.66,.96),fl*.95); // small flowers
  float rv=-17.4+2.3*sin(q*3.*s)+1.2*sin(q*7.*s+1.),rw=2.3+.5*sin(q*5.*s+2.),d=abs(x-rv)-rw+.35*(mid-.5); // the river
  c=mix(c,vec3(.93,.86,.70),1.-smoothstep(.75-wx,.80+wx,d)); float w=1.-smoothstep(-wx,wx+.06,d);
  vec3 wa=mix(vec3(.22,.74,.84),vec3(.12,.56,.78),smoothstep(-.4,-1.0,d)); float rip=noise(vec2(x*2.6+mid,s-uTime*2.4+3.*mid),1.); wa*=.92+.2*noise(vec2(x*1.2,s-uTime*1.6),2.); wa+=vec3(.42,.52,.5)*smoothstep(.72,.86,rip)*(.12+.5*near)*smoothstep(0.,-.4,d); wa=mix(wa,vec3(.93,.97,.96),.8*smoothstep(-.30,-.05,d)*step(.35,low)); c=mix(c,wa,w);
  float edge=4.75+.35*(mid-.5)+.3*(low-.5); vec3 gravel=vec3(.90,.82,.66); c*=1.-.22*(1.-smoothstep(edge,edge+1.2,ar)); c=mix(c,gravel,1.-smoothstep(edge-wx-.05,edge+wx+.05,ar));
  vec3 tar=vec3(.42,.44,.52); tar*=1.-.09*(BAND(abs(ar-1.85),.55,1.05,.18)); tar*=1.-.16*BAND(mod(s,10.),0.,.10,ws)*near;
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
  const T3 = gl.createTexture(), stand = [];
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
  // ---- mountains modelled like clay: rounded peaks with soft ribs, a thick coat of snow on top
  const chance = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const soft = (x, z, c, per) => { const m = Math.round(per / c); x /= c; z /= c; const i = Math.floor(x), j = Math.floor(z), f = ease(x - i), g = ease(z - j), J = v => ((v % m) + m) % m, a = J(j), b = J(j + 1); return mix(mix(chance(i, a), chance(i + 1, a), f), mix(chance(i, b), chance(i + 1, b), f), g); };
  const smax = (a, b, k) => { const h = clamp(.5 + .5 * (a - b) / k); return mix(b, a, h) + k * h * (1 - h); };
  // peaks: x (away from the road), z, height, radius, ribs, turn; per: length after which the range repeats (0: never)
  const range = (peaks, per, foot) => (x, z) => {
    let h = foot(x, z), rib = 0, top = 0;
    for (const [X, Z, H, R, n, t] of peaks) {
      let dz = z - Z; if (per) dz -= Math.round(dz / per) * per; const dx = x - X, r = Math.hypot(dx, dz) / R; if (r > 1.5) continue;
      const a = Math.atan2(dz, dx) + .55 * r, c = Math.pow(.5 + .5 * Math.cos(a * n + t), 1.35), c2 = Math.pow(.5 + .5 * Math.cos(a * (n * 2 + 1) + t * 2.3 + r * 2), 1.2), c3 = .5 + .5 * Math.cos(a * (n * 4 + 3) + t * 5 - r * 4), q = r / (1 + (.36 * c + .20 * c2 + .07 * c3 - .26) * sm(0, .5, r)), f = 1 - (Math.sqrt(q * q + .018) - .134) / .875, g = H * (f > 0 ? Math.pow(f, 1.12) : f);
      if (g > top) { top = g; rib = .65 * c + .35 * c2; } h = smax(h, g, 3.2);
    }
    return [h, rib];
  };
  // a net of nx * nz points over the shape: position, normal, height, snow, light, pattern
  const model = async (at, xs, zs, sg, per, line) => {
    let t0 = performance.now(); const nx = xs.length, nz = zs.length, h = new Float32Array(nx * nz), e = new Float32Array(nx * nz), I = (i, j) => (per ? j % (nz - 1) : Math.min(nz - 1, Math.max(0, j))) * nx + Math.min(nx - 1, Math.max(0, i)), full = (x, z) => { const [y, rib] = at(x, z), b = y - line(x, z) - 7 * soft(x + 300, z, 9, per || 1e4) - 9 * rib; return [y + 1.9 * sm(-.2, 1.8, b), b]; };
    for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) [h[j * nx + i], e[j * nx + i]] = full(xs[i], zs[j]); if (performance.now() - t0 > 7) { await rest(); t0 = performance.now(); } }
    // the light: walk toward the sun and see whether something stands in the way
    const X = xs, Z = zs, look = (x, z) => { let i = 0; if (x <= X[0]) return -1; if (x >= X[nx - 1]) return -1; let a = 0, b = nx - 1; while (b - a > 1) { const m = a + b >> 1; if (X[m] > x) b = m; else a = m; } i = a; const dz = Z[1] - Z[0]; let v = (z - Z[0]) / dz; if (per) { v = ((v % (nz - 1)) + nz - 1) % (nz - 1); } else if (v < 0 || v > nz - 1.01) return -1; const j = Math.floor(v), f = (x - X[i]) / (X[i + 1] - X[i]), g = v - j; return mix(mix(h[I(i, j)], h[I(i + 1, j)], f), mix(h[I(i, j + 1)], h[I(i + 1, j + 1)], f), g); };
    const data = new Float32Array(nx * nz * 10), sun = [-.38 * sg / .71, .70 / .71, -.60 / .71];
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i, x = X[i], z = Z[j], y = h[k], gx = (h[I(i + 1, j)] - h[I(i - 1, j)]) / (X[Math.min(nx - 1, i + 1)] - X[Math.max(0, i - 1)]), j0 = per && j === 0 ? nz - 2 : j - 1, gz = (h[I(i, per && j === nz - 1 ? 1 : j + 1)] - h[I(i, j0)]) / ((Z[1] - Z[0]) * 2), l = Math.hypot(gx, 1, gz);
        let lit = 1; for (let t = 2.5; t < 46; t *= 1.45) lit = Math.min(lit, clamp(.5 + (y + 1 + sun[1] * t - look(x + sun[0] * t, z + sun[2] * t)) / (t * .22) * .5));
        let hole = 0; for (let q = 0; q < 8; q++) hole += Math.max(-4, look(x + Math.cos(q * .785) * 5, z + Math.sin(q * .785) * 5) - y) / 8;
        data.set([sg * x, y, z, -gx / l * sg, 1 / l, -gz / l, y, e[k], lit * (1 - .55 * clamp(hole / 5 + .12)), soft(x, z, 13, per || 1e4) * .6 + soft(x + 90, z, 5, per || 1e4) * .4], k * 10);
      }
      if (performance.now() - t0 > 7) { await rest(); t0 = performance.now(); }
    }
    const idx = new Uint32Array((nx - 1) * (nz - 1) * 6); let o = 0; for (let j = nz - 2; j >= 0; j--) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.set([a, b, d, a, d, c], o); o += 6; }
    const v = vao(data, [[0, 3], [1, 3], [2, 4]]), ib = gl.createBuffer(); gl.bindVertexArray(v.a); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null); return { a: v.a, n: o, look };
  };
  const slope = async () => {
    const steps = (a, b, n, q = 1) => [...Array(n)].map((_, i) => a + (b - a) * Math.pow(i / (n - 1), q));
    const foot = k => (x, z) => 7.5 * sm(24, 46, x) * (.35 + .65 * soft(x + k, z, 16, TRIP)) + 5 * sm(40, 90, x) - .4;
    const near = [[[66, 8, 33, 36, 5, .4], [76, 58, 43, 42, 6, 2], [62, 104, 29, 32, 5, 4], [80, 146, 47, 44, 6, 1], [64, 196, 32, 34, 5, 3], [78, 240, 44, 42, 7, 5], [63, 286, 30, 32, 5, 2]], [[64, 30, 32, 34, 5, 1], [80, 78, 46, 44, 6, 3], [63, 126, 30, 33, 5, 5], [75, 172, 40, 40, 6, .5], [82, 218, 49, 46, 7, 2], [62, 262, 29, 32, 5, 4], [71, 306, 36, 38, 6, 2.6]]];
    const back = [[[136, 30, 70, 60, 6, 1], [150, 110, 82, 68, 7, 3], [134, 190, 66, 58, 6, 5], [148, 270, 78, 66, 7, 2]], [[140, 60, 72, 62, 7, 2], [150, 150, 84, 70, 6, 4], [136, 232, 68, 60, 7, 1], [146, 312, 76, 64, 6, 3]]];
    const sides = []; for (const i of [0, 1]) sides.push(await model(range([...near[i], ...back[i]], TRIP, foot(i * 70)), steps(24, 205, 112, 1.5), steps(0, TRIP, 214), i ? 1 : -1, TRIP, x => 17 + .17 * Math.max(0, x - 70)));
    // the head of the valley, too far away to come closer
    const far = [[-300, 560, 120, 110, 6, 1], [-190, 540, 96, 92, 7, 3], [-96, 570, 128, 100, 6, 2], [-20, 540, 84, 78, 7, 5], [58, 565, 118, 96, 6, 4], [140, 545, 92, 86, 7, 1], [232, 560, 124, 108, 6, 3], [330, 550, 100, 100, 7, 2]];
    const head = await model(range(far, 0, () => 0), steps(-400, 400, 190), steps(446, 600, 44), 1, 0, () => 50);
    // toy trees up the lower slopes
    let q = 11; const R = () => (q = (q * 16807) % 2147483647) / 2147483647; for (const i of [0, 1]) for (let k = 0; k < 260; k++) { const x = 28 + R() * 30, z = R() * TRIP, y = sides[i].look(x, z), y2 = sides[i].look(x + 2, z); if (y > 8.4 || Math.max(y2, sides[i].look(x + 4, z)) > 10.5 || soft(x, z, 20, TRIP) < .3) continue; stand.push({ k: R() < .8 ? 'spruce' : 'pine', x: (i ? 1 : -1) * x, z, h: 4.6 + R() * 3.4, y: y - .2, up: 1, sh: 0, flip: R() > .5 ? 1 : 0 }); }
    return { sides, head };
  };
  const load2 = async () => {
    const opt = { premultiplyAlpha: 'premultiply' }, b = await picture('img/valley_b.webp', opt); hills = build(HILLS); await rest(); meadow = build(MEADOW); await rest();
    for (const [t, im, unit] of [[T3, b, gl.TEXTURE3]]) { // in strips, one a frame
      gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(im.width)), gl.RGBA8, im.width, im.height); sharp(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      const n = Math.ceil(im.height / 300); for (let i = 0; i < n; i++) { const y = i * 300, h = Math.min(300, im.height - y), bit = await createImageBitmap(im, 0, y, im.width, h, opt); await rest(); gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, bit); bit.close && bit.close(); }
      await rest(); gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); im.close && im.close();
    }
    plant(); const l = await slope(); l.floor = vao([[-190, .7], [190, .7], [190, 700], [-190, .7], [190, 700], [-190, 700]].flatMap(([x, z]) => [x, 0, z]), [[0, 3]]); land = l;
  };
  // the speed follows the scroll like a car does, without jumps; late: how far the park gate is behind its time
  let speed = 12, on = 0; const pace = (s, late = 0) => { if (on !== s.street) { on = s.street; speed = s.base; } speed += (clamp(s.base + s.push + late * 1.7, -26, 80) - speed) * (1 - Math.exp(-s.dt * 3)); return speed * s.dt; };
  let along = 40, gate = null;
  const valley = s => {
    if (s.gate == null) gate = null; else if (gate == null) gate = 168; // the gate stands on the road from here on
    const go = pace(s, gate == null ? 0 : Math.max(0, gate - s.gate)); if (gate != null) gate -= go;
    along += go; const S = ((along % TRIP) + TRIP) % TRIP, r = s.rise, near = s.portrait ? 3.7 : 6, sway = (Math.sin(T * .33) * .3 + Math.sin(T * .21 + 2) * .18) * (s.portrait ? .6 : 1), eye = EYE + .3 + 15 * r * r, cx = sway * .6 + s.mx * .22;
    const k = .0013 * Math.sin(along * .0105) + .0005 * Math.sin(along * .023 + 1), cam = { p: [2 * FOCAL * s.U / s.vw, 2 * FOCAL * s.U / s.vh, s.portrait ? .02 : .02, 0], x: cx, y: eye, k, hz: 330 };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    const tall = s.portrait ? 1.35 : 1, rocks = (m, far) => { use(hills, s, cam); gl.uniform1f(hills.u.uFar, far); gl.uniform2f(hills.u.uHi, s.portrait ? .84 : 1, tall); gl.bindVertexArray(m.a); };
    n = 0; [['c1', -250, 146, 270, .3], ['c3', 110, 140, 130, .22], ['c2', 330, 142, 200, .3], ['c5', 470, 160, 110, .2]].forEach(([c, x, y, w, f], i) => { const q = CELL[c], h = w * q[3] / q[2], X = ((x + T * (1.2 + i * .5) + 520) % 1040) - 520 + bend(k, 420), a = sm(-520, -400, X) * (1 - sm(400, 520, X)); put([[X - w / 2, y - h / 2, 600], [X + w / 2, y - h / 2, 600], [X + w / 2, y + h / 2, 600], [X - w / 2, y + h / 2, 600]], uvs[c][0], a * .94, f); }); // fair-weather clouds
    use(cards, s, cam); gl.uniform1i(cards.u.uT, 1); gl.uniform1f(cards.u.uFog, 0); send();
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); rocks(land.head, 760); gl.uniform3f(hills.u.uCam, cam.x * .3, cam.y, 0); gl.drawElements(gl.TRIANGLES, land.head.n, gl.UNSIGNED_INT, 0);
    use(meadow, s, cam); gl.uniform1f(meadow.u.uS, S); gl.uniform1f(meadow.u.uTime, T); gl.bindVertexArray(land.floor.a); gl.drawArrays(gl.TRIANGLES, 0, 6);
    for (const m of land.sides) { rocks(m, 560); for (let c = 0; c < 3; c++) { gl.uniform3f(hills.u.uCam, cam.x, cam.y, S - c * TRIP); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); } } gl.depthMask(false);
    // cards, far to near
    const Q = []; for (const o of stand) for (let c = 0; c < 2; c++) { const z = o.z - S + c * TRIP; if (z > .9 && z < 300) Q.push([z, o]); }
    if (gate != null && gate > .8) for (let i = 3; i >= 0; i--) Q.push([gate + i * .34, { k: 'gate', x: LANE, h: 19.9, flip: 0, a: s.gateA * sm(176, 140, gate), sh: 0 }]);
    const vz = 50 + 9 * Math.sin(T * .19); Q.push([vz, { k: 'van', x: .15 * Math.sin(T * .7), h: 3.05, flip: 0, y: .03 * Math.abs(Math.sin(T * 7)) }]); Q.push([near, null]); Q.sort((a, b) => b[0] - a[0]); n = 0;
    const flat = (x, z, a, b, o = .9) => put([[x - a - cx, .03 - eye, z - b], [x + a - cx, .03 - eye, z - b], [x + a - cx, .03 - eye, z + b], [x - a - cx, .03 - eye, z + b]], uvt.blob[0], o, 0);
    for (const [z, o] of Q) {
      if (!o) { // our car; the passenger's arm stretches from the elbow
        const u = 2.52 / 887, tilt = -Math.cos(T * .33) * .012 - .004 * Math.sin(T * 5.1), y = .025 * Math.abs(Math.sin(T * 6.4)) + .012 * Math.sin(T * 11), x = sway - cx, c = Math.cos(tilt), q = Math.sin(tilt), P = (a, b) => [x + a * c - b * q, y + a * q + b * c - eye, z], I = (a, b) => P((a - 464.5) * u, (1166 - b) * u);
        flat(sway, z + .5, 1.75, 1.15); const w = s.hand, fold = (1 - w) * 1.2 + w * (.10 + .13 * Math.sin(T * 2.6) + .04 * Math.sin(T * 6.1 + 1)), lean = .035 * Math.sin(T * 1.7), sx = 727, sy = 642, ax = .4317, ay = -.9020, [au, av] = [THING.arm[0] - 701, THING.arm[1] - 371];
        let px = sx, py = sy, last = null; const M = 22, from = -36, len = 318, ds = len / M; // a strip along the arm, turned a little more at every step
        for (let i = 0; i <= M; i++) {
          const t = from + i * ds, an = lean + fold * sm(78, 150, t), ca = Math.cos(an), sa = Math.sin(an), dx = ax * ca - ay * sa, dy = ax * sa + ay * ca; if (!i) { px = sx + dx * from; py = sy + dy * from; } else { px += dx * ds; py += dy * ds; }
          const e = [-50, 74].map(o => [I(px - dy * o, py + dx * o), sx + ax * t - ay * o, sy + ay * t + ax * o]); if (last) put([last[0][0], last[1][0], e[1][0], e[0][0]], [last[0], last[1], e[1], e[0]].map(q => [clamp(q[1], 702, 910), clamp(q[2], 372, 672)]).map(q => [(q[0] + au) / SIDE[0], (q[1] + av) / SIDE[1]]), 1, 0); last = e;
        }
        put([I(21, 1166), I(908, 1166), I(908, 336), I(21, 336)], uvt.body[0], 1, 0); continue;
      }
      const c = THING[o.k], ww = o.h * c[2] / c[3], y = (o.y || 0) * (o.up ? tall : 1) - eye, x = o.x * (o.up && s.portrait ? .84 : 1) + bend(k, z) - cx, a = (o.a == null ? 1 : o.a) * sm(300, 262, z); if (o.sh !== 0) flat(o.x + bend(k, z), z + .15, ww * (o.k === 'van' ? .66 : .5), o.k === 'van' ? 1.3 : .6, .8 * a);
      put([[x - ww / 2, y, z], [x + ww / 2, y, z], [x + ww / 2, y + o.h, z], [x - ww / 2, y + o.h, z]], uvt[o.k][o.flip], a, o.k === 'gate' ? -1 : 0);
    }
    use(cards, s, cam); gl.uniform1i(cards.u.uT, 3); gl.uniform1f(cards.u.uFog, 1); send();
  };

  return {
    // the mountain road, asked for once; ready() tells whether it can be drawn
    more() { if (!asked) { asked = 1; load2().catch(e => { console.warn('valley', e); asked = 2; canvas.dispatchEvent(new Event('novalley')); }); } }, ready: () => !!land,
    // s: { vw, vh, U, portrait, bg (9 numbers 0..1), dt, base (speed at rest), push (speed added by the scroll), street (0, 1 the avenue, 2 the mountains), rise (0 on the road .. 1 up in the clouds), cloud (0..1, covers at .5), mx,
    //      and for the mountains hand (0 elbow bent .. 1 stretched up), gate (how far off the park gate should be by now, or null), gateA }
    draw(s) {
      if (dead) return false; const d = Math.min(devicePixelRatio || 1, s.portrait ? 2 : 1.5), w = Math.round(s.vw * d), h = Math.round(s.vh * d);
      if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; } D = d; T += s.dt; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (s.street === 2 && land) valley(s); else if (s.street === 1) {
        const go = pace(s); dist += go; const r = s.rise, near = s.portrait ? 3.7 : 6, sway = (Math.sin(T * .33) * .34 + Math.sin(T * .21 + 2) * .2) * (s.portrait ? .6 : 1), eye = EYE + 13.5 * r * r, cx = sway * .6 + s.mx * .22;
        const cam = { p: [2 * FOCAL * s.U / s.vw, 2 * FOCAL * s.U / s.vh, s.portrait ? .09 : .12, 0], x: cx, y: eye }, S = ((dist % LOOP) + LOOP) % LOOP;
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
        n = 0; { const c = CELL.tower, z = 400, hh = 25 * z / FOCAL * (s.portrait ? 1.5 : 1), ww = hh * c[2] / c[3], x = 4.2 * z / FOCAL, y = 0; put([[x - ww / 2, y, z], [x + ww / 2, y, z], [x + ww / 2, y + hh, z], [x - ww / 2, y + hh, z]], uvs.tower[0], 1, .30); } // the Empire State Building, far down the avenue
        use(cards, s, cam); gl.uniform1i(cards.u.uT, 1); gl.uniform1f(cards.u.uFog, 1); send(); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
        use(walls, s, cam); gl.uniform1i(walls.u.uT, 0); gl.bindVertexArray(city.a); for (let k = 0; k < 2; k++) { gl.uniform3f(walls.u.uCam, cam.x, cam.y, S - k * LOOP); gl.drawArrays(gl.TRIANGLES, 0, count); }
        use(ground, s, cam); gl.uniform1f(ground.u.uS, S); gl.bindVertexArray(floor.a); gl.drawArrays(gl.TRIANGLES, 0, 6);
        // cards, far to near
        gl.depthMask(false); const Q = [];
        for (const o of props) for (let k = 0; k < 2; k++) { const z = o.z - S + k * LOOP; if (z > .9 && z < 215) Q.push([z, o]); }
        for (const c of cars) { c.z += c.v * s.dt - go; if (c.z < 1.6) c.z += FAR; else if (c.z > FAR + 1.6) c.z -= FAR; Q.push([c.z, c, 1]); }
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

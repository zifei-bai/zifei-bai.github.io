import {TRACE} from './lib.js'; import {S,DEF} from './scenes.js';
const Q=new URLSearchParams(location.search); const list=(Q.get('s')||'').split(',').filter(Boolean); const SPP=+(Q.get('spp')||40), SC=+(Q.get('k')||1);
const log=m=>{document.getElementById('l').textContent+=m+'\n';return fetch('/log',{method:'POST',body:m});};
const cv=document.getElementById('c'); const gl=cv.getContext('webgl2',{antialias:false});
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend'); gl.getExtension('OES_texture_float_linear');
const hex=h=>{ if(h.length===4) h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]; const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});};
const f3=a=>`vec3(${a.map(x=>x.toFixed(5)).join(',')})`;
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(o);const ln=(e.match(/\d+:(\d+)/)||[])[1];throw new Error(e.slice(0,600)+'\n>> '+s.split('\n')[ln-1]);}return o;}
// Euclidean distance transform
function edt1(f,n){const d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1);let k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(let q=1;q<n;q++){let s;do{s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=1e20;}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])**2+f[v[k]];}return d;}
function edt(g,w,h){const c=new Float64Array(h);for(let x=0;x<w;x++){for(let y=0;y<h;y++)c[y]=g[y*w+x];const d=edt1(c,h);for(let y=0;y<h;y++)g[y*w+x]=d[y];}const r=new Float64Array(w);for(let y=0;y<h;y++){r.set(g.subarray(y*w,y*w+w));const d=edt1(r,w);g.set(d,y*w);}return g;}
async function textTex(t){ // returns {tex,w,h} in world units (glyph height = 1)
  const zh=/[\u3000-\u9fff]/.test(t.str); const px=300,pad=90; const c=document.createElement('canvas'); let x=c.getContext('2d',{willReadFrequently:true}); const font=`${zh?600:900} ${px}px ${zh?'NotoSC':'NunitoB'}`; x.font=font; x.letterSpacing=(t.ls||0)+'px';
  const lines=t.str.split('\n'); const W=Math.max(...lines.map(l=>x.measureText(l).width)); const lh=px*(t.lh||1.02); c.width=Math.ceil(W+pad*2); c.height=Math.ceil(lh*lines.length+pad*2+px*.1); x=c.getContext('2d',{willReadFrequently:true}); x.font=font; x.letterSpacing=(t.ls||0)+'px'; x.textBaseline='alphabetic'; x.textAlign='center'; x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff'; if(t.blur!==0) x.filter=`blur(${t.blur||6}px)`;
  lines.forEach((l,i)=>x.fillText(l,c.width/2,pad+px*.86+i*lh)); const im=x.getImageData(0,0,c.width,c.height).data; const w=c.width,h=c.height; const a=new Float64Array(w*h),b=new Float64Array(w*h); for(let i=0;i<w*h;i++){const v=im[i*4]/255; const s=v>.5; a[i]=s?0:1e12; b[i]=s?1e12:0;} edt(a,w,h);edt(b,w,h); const o=new Float32Array(w*h); for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X; o[(h-1-y)*w+X]=(Math.sqrt(a[i])-Math.sqrt(b[i]))/px;}
  // light smoothing of the field
  for(let k=0;k<2;k++){const s=o.slice();for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const i=y*w+X;o[i]=(s[i]*4+s[i-1]*2+s[i+1]*2+s[i-w]*2+s[i+w]*2+s[i-w-1]+s[i-w+1]+s[i+w-1]+s[i+w+1])/16;}}
  const tx=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tx); gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,w,h,0,gl.RED,gl.FLOAT,o); for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,v);
  const cuts=[]; if(lines.length===1){ const L0=c.width/2-x.measureText(t.str).width/2; for(let i=1;i<=t.str.length;i++) cuts.push((L0+x.measureText(t.str.slice(0,i)).width-c.width/2)/px); }
  return {tex:tx,w:w/px,h:h/px,cuts};
}
const TEXTSCENE=t=>`float txd(vec2 p){ vec2 u=p/uTxS+.5; vec2 c=clamp(u,.004,.996); return texture(uTx,c).r-${(t.fat||.02).toFixed(4)}+length((u-c)*uTxS); }
${t.crack?CRACK(t.crack):''}vec2 map(vec3 p){ float d=txd(p.xy); if(d>.25) return vec2(max(d*.8,abs(p.z)-.2),1.); d=ext(d,p.z,${(t.dep||.15).toFixed(3)},${(t.rnd||.075).toFixed(3)}); ${t.crack?'d=cracked(d,p);':''} return vec2(d,1.); }`;
// A break running from the top left to the bottom right of the lettering, with hairline cracks branching off.
// part 0: the whole word, untouched; 1: the piece above the break; -1: the piece below it. All parts share one camera, so they line up.
function CRACK({part,w,top,bot,n,amp,seed,hairs}){
  let q=seed; const R=()=>{q=(q*16807)%2147483647; return q/2147483647;}; const v=[];
  for(let i=0;i<=n;i++){ const k=i/n; v.push([(-.5+k+(i&&i<n?(R()-.5)*.55/n:0))*w, top+(bot-top)*k+(i%2?1:-1)*amp*(.45+.55*R())]); }
  v[0][0]-=.4; v[n][0]+=.4; const g=[];
  for(let h=0;h<hairs;h++){ const b=v[1+Math.floor((h+.5)/hairs*(n-1))]; const up=h%2?1:-1; let a=(up>0?1.57:-1.57)+(R()-.5)*1.5,x=b[0],y=b[1],r=.011; const m=2+Math.floor(R()*2); for(let k=0;k<m;k++){ const l=.09+.11*R(),X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l; g.push([x,y,X,Y,r,r*.55]); x=X;y=Y;r*=.55;a+=(k%2?1:-1)*(.5+.6*R()); } }
  const f=x=>x.toFixed(4);
  return `float brk(vec3 p){ p.x+=.05*(noise(vec3(p.z*9.,p.x*5.,1.))-.5); p.y+=.05*(noise(vec3(p.x*7.,p.z*8.,4.))-.5); vec2 v[${n+1}]=vec2[${n+1}](${v.map(a=>`vec2(${f(a[0])},${f(a[1])})`).join(',')}); float y=v[0].y,b=1e3; for(int i=0;i<${n};i++){ vec2 a=v[i],e=v[i+1]-a,q=p.xy-a; b=min(b,length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.))); if(p.x>=a.x) y=mix(a.y,v[i+1].y,clamp((p.x-a.x)/e.x,0.,1.)); } return p.y>y?b:-b; }
float hair(vec2 p){ float d=1e3; vec4 s[${g.length}]=vec4[${g.length}](${g.map(a=>`vec4(${a.slice(0,4).map(f).join(',')})`).join(',')}); vec2 r[${g.length}]=vec2[${g.length}](${g.map(a=>`vec2(${f(a[4])},${f(a[5])})`).join(',')}); for(int i=0;i<${g.length};i++){ vec2 e=s[i].zw-s[i].xy,q=p-s[i].xy; float h=clamp(dot(q,e)/dot(e,e),0.,1.); d=min(d,length(q-e*h)-mix(r[i].x,r[i].y,h)); } return d; }
float cracked(float d,vec3 p){ ${part?`if(d>.12) return d; d=max(d,-max(hair(p.xy),.05-abs(p.z))); d=smax(d,${part>0?'-':''}brk(p)+.002,.018);`:''} return d; }
`; }
async function render(name){
  let s=S[name]; if(!s) return log('no scene '+name); s={...DEF,...s}; let tt=null; let W=Math.round(s.w*SC),H=Math.round(s.h*SC);
  if(s.text){ tt=await textTex(s.text); if(s.text.fit!==0&&!s.code){ s.H=tt.h*1.0; const asp=(tt.w)/(tt.h); W=Math.round(H*asp); s.tgt=[0,0,0]; s.bound=Math.hypot(tt.w,tt.h)/2; s.code=TEXTSCENE(s.text); if(s.text.cols) s.paint=tt.cuts.map((q,i)=>`${i?'else ':''}if(p.x<${(i===tt.cuts.length-1?99:q).toFixed(4)}) m.c=${f3(hex(s.text.cols[i%s.text.cols.length]))};`).join(' ');} if(s.text.crack?.part){ s.step=.6; s.paint=`if(abs(brk(p))<.012) m=Mat(vec3(.37,.44,.65),.8,0.,0.,1.); if(hair(p.xy)<.003) m.c*=.6;`; } if(!s.mats) s.mats={t:s.text.mat}; }
  const names=Object.keys(s.mats); const defs=names.map((k,i)=>`#define M_${k} ${i+1}`).join('\n')+'\n'+Object.entries(s.def||{}).map(([k,v])=>`#define ${k} ${v}`).join('\n')+`\n#define STEP ${(s.step||.9).toFixed(3)}`;
  const mats=names.map((k,i)=>{const m=s.mats[k];return `if(id==${i+1}) return Mat(${f3(hex(m.c))},${(m.r??.5).toFixed(3)},${(m.m||0).toFixed(3)},${(m.e||0).toFixed(3)},${(m.s??1).toFixed(3)});`;}).join('\n');
  const pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,TRACE(s.code,mats,s.paint,defs))); gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  const t0=performance.now(); const acc=gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,acc); gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,W,H); const fb=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,acc,0); gl.viewport(0,0,W,H); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
  const u=n=>gl.getUniformLocation(pr,n); const az=s.az*Math.PI/180,el=s.el*Math.PI/180; const cd=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)]; const D=s.dist; const nk=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
  gl.uniform2f(u('uRes'),W,H); gl.uniform3fv(u('uTgt'),s.tgt); gl.uniform3fv(u('uCam'),s.tgt.map((v,i)=>v+cd[i]*D)); gl.uniform1f(u('uH'),s.H); gl.uniform1f(u('uDist'),D); gl.uniform1f(u('uBound'),s.bound||s.H*.95);
  gl.uniform3fv(u('uSky'),hex(s.sky).map(v=>v*s.skyI)); gl.uniform3fv(u('uGnd'),hex(s.gnd).map(v=>v*s.gndI)); gl.uniform3fv(u('uKeyC'),hex(s.key).map(v=>v*s.keyI)); gl.uniform3fv(u('uRimC'),hex(s.rim).map(v=>v*s.rimI)); gl.uniform3fv(u('uKeyD'),nk(s.keyD)); gl.uniform1f(u('uSh'),s.sh); gl.uniform1f(u('uKeyA'),s.keyA); gl.uniform1f(u('uFade'),s.fade||s.H*.62); gl.uniform3fv(u('uShC'),hex(s.shC));
  if(tt){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tt.tex);gl.uniform1i(u('uTx'),0);gl.uniform2f(u('uTxS'),tt.w,tt.h);}
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE); gl.enable(gl.SCISSOR_TEST); const T=320; const one=new Float32Array(4); const uf=u('uFrame'); const spp=Math.round(SPP*(s.q||1));
  for(let i=0;i<spp;i++){ gl.uniform1ui(uf,i); for(let y=0;y<H;y+=T)for(let x=0;x<W;x+=T){ gl.scissor(x,y,T,T); gl.drawArrays(gl.TRIANGLES,0,3); gl.flush(); } gl.readPixels(0,0,1,1,gl.RGBA,gl.FLOAT,one); if(i%8==7) await new Promise(r=>setTimeout(r,0)); }
  gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); const b=new Float32Array(W*H*4); gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,b);
  const im=new ImageData(W,H); const E=s.exp; const tm=x=>{x*=E; x=x<.6?x:.6+(1-.6)*(1-Math.exp(-(x-.6)/(1-.6))); return x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055;};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((H-1-y)*W+x)*4,j=(y*W+x)*4; const A=b[i+3]; if(A<=0) continue; let c=[tm(b[i]/A),tm(b[i+1]/A),tm(b[i+2]/A)]; const g=c[0]*.3+c[1]*.59+c[2]*.11; for(let k=0;k<3;k++) im.data[j+k]=Math.max(0,Math.min(255,(g+(c[k]-g)*s.sat)*255)); im.data[j+3]=Math.min(255,A/spp*255);}
  const den=(st,sr)=>{const s=new Uint8ClampedArray(im.data),d=im.data,k=[1,2,1];for(let y=st;y<H-st;y++)for(let x=st;x<W-st;x++){const i=(y*W+x)*4;if(!s[i+3])continue;let R=0,G=0,B=0,A=0,ww=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const j=i+(v*W+u)*st*4;const a=s[j+3];if(!a)continue;const dr=s[j]-s[i],dg=s[j+1]-s[i+1],db=s[j+2]-s[i+2],da=a-s[i+3];const q=(dr*dr+dg*dg+db*db)*.33;const w=k[u+1]*k[v+1]*Math.exp(-q/(sr*sr)-da*da/400);R+=s[j]*w;G+=s[j+1]*w;B+=s[j+2]*w;A+=a*w;ww+=w;}d[i]=R/ww;d[i+1]=G/ww;d[i+2]=B/ww;d[i+3]=A/ww;}}; if(spp>60){den(1,15);den(2,12);den(1,9);}
  const c2=document.createElement('canvas');c2.width=W;c2.height=H;c2.getContext('2d').putImageData(im,0,0); const blob=await new Promise(r=>c2.toBlob(r,'image/png')); await fetch('/save?name='+name+'.png',{method:'POST',body:blob}); gl.deleteTexture(acc);gl.deleteFramebuffer(fb);gl.deleteProgram(pr); await log(`${name} ${W}x${H} ${((performance.now()-t0)/1000).toFixed(1)}s`);
}
(async()=>{ try{ for(const [n,u,w] of [['NotoSC','/font.woff2','600'],['NunitoB','/nunito-black.otf','900']]){const f=new FontFace(n,`url(${u})`,{weight:w});await f.load();document.fonts.add(f);} }catch(e){await log('font '+e)}
  for(const n of (list[0]==='all'?Object.keys(S):list)) try{await render(n)}catch(e){await log('ERR '+n+': '+e.message)} await log('DONE'); document.title='DONE'; })();

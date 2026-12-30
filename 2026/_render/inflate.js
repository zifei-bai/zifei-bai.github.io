// Balloons from drawings. A part is made of chains of circles [x, y, radius] (a smooth curve runs through them) or a ring [cx, cy, rx, ry, radius].
// Each part is blown up on its own: solve  laplace(u) = -1  inside, u = 0 on the edge; then z*z = 2u is a round tube in a stripe and a soft pillow where it is wide.
// Four layers fit in one texture (r, g, b, a). Inside: 2u in world units. Outside: what a tube of radius .17 would go on with.
const curve=c=>{ const o=[]; if(c.length<2) return c; const P=[c[0],...c,c[c.length-1]]; for(let i=1;i<P.length-2;i++){ const [a,b,d,e]=[P[i-1],P[i],P[i+1],P[i+2]]; for(let k=0;k<24;k++){ const t=k/24; o.push([0,1,2].map(j=>.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t*t+(3*b[j]-a[j]-3*d[j]+e[j])*t*t*t))); } } o.push(c[c.length-1]); return o; };
export function inflate(puff,edt){
  const [x0,y0,x1,y1]=puff.box,px=puff.px||1.2,u=puff.u||250,W=Math.round((x1-x0)*px),H=Math.round((y1-y0)*px),out=new Float32Array(W*H*4).fill(-9); const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d',{willReadFrequently:true}); const wu=1/(px*u); // world units in a pixel
  puff.layers.forEach((parts,L)=>parts.forEach(part=>{
    g.setTransform(1,0,0,1,0,0); g.fillStyle='#000'; g.fillRect(0,0,W,H); g.setTransform(px,0,0,px,-x0*px,-y0*px); g.fillStyle=g.strokeStyle='#fff';
    for(const c of part.c?(part.c[0][0].length?part.c:[part.c]):[]) for(const [x,y,r] of curve(c)){ g.beginPath(); g.arc(x,y,Math.max(r,.8),0,7); g.fill(); }
    if(part.ring){ const [x,y,a,b,r]=part.ring; g.lineWidth=2*r; g.beginPath(); g.ellipse(x,y,a,b,part.rot||0,0,7); g.stroke(); }
    if(part.d){ g.fill(new Path2D(part.d)); }
    const im=g.getImageData(0,0,W,H).data,n=W*H,m=new Uint8Array(n),v=new Float32Array(n); let X0=W,X1=0,Y0=H,Y1=0; for(let i=0;i<n;i++) if(im[i*4]>127){ m[i]=1; const x=i%W,y=i/W|0; if(x<X0)X0=x; if(x>X1)X1=x; if(y<Y0)Y0=y; if(y>Y1)Y1=y; }
    const w=1.965; for(let k=0;k<(part.it||420);k++) for(let q=0;q<2;q++) for(let y=Y0;y<=Y1;y++) for(let x=X0+((X0+y+q)&1),i=y*W+x;x<=X1;x+=2,i+=2) if(m[i]) v[i]+=w*((v[i-1]+v[i+1]+v[i-W]+v[i+W]+1)*.25-v[i]);
    const a=new Float64Array(n); for(let i=0;i<n;i++) a[i]=m[i]?0:1e12; edt(a,W,H); const k2=(part.k||1)**2;
    for(let i=0;i<n;i++){ const j=((H-1-(i/W|0))*W+i%W)*4+L,D=Math.max(0,Math.sqrt(a[i])-.5)*wu,z=m[i]?2*v[i]*wu*wu*k2:-D*(.34+D); if(z>out[j]) out[j]=z; }
  }));
  for(let k=0;k<2;k++){ const s=out.slice(); for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) for(let L=0,i=(y*W+x)*4;L<4;L++,i++) out[i]=(s[i]*4+(s[i-4]+s[i+4]+s[i-W*4]+s[i+W*4])*2+s[i-W*4-4]+s[i-W*4+4]+s[i+W*4-4]+s[i+W*4+4])/16; }
  return {data:out,W,H,w:W*wu,h:H*wu};
}
// in the shader: P4 reads the four layers, puff() turns one of them into a distance
export const PUFF=`vec4 P4(vec2 p){ return texture(uTx,clamp(p/uTxS+.5,.002,.998)); }
float puffd(float u,vec2 g,float z){ return (z*z-u)/sqrt(4.*z*z+dot(g,g)+.0004); }
`;

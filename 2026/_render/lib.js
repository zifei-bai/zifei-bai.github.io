export const LIB = `
#ifndef WRAP
#define WRAP .22
#endif
#define PI 3.14159265
uint rs; 
uint pcg(){ rs = rs*747796405u+2891336453u; uint w=((rs>>((rs>>28u)+4u))^rs)*277803737u; return (w>>22u)^w; }
float rnd(){ return float(pcg())/4294967296.0; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float noise(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
vec2 U(vec2 a,vec2 b){ return a.x<b.x?a:b; }
vec2 SU(vec2 a,vec2 b,float k){ return vec2(smin(a.x,b.x,k), a.x<b.x?a.y:b.y); }
float sph(vec3 p,float r){ return length(p)-r; }
float ell(vec3 p,vec3 r){ float k0=length(p/r),k1=length(p/(r*r)); return k0<.001? -min(r.x,min(r.y,r.z)) : k0*(k0-1.)/k1; }
float box(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float bx2(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float ext(float d,float z,float h,float r){ vec2 w=vec2(d+r,abs(z)-h+r); return min(max(w.x,w.y),0.)+length(max(w,0.))-r; }
float cyl(vec3 p,float R,float h,float r){ return ext(length(p.xz)-R,p.y,h,r); }
float cylz(vec3 p,float R,float h,float r){ return ext(length(p.xy)-R,p.z,h,r); }
float cylx(vec3 p,float R,float h,float r){ return ext(length(p.yz)-R,p.x,h,r); }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float cap2(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
float tor(vec3 p,float R,float r){ return length(vec2(length(p.xz)-R,p.y))-r; }
float torz(vec3 p,float R,float r){ return length(vec2(length(p.xy)-R,p.z))-r; }
// frustum with rounded edges, base at y=0
float cone(vec3 p,float r1,float r2,float h,float rr){ vec2 q=vec2(length(p.xz),p.y-h*.5); float hh=h*.5-rr; r1-=rr; r2=max(r2-rr,0.);
 vec2 k1=vec2(r2,hh),k2=vec2(r2-r1,2.*hh); vec2 ca=vec2(q.x-min(q.x,(q.y<0.)?r1:r2),abs(q.y)-hh);
 vec2 cb=q-k1+k2*clamp(dot(k1-q,k2)/dot(k2,k2),0.,1.); float s=(cb.x<0.&&ca.y<0.)?-1.:1.; return s*sqrt(min(dot(ca,ca),dot(cb,cb)))-rr; }
float arc(vec2 p,float R,float a0){ p.x=abs(p.x); vec2 sc=vec2(sin(a0),cos(a0)); return (sc.y*p.x>sc.x*p.y)?length(p-sc*R):abs(length(p)-R); }
float star2(vec2 p,float R,float rf){ const vec2 k1=vec2(.809016994375,-.587785252292),k2=vec2(-k1.x,k1.y); p.x=abs(p.x); p-=2.*max(dot(k1,p),0.)*k1; p-=2.*max(dot(k2,p),0.)*k2; p.x=abs(p.x); p.y-=R; vec2 ba=rf*vec2(-k1.y,k1.x)-vec2(0,1); float h=clamp(dot(p,ba)/dot(ba,ba),0.,R); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }
float heart2(vec2 p){ p.x=abs(p.x); if(p.y+p.x>1.) return length(p-vec2(.25,.75))-.35355; vec2 a=p-vec2(0,1),b=p-.5*max(p.x+p.y,0.); return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y); }
`;
// Hooded vinyl figure. Pose and face come from #defines.
export const FIG = `
#ifndef HANDL
#define HANDL vec3(-.44,.42,.12)
#endif
#ifndef HANDR
#define HANDR vec3(.44,.42,.12)
#endif
#ifndef FOOTL
#define FOOTL vec3(-.17,.09,.03)
#endif
#ifndef FOOTR
#define FOOTR vec3(.17,.09,.03)
#endif
#ifndef HTX
#define HTX 0.
#endif
#ifndef HTY
#define HTY 0.
#endif
#ifndef HTZ
#define HTZ 0.
#endif
#ifndef FACE
#define FACE 1
#endif
#ifndef SHOER
#define SHOER vec3(.145,.12,.205)
#endif
#ifndef SHOEO
#define SHOEO vec3(0,0,.05)
#endif
vec3 headL(vec3 p){ vec3 h=p-vec3(0,1.24,.02); h.yz*=rot(HTX); h.xz*=rot(HTY); h.xy*=rot(HTZ); return h; }
vec2 figHead(vec3 p){
  vec3 h=headL(p); vec2 r;
  float head=ell(h,vec3(.50,.455,.47)); r=vec2(head,float(M_skin));
  float outer=ell(h-vec3(0,.045,-.06),vec3(.615,.575,.575));
  outer=smin(outer,sph(h-vec3(0,-.22,-.42),.2),.3);
  float open=ell(h-vec3(0,-.045,.5),vec3(.445,.40,.55));
  float hood=smax(outer,-open,.07);
  float rim=length(vec2(max(outer,-.03),open))-.05; hood=smin(hood,rim,.03);
  r=U(r,vec2(hood,float(M_hood)));
  vec3 e=vec3(abs(h.x)-.40,h.y-.52,h.z+.06); e.xy*=rot(-.55);
  float ear=ell(e,vec3(.165,.17,.105)); ear=smax(ear,-ell(e-vec3(0,.0,.12),vec3(.105,.11,.075)),.03);
  r=SU(r,vec2(ear,float(M_hood)),.05);
  r=U(r,vec2(ell(e-vec3(0,0,.03),vec3(.11,.115,.05)),float(M_ear)));
#if FACE==0 || FACE==1 || FACE==5 || FACE==4
  vec3 y=vec3(abs(h.x)-.175,h.y+.035,h.z-.435);
  #if FACE==4
  float ey=max(ell(y,vec3(.052,.068,.035)),h.y+.03);
  #else
  float ey=ell(y,vec3(.054,.074,.035));
  #endif
  r=U(r,vec2(ey,float(M_eye)));
  vec3 g=vec3(h.x-.175*sign(h.x)-.018,h.y+.005,h.z-.466); r=U(r,vec2(sph(g,.0165),float(M_white)));
#endif
#ifdef GLASSES
  { vec3 q=vec3(abs(h.x)-.18,h.y+.025,h.z-.485+.55*h.x*h.x); float ln=ext(bx2(q.xy,vec2(.135,.10),.075),q.z,.03,.02); r=U(r,vec2(ln,float(M_eye)));
    float fr=ext(abs(bx2(q.xy,vec2(.145,.11),.08))-.014,q.z,.036,.012); fr=min(fr,cap(vec3(abs(h.x),h.y,h.z),vec3(0,.02,.49),vec3(.05,.01,.48),.016)); r=U(r,vec2(fr,float(M_frame))); }
#endif
  float nose=ell(h-vec3(0,-.10,.468),vec3(.032,.022,.022)); r=SU(r,vec2(nose,float(M_skin)),.03);
  return r;
}
vec2 figBody(vec3 p){
  vec2 r; float b=ell(p-vec3(0,.56,0),vec3(.355,.40,.29)); b=smin(b,ell(p-vec3(0,.36,0),vec3(.36,.2,.30)),.12);
  float hem=ext(length(p.xz/vec2(1.,.84))-.335,p.y-.245,.055,.05); b=smin(b,hem,.025);
  r=vec2(b,float(M_hood));
  // pocket
  vec3 k=p-vec3(0,.43,.27); float pk=box(k,vec3(.17,.085,.05),.045); r=SU(r,vec2(pk,float(M_hood)),.02);
  // drawstrings
  vec3 s=vec3(abs(p.x)-.085,p.y,p.z); float ds=cap(s,vec3(0,.84,.27),vec3(.015,.66,.318),.0155); ds=min(ds,cap(s,vec3(.015,.66,.318),vec3(.016,.63,.322),.024)); r=U(r,vec2(ds,float(M_white)));
  return r;
}
vec2 figArm(vec3 p,vec3 s,vec3 h){
  vec3 d=normalize(h-s); float a=cap2(p,s,h-d*.04,.115,.13); vec2 r=vec2(a,float(M_hood));
  vec3 q=p-(h-d*.02); float c=abs(dot(q,d))-.03; float rr=length(q-d*dot(q,d))-.115; float cuff=length(max(vec2(rr,c),0.))+min(max(rr,c),0.)-.02; r=SU(r,vec2(cuff,float(M_hood)),.02);
  return U(r,vec2(sph(p-h-d*.065,.098),float(M_skin)));
}
vec2 figLegs(vec3 p){
  vec2 r=vec2(1e3,0.);
#ifdef KNEE
  float l=cap2(p,vec3(-.15,.27,0),vec3(-1,1,1)*KNEE,.15,.13); l=min(l,cap2(p,vec3(-1,1,1)*KNEE,FOOTL+vec3(0,.05,-.02),.13,.115)); l=min(l,cap2(p,vec3(.15,.27,0),KNEE,.15,.13)); l=min(l,cap2(p,KNEE,FOOTR+vec3(0,.05,-.02),.13,.115)); r=vec2(l,float(M_pants));
#else
  float l=cap2(p,vec3(-.15,.27,0),FOOTL+vec3(0,.07,-.02),.15,.125); l=min(l,cap2(p,vec3(.15,.27,0),FOOTR+vec3(0,.07,-.02),.15,.125)); r=vec2(l,float(M_pants));
#endif
  float s=min(ell(p-FOOTL-SHOEO,SHOER),ell(p-FOOTR-SHOEO,SHOER));
#ifndef NOCUT
  s=smax(s,-(p.y-min(FOOTL.y,FOOTR.y)+.085),.03);
#endif
  r=U(r,vec2(s,float(M_shoe)));
  return r;
}
vec2 figArms(vec3 p){ return U(figArm(p,vec3(-.27,.76,0),HANDL),figArm(p,vec3(.27,.76,0),HANDR)); }
vec2 fig(vec3 p){ vec2 r=figHead(p); r=U(r,SU(figBody(p),figArms(p),.05)); r=U(r,figLegs(p)); return r; }
// painted face on the skin
void face(vec3 p,inout vec3 c,inout float rough){
  vec3 h=headL(p); if(h.z<.1||length(h)>.56) return; vec2 q=h.xy; float ax=abs(q.x);
  float bl=smoothstep(.115,.0,length((vec2(ax-.285,q.y+.135))/vec2(1.15,.8)));
  #if FACE==4
  c=mix(c,vec3(.95,.22,.16),bl*.75);
  #else
  c=mix(c,vec3(.96,.38,.32),bl*.55);
  #endif
  float ink=1.; vec3 ic=vec3(.09,.05,.05);
  #if FACE==0
   ink=min(ink,abs(q.y+.205)<.2?seg(q,vec2(-.035,-.20),vec2(.035,-.20))-.009:1.);
   ink=min(ink,seg(vec2(ax,q.y),vec2(.115,.105),vec2(.215,.075))-.010);
  #elif FACE==1
   ink=min(ink,arc(vec2(q.x,-(q.y+.135)),.075,.85)-.0095);
   ink=min(ink,arc(vec2(ax-.175,q.y-.035),.075,.55)-.008);
  #elif FACE==2
   ink=min(ink,arc(vec2(ax-.18,-(q.y+.01)),.075,1.05)-.0125);
   ink=min(ink,seg(vec2(ax,q.y),vec2(.09,.135),vec2(.215,.075))-.0125);
   float m=ell(vec3(q.x,q.y+.225,0),vec3(.095,.072,.1)); if(m<0.){ c=vec3(.28,.03,.04); if(length((q-vec2(0,-.275))/vec2(1.3,.8))<.05) c=vec3(.9,.28,.3); rough=.3; }
  #elif FACE==3
   ink=min(ink,arc(vec2(ax-.18,q.y+.075),.072,1.05)-.0125);
   float m=max(length(q-vec2(0,-.165))-.095,q.y+.165); if(m<0.){ c=vec3(.35,.04,.05); if(length(q-vec2(0,-.26))<.055) c=vec3(.95,.35,.36); rough=.3; }
  #elif FACE==4
   ink=min(ink,abs(q.y+.205-.014*sin(q.x*75.))*.7+max(ax-.07,0.)-.009);
   ink=min(ink,seg(vec2(ax,q.y),vec2(.115,.095),vec2(.225,.06))-.010);
  #elif FACE==5
   float m=length((q-vec2(0,-.215))/vec2(.85,1.))-.052; if(m<0.){ c=vec3(.30,.03,.04); rough=.3; }
   ink=min(ink,arc(vec2(ax-.175,q.y-.075),.07,.6)-.008);
  #endif
  c=mix(ic,c,smoothstep(-.002,.004,ink));
}
`;
export const TRACE = (scene, mats, paint, defs) => `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes; uniform uint uFrame; uniform vec3 uCam,uTgt; uniform float uH,uDist,uBound; uniform vec3 uSky,uGnd,uKeyC,uRimC,uShC; uniform vec3 uKeyD; uniform float uSh,uKeyA,uFade,uOrt; uniform sampler2D uTx; uniform vec2 uTxS;
out vec4 o;
${defs}
${LIB}
struct Mat{ vec3 c; float r; float m; float e; float s; };
Mat getM(int id){ ${mats} return Mat(vec3(.8),.5,0.,0.,1.); }
${/\bfig|headL|face\(/.test(scene+paint) ? FIG : ''}
${scene}
void paint(int id,vec3 p,vec3 n,inout Mat m){ ${paint||''} }
vec3 nrm(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x); }
float march(vec3 ro,vec3 rd,float tmax,int n,out float id){ 
  vec3 oc=ro-uTgt; float b=dot(oc,rd),c=dot(oc,oc)-uBound*uBound,h=b*b-c; id=-1.; if(h<0.) return -1.; h=sqrt(h); float t=max(-b-h,.0),t1=min(-b+h,tmax);
  for(int i=0;i<n;i++){ vec2 d=map(ro+rd*t); if(d.x<.0006+.00004*t){ id=d.y; return t; } t+=d.x*STEP; if(t>t1) break; } return -1.; }
vec3 env(vec3 d,float key){ float t=smoothstep(-.35,.9,d.y); vec3 c=mix(uGnd,uSky,t); 
  c+=key*uKeyC*smoothstep(uKeyA-.05,uKeyA+.05,dot(d,uKeyD))*2.2; 
  vec3 r=normalize(vec3(-uKeyD.x*1.3,.35,-.55)); c+=uRimC*smoothstep(.80,.93,dot(d,r))*1.6; return c; }
vec3 cosH(vec3 n){ float u=rnd(),v=rnd()*2.*PI; vec3 a=abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0); vec3 t=normalize(cross(n,a)),b=cross(n,t); float r=sqrt(u); return normalize(t*r*cos(v)+b*r*sin(v)+n*sqrt(1.-u)); }
vec3 coneD(vec3 d,float ca){ float z=mix(1.,ca,rnd()),v=rnd()*2.*PI,s=sqrt(1.-z*z); vec3 a=abs(d.y)<.9?vec3(0,1,0):vec3(1,0,0); vec3 t=normalize(cross(d,a)),b=cross(d,t); return normalize(t*s*cos(v)+b*s*sin(v)+d*z); }
void main(){
  uvec2 px=uvec2(gl_FragCoord.xy); rs=px.x*1973u+px.y*9277u+uFrame*26699u+7u; pcg(); rs+=px.y*7919u; pcg();
  vec2 uv=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5-.5*uRes)/uRes.y; 
  vec3 f=normalize(uTgt-uCam),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f); vec3 rd=normalize(f*uDist+(r*uv.x+u*uv.y)*uH); vec3 ro=uCam; if(uOrt>.5){ rd=f; ro=uCam+(r*uv.x+u*uv.y)*uH; }
  vec3 L=vec3(0),T=vec3(1); float A=0.; bool spec=true;
  for(int b=0;b<4;b++){
    float id; float t=march(ro,rd,60.,b==0?220:90,id);
    if(t<0.){
      if(b==0){
        if(uSh>0. && rd.y<0.){ float tp=-ro.y/rd.y; vec3 q=ro+rd*tp; float x; float v=0.; 
          v+=march(q+vec3(0,.003,0),coneD(uKeyD,.93),20.,70,x)<0.?.5:0.; v+=march(q+vec3(0,.003,0),cosH(vec3(0,1,0)),6.,60,x)<0.?.5:0.;
          float a=(1.-v)*uSh; vec2 sq=q.xz-uTgt.xz; a*=smoothstep(uFade,uFade*.45,length(sq)); vec2 e=abs((gl_FragCoord.xy/uRes)-.5); a*=smoothstep(.5,.40,e.x)*smoothstep(.5,.44,e.y); o=vec4(uShC*a,a); return; }
        o=vec4(0); return; }
      L+=T*env(rd,spec?1.:0.); break; }
    if(b==0) A=1.;
    vec3 p=ro+rd*t; vec3 n=nrm(p,NEPS); if(dot(n,rd)>0.) n=normalize(n-rd*dot(n,rd)*1.01);
    int iid=int(id+.5); Mat m=getM(iid); paint(iid,p,n,m); if(m.e>0.) L+=T*m.c*m.e;
    float fr=m.s*.04+min(m.s,1.)*.96*pow(1.-max(dot(n,-rd),0.),5.)*(1.-m.r*.75); float ps=mix(clamp(fr*1.,.0,.9),1.,m.m);
    if(rnd()<ps){ T*=mix(vec3(1),m.c,m.m); vec3 rf=reflect(rd,n); rd=normalize(rf+m.r*m.r*1.1*normalize(vec3(rnd(),rnd(),rnd())-.5)*pow(rnd(),.5)); if(dot(rd,n)<0.) rd=reflect(rd,n); ro=p+n*.004; spec=true; }
    else { T*=m.c; vec3 l=coneD(uKeyD,uKeyA); float w=WRAP; float nl=max((dot(n,l)+w)/(1.+w),0.); if(nl>0.){ float x; vec3 so=p+n*.006; if(march(so,l,20.,70,x)<0.) L+=T*uKeyC*nl*1.05; } rd=cosH(n); ro=p+n*.004; spec=false; }
    if(b>1){ float q=max(T.x,max(T.y,T.z)); if(rnd()>q) break; T/=q; }
  }
  L=min(L,vec3(6.)); o=vec4(L*A,A);
}`;

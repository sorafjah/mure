// 海の色・光・霧・地形。すべての物が同じ「海の色」で染まるようにして、画面になじませる
import * as T from '../lib/three.module.min.js';
T.ColorManagement.enabled=false;
const v=x=>({value:x}), C=h=>new T.Color(h);
export const U={uT:v(0),uDist:v(0),uFog:v(.02),uTop:v(C(0)),uMid:v(C(0)),uDeep:v(C(0)),uSun:v(C(0)),uSunDir:v(new T.Vector3(.15,.9,-.42).normalize()),
 uCaus:v(1),uAmb:v(1),uBend:v(new T.Vector2()),uGlow:v(0),uCt:v(null),uAir:v(0),uShaft:v(1),uBoost:v(0),uGold:v(0),
 uFA:v(new T.Vector4()),uFB:v(new T.Vector4()),uFQ:v(0),uSA:v(C(0)),uSB:v(C(0)),uPx:v(1)};
export const COMMON=`
uniform float uT,uDist,uFog,uCaus,uAmb,uGlow,uAir,uShaft,uBoost,uGold,uFQ,uPx;uniform vec3 uTop,uMid,uDeep,uSun,uSunDir,uSA,uSB;uniform vec2 uBend;uniform vec4 uFA,uFB;uniform sampler2D uCt;
vec3 seaCol(vec3 d){float y=d.y;vec3 c=mix(uDeep,uMid,smoothstep(-.75,.08,y));c=mix(c,uTop,smoothstep(-.02,.85,y));float s=max(dot(d,uSunDir),0.);return c+uSun*(pow(s,5.)*.22+pow(s,28.)*.4);}
vec3 skyCol(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(1.,.74,.45),vec3(.96,.5,.42),smoothstep(0.,.16,y));c=mix(c,vec3(.36,.36,.62),smoothstep(.1,.55,y));c=mix(c,vec3(.13,.2,.45),smoothstep(.45,1.,y));float s=max(dot(d,normalize(vec3(.12,.13,-1.))),0.);return c+vec3(1.,.62,.28)*(pow(s,7.)*.45+pow(s,90.)*.7+smoothstep(.9985,.9992,s)*1.2);}
float caus(vec2 p){float a=texture2D(uCt,p*.055+vec2(uT*.018,uT*.011)).r,b=texture2D(uCt,p*.043-vec2(uT*.014,-uT*.02)+.37).r;return min(a,b);}
vec3 fogIt(vec3 c,vec3 w){vec3 q=w-cameraPosition;float d=length(q);if(uAir>.5){return mix(c,skyCol(q/d),1.-exp(-d*.004));}float f=1.-exp(-pow(d*uFog,1.45));return mix(c,seaCol(q/d),f);}
vec3 bendIt(vec3 w){float z=max(min(w.z+4.,0.),-125.);w.xy+=uBend*z*z*.001;return w;}
`;
// ゆらめく光の網もよう（くりかえせる絵を起動時に作る）
export function makeCaustic(){const n=256,k=30,P=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<k;i++)P.push([r(),r()]);
 const d=new Uint8Array(n*n*4),L=[];for(let o=0,m=5;o<5;o++,m*=2){const a=new Float32Array(m*m);for(let i=0;i<m*m;i++)a[i]=r();L.push([m,a])}
 const nz=(u,v)=>{let q=0,A=.5;for(const[m,a]of L){const x=u*m,y=v*m,i=x|0,j=y|0;let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const I=(i+1)%m,J=(j+1)%m;q+=A*((a[j*m+i]*(1-f)+a[j*m+I]*f)*(1-g)+(a[J*m+i]*(1-f)+a[J*m+I]*f)*g);A*=.5}return Math.min(1,Math.max(0,(q-.485)*1.9+.5))};for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=9,b=9;const u=(x/n+.012*Math.sin(y/n*25.13))%1,w=(y/n+.012*Math.sin(x/n*25.13))%1;for(const p of P){let dx=Math.abs(u-p[0]),dy=Math.abs(w-p[1]);if(dx>.5)dx=1-dx;if(dy>.5)dy=1-dy;const q=Math.hypot(dx,dy);if(q<a){b=a;a=q}else if(q<b)b=q}
  const e=Math.max(0,1-(b-a)*15),g=Math.min(1,e*e*.95+.22*Math.max(0,1-(b-a)*5)),i=(y*n+x)*4;d[i]=g*255;d[i+1]=nz(x/n,y/n)*255;d[i+2]=0;d[i+3]=255}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;U.uCt.value=t}
// 海の中の物に使う共通の材質
export function seaMat({vert='',frag='',vd='',fd='',uniforms={},spec=.25,rim=.35,near=[1.5,5],...o}={}){
 return new T.ShaderMaterial({uniforms:{...U,...uniforms},vertexColors:true,...o,
 vertexShader:COMMON+vd+`varying vec3 vC,vN,vW,vP;
 void main(){vec3 p=position,n=normal;vC=color;vP=position;mat4 M=modelMatrix;
 #ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;
 #endif
 vec3 o=M[3].xyz;${vert}
 vW=(M*vec4(p,1.)).xyz;vN=mat3(M)*n;gl_Position=projectionMatrix*viewMatrix*vec4(bendIt(vW),1.);}`,
 fragmentShader:COMMON+fd+`varying vec3 vC,vN,vW,vP;
 void main(){float dd=length(cameraPosition-vW);if(dd<${near[1].toFixed(1)}){vec2 dq=mod(floor(gl_FragCoord.xy),4.);float di=fract(dot(dq,vec2(.25,.5625))+.5*mod(dq.x*dq.y,2.)+.03);if(dd<mix(${near[0].toFixed(1)},${near[1].toFixed(1)},di))discard;}vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vW),b=vC,em=vec3(0.);float sp=${spec.toFixed(3)};
 ${frag}
 vec3 amb=mix(uDeep*.55+uMid*.25,uTop*.6+uMid*.5+.06,N.y*.5+.5)*uAmb;float df=max(dot(N,uSunDir)*.75+.25,0.);
 float ca=caus(vW.xz+vec2(vW.y*.4,vW.y*.3-uDist))*uCaus*smoothstep(-.15,.7,N.y);
 vec3 c=b*(amb+uSun*(df*.62+ca*1.5));
 vec3 R=reflect(-V,N);c+=sp*seaCol(R)*(.25+.75*pow(1.-max(dot(N,V),0.),3.));c+=sp*uSun*pow(max(dot(R,uSunDir),0.),18.);
 c+=${rim.toFixed(3)}*pow(1.-max(dot(N,V),0.),3.)*uTop+em;
 gl_FragColor=vec4(fogIt(c,vW),1.);}`})}
export function makeBack(){
 const m=new T.Mesh(new T.SphereGeometry(400,24,16),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,depthTest:false,
 vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:COMMON+`varying vec3 d;
 float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*91.7)*437.5),fract(sin((i+1.)*91.7)*437.5),f);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  #define H(a) fract(sin(dot(a,vec2(27.1,61.7)))*4375.5)
  return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){return n2(p)*.5+n2(p*2.1+3.)*.28+n2(p*4.3+7.)*.15+n2(p*9.1)*.07;}
 void main(){vec3 D=normalize(d),c;
 if(uAir>.5){
  if(D.y>0.){c=skyCol(D);vec2 q=D.xz/(D.y+.12);float k=smoothstep(.48,.8,fb(q*vec2(.7,1.5)+vec2(uT*.02,0.)));vec3 lit=mix(vec3(1.,.72,.5),vec3(.62,.42,.58),smoothstep(.1,.6,D.y));c=mix(c,lit+vec3(.3,.18,.05)*pow(max(dot(D,normalize(vec3(.12,.13,-1.))),0.),6.),k*.75*smoothstep(0.,.12,D.y));}
  else{float t=min(cameraPosition.y/max(-D.y,.0015),900.);vec2 q=cameraPosition.xz+D.xz*t;q.y-=uDist;float e=exp(-t*.006);
   vec2 w1=q*vec2(.3,.42)+uT*vec2(.3,.5),w2=q*vec2(1.1,1.5)-uT*vec2(.5,-.7);float h0=fb(w1),h1=n2(w2);vec2 g=vec2(h0-fb(w1+vec2(.2,0.)),h0-fb(w1+vec2(0.,.2)))*1.5+vec2(h1-n2(w2+vec2(.2,0.)),h1-n2(w2+vec2(0.,.2)))*.38;vec3 N=normalize(vec3(g.x*e,1.,g.y*e));vec3 R=reflect(D,N);R.y=abs(R.y)+.02;
   float F=.08+.92*pow(1.-max(dot(-D,N),0.),4.);c=mix(vec3(.09,.17,.3)+vec3(.16,.1,.1)*h0,skyCol(normalize(R)),F);float s=max(dot(normalize(R),normalize(vec3(.12,.13,-1.))),0.);c+=vec3(1.,.7,.35)*pow(s,60.)*.9;c=mix(c,skyCol(vec3(D.x,.005,D.z)),1.-e*.999-.0);}
 }else{c=seaCol(D);
  // 水面のゆらめき（下から見上げた窓）
  float up=smoothstep(.22,.75,D.y);if(up>0.){vec2 q=D.xz/max(D.y,.05)*9.+vec2(0.,-uDist*.25);float k=caus(q*1.3);c+=(uTop*.6+uSun*.7)*k*up*uShaft*1.15;}
  // 太陽から広がる光のすじ
  vec3 a=normalize(cross(uSunDir,vec3(1.,0.,0.))),b=cross(uSunDir,a);vec2 s=vec2(dot(D,a),dot(D,b));float an=atan(s.y,s.x),r=length(s);
  float ry=n1(an*9.+uT*.22)*n1(an*23.-uT*.31+4.);ry=smoothstep(.16,.75,ry);c+=(uTop*.55+uSun*.45)*ry*uShaft*smoothstep(1.35,.1,r)*smoothstep(-.55,.4,D.y)*.55;}
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/170.;gl_FragColor=vec4(c,1.);}`}));
 m.frustumCulled=false;m.renderOrder=-10;return m}
// 海底の形。JSとシェーダーで同じ式を使う
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const noiseH=(x,q)=>Math.sin(x*.11+q*.07)*Math.sin(q*.09-x*.05+1.7)+.5*Math.sin(x*.23-q*.19+.6)*Math.sin(q*.27+x*.13)+.25*Math.sin(x*.57+q*.41)*Math.sin(q*.63-x*.37);
export const floorH=(x,D,P)=>{const n=noiseH(x,-D),w=ss(9,32,Math.abs(x+5*Math.sin(D*.013)));return P.x+P.y*n+P.z*w*(1+.35*n)};
export function makeFloor(){
 const g=new T.PlaneGeometry(150,190,64,92);g.rotateX(-Math.PI/2);g.translate(0,0,-70);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,
 vertexShader:COMMON+`varying vec3 vW,vN;varying float vS,vM;
 float nh(float x,float q){return sin(x*.11+q*.07)*sin(q*.09-x*.05+1.7)+.5*sin(x*.23-q*.19+.6)*sin(q*.27+x*.13)+.25*sin(x*.57+q*.41)*sin(q*.63-x*.37);}
 float h(float x,float q,vec4 P){float n=nh(x,q),w=smoothstep(9.,32.,abs(x+5.*sin(-q*.013)));return P.x+P.y*n+P.z*w*(1.+.35*n);}
 float H(vec2 p){float q=p.y-uDist,m=smoothstep(-28.,28.,-q-uFQ);return mix(h(p.x,q,uFA),h(p.x,q,uFB),m);}
 void main(){vec3 p=position;float st=190./92.;p.z+=mod(uDist,st);p.y=H(p.xz);float e=.8;vN=normalize(vec3(p.y-H(p.xz+vec2(e,0.)),e,p.y-H(p.xz+vec2(0.,e))));vW=p;vM=smoothstep(-28.,28.,-(p.z-uDist)-uFQ);vS=mix(uFA.w,uFB.w,vM);gl_Position=projectionMatrix*viewMatrix*vec4(bendIt(p),1.);}`,
 fragmentShader:COMMON+`varying vec3 vW,vN;varying float vS,vM;
 void main(){vec3 N=normalize(vN);vec2 q=vW.xz+vec2(0.,-uDist);float a=texture2D(uCt,q*.021).g,b=texture2D(uCt,q*.13+.2).g;
 float rp=sin(q.y*2.6+sin(q.x*.7)*1.6+a*3.)*.5+.5;vec3 base=mix(uSA,uSB,vM);float rk=smoothstep(.93,.72,N.y);
 vec3 c=mix(base*(.86+.16*rp),base*vec3(.42,.44,.46)*(.7+.6*b),max(rk,vS*smoothstep(.5,.75,a)));
 vec3 V=normalize(cameraPosition-vW);float df=max(dot(N,uSunDir)*.8+.2,0.);vec3 amb=mix(uDeep*.5+uMid*.3,uTop*.5+uMid*.6+.05,N.y*.5+.5)*uAmb;
 c=c*(amb+uSun*(df*.6+caus(q+vW.y*.35)*uCaus*1.35*max(N.y,0.)));c+=vec3(.1,.9,.8)*uGlow*.35*smoothstep(.75,1.,b)*a;
 gl_FragColor=vec4(fogIt(c,vW),1.);}`}));m.frustumCulled=false;return m}
// 斜めにさしこむ光の帯
export function makeShafts(n=9){const g=new T.PlaneGeometry(1,1,1,1),m=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:COMMON+`varying vec2 vU;varying float vF,vI;void main(){vU=uv;float i=float(gl_InstanceID);vI=i;float z=-mod(i*17.3-uDist*.96,120.)+6.;float x=(fract(sin(i*12.9)*437.5)-.5)*52.;float w=2.5+5.*fract(sin(i*7.7)*91.3);
 vec3 p=vec3(x+position.x*w+(position.y)*13.,position.y*60.+12.,z+position.y*4.);vF=smoothstep(4.,-16.,z)*smoothstep(-116.,-70.,z);gl_Position=projectionMatrix*viewMatrix*vec4(bendIt(p),1.);}`,
 fragmentShader:COMMON+`varying vec2 vU;varying float vF,vI;void main(){float x=vU.x;float e=smoothstep(0.,.35,x)*smoothstep(1.,.65,x);float s=.45+.55*sin(x*21.+vI*3.+uT*.7)*sin(x*9.-uT*.43+vI);float a=e*s*vF*smoothstep(.02,.6,vU.y)*uShaft*(.7+.3*sin(uT*.5+vI*2.));gl_FragColor=vec4((uTop*.6+uSun*.6)*a*.2,1.);}`}),n);m.frustumCulled=false;m.renderOrder=6;return m}
// ただよう小さなつぶ（マリンスノー）と、加速の線
export function makeSnow(n=420){const p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random();const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
 const m=new T.Points(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:COMMON+`varying float a;varying vec3 vk;void main(){vec3 b=vec3(46.,30.,64.);vec3 p=mod(position*b+vec3(sin(uT*.3+position.y*40.)*1.2+cameraPosition.x*-.0,-uT*.35,uDist),b)-vec3(23.,15.,48.);p.xy+=floor(cameraPosition.xy/1.)*0.;float s=.5+position.x;vec4 v=viewMatrix*vec4(bendIt(p),1.);gl_Position=projectionMatrix*v;gl_PointSize=min(uPx*s*34./max(-v.z,1.),uPx*9.)*(1.-uAir);a=smoothstep(62.,20.,-v.z)*smoothstep(1.,5.,-v.z)*(.35+.65*fract(position.z*37.));vk=mix(uTop*.8+.12,vec3(.3,1.,.9),uGlow*step(.72,fract(position.y*53.)));}`,
 fragmentShader:`varying float a;varying vec3 vk;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vk*a*smoothstep(.5,.05,d)*.55,1.);}`}));m.frustumCulled=false;m.renderOrder=7;return m}
export function makeStreaks(n=90){const g=new T.PlaneGeometry(1,1),m=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:COMMON+`varying vec2 vU;varying float a;void main(){vU=uv;float i=float(gl_InstanceID);float an=fract(sin(i*3.7)*917.)*6.283,r=5.+13.*fract(sin(i*9.1)*517.);float z=mod(fract(sin(i*5.3)*77.7)*90.+uDist*1.7,90.)-74.;vec3 c=vec3(cos(an)*r,sin(an)*r,z+position.y*(3.+9.*uBoost));vec3 t=vec3(-sin(an),cos(an),0.);c+=t*position.x*.055;a=uBoost*smoothstep(-74.,-30.,z);gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`,
 fragmentShader:`varying vec2 vU;varying float a;void main(){gl_FragColor=vec4(vec3(.65,.95,1.)*a*.5*sin(vU.y*3.1416)*sin(vU.x*3.1416),1.);}`}),n);m.frustumCulled=false;m.renderOrder=8;return m}
// あわ・きらめき
export class Bits{constructor(n=300){this.n=n;this.i=0;this.p=new Float32Array(n*3);this.v=new Float32Array(n*3);this.c=new Float32Array(n*4);this.a=new Float32Array(n*2);this.l=new Float32Array(n);this.m=new Float32Array(n);
  const g=this.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setAttribute('aC',new T.BufferAttribute(this.c,4));g.setAttribute('aS',new T.BufferAttribute(this.a,2));
  this.mesh=new T.Points(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:COMMON+`attribute vec4 aC;attribute vec2 aS;varying vec4 k;varying float b;void main(){k=aC;b=aS.y;vec4 v=viewMatrix*vec4(bendIt(position),1.);gl_Position=projectionMatrix*v;gl_PointSize=min(aS.x*uPx*620./max(-v.z,1.),uPx*(b>.5?34.:90.));}`,
  fragmentShader:`varying vec4 k;varying float b;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;if(d>1.||k.a<=0.)discard;if(b>.5){float r=smoothstep(.62,.9,d)*smoothstep(1.,.92,d),s=smoothstep(.26,.05,length(q-vec2(-.17,-.19)));gl_FragColor=vec4(k.rgb*(r*.75+s*.9+.07)*k.a,(r*.3+.05)*k.a);}else{float g=pow(1.-d,2.2);gl_FragColor=vec4(k.rgb*g*k.a,0.);}}`}));this.mesh.frustumCulled=false;this.mesh.renderOrder=9}
 add(x,y,z,vx,vy,vz,size,life,r,g,b,bub=0){const i=this.i=(this.i+1)%this.n,j=i*3;this.p[j]=x;this.p[j+1]=y;this.p[j+2]=z;this.v[j]=vx;this.v[j+1]=vy;this.v[j+2]=vz;this.l[i]=this.m[i]=life;this.a[i*2]=size;this.a[i*2+1]=bub;this.c[i*4]=r;this.c[i*4+1]=g;this.c[i*4+2]=b}
 update(dt,sp){for(let i=0;i<this.n;i++){if(this.l[i]<=0){this.c[i*4+3]=0;continue}this.l[i]-=dt;const j=i*3,b=this.a[i*2+1];const f=Math.exp(-dt*(b?1.4:2.2));this.v[j]*=f;this.v[j+1]=this.v[j+1]*f+(b?4*dt:0);this.v[j+2]*=f;this.p[j]+=this.v[j]*dt+(b?Math.sin(this.l[i]*9+i)*dt*.6:0);this.p[j+1]+=this.v[j+1]*dt;this.p[j+2]+=(this.v[j+2]+sp)*dt;const k=this.l[i]/this.m[i];this.c[i*4+3]=Math.min(1,k*2.5)*Math.min(1,(1-k)*12+.2)}
  for(const k of['position','aC','aS'])this.g.attributes[k].needsUpdate=true}}

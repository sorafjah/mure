// 群れ。1ぴきずつが「先頭の通った道」と「となりの流れ」を追いかける。計算はひきの数に比例するだけなので軽い
import * as T from '../lib/three.module.min.js';
import {U,COMMON} from './sea.js';
import {loft,fin,merge,holeVal} from './models.js';
const R=Math.random,TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const PC=[[1,.66,.2],0,0,[1,.6,.16],[1,.96,.82],[1,.27,.1],[1,.88,.6]];
const HS=.25,HN=260; // 通った道の記録
export class Shoal{
 constructor(scene,max=1000){
  this.max=max;const F=()=>new Float32Array(max);for(const k of['px','py','pz','vx','vy','vz','dx','dy','dz','u','th','rh','ph','kk','cr','cg','cb','fl','sc','life','cx','cy','cz','rl','slot','op','tm'])this[k]=F();
  this.st=new Uint8Array(max);this.gid=new Int16Array(max);this.hx=new Float32Array(HN);this.hy=new Float32Array(HN);this.hd=0;this.acc=0;
  this.n=0;this.extra=0;this.lx=0;this.ly=0;this.lvx=0;this.lvy=0;this.open=0;this.drag=0;this.t=0;this.pred=[];this.gates=[];this.pts=null;this.wave=0;this.quality=1;this.R=1;this.tor=0;this.sct=0;this.cv={x:0,y:0};this.XM=9.5;this.lostSc=0;
  // 魚の形（イワシ）
  const back=[.17,.4,.52],side=[.75,.86,.95],bel=[.95,.98,1];
  const body=loft([{z:-.5,y:0,w:.004,t:.006,b:.006},{z:-.44,y:0,w:.032,t:.04,b:.042},{z:-.3,y:0,w:.056,t:.078,b:.086},{z:-.08,y:0,w:.066,t:.1,b:.112},{z:.14,y:0,w:.05,t:.078,b:.086},{z:.33,y:0,w:.022,t:.036,b:.038},{z:.43,y:0,w:.008,t:.024,b:.024}],9,8,(k,s)=>s>.8?back:s<-.75?bel:side);
  const tail=[fin([0,.0,.38],[0,-.01,.45],[0,.15,.58],[0,.14,.62],.012,()=>[.3,.42,.5],3,2),fin([0,0,.38],[0,.01,.45],[0,-.15,.58],[0,-.14,.62],.012,()=>[.3,.42,.5],3,2),fin([0,.08,-.08],[0,.07,.08],[0,.16,.04],[0,.14,.1],.01,()=>[.2,.3,.4],2,2)];
  const eye=[-1,1].map(s=>{const g=new T.SphereGeometry(.02,6,4);g.translate(s*.04,.018,-.385);g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.02),3));return g});
  const g0=merge([body,...tail,...eye]);const g=this.geo=new T.InstancedBufferGeometry();g.index=g0.index;for(const k of['position','normal','color'])g.setAttribute(k,g0.attributes[k]);
  const at=(n,s)=>{const a=new T.InstancedBufferAttribute(new Float32Array((max+1)*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a};
  this.aP=at('iP',4);this.aD=at('iD',4);this.aC=at('iC',4);this.aH=at('iH',1);for(let i=0;i<max;i++)this.aH.array[i]=R()*TAU;
  const V=COMMON+`attribute vec4 iP,iD,iC;attribute float iH;`;
  const mat=this.mat=new T.ShaderMaterial({uniforms:U,vertexColors:true,
  vertexShader:V+`varying vec3 vC,vN,vW,vK;varying float vF,vG;
  void main(){vec3 f=normalize(iD.xyz),r=normalize(cross(f,vec3(0.,1.,0.))),u=cross(r,f);
   // からだを通りぬける光の波。群れ全体がいっせいにひるがえる
   float w=dot(iP.xyz,vec3(.32,.42,.24));float fl=pow(max(0.,sin(w-uT*2.3)),10.)+.6*pow(max(0.,sin(w*.6+iP.x*.3+uT*1.7+1.)),16.);float a=iD.w+fl*1.15+sin(uT*1.3+iH)*.22+sin(iH*7.)*.38;float c=cos(a),s=sin(a);vec3 r2=r*c+u*s,u2=u*c-r*s;
   vec3 p=position;float k=p.z+.45;p.x+=sin(p.z*5.5-uT*(11.+iH*.6)+iH)*.075*k*k*1.6;
   vec3 n=normal;vN=r2*n.x+u2*n.y-f*n.z;vW=iP.xyz+(r2*p.x+u2*p.y-f*p.z)*iP.w;vC=color;vK=iC.rgb;vF=iC.a;vG=fl;gl_Position=projectionMatrix*viewMatrix*vec4(bendIt(vW),1.);}`,
  fragmentShader:COMMON+`varying vec3 vC,vN,vW,vK;varying float vF,vG;
  void main(){if(uAir>.5&&vW.y<0.)discard;vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(!gl_FrontFacing)N=-N;
   vec3 R=reflect(-V,N);float sil=smoothstep(.36,.78,vC.g);
   vec3 env=uAir>.5?skyCol(vec3(R.x,abs(R.y),R.z)):seaCol(R);
   vec3 amb=mix(uDeep*.6+uMid*.3,uTop*.6+uMid*.5,N.y*.5+.5)*uAmb;float df=max(dot(N,uSunDir)*.7+.3,0.);
   vec3 vk=mix(vec3(dot(vK,vec3(.33))+.06),vK,.62);vec3 b=vC*mix(vec3(1.),vk,.3+.7*sil);
   vec3 c=b*(amb*.85+uSun*df*.45);float fr=pow(1.-max(dot(N,V),0.),2.);
   c+=sil*vk*(env*.45+dot(env,vec3(.36))*.72)*(.46+.5*fr);c+=sil*(uSun+uTop*.35)*pow(max(dot(R,uSunDir),0.),7.)*1.1+sil*vG*(uTop*.42+uSun*.35)*mix(vec3(1.),vK,.4);
   c+=(1.-sil)*(uTop*.2+uMid*.18)*(.5+fr);c+=uGlow*vK*(.34+.9*smoothstep(.12,0.,abs(vC.g-.8))*sil*.35+vG*.5)*vec3(.5,.95,1.);
   c=mix(c,vK*(.3+.42*max(N.y,0.)+.55*fr+vG*.7)*mix(.8,1.,sil)*1.15+vec3(1.,.8,.5)*pow(max(dot(R,normalize(vec3(.2,.8,.3))),0.),9.)*.45*sil,uGold*.9);c+=vF*vec3(.9,.95,.85);
   gl_FragColor=vec4(fogIt(c,vW),1.);}`});
  this.mesh=new T.Mesh(g,mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=2;scene.add(this.mesh);
  // 深海と竜のときだけ、1ぴきずつがぼんやり光る
  const q=new T.InstancedBufferGeometry(),pl=new T.PlaneGeometry(1,1);q.index=pl.index;q.setAttribute('position',pl.attributes.position);q.setAttribute('iP',this.aP);q.setAttribute('iC',this.aC);this.hgeo=q;
  this.halo=new T.Mesh(q,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:COMMON+`attribute vec4 iP,iC;varying vec2 v;varying vec3 k;void main(){v=position.xy;float z=smoothstep(3.,9.,-(viewMatrix*vec4(iP.xyz,1.)).z);k=mix(iC.rgb*vec3(.35,.85,1.)*uGlow*.36,vec3(1.,.42,.1)*.085,uGold)*z*min(iP.w*1.4,1.);vec4 p=viewMatrix*vec4(bendIt(iP.xyz),1.);p.xy+=position.xy*(1.5+uGold*.5);gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 v;varying vec3 k;void main(){float d=max(0.,1.-length(v)*2.);gl_FragColor=vec4(k*d*d,1.);}`}));this.halo.frustumCulled=false;this.halo.renderOrder=8;this.halo.visible=false;scene.add(this.halo);
 }
 reset(){this.st.fill(0);this.hx.fill(0);this.hy.fill(0);this.n=this.extra=0;this.lx=this.ly=this.lvx=this.lvy=0;this.open=0;this.pts=null;this.pred=[];this.t=0;this.tor=0;this.sct=0;this.lostSc=0;this.cv.x=this.cv.y=0}
 free(){for(let k=0;k<this.max;k++){this._f=((this._f||0)+1)%this.max;if(!this.st[this._f])return this._f}return -1}
 put(i,st,x,y,z,c){this.st[i]=st;this.px[i]=x;this.py[i]=y;this.pz[i]=z;this.vx[i]=this.vy[i]=this.vz[i]=0;this.dx[i]=0;this.dy[i]=0;this.dz[i]=-1;this.u[i]=R();this.th[i]=(Math.floor(R()*7)+(R()+R()+R()-1.5)*.62)*TAU/7;this.rh[i]=.12+.88*Math.pow(R(),.62);this.ph[i]=R()*TAU;this.kk[i]=.7+R()*.6;this.sc[i]=.01;this.fl[i]=0;this.rl[i]=0;this.life[i]=.85+R()*.35;this.slot[i]=0;this.op[i]=.7;this.tm[i]=0;
  const b=.88+R()*.2;this.cr[i]=c[0]*b;this.cg[i]=c[1]*b;this.cb[i]=c[2]*b}
 seed(n,c){for(let k=0;k<n;k++){const i=this.free();if(i<0)return;this.put(i,1,this.lx+(R()-.5)*9,this.ly+(R()-.5)*8,2+R()*12,c);this.n++}}
 stray(x,y,z,c,g){const i=this.free();if(i<0)return -1;this.put(i,2,x,y,z,c);this.cx[i]=x;this.cy[i]=y;this.cz[i]=z;this.gid[i]=g;this.rh[i]=.35+R()*1.15;return i}
 get count(){return this.n+this.extra}
 trail(z){const f=cl((z+this.acc)/HS,0,HN-2),i=f|0,k=f-i,a=(this.hd-i+HN)%HN,b=(this.hd-i-1+HN)%HN;const c=Math.max(0,Math.min(z,16));this.tx=mix(this.hx[a],this.hx[b],k)-this.cv.x*c*c*.017;this.ty=mix(this.hy[a],this.hy[b],k)-this.cv.y*c*c*.01}
 push(ds){this.acc+=ds;const m=Math.floor(this.acc/HS);if(m>0){const x0=this.hx[this.hd],y0=this.hy[this.hd];for(let i=1;i<=m;i++){this.hd=(this.hd+1)%HN;this.hx[this.hd]=mix(x0,this.lx,i/m);this.hy[this.hd]=mix(y0,this.ly,i/m)}this.acc-=m*HS}}
 burst(p){for(let i=0;i<this.max;i++)if(this.st[i]===1){this.trail(Math.max(0,this.pz[i]));let a=this.px[i]-this.tx,b=this.py[i]-this.ty;const l=Math.hypot(a,b)+.2;const k=p*(.6+R()*.6);this.vx[i]+=a/l*k+(R()-.5)*k*.5;this.vy[i]+=b/l*k+(R()-.5)*k*.5;this.vz[i]+=(R()-.5)*k*.6}this.wave=1}
 radii(){const n=Math.min(this.n,900),q=Math.sqrt(n);this.Rt=.75+.052*q;this.Lt=5+n*.011;this.Rx=1.6+.165*q;this.Ry=1.4+.138*q;this.R=mix(this.Rt,this.Rx,this.open)}
 lose(i,kind){this.st[i]=3;this.life[i]=kind?1.6:.01;this.n--;if(kind){this.vx[i]+=(R()-.5)*9;this.vy[i]+=(R()-.2)*8;this.vz[i]=-3-R()*8}
  if(this.extra>0){this.extra--;}}
 // 近くの魚が びっくりして 散り散りになる（あとで 集めなおせる）
 scatter(x,y,r,frac=.8){let c=0;const keep=(this.n+this.sct)*.4;for(let i=0;i<this.max;i++)if(this.st[i]===1&&this.n>keep){const dx=this.px[i]-x,dy=this.py[i]-y,d=Math.hypot(dx,dy);if(d<r&&this.pz[i]<r*2+3&&R()<frac){this.st[i]=4;this.tm[i]=0;const v=9+R()*13,a=d>.3?Math.atan2(dy,dx)+(R()-.5)*1.1:R()*TAU;this.vx[i]=Math.cos(a)*v;this.vy[i]=Math.sin(a)*v;this.vz[i]=(R()-.5)*9;this.n--;c++}}this.sct+=c;return c}
 // 竜のかたち。頭・角・ひげ・たてがみ・胴・足・しっぽに、いる魚をふりわける
 dragon(on){if(!on){this.pts=null;return}const n=this.n,P=[];const add=(z,x,y,f=0)=>P.push([z,x,y,f]);const L=this.DL=13+Math.min(n,800)*.014,nh=Math.min(330,Math.floor(n*.46)+10);
  const pick=(k,f)=>{for(let i=0;i<k;i++)f(R(),R()*TAU)};
  const q=1.3; // 頭の大きさ
  pick(nh*.2,(u,a)=>add(mix(-.6,2.6,u)*q,Math.cos(a)*mix(.72,1.05,u)*q,(.35+Math.sin(a)*mix(.55,.85,u))*q));      // 頭
  pick(nh*.17,(u,a)=>add(mix(-3.5,-.5,u)*q,Math.cos(a)*mix(.42,.68,u)*q,(.42+.12*Math.cos(u*6)+Math.sin(a)*.27)*q)); // 上あご
  pick(nh*.12,(u,a)=>add(mix(-2.9,.2,u)*q,Math.cos(a)*mix(.3,.55,u)*q,(mix(-1.35,-.35,u)+Math.sin(a)*.13)*q));    // 下あご
  pick(nh*.17,(u,a)=>{const s=a>3.14?1:-1;add((.6+u*3.8)*q,s*(.5+u*1.15)*q,(1.1+u*1.7+Math.sin(u*3.1)*.5)*q,4)}); // 角
  pick(nh*.05,(u,a)=>{const s=a>3.14?1:-1;add((2.4+u*1.2)*q,s*(1.05+u*.9)*q,(2.1+u*.2)*q,4)});                     // 角の枝
  pick(nh*.13,(u,a)=>{const s=a>3.14?1:-1;add(-3.2*q+u*10,s*(.75+Math.sin(u*2.6)*2.3),.45+Math.sin(u*5)*.7,1+u)}); // ひげ
  pick(nh*.16,(u,a)=>add((1.9+u*2.8)*q,Math.cos(a)*(1.05+u*.75)*q,(.3+Math.sin(a)*(1+u*.8))*q,5));                  // たてがみ
  const rest=Math.max(0,n-P.length),rb=k=>1.22*Math.pow(Math.sin(Math.PI*(.36+.62*k)),.8)*(1-.2*k)+.08;
  pick(rest*.72,(u,a)=>{const z=2.6+Math.pow(u,.88)*(L-2.6),k=(z-2.6)/(L-2.6),r=rb(k);add(z,Math.cos(a)*r,Math.sin(a)*r,Math.sin(a)<-.45?6:0)});
  pick(rest*.18,u=>{const z=3+u*(L-4),k=(z-2.6)/(L-2.6),h=.35+.65*Math.abs(Math.sin(z*1.9));add(z,(R()-.5)*.1,rb(k)+h*R(),5)}); // せびれ
  pick(rest*.06,(u,a)=>{const s=a>3.14?1:-1,b=a%3.14>1.57?6.5:L*.55;add(b+u*1.6,s*(.9+Math.sin(u*2.4)*1.2),-.6-u*1.6,3)});     // 足
  pick(rest*.04,(u,a)=>add(L+u*2.6,(R()-.5)*.3,(a>3.14?1:-1)*u*1.6,5));                                          // 尾
  this.pts=P;let j=0;for(let i=0;i<this.max;i++)if(this.st[i]===1)this.slot[i]=j++%P.length}
 step(dt,sp,cam){
  this.t+=dt;const t=this.t,o=this.open,tg=1-o,{st,px,py,pz,vx,vy,vz}=this;this.radii();const Rt=this.Rt,Lt=this.Lt,Rx=this.Rx,Ry=this.Ry,pts=this.pts;
  const pr=this.pred,np=pr.length,tor=this.tor,lx=this.lx,ly=this.ly,XM=this.XM;let sct=0;this.wave*=Math.exp(-dt*3);
  const camx=cam.x,camy=cam.y,camz=cam.z;let live=0;
  for(let i=0;i<this.max;i++){const s=st[i];if(!s)continue;
   if(s===1){live++;let tx,ty,tz,tvx=0,tvy=0,tvz=0,vax=0,vaz=0;
    // 集まる速さ・広がる速さは 1ぴきずつ ちがう
    const lazy=i%9===0?.4:1,kk=this.kk[i],rate=(o<this.op[i]?(.35+kk*kk*1.7):(2+kk*2.2))*lazy;this.op[i]+=(o-this.op[i])*(1-Math.exp(-dt*rate));const oi=pts?0:this.op[i];
    if(pts){const q=pts[this.slot[i]|0];tz=q[0];this.trail(Math.max(0,tz));const un=Math.min(1,Math.max(0,tz)*.12);let ox=q[1],oy=q[2];if(q[3]>=3){if(q[3]===3)oy+=Math.sin(t*5+tz)*.4;}else if(q[3]>=1){const u=q[3]-1;ox+=Math.sin(t*3-u*5)*u*.9*Math.sign(ox);oy+=Math.sin(t*2.6-u*6)*u*1.1}
     const z0=Math.max(0,tz),X=this.tx,Y=this.ty;this.trail(z0+.6);tvx=(X-this.tx)/.6*sp;tvy=(Y-this.ty)/.6*sp;const sx=cl(tvx/sp,-1.3,1.3),sy=cl(tvy/sp,-1.3,1.3);if(tz<0){this.tx=X-tz*sx;this.ty=Y-tz*sy}else{this.tx=X;this.ty=Y}
     tz+=oy*sy*.75+ox*sx*.75;tx=this.tx+ox+Math.sin(t*2.3-tz*.42)*1.25*un;ty=this.ty+oy+Math.cos(t*1.9-tz*.36)*.95*un;
     const c=PC[q[3]>=1&&q[3]<3?4:q[3]|0],m=Math.min(1,dt*2.5);this.cr[i]+=(c[0]-this.cr[i])*m;this.cg[i]+=(c[1]-this.cg[i])*m;this.cb[i]+=(c[2]-this.cb[i])*m}
    else{const u=this.u[i],a0=this.th[i],rh=this.rh[i];
     const zt=u*Lt,zo=3+(u-.5)*(7+Rx*.7),z=mix(zt,zo,oi);tz=z;this.trail(Math.max(0,z));
     const taper=Math.sin(Math.PI*cl(.1+u*.86))*1.12;const rt=rh*Rt*taper;
     const at=a0+zt*.42-t*1.5,ao=a0+t*(1.15-rh*.35)-(u-.5)*2.6+Math.sin(t*.7+u*5)*.35;
     const lobe=(1+.22*Math.sin(ao*2+t*.9+u*3)+.12*Math.sin(ao*3-t*1.3))*(.5+.62*Math.sin(Math.PI*cl(.12+u*.8)));
     const ph=this.ph[i],j=.22+.5*rh*rh,xt=Math.cos(at)*rt+Math.sin(t*3.1-z*.62)*.6*u+Math.sin(t*(1.1+kk)+ph)*j,yt=Math.sin(at)*rt+Math.cos(t*2.5-z*.5)*.45*u+Math.cos(t*(.9+kk)+ph*2)*j;
     const xo=Math.cos(ao)*rh*Rx*lobe+Math.sin(t*1.1+z*.45)*.8,yo=Math.sin(ao)*rh*Ry*lobe+Math.sin(t*1.4+z*.4+xt)*.6;
     tx=this.tx+mix(xt,xo,oi);ty=this.ty+mix(yt,yo,oi);
     // トルネード：群れが たつまきになって まわる
     if(tor>.01){const h=u-.5,w=5.6-rh*1.6,an=this.th[i]+u*9+t*w,rad=(.7+(h+.5)*(h+.5)*4.6)*(.55+rh*.6)*(.6+Rx*.14),cs=Math.cos(an),sn=Math.sin(an);tx=mix(tx,lx+cs*rad+Math.sin(h*4+t*3)*.7,tor);ty=mix(ty,ly+h*11,tor);tz=mix(tz,2.5+sn*rad,tor);tvx=-sn*rad*w*tor;tvz=cs*rad*w*tor;vax=-sn;vaz=cs}
     // カメラの前だけ道をあける
     if(z>5&&!this.noClear){const f=cl((z)/(camz||15)),ax=mix(this.lx,camx,f),ay=mix(this.ly,camy,f);let ex=tx-ax,ey=ty-ay;const l=Math.hypot(ex,ey)+.01,m=1.1+f*1.7;if(l<m){tx=ax+ex/l*m;ty=ay+ey/l*m}}}
    for(let q=0;q<this.gates.length;q++){const g=this.gates[q],e=Math.abs(tz-g.z);if(e<4.5){const v=holeVal(g,this.tx,this.ty);if(v<1.2){const w=holeVal(g,tx,ty),lim=.8;if(w>lim){const f=mix(1,lim/w,(1-e/4.5>.35?1:(1-e/4.5)/.35)*(1-oi*.82));tx=g.x+(tx-g.x)*f;ty=g.y+(ty-g.y)*f}}}}
    let kb=pts?46:mix(24,13,oi);for(let q=0;q<this.gates.length;q++)if(Math.abs(tz-this.gates[q].z)<6){kb*=mix(2.6,1.3,oi);break}
    if(tor>0)kb=mix(kb,34,tor);const damp=Math.exp(-(pts?9:Math.sqrt(kb)*1.3)*dt);const k=kb*kk*(lazy<1?.55:1);let ax=(tx-px[i])*k,ay=(ty-py[i])*k,az=(tz-pz[i])*k*.6;
    // 大きな魚からにげる
    for(let q=0;q<np;q++){const p=pr[q];let ex=px[i]-p.x,ey=p.col?.001:py[i]-p.y,ez=pz[i]-p.z;const len=p.len||0;ez=ez>0?ez:ez<-len?ez+len:0;const d2=ex*ex+ey*ey+ez*ez,rr=p.r;if(d2<rr*rr){const d=Math.sqrt(d2)+.05,f=(1-d/rr)*p.f*(p.tight?1:mix(.35,1,oi))*(1-tor),dl=Math.hypot(ex,ey)+.05;ax+=ex/dl*f;ay+=ey/dl*f;
      if(p.eat&&tor<.4&&p.left>0&&d<p.eat&&R()<p.rate*dt){p.left--;p.n=(p.n||0)+1;this.lose(i,p.bonk?1:0);p.on&&p.on(px[i],py[i],pz[i]);break}}}
    if(st[i]!==1)continue;
    vx[i]=tvx+(vx[i]-tvx+ax*dt)*damp;vy[i]=tvy+(vy[i]-tvy+ay*dt)*damp;vz[i]=tvz+(vz[i]-tvz+az*dt)*damp;
    px[i]+=vx[i]*dt;py[i]+=vy[i]*dt;pz[i]+=vz[i]*dt;
    const sm=1-Math.exp(-dt*11),f=pts?.9:mix(.85,.55,oi),dxx=vx[i],dyy=vy[i];
    // 道の曲がりにそって向きを変える
    let nx=dxx*f,ny=dyy*f,nz=-Math.max(4,sp*.55)+vz[i]*.4;if(tor>.01){nx=mix(nx,vax*14,tor);nz=mix(nz,vaz*14,tor);ny*=1-tor*.7}const l=Math.hypot(nx,ny,nz)+.01;
    this.dx[i]+=(nx/l-this.dx[i])*sm;this.dy[i]+=(ny/l-this.dy[i])*sm;this.dz[i]+=(nz/l-this.dz[i])*sm;
    this.rl[i]+=(cl(-ax*.012,-1.1,1.1)-this.rl[i])*Math.min(1,dt*7);this.sc[i]+=(this.life[i]-this.sc[i])*Math.min(1,dt*7)}
   else if(s===2){this.cz[i]+=sp*dt;if(tor>.3&&this.cz[i]>-34){const m=1-Math.exp(-dt*3.5*tor);this.cx[i]+=(lx-this.cx[i])*m;this.cy[i]+=(ly-this.cy[i])*m;if(this.cz[i]<1)this.cz[i]+=(1-this.cz[i])*m*.7}const a=this.th[i]+t*(1.3+.4*this.kk[i]),r=this.rh[i];const ox=px[i],oy=py[i],oz=pz[i];const jx=this.cx[i]+Math.cos(a)*r,jy=this.cy[i]+Math.sin(a*1.3+this.ph[i])*r*.6,jz=this.cz[i]+Math.sin(a)*r;px[i]=jx;py[i]=jy;pz[i]=jz;
    const nx=-Math.sin(a),nz=Math.cos(a)-.7,ny=.3*Math.cos(a*1.3+this.ph[i]),l=Math.hypot(nx,ny,nz)+.01,m=Math.min(1,dt*8);this.dx[i]+=(nx/l-this.dx[i])*m;this.dy[i]+=(ny/l-this.dy[i])*m;this.dz[i]+=(nz/l-this.dz[i])*m;this.sc[i]+=(this.life[i]-this.sc[i])*Math.min(1,dt*3);
    if(pz[i]>18){st[i]=0;this.sc[i]=0}
    else if(pz[i]>-2.2&&pz[i]<mix(6,8,o)){this.trail(Math.max(0,pz[i]));const ex=px[i]-this.tx,ey=py[i]-this.ty;const jr=pts?4.5:mix(Rt+1.1,Rx+1.3,o)+tor*3;if(ex*ex+ey*ey<jr*jr){st[i]=1;this.vx[i]=(px[i]-ox)/dt*.3;this.vy[i]=0;this.vz[i]=sp*.3;this.fl[i]=1;this.n++;if(pts)this.slot[i]=(R()*pts.length)|0;this.onJoin&&this.onJoin(i,this.gid[i])}}}
   else if(s===4){const T_=this.tm[i]+=dt;sct++;const d=Math.exp(-dt*2.1);vx[i]*=d;vy[i]*=d;vz[i]*=d;const a=t*(2+this.kk[i])+this.ph[i],ox=px[i],oy=py[i];
    if(tor>.3){const m=1-Math.exp(-dt*4);px[i]+=(lx-px[i])*m;py[i]+=(ly-py[i])*m;pz[i]+=(2-pz[i])*m}
    px[i]+=(vx[i]+Math.cos(a)*1.6)*dt;py[i]+=(vy[i]+Math.sin(a*1.3)*1.2)*dt;pz[i]+=(vz[i]+(2-pz[i])*.5)*dt;
    const bx=XM+1.5;if(px[i]>bx||px[i]<-bx){px[i]=cl(px[i],-bx,bx);vx[i]*=-.4}if(py[i]>8||py[i]<-8){py[i]=cl(py[i],-8,8);vy[i]*=-.4}
    const m=Math.min(1,dt*7),qx=(px[i]-ox)/dt,qy=(py[i]-oy)/dt,l=Math.hypot(qx,qy,3)+.01;this.dx[i]+=(qx/l-this.dx[i])*m;this.dy[i]+=(qy/l-this.dy[i])*m;this.dz[i]+=(-3/l-this.dz[i])*m;
    this.fl[i]=Math.max(this.fl[i],(T_>4.6?.9:.35)*Math.max(0,Math.sin(T_*(T_>4.6?16:7))));
    const jr=mix(Rt+1.4,Rx*.75+1.2,o)+tor*3;if(T_>.55&&Math.hypot(px[i]-lx,py[i]-ly)<jr){st[i]=1;this.n++;sct--;vx[i]*=.2;vy[i]*=.2;this.onBack&&this.onBack(i)}
    else if(T_>7){st[i]=3;this.life[i]=.8;sct--;this.lostSc++;vz[i]=-6}
    continue}
   else{this.life[i]-=dt;vx[i]*=1-dt*1.5;vy[i]=vy[i]*(1-dt*1.5)-dt*2;px[i]+=vx[i]*dt;py[i]+=vy[i]*dt;pz[i]+=(vz[i]+sp)*dt;const a=t*13+this.ph[i];this.dx[i]=Math.sin(a);this.dy[i]=Math.cos(a*.7);this.dz[i]=.4;this.sc[i]*=Math.exp(-dt*.9);if(this.life[i]<=0||pz[i]>18)st[i]=0}
   this.fl[i]*=Math.exp(-dt*3.2)}
  this.sct=sct;let c=0;for(let i=0;i<this.max;i++)if(st[i]===1)c++;this.n=c}
 // すき間の板を通りすぎた魚だけを調べる
 cross(zg,sp,dt,inside,cap=1e9){let hit=0;for(let i=0;i<this.max;i++)if(this.st[i]===1){const z=this.pz[i];if(hit<cap&&z<=zg&&z>zg-sp*dt-.02&&!inside(this.px[i],this.py[i])){hit++;this.lose(i,1);this.onBonk&&hit<14&&this.onBonk(this.px[i],this.py[i],z)}}return hit}
 upload(){const P=this.aP.array,D=this.aD.array,C=this.aC.array,{st}=this;let j=0;for(let i=0;i<this.max;i++){if(!st[i])continue;const k=j*4;P[k]=this.px[i];P[k+1]=this.py[i];P[k+2]=this.pz[i];P[k+3]=this.sc[i]*(this.pts?1.2:.92);D[k]=this.dx[i];D[k+1]=this.dy[i];D[k+2]=this.dz[i];D[k+3]=this.rl[i];C[k]=this.cr[i];C[k+1]=this.cg[i];C[k+2]=this.cb[i];C[k+3]=this.fl[i];j++}
  if(this.lead){const k=j*4,l=Math.hypot(this.lvx,this.lvy,17);P[k]=this.lx;P[k+1]=this.ly;P[k+2]=-.6;P[k+3]=this.lead;D[k]=this.lvx/l;D[k+1]=this.lvy/l;D[k+2]=-17/l;D[k+3]=-this.lvx*.05;C[k]=1.25;C[k+1]=.86;C[k+2]=.3;C[k+3]=.16;j++}
  this.geo.instanceCount=this.hgeo.instanceCount=j;for(const a of[this.aP,this.aD,this.aC]){a.clearUpdateRanges();a.addUpdateRange(0,j*4);a.needsUpdate=true}this.halo.visible=U.uGlow.value>.02||U.uGold.value>.02}
}

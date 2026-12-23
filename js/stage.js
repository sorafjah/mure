// 場面の並びと、出てくるもの
import * as T from '../lib/three.module.min.js';
import {U,seaMat,floorH} from './sea.js';
import * as M from './models.js';
const R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const SIL=[.8,.93,1],GOLD=[1,.78,.3],PINK=[1,.55,.6],LIME=[.93,1,.7],TEAL=[.35,.9,.85],VIO=[.75,.6,1],CYAN=[.35,.95,1],ROSE=[1,.5,.85];
export const SC=[
 {id:'reef',name:'ひかりの浅瀬',L:680,top:[.62,.95,.93],mid:[.13,.62,.74],deep:[.03,.3,.47],sun:[.58,.53,.42],fog:.0125,caus:1,amb:.95,shaft:.9,glow:0,fl:[-12.5,1.5,11,.12],sand:[.84,.8,.68],by:0,sp:17,cols:[SIL,SIL,GOLD,SIL,SIL,PINK],dec:{branch:9,brain:5,table:5,sponge:5,fan:7,rock:5,grass:9}},
 {id:'kelp',name:'海藻の森',L:640,top:[.78,.86,.46],mid:[.2,.47,.36],deep:[.03,.17,.17],sun:[.6,.56,.28],fog:.0155,caus:.8,amb:.9,shaft:1.15,glow:0,fl:[-12,1.8,10,.5],sand:[.5,.5,.34],by:.35,sp:18.5,cols:[SIL,LIME,SIL,GOLD],dec:{kelp:21,rock:10,grass:22,sponge:3}},
 {id:'ruin',name:'ねむる都',L:800,top:[.5,.8,.92],mid:[.13,.4,.58],deep:[.03,.13,.28],sun:[.5,.55,.55],fog:.0135,caus:.7,amb:.85,shaft:.95,glow:0,fl:[-11,.7,7,.2],sand:[.62,.66,.6],by:-.3,sp:18.5,cols:[SIL,TEAL,SIL,SIL,GOLD],dec:{column:7,broken:6,fallen:3,pot:4,rock:5,grass:7,fan:2}},
 {id:'deep',name:'光る深海',L:700,top:[.05,.13,.3],mid:[.015,.05,.14],deep:[.004,.012,.045],sun:[.03,.06,.1],fog:.015,caus:0,amb:1.1,shaft:.12,glow:1,fl:[-13,2.6,12,.6],sand:[.22,.24,.36],by:-1.4,sp:18,cols:[CYAN,VIO,CYAN,ROSE],dec:{vent:7,glowtree:22,rock:9}},
 {id:'hunt',name:'クジラの狩り場',L:700,top:[.55,.78,.97],mid:[.1,.34,.68],deep:[.012,.08,.27],sun:[.55,.6,.6],fog:.0105,caus:.3,amb:.95,shaft:1.25,glow:0,fl:[-46,3,10,.4],sand:[.3,.42,.6],by:.2,sp:19.5,cols:[SIL,SIL,TEAL,PINK],dec:{}},
 {id:'ryu',name:'竜になる',L:560,top:[1,.86,.6],mid:[.42,.4,.62],deep:[.09,.1,.34],sun:[.85,.55,.28],fog:.0095,caus:.2,amb:1,shaft:1.6,glow:0,fl:[-60,3,8,.4],sand:[.4,.35,.5],by:1.7,sp:23,cols:[GOLD,SIL,GOLD],dec:{}}];
{let d=0;for(const s of SC){s.D0=d;d+=s.L;s.D1=d}}
export const TOTAL=SC[SC.length-1].D1;
export const sceneAt=D=>{let i=0;while(i<SC.length-1&&D>=SC[i].D1)i++;return i};
const fv=i=>{const f=SC[cl(i,0,SC.length-1)].fl;return new T.Vector4(...f)};
export const floorAt=(x,D)=>{const i=sceneAt(D),s=SC[i];let h=floorH(x,D,fv(i));if(i<SC.length-1&&D>s.D1-28)h=mix(h,floorH(x,D,fv(i+1)),ss(s.D1-28,s.D1+28,D));else if(i>0&&D<s.D0+28)h=mix(floorH(x,D,fv(i-1)),h,ss(s.D0-28,s.D0+28,D));return h};
const lerpA=(a,b,k)=>[0,1,2].map(i=>mix(a[i],b[i],k));
// 場面の色を、進んだ距離でなめらかに混ぜる
export function env(D){const i=sceneAt(D),s=SC[i];let a=s,b=s,k=0;if(i<SC.length-1&&D>s.D1-30){b=SC[i+1];k=ss(s.D1-30,s.D1+45,D)}else if(i>0&&D<s.D0+45){a=SC[i-1];k=ss(s.D0-30,s.D0+45,D)}
 const m=f=>mix(a[f],b[f],k),c=f=>lerpA(a[f],b[f],k);U.uTop.value.setRGB(...c('top'));U.uMid.value.setRGB(...c('mid'));U.uDeep.value.setRGB(...c('deep'));U.uSun.value.setRGB(...c('sun'));U.uFog.value=m('fog');U.uCaus.value=m('caus');U.uAmb.value=m('amb');U.uShaft.value=m('shaft');U.uGlow.value=m('glow');
 U.uBend.value.set(1.5*Math.sin(D*.0065),m('by')+.5*Math.sin(D*.009+1));
 const f=i<SC.length-1&&D>s.D0+60?i:Math.max(0,i-1),g=Math.min(f+1,SC.length-1);U.uFA.value.copy(fv(f));U.uFB.value.copy(fv(g));U.uFQ.value=f===g?1e6:SC[f].D1;U.uSA.value.setRGB(...SC[f].sand);U.uSB.value.setRGB(...SC[g].sand)}
class Scatter{constructor(w,geo,mat,n,key,place){this.n=n;this.key=key;this.place=place;this.m=new T.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;w.add(this.m);this.D=new Float32Array(n);this.o=new T.Object3D()}
 reset(d=-40){this.next=d;for(let i=0;i<this.n;i++){this.D[i]=-1e6;this.o.scale.setScalar(0);this.o.updateMatrix();this.m.setMatrixAt(i,this.o.matrix)}this.m.instanceMatrix.needsUpdate=true}
 update(dist){let ch=false;for(let i=0;i<this.n;i++){if(this.D[i]>dist-46)continue;if(this.next>dist+150)break;let d=this.next,g=0;while(g++<40){const e=SC[sceneAt(d)].dec[this.key]||0;if(e>0&&d<TOTAL){this.next=d+(100/e)*(.6+R()*.8);break}d+=20;this.next=d}if(d>dist+150||g>40)break;if(d<dist-46)continue;this.D[i]=d;const o=this.o;o.rotation.set(0,R()*6.28,0);o.scale.setScalar(1);this.place(o,d,i);o.position.z=-d;o.updateMatrix();this.m.setMatrixAt(i,o.matrix);ch=true}if(ch)this.m.instanceMatrix.needsUpdate=true;let any=false;for(let i=0;i<this.n;i++)if(this.D[i]>dist-46){any=true;break}this.m.visible=any}}
const face=new T.Vector3();
export class Stage{
 constructor(scene,G){this.G=G;this.scene=scene;const w=this.world=new T.Group();scene.add(w);const g=M.decorGeos();this.g=g;
  const rock=seaMat({frag:M.ROCKFRAG,spec:.06}),soft=seaMat({side:T.DoubleSide,spec:.08,rim:.4,vert:`{float k=max(p.y,0.);p.x+=sin(uT*1.3+o.z*.7)*.05*k*k;p.z+=cos(uT*1.1+o.x)*.04*k*k;}`}),
   gl=seaMat({side:T.DoubleSide,frag:`em=vC*vC*uGlow*(1.+.5*sin(uT*1.7+vW.x+vW.z*.2-uDist*.2));`}),
   kelp=seaMat({side:T.DoubleSide,spec:.12,rim:.5,vert:`{float k=p.y/30.;p.x+=sin(uT*.8+p.y*.2+o.z)*2.2*k+sin(uT*1.9+p.y*.8)*.1;p.z+=cos(uT*.63+p.y*.17+o.x)*1.6*k;}`,frag:`em=vC*(uTop*.35+uSun*.5)*pow(max(dot(-V,uSunDir)*.5+.5,0.),2.)*.75;`}),
   ruin=seaMat({frag:M.ROCKFRAG+`b=mix(b,vec3(.25,.4,.28),.3*smoothstep(.4,.9,t2));`,spec:.06}),
   vent=seaMat({frag:M.ROCKFRAG+`em=vec3(1.,.32,.08)*smoothstep(.52,.8,t2)*uGlow*.7*smoothstep(0.,4.,vP.y);`});
  const side=(a,b)=>(R()<.5?-1:1)*(a+R()*(b-a)),onF=(o,d,x,dy=0)=>o.position.set(x,floorAt(x,d)+dy,0);
  const P=(k,mat,n,f)=>new Scatter(w,g[k],mat,n,k,f);this.sc=[
   P('branch',soft,22,(o,d)=>{onF(o,d,side(3,19));o.scale.setScalar(1+R()*1.5)}),P('brain',rock,13,(o,d)=>{onF(o,d,side(3,17));o.scale.setScalar(1+R()*2)}),P('table',soft,13,(o,d)=>{onF(o,d,side(4,18));o.scale.setScalar(1.3+R()*1.6)}),
   P('sponge',soft,13,(o,d)=>{onF(o,d,side(3,16));o.scale.setScalar(.9+R()*1.2)}),P('fan',soft,17,(o,d)=>{onF(o,d,side(4,17));o.rotation.y=R()-.5;o.scale.setScalar(1.3+R()*1.4)}),
   P('rock',rock,24,(o,d)=>{const x=side(7,26);onF(o,d,x,.2);o.scale.set(1.5+R()*3.4,1.2+R()*3.2,1.5+R()*3)}),P('grass',soft,52,(o,d)=>{onF(o,d,side(0,18),-.1);o.scale.setScalar(1+R()*1.3)}),
   P('kelp',kelp,48,(o,d,i)=>{const x=i%6===0?side(6.5,8):side(9,26);onF(o,d,x);o.scale.set(1.4,1+R()*.25,1.4)}),
   P('column',ruin,18,(o,d,i)=>{const s=i%2?-1:1;const q=Math.round(d/14)*14;onF(o,d,s*11.4,-1.2);o.scale.set(1.15,1.5,1.15)}),P('broken',ruin,14,(o,d)=>{onF(o,d,side(14,24),-.8);o.scale.setScalar(1+R()*.4)}),P('fallen',ruin,8,(o,d)=>{onF(o,d,side(5,14),.4);o.rotation.y=R()*6}),
   P('pot',ruin,10,(o,d)=>{onF(o,d,side(2,9),.2);o.scale.setScalar(.8+R()*.8)}),P('vent',vent,17,(o,d)=>{onF(o,d,side(7,20),-.5);o.scale.setScalar(1.1+R()*1.3)}),P('glowtree',gl,54,(o,d)=>{onF(o,d,side(1,19));o.scale.setScalar(1.1+R()*1.7)})];
  // クラゲ
  this.jm=new T.InstancedMesh(M.jelly(),M.jellyMat(),34);this.jm.frustumCulled=false;this.jm.renderOrder=5;w.add(this.jm);this.jl=[];
  this.sharks=[0,1,2].map(()=>M.shark());this.bars=[0,1,2,3].map(()=>M.barracuda());this.angs=[0,1].map(()=>M.angler());this.whale=M.whale();this.whale2=M.whale();
  for(const o of[...this.sharks,...this.bars,...this.angs,this.whale,this.whale2]){o.visible=false;o.renderOrder=1;scene.add(o)}
  const rg=new T.TorusGeometry(3.3,.13,10,56);this.ringM=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec3 n,w;`+`void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`,fragmentShader:`varying vec3 n,w;void main(){vec3 v=normalize(cameraPosition-w);float f=.55+.6*abs(dot(normalize(n),v));gl_FragColor=vec4(vec3(1.,.78,.35)*f,1.);}`});this.rg=rg;
  // ねらわれている印
  const mk=()=>{const m=new T.Mesh(new T.RingGeometry(.93,1,56),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthTest:false,depthWrite:false}));m.renderOrder=20;m.visible=false;scene.add(m);return m};this.aim=mk();this.aim0=mk();
  // 群れの力で光る竜の目と玉
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'rgba(255,255,255,.75)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);const tx=new T.CanvasTexture(c);
  this.spr=(col,s)=>{const p=new T.Sprite(new T.SpriteMaterial({map:tx,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));p.scale.setScalar(s);p.visible=false;p.renderOrder=11;scene.add(p);return p};this.eyes=[this.spr(0xfff2b0,1.1),this.spr(0xfff2b0,1.1)];for(const e of this.eyes)e.material.depthTest=false;this.orb=this.spr(0xffd070,4);this.lg=this.spr(0xffc860,1.5);this.lg.material.depthTest=false}
 reset(){this.dist=0;this.act=[];this.gates=[];this.rings=[];this.pil=[];this.hulls=[];this.grp={};this.gn=0;this.jl=[];this.items=[];for(const s of this.sc)s.reset();for(const o of this.world.children.filter(o=>o.isGate)){o.geometry.dispose();o.material.dispose&&!o.shared&&o.material.dispose();this.world.remove(o)}for(const o of[...this.sharks,...this.bars,...this.angs,this.whale,this.whale2,this.aim,this.aim0]){o.visible=false;o.busy=0}for(const s of this.tmp||[])this.scene.remove(s);this.tmp=[];this.G.lanesOff&&this.G.lanesOff();const o=new T.Object3D();o.scale.setScalar(0);o.updateMatrix();for(let i=0;i<34;i++)this.jm.setMatrixAt(i,o.matrix);this.jm.instanceMatrix.needsUpdate=true;this.ji=0;this.plan()}
 // ---- コースづくり（毎回すこし変わる） ----
 plan(){const I=this.items,add=(D,t,o={})=>I.push({D,t,...o});let S=null;const Q=()=>S===SC[0]?.62:S===SC[1]?.52:S===SC[2]?.52:S===SC[3]?.5:.46;const c=()=>S.cols[Math.floor(R()*S.cols.length)];
  const wide=(D,n=9)=>{n=Math.round(n*Q());const g=++this.gn,y=(R()-.5)*5,k=c(),t=(R()-.5)*3;[-1,0,1].forEach(i=>add(D+Math.abs(i)*3,'c',{x:i*4.6,y:y+i*t,n,c:k,g}))};
  const ringC=(D,n=6)=>{n=Math.max(2,Math.round(n*Q()*.8));const g=++this.gn,k=c(),x=(R()-.5)*3,y=(R()-.5)*2;for(let i=0;i<6;i++){const a=i/6*6.28;add(D,'c',{x:x+Math.cos(a)*4.2,y:y+Math.sin(a)*3.6,n,c:k,g})}};
  const line=(D,len,n=3)=>{n=n>3?3:2;const g=++this.gn,k=c(),p=R()*6,q=R()*6,ax=4+R()*2;for(let d=0;d<len;d+=5)add(D+d,'c',{x:Math.sin(d*.075+p)*ax,y:Math.sin(d*.052+q)*3.2,n,c:k,g,l:1})};
  const mass=(D,n=30)=>{n*=Q();const g=++this.gn,k=c(),x=(R()-.5)*7,y=(R()-.5)*5;for(let i=0;i<4;i++)add(D+i*2.2,'c',{x:x+(R()-.5)*3.5,y:y+(R()-.5)*3,n:Math.round(n/4),c:k,g})};
  const H={r:{a:2.9,b:2.9},t:{a:2.1,b:5},w:{a:5,b:2.1},d:{a:2.1,b:4.8,rot:.75},e:{a:2.1,b:4.8,rot:-.75}};
  const gate=(D,sty,h,x=(R()-.5)*8,y=(R()-.5)*4,o={})=>add(D,'g',{sty,x,y,...H[h],...o});
  const rh=()=>'rtwde'[Math.floor(R()*5)];
  // 1 浅瀬
  S=SC[0];let d=S.D0;line(d+44,55,4);add(d+30,'tip',{k:'drag'});add(d+96,'tip',{k:'open'});wide(d+124,8);wide(d+146,8);ringC(d+168,6);add(d+176,'tip',{k:'hold'});gate(d+212,'reef','r',0,0);wide(d+240,9);ringC(d+262,6);gate(d+300,'reef','t',-3,0);line(d+312,32);gate(d+352,'reef','w',2.5,-1.5);wide(d+376,10);ringC(d+398,7);wide(d+418,10);
  add(d+452,'shark',{tut:1});wide(d+520,10);mass(d+544,28);gate(d+582,'reef',rh());ringC(d+606,7);line(d+622,40);
  // 2 海藻の森
  S=SC[1];d=S.D0;wide(d+86,9);ringC(d+108,7);add(d+120,'bar',{n:2});line(d+170,30);gate(d+214,'moss','t',-3.5,0);gate(d+240,'moss','t',3.5,0);wide(d+264,10);mass(d+286,28);add(d+300,'bar',{n:3});wide(d+356,10);gate(d+392,'moss','d',2,1);line(d+402,24);gate(d+436,'moss','e',-2,-1);ringC(d+458,7);wide(d+478,10);add(d+486,'bar',{n:4});mass(d+546,32);line(d+566,45);
  // 3 遺跡と沈没船
  S=SC[2];d=S.D0;for(let q=70;q<330;q+=28)add(d+q,'lin');wide(d+88,9);ringC(d+110,7);for(const[a,x]of[[132,-3],[150,3.2],[168,-1]])add(d+a,'pil',{x:x+(R()-.5)*2});mass(d+186,28);gate(d+222,'stone','r',(R()<.5?-4:4),2);gate(d+246,'stone','w',0,-2.5);wide(d+268,10);add(d+276,'shark',{});ringC(d+344,8);wide(d+364,10);gate(d+398,'stone',rh());line(d+410,40);
  add(d+470,'hull',{L:112});{let x=0,y=0;for(let i=0;i<6;i++){const s=i%2?1:-1;x=s*(2.2+R()*1.8);y=(R()-.5)*3.4;gate(d+482+i*19,'wood','rtwrde'[i],x,y,{outer:[11,10]});if(i<5)add(d+491+i*19,'c',{x:0,y:0,n:7,c:c(),g:++this.gn})}}
  wide(d+626,11);mass(d+648,36);add(d+650,'shark',{});wide(d+722,10);line(d+740,40);
  // 4 深海
  S=SC[3];d=S.D0;for(let q=40;q<640;q+=q>300&&q<430?6:15)add(d+q,'jel',{far:1});line(d+84,45,4);add(d+150,'ang',{});wide(d+176,10);ringC(d+200,8);for(let i=0;i<9;i++)add(d+226+i*8,'jel',{});mass(d+262,32);gate(d+318,'deep','r',-3.5,1.5);line(d+330,24);gate(d+366,'deep',rh(),3,-1);wide(d+392,11);add(d+430,'ang',{});add(d+446,'ang',{});mass(d+462,40);for(let i=0;i<12;i++)add(d+500+i*6,'jel',{});wide(d+540,11);gate(d+594,'deep','t',0,0);ringC(d+616,8);line(d+634,40,4);
  // 5 狩り場
  S=SC[4];d=S.D0;add(d+20,'cameo');mass(d+92,44);wide(d+112,12);add(d+118,'lunge',{tut:1});mass(d+196,40);add(d+206,'shark',{});add(d+262,'shark',{});wide(d+300,12);ringC(d+322,9);add(d+330,'lunge',{});mass(d+400,48);add(d+410,'bar',{n:4});add(d+458,'shark',{});add(d+490,'shark',{});wide(d+546,12);mass(d+566,48);add(d+566,'lunge',{});line(d+636,50,4);
  // 6 竜
  S=SC[5];d=S.D0;{let x=0,y=0;for(let i=0;i<13;i++){const a=i*.95;x=Math.sin(a)*4.6;y=Math.sin(a*1.4+1)*3.1;add(d+104+i*30,'ring',{x,y});if(i%2)add(d+118+i*30,'c',{x:-x*.6,y:-y*.5,n:13,c:c(),g:++this.gn});if(i%3===2)add(d+112+i*30,'prey',{x:-x,y:-y*.5})}}
  I.sort((a,b)=>a.D-b.D);this.ip=0;this.sz={};for(const i of I)if(i.t==='c')this.sz[i.g]=(this.sz[i.g]||0)+i.n}
 lead(t){return t==='c'?112:t==='g'||t==='hull'||t==='lin'||t==='ring'||t==='pil'||t==='jel'||t==='ang'?135:t==='prey'?100:0}
 spawn(i){const G=this.G,z=this.dist-i.D,S=G.shoal;
  if(i.t==='c'){for(let k=0;k<i.n;k++)S.stray(i.x+(R()-.5)*1.4,i.y+(R()-.5)*1.4,z+(R()-.5)*2.4,i.c,i.g)}
  else if(i.t==='g'){const o={x:i.x,y:i.y,a:i.a,b:i.b,rot:i.rot||0,z0:i.D,outer:i.outer,deco:[this.g.branch,this.g.sponge,this.g.brain]};const m=M.gate(o,i.sty);m.isGate=true;m.position.set(i.x,i.y,-i.D);this.world.add(m);this.gates.push({m,D:i.D,x:i.x,y:i.y,a:i.a,b:i.b,rot:o.rot,hit:0,st:0})}
  else if(i.t==='hull'){const m=M.hull(i.L);m.isGate=true;m.position.set(0,0,-i.D);this.world.add(m);this.hulls.push(m)}
  else if(i.t==='lin'){if(!this.lm)this.lm=seaMat({frag:M.ROCKFRAG});for(const s of[-1,1]){const m=new T.Mesh(this.g.column,this.lm);m.isGate=m.shared=true;m.position.set(s*11,-13.5,-i.D);m.scale.set(1.15,1.6,1.15);m.userData.keep=1;m.frustumCulled=false;this.world.add(m)}const m=new T.Mesh(this.g.lintel,this.lm);m.isGate=m.shared=true;m.position.set(0,-3.4,-i.D);m.scale.setScalar(1.05);m.frustumCulled=false;this.world.add(m)}
  else if(i.t==='pil'){if(!this.lm)this.lm=seaMat({frag:M.ROCKFRAG});const m=new T.Mesh(this.g.column,this.lm);m.isGate=m.shared=true;m.position.set(i.x,-13,-i.D);m.scale.set(1.3,1.7,1.3);m.frustumCulled=false;this.world.add(m);this.pil.push({x:i.x,D:i.D,p:{x:i.x,y:0,z:-99,r:3.6,f:800,eat:1.25,rate:25,left:16,bonk:1,col:1,tight:1}})}
  else if(i.t==='ring'){const m=new T.Mesh(this.rg,this.ringM);m.isGate=m.shared=true;m.position.set(i.x,i.y,-i.D);m.frustumCulled=false;this.world.add(m);this.rings.push({m,...i})}
  else if(i.t==='jel'){const o=new T.Object3D(),near=!i.far;const x=near?(R()-.5)*13:(R()<.5?-1:1)*(8+R()*14),y=near?(R()-.5)*9:(R()-.4)*16,s=near?.8+R()*.6:1+R()*2.2;o.position.set(x,y,-i.D);o.scale.setScalar(s);o.rotation.set((R()-.5)*.5,R()*6,(R()-.5)*.5);o.updateMatrix();const k=this.ji=(this.ji+1)%34;this.jm.setMatrixAt(k,o.matrix);this.jm.instanceMatrix.needsUpdate=true;if(near)this.jl.push({x,y:y-.6*s,D:i.D,p:{x,y:y-.5*s,z:-99,r:2.5*s,f:420,eat:1.05*s,rate:14,left:9,bonk:1,tight:1}})}
  else if(i.t==='tip')G.tip(i.k);else G[i.t]?G[i.t](i):this[i.t]&&this[i.t](i)}
 // ---- 大きな魚 ----
 get(a){return a.find(o=>!o.busy)}
 shark(i){const o=this.get(this.sharks);if(!o)return;const G=this.G,s=R()<.5?-1:1;o.busy=1;o.visible=true;const sc=i.tut?1.25:1.35;o.scale.setScalar(sc);const A=new T.Vector3(s*30,4,-60),B=new T.Vector3(s*7,2.5,-62),aim=new T.Vector3();let t=0,ph=0,res=0;const t1=i.tut?1.7:1.35,t2=i.tut?1.75:1.45,p={x:0,y:0,z:-99,len:5,r:4,f:1500,eat:1.75,rate:26,left:0,on:(x,y,z)=>G.eaten(x,y,z)};const q0=new T.Quaternion(),q1=new T.Quaternion(),dm=new T.Object3D();G.snd.warn(0);
  this.act.push({kind:'shark',o,upd:(dt)=>{t+=dt;const L=G.shoal;if(ph===0){const k=t/t1;o.position.lerpVectors(A,B,1-(1-k)*(1-k));dm.position.copy(o.position);dm.lookAt(B.x-s*40*(1-k)-s*2,3,-62+k*25);o.quaternion.copy(dm.quaternion);o.swim(t,1);if(k>=1){ph=1;t=0;G.lock(i.tut);G.snd.warn(1)}}
   else if(ph===1){const u=cl(t/t2);if(u<.66)aim.set(L.lx,L.ly,0);const e=Math.pow(u,1.75);o.position.set(mix(B.x,aim.x,Math.pow(u,.8)),mix(B.y,aim.y,Math.pow(u,.8)),mix(-62,0,e));dm.position.copy(o.position);dm.lookAt(aim.x,aim.y,6);o.quaternion.slerp(dm.quaternion,1-Math.exp(-dt*9));o.swim(t+9,1.7);o.un.uJaw.value=.62*ss(.55,.85,u);const rem=t2-t;this.ringAt(1+3.4*Math.max(0,rem-.12)/t2,rem<.62);G.threat=rem;
    if(rem<.62&&i.tut)G.slow(.3,.05);
    if(u>=1){ph=2;t=0;this.aim.visible=this.aim0.visible=false;G.threat=99;const dx=L.lx-aim.x,dy=L.ly-aim.y,near=Math.hypot(dx,dy);p.n0=L.n;if(G.rel<.72&&!G.hold&&near<4){res=1;p.left=0;p.f=2600;p.r=6;G.dodge(o)}else if(near>3.4){res=2;p.left=Math.round(L.n*.05);G.say('かわした！','','s');G.chainUp()}else{res=3;p.left=Math.round(L.n*(L.open>.5?.13:.3))+2;G.shake=.8;G.snd.bite()}L.pred.push(p)}}
   else{const v=i.tut?40:46;o.position.z+=v*dt;p.x=o.position.x;p.y=o.position.y;p.z=o.position.z+4.4*sc;o.swim(t+14,1.7);o.un.uJaw.value=mix(o.un.uJaw.value,.05,dt*7);if(t>.12&&!this._w){}if(t>.95){L.pred.splice(L.pred.indexOf(p),1);if(p.n)G.lost(p.n,'たべられた…');o.busy=0;o.visible=false;return false}}
   return true}})}
 ringAt(s,hot){const L=this.G.shoal,b=1.9+L.R*.25;for(const[m,k]of[[this.aim,s],[this.aim0,1]]){m.visible=true;m.position.set(L.lx,L.ly,.5);m.quaternion.copy(this.G.cam.quaternion);m.scale.setScalar(b*k);m.material.color.set(hot?0xffd23c:0xffffff);m.material.opacity=k===1?(hot?1:.5):.95}}
 bar(i){const G=this.G,n=i.n,L=G.shoal,ys=[];const base=L.lx,pat=R()<.5;for(let k=0;k<n;k++){const o=this.get(this.bars);if(!o)return;o.busy=1;const x=cl(k===0?base:-6.4+12.8*((k+R()*.6)/n),-6.6,6.6),y=cl(k===0?L.ly:(R()-.5)*8,-4.5,5),dl=k*.34;let t=-dl,hit=0;o.scale.setScalar(1.5);o.visible=false;const p={x,y,z:-99,len:6,r:2.5,f:1100,eat:1,rate:18,left:0,tight:1,on:(a,b,c)=>G.eaten(a,b,c)};const lane=G.lane();lane.position.set(x,y,-30);L.pred.push(p);const wait=1.15,go=.95;if(!k)G.snd.warn(2);
   this.act.push({kind:'bar',o,x,y,upd:dt=>{t+=dt;lane.material.uniforms.a.value=t>0?Math.min(1,t*3)*(t>wait+go*.7?0:1)*(.6+.4*Math.sin(t*22)):0;lane.visible=t>0;if(t<wait)return true;const u=(t-wait)/go;if(!o.visible){o.visible=true;G.snd.dash();p.left=Math.round(L.n*.09)+2}o.position.set(x,y,-95+140*u);o.quaternion.identity();o.swim(t,2);o.un.uJaw.value=u<.75?.4:.1;p.z=o.position.z+4;if(u>=1){L.pred.splice(L.pred.indexOf(p),1);G.lane(lane);if(p.n)G.lost(p.n,'かじられた');else G.nearOk(k===n-1);o.busy=0;o.visible=false;return false}return true}})}}
 ang(i){const G=this.G,o=this.get(this.angs);if(!o)return;o.busy=1;o.visible=true;o.scale.setScalar(1.5);const L=G.shoal,x=(R()-.5)*7,y=(R()-.5)*5;const p={x,y,z:-99,len:3,r:3.6,f:700,eat:2.2,rate:22,left:0,on:(a,b,c)=>G.eaten(a,b,c)};L.pred.push(p);let sn=0,t=R()*9;const lg=this.spr(0xe8ff90,5);this.tmp.push(lg);lg.visible=true;
  this.act.push({kind:'ang',x,y,o,upd:dt=>{t+=dt;const z=this.dist-i.D;o.position.set(x,y-1.3+Math.sin(t)*.3,z);o.rotation.set(-.05,Math.sin(t*.7)*.15,0);o.swim(t,1);lg.position.set(x,y+2.3+Math.sin(t)*.3,z+5);const k=ss(-20,-5,z);if(z>-7&&!sn){sn=1;p.left=Math.round(L.n*.2)+2;G.snd.bite()}o.un.uJaw.value=z<-7?.12+.65*k:mix(o.un.uJaw.value,0,dt*(z>2?14:0));p.z=z+2;if(z>16){L.pred.splice(L.pred.indexOf(p),1);if(p.n)G.lost(p.n,'ニセの光だった！');else{G.nearOk(true)}o.busy=0;o.visible=false;this.scene.remove(lg);lg.material.dispose();return false}return true}})}
 lunge(i){const G=this.G,o=this.whale,L=G.shoal;if(o.busy)return;o.busy=1;let t=0,st=0;const x=cl(L.lx,-4,4),T1=i.tut?2.5:2.05;o.scale.setScalar(1.05);const p={x,y:0,z:-1,len:0,r:6,f:900,eat:3.1,rate:30,left:0,tight:1,on:(a,b,c)=>G.eaten(a,b,c)};G.snd.warn(3);G.say(i.tut?'下から くる！':'下！',i.tut?'あわの輪から にげて':'','w');
  this.act.push({kind:'lunge',x,upd:dt=>{t+=dt;const u=t/T1;if(t<T1+.3)for(let k=0;k<5;k++){const a=R()*6.28,q=4.3;G.bits.add(x+Math.cos(a)*q,-13+R()*10*u,-1+Math.sin(a)*q,0,9+R()*5,0,.18+R()*.3,1.5,.8,.95,1,1)}
   const y=-62+Math.pow(Math.max(0,(t-T1*.42)/(T1*.58)),1.5)*(62+L.ly-9);const yy=t<T1?y:L.ly-9+(t-T1)*26-Math.max(0,t-T1-.9)*(t-T1-.9)*5;o.visible=t>T1*.42;o.position.set(x,yy,-1);o.rotation.set(-Math.PI/2,0,0);o.rotateZ(Math.PI*.12);o.un.uJaw.value=t<T1+.35?.55*ss(T1*.5,T1*.9,t):mix(o.un.uJaw.value,-.04,dt*4);o.swim(t,1);
   if(st===0&&t>=T1-.05){st=1;const d=Math.abs(L.lx-x);G.shake=1.4;G.snd.lunge();if(d<3.9){p.left=Math.round(L.n*.34);p.y=L.ly;L.pred.push(p);st=2}else{G.say('よけた！','クジラだ！','s');G.chainUp();for(let k=0;k<16;k++)L.stray(L.lx+(R()-.5)*8,L.ly+(R()-.5)*6,-26-R()*8,GOLD,++this.gn)}
     for(let k=0;k<60;k++){const a=R()*6.28,q=R()*4;G.bits.add(x+Math.cos(a)*q,L.ly-6+R()*8,-1+Math.sin(a)*q,Math.cos(a)*5,8+R()*14,Math.sin(a)*5,.2+R()*.45,1.6,.85,.97,1,1)}}
   if(st===2&&t>T1+.5){L.pred.splice(L.pred.indexOf(p),1);st=3;if(p.n)G.lost(p.n,'のみこまれた！')}
   if(t>T1+3){o.busy=0;o.visible=false;return false}return true}})}
 cameo(){const o=this.whale2;let t=0;o.scale.setScalar(1.6);o.visible=true;this.G.snd.whale();this.act.push({kind:'cameo',upd:dt=>{t+=dt;o.position.set(-32+t*4.6,7.5-t*.35,-44-t*1.6);o.un.uJaw.value=-.05;o.rotation.set(.04,2-t*.02,-.1+Math.sin(t*.4)*.12);o.swim(t,.8);if(t>13){o.visible=false;return false}return true}})}
 prey(i){const o=this.get(this.sharks),G=this.G,L=G.shoal;if(!o)return;o.busy=1;o.visible=true;o.scale.setScalar(1.2);let t=0,h=0,v=new T.Vector3();o.position.set(i.x,i.y,-70);this.act.push({kind:'prey',o,upd:dt=>{t+=dt;if(!h){o.position.z+=17*dt;o.position.x+=(L.lx*.35+i.x*.6-o.position.x)*dt;o.rotation.set(0,Math.PI+Math.sin(t*3)*.25,0);o.un.uJaw.value=0;o.swim(t,2);if(o.position.z>-6){const d=Math.hypot(o.position.x-L.lx,o.position.y-L.ly);if(d<5){h=1;v.set((o.position.x-L.lx||.5)*5,14,-18);G.ram(o.position)}else h=2}}else if(h===1){o.position.addScaledVector(v,dt);v.y-=16*dt;o.rotation.x+=dt*7;o.rotation.z+=dt*5}else o.position.z+=20*dt;if(o.position.z>24||t>9){o.busy=0;o.visible=false;return false}return true}})}
 update(dt,sp){const G=this.G,L=G.shoal;this.dist+=sp*dt;const D=this.dist;this.world.position.z=D;
  while(this.ip<this.items.length&&this.items[this.ip].D-D<140){ // 先に見えるものだけ早めに出す
   let any=false;for(let k=this.ip;k<this.items.length&&this.items[k].D-D<140;k++){const i=this.items[k];if(!i.done&&i.D-D<this.lead(i.t)){i.done=1;if(i.D>D-6||this.lead(i.t)===0)this.spawn(i);any=true}}while(this.ip<this.items.length&&this.items[this.ip].done)this.ip++;if(!any)break}
  for(const s of this.sc)s.update(D);
  L.gates.length=0;for(let k=this.gates.length-1;k>=0;k--){const g=this.gates[k];g.z=D-g.D;if(g.z>-9&&g.z<16)L.gates.push(g);
   const v=M.holeVal(g,L.lx,L.ly);g.m.un.uHit.value+=((v<.95&&L.open<.4&&g.z>-34?1:0)-g.m.un.uHit.value)*Math.min(1,dt*9);
   if(g.z>-9&&g.z<0&&g.st===0&&v>.9){const f=cl((g.z+9)/9)*Math.min(1,dt*(v>1?9:3));L.lx+=(g.x-L.lx)*f*(v>1?1:.5);L.ly+=(g.y-L.ly)*f*(v>1?1:.5);G.tgt.x+=(g.x-G.tgt.x)*f;G.tgt.y+=(g.y-G.tgt.y)*f;if(v>1.15&&g.z>-2.5&&!g.bad){g.bad=1;G.shake=.5}}
   if(g.z>-1&&g.z<17){if(!g.n0)g.n0=L.n;g.hit+=L.cross(g.z,sp,dt,(x,y)=>M.holeVal(g,x,y)<1.14,Math.max(0,Math.ceil(g.n0*.38)-g.hit))}
   if(g.st===0&&g.z>5){g.st=1;G.gate(g)}if(g.st===1&&g.z>17){g.st=2;if(g.hit>2)G.lostMore(g.hit-(g.told||0))}
   if(g.z>44){this.gates.splice(k,1)}}
  for(const c of this.world.children)if(c.isGate&&D+c.position.z>(this.hulls.includes(c)?170:46))(this.rm=this.rm||[]).push(c);if(this.rm){for(const c of this.rm){this.world.remove(c);if(!c.shared){c.geometry.dispose();c.material.dispose()}}this.rm=null}
  this.jm.visible=D>SC[3].D0-140&&D<SC[3].D1+60;
  for(const list of[this.pil,this.jl])for(let k=list.length-1;k>=0;k--){const q=list[k],z=D-q.D;q.p.z=z;if(z>-5&&!q.on){q.on=1;L.pred.push(q.p)}if(z>17){L.pred.splice(L.pred.indexOf(q.p),1);list.splice(k,1);if(q.p.n)G.lost(q.p.n,q.p.col?'ぶつかった':'しびれた')}}
  for(let k=this.rings.length-1;k>=0;k--){const r=this.rings[k],z=D-r.D;r.m.rotation.z+=dt;if(z>0){const ok=Math.hypot(L.lx-r.x,L.ly-r.y)<4;G.ring(ok,r);this.rings.splice(k,1)}}
  for(let k=this.act.length-1;k>=0;k--)if(!this.act[k].upd(dt))this.act.splice(k,1)}
}

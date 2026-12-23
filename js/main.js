import * as T from '../lib/three.module.min.js';
import {U,makeCaustic,makeBack,makeFloor,makeShafts,makeSnow,makeStreaks,Bits} from './sea.js';
import {Shoal} from './shoal.js';
import {Stage,SC,TOTAL,env,sceneAt} from './stage.js';
import {snd} from './audio.js';
import {howStart,howStop} from './how.js';
const $=q=>document.querySelector(q),R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const test=/[?&]test/.test(location.search),B=document.body;
const rn=new T.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:test});rn.outputColorSpace=T.LinearSRGBColorSpace;rn.autoClear=true;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.3,500);makeCaustic();
const back=makeBack(),floor=makeFloor(),shafts=makeShafts(),snow=makeSnow(),streaks=makeStreaks();scene.add(back,floor,shafts,snow,streaks);
const bits=new Bits();scene.add(bits.mesh);const shoal=new Shoal(scene,1000);
const laneG=new T.CylinderGeometry(.6,.6,90,16,1,true).rotateX(Math.PI/2),lanes=[],laneAll=[];
const G=window.__G={shoal,bits,cam,snd,tgt:{x:0,y:0},hold:false,touch:false,wall:0,tg:1,tc:1,rel:9,threat:99,shake:0,chain:0,state:'load',time:0,
 lane(m){if(m){m.visible=false;lanes.push(m);return}const q=lanes.pop();if(q)return q;const n=new T.Mesh(laneG,new T.ShaderMaterial({uniforms:{a:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`varying vec3 p,n,w;void main(){p=position;n=normal;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,fragmentShader:`uniform float a;varying vec3 p,n,w;void main(){vec3 v=normalize(cameraPosition-w);v.z=0.;float e=pow(abs(dot(normalize(v+1e-4),normalize(n))),3.);float s=.45+.55*smoothstep(.35,.6,fract(p.z*.09-a*.0))*smoothstep(1.,.75,fract(p.z*.09));gl_FragColor=vec4(vec3(1.,.5,.36)*a*.5*e*s*smoothstep(45.,18.,abs(p.z))*smoothstep(2.,9.,length(w-cameraPosition)),1.);}`}));n.frustumCulled=false;n.renderOrder=9;scene.add(n);laneAll.push(n);return n},lanesOff(){lanes.length=0;for(const n of laneAll){n.visible=false;lanes.push(n)}}};
const stage=G.stage=new Stage(scene,G);
let W=1,H=1,pr=1,prMax=1,ts=1,tsT=0,tsV=1,boost=0,open=1,best=JSON.parse(localStorage.getItem('mure')||'null')||{n:0},st={},cinePhi=0,side=1,scn=-1,leapT=0,gold=0,shown=0,tipDone={},dragT=0,seenHow=false,demoT=0,peak=0,turn={x:0,y:0},heading=0,stillT=9,moved=0,since=0,trail=[],camP=new T.Vector3(0,4,15),camL=new T.Vector3(),sp=0;
function size(){W=innerWidth;H=innerHeight;prMax=Math.min(devicePixelRatio||1,Math.min(W,H)>600?1.5:2);pr=Math.min(G.pr||prMax,prMax);rn.setPixelRatio(pr);rn.setSize(W,H,false);cam.aspect=W/H;cam.fov=W<H?mix(68,58,cl((W/H-.45)/.4)):50;cam.updateProjectionMatrix();U.uPx.value=pr}
addEventListener('resize',size);size();
// ---- 表示 ----
const say=$('#say'),sayT=$('#sayT'),sayS=$('#sayS');let sayO=0;
G.say=(t,s='',c='')=>{sayT.textContent=t;sayS.textContent=s;say.className='';void say.offsetWidth;say.className='on '+c;sayO=c==='w'?1.9:1.25};
const tip=$('#tip');let tipO=0;const tips={drag:'なぞると 群れが およぐ',open:'ゆびを とめると じわっと 集まる',hold:'すき間だ！　ゆびを とめて ギュッ！',spin:'ぐるっと 円を かくと トルネード！',back:'散った 仲間を なぞって 集めろ！'};
G.tip=k=>{tip.textContent=tips[k];tip.className='on';tipO=k==='hold'?2.6:k==='spin'?4.2:3.4;tipDone.k=k};
const mode=m=>{G.state=m;B.dataset.mode=m};
// ---- できごと ----
const {act}=stage;G.slow=(v,d)=>{tsV=v;tsT=d};
let joinN=0;shoal.onJoin=(i,g)=>{snd.join();stage.grp[g]=(stage.grp[g]||0)+1;if(R()<.5)bits.add(shoal.px[i],shoal.py[i],shoal.pz[i],0,0,0,.55,.35,1,.9,.6);const z=stage.sz[g];if(z>=16&&stage.grp[g]===z&&G.state==='play'){st.all++;G.say('ごっそり！','+'+z,'s');G.chainUp()}};
shoal.onBonk=(x,y,z)=>{for(let k=0;k<2;k++)bits.add(x,y,z,(R()-.5)*5,R()*4,(R()-.5)*4,.16+R()*.2,.9,.8,.95,1,1)};
G.eaten=(x,y,z)=>{bits.add(x,y,z,(R()-.5)*4,R()*3,-3,.3,.8,.8,.95,1,1);bits.add(x,y,z,(R()-.5)*3,(R()-.5)*3,-3,.3,.6,.9,.95,1)};
G.chainUp=()=>{G.chain++;st.chain=Math.max(st.chain,G.chain);snd.good(G.chain);hudChain();if(G.chain%5===0){setTimeout(()=>{if(G.state!=='play')return;G.say(G.chain+' れんぞく！','仲間が よってくる','c');snd.call();const g=++stage.gn;for(let k=0;k<26;k++){const a=k/26*6.28;shoal.stray(shoal.lx+Math.cos(a)*(3+R()*3),shoal.ly+Math.sin(a)*(3+R()*2.5),-24-R()*8,[1,.8,.35],g)}},650)}};
const hudChain=()=>{const c=$('#chain');c.textContent=G.chain>1?G.chain+' れんぞく':'';c.classList.remove('b');void c.offsetWidth;c.classList.add('b')};
const buzz=v=>{try{snd.on&&navigator.vibrate&&navigator.vibrate(v)}catch{}};G.lost=(n,m)=>{st.lost+=n;if(n<3)return;buzz(60);G.say(m,'−'+n,'l');snd.hurt();G.shake=Math.max(G.shake,.4);if(n>=Math.max(6,shoal.n*.05)){G.chain=0;hudChain()}};
G.lostMore=()=>{};
G.scattered=(c,eat)=>{st.lost+=eat;st.sc+=c;buzz(60);G.shake=Math.max(G.shake,.6);snd.hurt();G.say('散り散りだ！','','l');G.chain=0;hudChain();if(!tipDone.back){tipDone.back=1;G.tip('back')}};
shoal.onBack=i=>{snd.join();st.back++;if(R()<.3)bits.add(shoal.px[i],shoal.py[i],shoal.pz[i],0,0,0,.5,.35,.9,1,.9);if(shoal.sct<=1&&st.sc-st.mark>25){st.mark=st.sc;G.say('集めなおした！','','s');G.chainUp()}};
// トルネード
let torT=0,cool=0;const torB=$('#tor');
G.canTor=()=>G.state==='play'&&cool<=0&&torT<=0&&G.wall<=0&&!shoal.pts;
G.tornado=()=>{if(!G.canTor())return false;torT=3.4;cool=11;st.tor++;trail.length=0;snd.tornado();G.say('トルネード！','','d');buzz([15,30,15,30,40]);G.shake=.35;boost=Math.max(boost,.6);return true};
G.gate=g=>{st.gates++;if(g.hit<=Math.max(3,(g.n0||0)*.025)){st.gok++;G.say('するり！','','s');G.chainUp();boost=Math.max(boost,1)}else G.lost(g.hit,'ぶつかった！');g.told=g.hit};
G.lock=tut=>{if(tut){tip.textContent='輪が かさなる瞬間に はなす！';tip.className='on';tipO=2.4}};
G.dodge=o=>{st.dodge++;buzz([20,30,20]);G.slow(.22,.42);G.say('すりぬけ！','','d');snd.dodge();G.chainUp();shoal.burst(9);boost=1.3;G.kick=1;const g=++stage.gn;for(let k=0;k<14;k++)shoal.stray(shoal.lx+(R()-.5)*9,shoal.ly+(R()-.5)*7,-30-R()*10,[1,.8,.35],g)};
G.nearOk=last=>{if(last&&G.state==='play'){G.say('かわした！','','s');G.chainUp()}};
G.ring=(ok,r)=>{if(!ok)return;st.rings++;boost=1.2;snd.good(st.rings);for(let k=0;k<22;k++){const a=k/22*6.28;bits.add(r.x+Math.cos(a)*3.3,r.y+Math.sin(a)*3.3,0,Math.cos(a)*7,Math.sin(a)*7,-6,.8,.7,1,.75,.3)}G.say(st.rings+'つめの 輪','','s');const g=++stage.gn;for(let k=0;k<8;k++)shoal.stray(shoal.lx+(R()-.5)*5,shoal.ly+(R()-.5)*5,-22-R()*6,[1,.8,.35],g)};
G.ram=p=>{st.ram++;snd.ram();G.shake=.9;G.slow(.25,.16);G.say('ふっとばした！','','d');G.chainUp();for(let k=0;k<40;k++)bits.add(p.x,p.y,p.z,(R()-.5)*26,(R()-.5)*26,(R()-.5)*16,.5+R()*.7,.7,1,.8,.4)};
// ---- 指 ----
// なぞる＝ひろがって泳ぐ。指を止める＝じわっと集まる。はなす＝パッと散る。円をかく＝トルネード
let pid=null,lxp=0,lyp=0;const cv=$('#c'),XM=9.5,YM=7;
const squeeze=v=>{if(G.hold===v)return;G.hold=v;since=0;if(v&&G.state==='play'){snd.squeeze();st.press++}};
G.squeeze=squeeze;
G.down=(x,y)=>{if(x!==undefined){lxp=x;lyp=y}G.touch=true;stillT=0;moved=0;trail.length=0};
G.lift=()=>{if(!G.touch&&!G.hold)return;const was=G.hold;G.touch=false;G.hold=false;G.rel=0;trail.length=0;if(G.state==='play'&&!shoal.pts&&(was||G.threat<1.5)){shoal.burst(G.threat<.75?13:4.5);snd.burst(G.threat<.75?1.5:1);for(let k=0;k<8;k++){const a=R()*6.28;bits.add(shoal.lx+Math.cos(a)*1.5,shoal.ly+Math.sin(a)*1.5,1+R()*4,Math.cos(a)*6,Math.sin(a)*6,0,.14+R()*.18,.8,.85,.97,1,1)}}};
const circle=(x,y)=>{const t=G.time;const last=trail[trail.length-1];if(last&&Math.hypot(x-last.x,y-last.y)<9)return;trail.push({x,y,t});while(trail.length&&t-trail[0].t>1.25)trail.shift();if(trail.length<8)return;
 let sum=0,pa=null,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=1;i<trail.length;i++){const p=trail[i],q=trail[i-1],a=Math.atan2(p.y-q.y,p.x-q.x);if(pa!==null){let d=a-pa;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;if(Math.abs(d)<2)sum+=d;else sum*=.3}pa=a;x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}
 if(Math.abs(sum)>5&&x1-x0>45&&y1-y0>45)G.tornado()};
const mv=(x,y)=>{const k=21/Math.min(W,H*.62,620),dx=x-lxp,dy=y-lyp,d=Math.hypot(dx,dy);G.tgt.x=cl(G.tgt.x+dx*k,-XM,XM);G.tgt.y=cl(G.tgt.y-dy*k,-YM,YM);lxp=x;lyp=y;moved+=d;since+=d;if(moved>7){stillT=0}if(G.hold&&since>34)squeeze(false);circle(x,y);if(tipDone.k==='drag')dragT+=1};
G.mv=mv;G.pxk=()=>21/Math.min(W,H*.62,620);
cv.addEventListener('pointerdown',e=>{if(G.state!=='play')return;pid=e.pointerId;try{cv.setPointerCapture(pid)}catch{}G.down(e.clientX,e.clientY);snd.start()});
addEventListener('pointermove',e=>{if(G.state!=='play'||e.pointerId!==pid)return;mv(e.clientX,e.clientY)});
const up=e=>{if(e.pointerId===pid){pid=null;G.lift()}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
torB.addEventListener('pointerdown',e=>{e.preventDefault();G.tornado()});
for(const t of['touchmove','gesturestart','contextmenu','dblclick'])addEventListener(t,e=>{if(!e.target.closest||!e.target.closest('.scroll'))e.preventDefault()},{passive:false});
const key={};addEventListener('keydown',e=>{key[e.code]=1;if(e.code==='Space'&&!e.repeat&&G.state==='play'){e.preventDefault();squeeze(true)}if(e.code==='KeyX'||e.code==='KeyC')G.tornado();if(e.code==='Escape')pause()});addEventListener('keyup',e=>{key[e.code]=0;if(e.code==='Space'&&G.hold){G.touch=true;G.lift()}});
// ---- 進行 ----
function demo(){mode('title');stage.reset();stage.items=[];stage.dist=70;for(const s of stage.sc)s.reset(20);shoal.reset();shoal.lead=1.9;shoal.seed(420,[.8,.93,1]);for(let i=0;i<90;i++){const k=R()*shoal.max|0;if(shoal.st[k]===1){shoal.cr[k]=1;shoal.cg[k]=.8;shoal.cb[k]=.4}}U.uAir.value=0;U.uGold.value=gold=0;snd.air(0);snd.scene(0);scn=0;$('#best').textContent=best.n?'さいこう '+best.n+'ひき　'+(best.r||''):''}
G.start=()=>{howStop();mode('play');stage.reset();shoal.reset();shoal.lead=1.7;shoal.seed(48,[.8,.93,1]);G.tgt={x:0,y:0};G.chain=0;hudChain();G.hold=false;G.touch=false;stillT=9;torT=0;cool=0;heading=0;turn.x=turn.y=0;G.wall=0;G.tc=1;pid=null;G.threat=99;boost=0;open=1;scn=-1;leapT=0;gold=0;G.time=0;peak=0;tipDone={};shown=48;st={all:0,chain:0,lost:0,gates:0,gok:0,dodge:0,rings:0,ram:0,press:0,tor:0,sc:0,back:0,mark:0};U.uAir.value=0;U.uGold.value=0;shoal.noClear=false;for(const e of[...stage.eyes,stage.orb])e.visible=false;snd.air(0);camP.set(0,5,18);$('#fl').style.opacity=0;lxp=0;$('#dots').innerHTML=SC.map(()=>'<i></i>').join('')};
const RK=[[0,'うなぎ りゅう','まだ ひょろり。つぎは 仲間を ふやそう'],[130,'こども竜','小さいけれど、りっぱな 角が はえた'],[240,'空かける竜','海の みんなが 見あげている'],[360,'大竜','雲まで とどく 大きさだ'],[480,'竜王','七つの海に その名が ひびく'],[620,'伝説の竜神','こんな群れは だれも 見たことがない']];
function result(){mode('result');const n=shoal.count,r=[...RK].reverse().find(k=>n>=k[0]);const nb=n>best.n;$('#rn').textContent=n;$('#rt').textContent=r[1];$('#rd').textContent=r[2];const nx=RK.find(k=>k[0]>n);$('#rx').textContent=nb&&best.n?'さいこう記録！':nx?'「'+nx[1]+'」まで あと '+(nx[0]-n)+'ひき':'';$('#rs').innerHTML=[['すき間を きれいに',st.gok+' / '+st.gates],['サメを すりぬけ',st.dodge+' 回'],['トルネード',st.tor+' 回'],['散っても 集めた',st.back+' ひき'],['さいこう れんぞく',st.chain],['はぐれた 仲間',st.lost+' ひき']].map(a=>`<li><span>${a[0]}</span><b>${a[1]}</b></li>`).join('');if(nb){best={n,r:r[1]};try{localStorage.setItem('mure',JSON.stringify(best))}catch{}}}
function pause(){if(G.state==='play'||G.state==='leap'){G.prev=G.state;mode('pause');G.touch=false;squeeze(false);pid=null;snd.pause(true)}}
$('#pz').onclick=pause;$('#go').onclick=()=>{snd.start();snd.tap();if(seenHow)G.start();else how()};$('#hw').onclick=()=>{snd.start();how()};$('#hs').onclick=()=>{snd.start();snd.tap();G.start()};
function how(){seenHow=true;mode('how');howStart([...document.querySelectorAll('#how canvas')])}
$('#re').onclick=()=>{snd.pause(false);mode(G.prev)};$('#qt').onclick=()=>{snd.pause(false);demo()};$('#ag').onclick=()=>{snd.tap();G.start()};$('#ho').onclick=()=>demo();
for(const b of document.querySelectorAll('.snd'))b.onclick=()=>{snd.start();snd.mute(snd.on);for(const q of document.querySelectorAll('.snd'))q.textContent='音 '+(snd.on?'オン':'オフ')};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();if(G.state!=='pause')snd.pause(document.hidden)});
function title(i){const t=$('#sct');t.querySelector('b').textContent=SC[i].name;t.querySelector('span').textContent='一二三四五六'[i];t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
function step(dt){ // 1コマ
 G.time+=dt;U.uT.value+=dt;const L=shoal,play=G.state==='play',pl=play||G.state==='leap'||G.state==='result';G.rel+=dt;boost=Math.max(0,boost-dt*.75);
 let cine=0;const D=stage.dist;
 G.wall=Math.max(0,G.wall-dt);
 if(!pl){sp=9;stage.dist+=0;if(stage.dist>600){stage.dist=70;for(const s of stage.sc)s.reset(20)}demoT+=dt;const o=.5-.5*Math.cos(demoT*.62);open+=((o>.5?1:0)-open)*Math.min(1,dt*1.6);G.tgt.x=Math.sin(demoT*.7)*3.4;G.tgt.y=Math.sin(demoT*.51)*2.2}
 else if(play){const i=sceneAt(D),s=SC[i];if(i!==scn){scn=i;title(i);snd.scene(i);side=-side;$('#dots').querySelectorAll('i').forEach((e,k)=>e.className=k<i?'d':k===i?'n':'');if(i===3)snd.whale(.6)}
  if(i>0){cine=cl((D-s.D0+6)/(i===5?100:78));cine=cine<1&&cine>0?cine:0}
  if(i===5){const c=(D-s.D0)/100;if(c>.22&&!L.pts){if(!st.mo){st.mo=1;snd.morph();G.say('群れが ひとつに なる','','m');L.burst(12)}}if(st.mo&&c>.34&&!L.pts){L.dragon(true);G.slow(.6,1.2);G.shake=.6}if(L.pts)gold+=(1-gold)*Math.min(1,dt*1.3);if(c>1&&!st.tp){st.tp=1;tip.textContent='光の輪へ！　おすと はやく なる';tip.className='on';tipO=3}}
  const kx=(key.ArrowRight||key.KeyD||0)-(key.ArrowLeft||key.KeyA||0),ky=(key.ArrowUp||key.KeyW||0)-(key.ArrowDown||key.KeyS||0);if(kx||ky){G.tgt.x=cl(G.tgt.x+kx*16*dt,-XM,XM);G.tgt.y=cl(G.tgt.y+ky*14*dt,-YM,YM)}
  moved*=Math.exp(-dt*9);stillT+=dt;if(G.touch&&stillT>.2&&!G.hold)squeeze(true);
  if(stage.hulls.length)for(const h of stage.hulls){const z=stage.dist+h.position.z;if(z>-25&&z<125){G.tgt.x=cl(G.tgt.x,-7,7);G.tgt.y=cl(G.tgt.y,-5.5,6)}}
  const tg=G.hold?0:G.touch?.72:1;open+=(tg-open)*(1-Math.exp(-dt*(G.hold?3.2:5)));sp+=(((L.pts?(G.hold?31:22):s.sp*(G.hold?1.05:.95))*(stage.chasing?1.25:1)+boost*11)-sp)*Math.min(1,dt*4);
  if(D>=TOTAL-2){mode('leap');leapT=0;snd.squeeze()}}
 L.open=L.pts?0:open;
 torT=Math.max(0,torT-dt);cool=Math.max(0,cool-dt);if(G.wall>0&&torT>0)torT=Math.min(torT,.3);L.tor+=((torT>.25?1:0)-L.tor)*(1-Math.exp(-dt*(torT>.25?4.5:2.6)));
 {const t=play?stage.turnAt(D):{x:pl?0:Math.sin(demoT*.21)*.5,y:0},k=1-Math.exp(-dt*1.6),m=L.pts?.45:stage.chasing?1.25:1;turn.x+=(t.x*m-turn.x)*k;turn.y+=(t.y*(L.pts?.45:1)-turn.y)*k;heading+=turn.x*dt*.3;L.cv.x=turn.x;L.cv.y=turn.y;
  const h=Math.sin(heading)*.75;U.uSunDir.value.set(.15-h,.9-turn.y*.12,-.42).normalize()}
 if(G.state==='leap'||G.state==='result'){leapT+=dt;const t=leapT;if(t<1.5){sp=34;G.tgt.x*=1-dt*2;L.ly+=dt*9*t;G.tgt.y=L.ly;L.lvy=9*t;$('#fl').style.opacity=ss(.35,1.35,t)}
  else{if(!st.out){st.out=1;U.uAir.value=1;L.noClear=true;snd.air(1);snd.scene(6);snd.splash();setTimeout(()=>snd.roar(),500);const dy=-9-L.ly;L.ly+=dy;for(let i=0;i<L.hx.length;i++)L.hy[i]+=dy;for(let i=0;i<L.max;i++)L.py[i]+=dy;for(let k=0;k<120;k++){const a=R()*6.28;bits.add(Math.cos(a)*3*R(),.2,2+Math.sin(a)*3,Math.cos(a)*7,9+R()*16,Math.sin(a)*7,.25+R()*.6,2.2,1,.85,.7,R()<.6?1:0)}}
   const s=t-1.5;$('#fl').style.opacity=1-ss(0,.7,s);sp=17;L.lx=4.5*Math.sin(s*.55);const kq=ss(2.6,7,s),y=mix(3.5,8.5,kq)-mix(12.5,6,kq)*Math.cos(s*.92);L.lvy=(y-L.ly)/dt;L.ly=y;L.lvx=2.4*Math.cos(s*.55);G.tgt.x=L.lx;G.tgt.y=L.ly;G.slow(.72,.1);
   if(s>5.8&&G.state==='leap')result();
   let py=L.ly;for(let z=0;z<L.DL;z+=.8){L.trail(z);if(py*L.ty<0)for(let k=0;k<3;k++)bits.add(L.tx+(R()-.5)*2,.2,z,(R()-.5)*5,4+R()*7,(R()-.5)*4,.2+R()*.4,1,1,.84,.7,R()<.5?1:0);py=L.ty}}}
 else{const w=9;L.XM=XM;L.lvx+=((G.tgt.x-L.lx)*w*w-1.75*w*L.lvx)*dt;L.lvy+=((G.tgt.y-L.ly)*w*w-1.75*w*L.lvy)*dt;L.lx+=L.lvx*dt;L.ly+=L.lvy*dt}
 L.push(sp*dt);if(G.state!=='leap'&&G.state!=='result')stage.update(dt,sp);else stage.dist+=sp*dt;L.step(dt,sp,camP);
 // 先頭のかがやき、竜の目と玉
 const lg=stage.lg;lg.visible=!!L.lead;lg.position.set(L.lx,L.ly,-.6);lg.scale.setScalar(2.3+.3*Math.sin(G.time*5));lg.material.opacity=.42;
 if(L.pts){L.lead=0;const a=gold;L.hs=L.hs||[0,0];for(const[e,s]of[[stage.eyes[0],-1],[stage.eyes[1],1]]){e.visible=L.ly>0||!U.uAir.value;{const sx=L.hs[0],sy=L.hs[1];e.position.set(L.lx+s*.98+1.1*sx,L.ly+1.15+1.1*sy,-1.1+1.1*sy)};e.scale.setScalar(1.25*a)}stage.orb.visible=true;L.trail(0);{const X=L.tx,Y=L.ty;L.trail(.6);L.hs=[cl((X-L.tx)/.6,-1.3,1.3),cl((Y-L.ty)/.6,-1.3,1.3)]}stage.orb.position.set(L.lx+6*L.hs[0],L.ly+6*L.hs[1]-.4,-6);stage.orb.scale.setScalar((3.4+.4*Math.sin(G.time*6))*a);stage.orb.visible=!U.uAir.value||L.ly>0;if(R()<.6){L.trail(R()*L.DL);const z=R()*L.DL;L.trail(z);bits.add(L.tx+(R()-.5)*3,L.ty+(R()-.5)*3,z,(R()-.5)*2,(R()-.5)*2,0,.35+R()*.4,1,1,.7,.25)}}
 U.uGold.value=gold;U.uBoost.value+=((play?cl(boost*.9+(L.pts&&G.hold?.7:0)):G.state==='leap'&&leapT<1.5?1:0)-U.uBoost.value)*Math.min(1,dt*6);U.uDist.value=stage.dist;
 if(!U.uAir.value){env(G.state==='leap'?TOTAL-1:stage.dist);if(G.state==='leap'){const k=ss(0,1.4,leapT);for(const u of[U.uTop,U.uMid])u.value.lerp(new T.Color(1,.97,.88),k)}
  U.uBend.value.x=turn.x*6.2;U.uBend.value.y+=turn.y*3}else U.uBend.value.set(0,0);
 floor.visible=shafts.visible=snow.visible=!U.uAir.value;stage.world.visible=!U.uAir.value;
 bits.update(dt,sp);
 // ---- カメラ ----
 const port=W<H,big=cl(L.n/800);let P=new T.Vector3(),A=new T.Vector3(),k=6;
 if(!pl){const a=demoT*.23+.5,ph=1.35+Math.sin(a)*1.25,r=port?19:16;P.set(L.lx*.3+Math.sin(ph)*r,2.4+Math.sin(demoT*.3)*1.6,4+Math.cos(ph)*r);A.set(L.lx*.4,(port?-1.6:.2)+L.ly*.3,3.5);if(!port){const rx=Math.cos(ph)*4.2,rz=-Math.sin(ph)*4.2;A.x-=rx;A.z-=rz}k=3}
 else if(U.uAir.value){const s=leapT-1.5,a=.62+.1*s,r=port?31:23;P.set(Math.sin(a)*r,2.6+.25*Math.min(s,8),4+Math.cos(a)*r);L.trail(8);const X=L.tx,Y=L.ty;const e=ss(5,8,s);P.x+=X*.5;A.set(mix(-1,X*.8,e),mix(L.ly*.4+3.2,Y*.5+3,e)-(port?6.5:1)*e,mix(3,7,e));if(!port)A.add(new T.Vector3(3,0,0).multiplyScalar(e));k=4}
 else{const back=(L.pts?(port?25:21):(port?17.5:15.5)+big*3.2)+(stage.chasing?5:0)+L.tor*5,hi=(L.pts?7.2:(port?4.9:3.9)+big*1.2)+(stage.chasing?2.2:0)+L.tor*1.5;
  // 画面の はしまで 泳げるように、カメラは 先頭を 追いすぎない
  const halfW=back*Math.tan(cam.fov*Math.PI/360)*cam.aspect,fx=cl(1-.7*halfW/XM,.22,.75);P.set(L.lx*fx-turn.x*2.4,L.ly*.5+hi-turn.y*3,back);A.set(L.lx*(fx+.04)+turn.x*4.2,L.ly*.55+(port?1.7:.9)+turn.y*2.6,-9);
  if(cine){const e=Math.sin(Math.PI*ss(0,1,cine)),ph=side*2.6*ss(0,.85,e),r=(L.pts?26:17+big*3)*(port?1.12:.9),c=new T.Vector3(Math.sin(ph)*r,2.6+L.ly*.4+(L.pts?2:0),4+Math.cos(ph)*r),m=ss(0,.35,e);P.lerp(c,m);A.lerp(new T.Vector3(L.lx*.5,L.ly*.5,4),m);k=7}}
 const kk=1-Math.exp(-dt*k);camP.lerp(P,kk);camL.lerp(A,kk);G.shake*=Math.exp(-dt*3.4);const q=G.shake*.55;cam.position.set(camP.x+(R()-.5)*q,camP.y+(R()-.5)*q,camP.z);if(!U.uAir.value){const fy=-7.6;if(scn<3&&cam.position.y<fy)cam.position.y=fy}cam.lookAt(camL);cam.rotateZ((cl(-L.lvx*.006,-.09,.09)-turn.x*.19)*(cine?0:1));
 const f0=W<H?mix(68,58,cl((W/H-.45)/.4)):50,f=f0+U.uBoost.value*9;if(Math.abs(cam.fov-f)>.05){cam.fov=f;cam.updateProjectionMatrix()}
}
let hudN=-1;function hud(dt){if(G.state==='play'){const n=shoal.count;peak=Math.max(peak,n);shown+=(n-shown)*Math.min(1,dt*12);const v=Math.round(shown);if(v!==hudN){$('#num').textContent=v;const e=$('#cnt');e.style.transform=v>hudN?'scale(1.1)':'scale(.94)';hudN=v}else $('#cnt').style.transform='';$('#bar').style.transform='scaleX('+cl(stage.dist/TOTAL)+')'}
 if(G.state==='play'){const k=1-cool/11,on=G.canTor();torB.style.setProperty('--k',k);if(torB.classList.contains('on')!==on){torB.classList.toggle('on',on);if(on&&st.tor)snd.ready()}torB.hidden=!!shoal.pts}
 if((sayO-=dt)<0)say.classList.remove('on');if((tipO-=dt)<0)tip.className=''}
G.adv=(t,draw=true)=>{const n=Math.max(1,Math.ceil(t*60));for(let i=0;i<n;i++){if(tsT>0){tsT-=1/60}else tsV=1;ts+=(tsV-ts)*.3;G.threat-=ts/60;G.bot&&G.bot();step(ts/60);hud(1/60)}if(draw)G.draw()};
G.draw=()=>{shoal.upload();rn.render(scene,cam)};G.info=()=>rn.info.render;G.set=(n,c=[.8,.93,1])=>shoal.seed(n-shoal.n,c);G.st=()=>st;G.jump=d=>{stage.dist=d;for(const i of stage.items)if(i.D<d+4)i.done=1;for(const s of stage.sc)s.reset(d-46)};
let last=0,fa=16,fc=0,qN=0,qF=0,qStop=false; // 下げても速くならない端末（省電力の30コマ固定など）では元の画質にもどす
function loop(ms){requestAnimationFrame(loop);const raw=ms-last;last=ms;if(document.hidden||G.state==='pause')return;const dt=Math.min(.05,raw/1000);
 // 重い端末では、画質を自動で少しずつ下げる
 if(raw<200){fa+=(raw-fa)*.04;if(++fc>90){fc=0;if(!qStop&&fa>21&&(qN===2||pr>1)){if(qN===0)qF=fa;if(qN===2&&fa>qF*.9){qStop=true;G.pr=pr=prMax}else{qN++;G.pr=pr=Math.max(1,pr*.8)}rn.setPixelRatio(pr);rn.setSize(W,H,false);U.uPx.value=pr;if(pr<1.2){shafts.count=5;streaks.count=50}fa=17}}}
 if(tsT>0)tsT-=dt;else tsV=1;ts+=(tsV-ts)*Math.min(1,dt*18);const d=dt*ts;G.threat-=d;const n=d>.021?2:1;for(let i=0;i<n;i++)step(d/n);hud(dt);snd.live(shoal.n,sp,!G.hold);G.draw()}
demo();G.adv(1.2,false);G.draw();$('#load').remove();if(!test)requestAnimationFrame(t=>{last=t;loop(t)});

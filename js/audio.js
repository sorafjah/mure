// 音はすべてその場で合成。曲は6つの場面で同じメロディが姿を変え、群れが増えると楽器も増える
let ac,out,mus,sfx,rev,lp,nb,on=true,step=0,next=0,sc=0,n=0,air=0,duck,silent=0,streak=0,lastJ=0,lastT=0;
const hz=m=>440*2**((m-69)/12),R=Math.random;
const CM=[[38,62,66,69],[33,61,64,69],[35,62,66,71],[31,59,62,67],[38,62,66,69],[33,61,64,69],[31,59,62,67],[38,62,66,69]],
 CN=[[35,62,66,71],[31,62,67,71],[33,61,64,69],[30,61,66,69],[35,62,66,71],[31,62,67,71],[40,59,64,67],[30,61,66,70]];
// [小節, 拍, 長さ, 音]
const TM=[[0,0,1.5,69],[0,1.5,.5,74],[0,2,2,78],[1,0,1.5,76],[1,1.5,.5,73],[1,2,2,69],[2,0,1.5,71],[2,1.5,.5,74],[2,2,1,78],[2,3,1,81],[3,0,1.5,79],[3,1.5,.5,78],[3,2,2,74],[4,0,1.5,81],[4,1.5,.5,78],[4,2,2,74],[5,0,1,76],[5,1,1,78],[5,2,2,73],[6,0,1,71],[6,1,1,74],[6,2,1,79],[6,3,.5,78],[6,3.5,.5,76],[7,0,3.5,74]],
 TN=[[0,0,2,78],[0,2,1,76],[0,3,1,74],[1,0,3,71],[1,3,1,74],[2,0,2,73],[2,2,1,76],[2,3,1,74],[3,0,3,73],[3,3,1,69],[4,0,1,71],[4,1,1,74],[4,2,2,78],[5,0,2,79],[5,2,1,78],[5,3,1,74],[6,0,2,76],[6,2,1,79],[6,3,1,76],[7,0,3,78],[7,3,1,70]];
const mk=t=>{const m={};for(const[b,q,l,p]of t)m[b*16+q*4]=[p,l];return m},MM=mk(TM),MN=mk(TN);
const SCN=[{bpm:96,c:CM,m:MM,lead:'mar',pad:.5,arp:[0,3,6,8,11,14],dr:1},{bpm:92,c:CM,m:MM,lead:'flu',pad:.8,arp:[0,2,4,6,8,10,12,14],dr:1,tr:-5},{bpm:88,c:CN,m:MN,lead:'bell',pad:.9,arp:[0,6,12],dr:2},{bpm:72,c:CN,m:MN,lead:'bell',pad:1.1,arp:[2,9],dr:0,tr:-2,sub:1},{bpm:126,c:CN,m:MN,lead:'str',pad:.7,arp:[0,2,3,4,6,8,10,11,12,14],dr:3},{bpm:112,c:CM,m:MM,lead:'hero',pad:1,arp:[0,2,4,6,8,10,12,14],dr:4},{bpm:84,c:CM,m:MM,lead:'hero2',pad:1.2,arp:[0,4,8,12],dr:0}];
function osc(f,t,d,type,v,dst,{at=.006,sl,cut,det=0,rel=0,vib=0}={}){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;if(sl)o.frequency.exponentialRampToValueAtTime(sl,t+d);
 if(vib){const l=ac.createOscillator(),q=ac.createGain();l.frequency.value=5.2;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(vib,t+Math.min(.4,d*.6));l.connect(q).connect(o.detune);l.start(t);l.stop(t+d+rel+.05)}
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);if(rel){g.gain.setValueAtTime(v,t+Math.max(at,d));g.gain.linearRampToValueAtTime(0,t+d+rel)}else g.gain.exponentialRampToValueAtTime(.0005,t+Math.max(d,at+.02));
 if(cut){const f=ac.createBiquadFilter();f.frequency.value=cut;o.connect(f).connect(g)}else o.connect(g);g.connect(dst);o.start(t);o.stop(t+d+rel+.05)}
function noise(t,d,f0,f1,v,dst=sfx,type='lowpass',at=.006,q=.7){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(f).connect(g).connect(dst);s.start(t,R()*1.5);s.stop(t+d+.03)}
function lead(k,p,t,d,v){const f=hz(p);if(k==='mar'){osc(f,t,.5,'sine',.2*v,mus);osc(f*4,t,.12,'sine',.05*v,mus);osc(f,t,.9,'triangle',.05*v,rev)}
 else if(k==='flu'){osc(f,t,d*.9,'triangle',.12*v,mus,{at:.05,rel:.12,vib:12});osc(f*2,t,d*.8,'sine',.03*v,rev,{at:.06,rel:.2});noise(t,.12,f*2,f*2,.02*v,mus,'bandpass',.02,4)}
 else if(k==='bell'){osc(f,t,2.6,'sine',.13*v,mus);osc(f*2.76,t,.9,'sine',.03*v,mus);osc(f*2,t,2.2,'sine',.06*v,rev);osc(f,t,2.4,'sine',.1*v,rev)}
 else if(k==='str'){for(const q of[-8,7])osc(f,t,d*.92,'sawtooth',.05*v,mus,{at:.04,rel:.1,cut:2300,det:q,vib:10});osc(f/2,t,d*.9,'sawtooth',.04*v,rev,{at:.05,rel:.1,cut:1500})}
 else{for(const q of[-7,0,8])osc(f,t,d*.95,'sawtooth',.045*v,mus,{at:.05,rel:.18,cut:2800,det:q,vib:14});osc(f*2,t,d*.9,'triangle',.05*v,rev,{at:.05,rel:.3});osc(f/2,t,d*.95,'sawtooth',.035*v,rev,{at:.05,rel:.2,cut:1700})}}
const taiko=(t,v,f=92)=>{osc(f*1.7,t,.42,'sine',.55*v,mus,{sl:f*.62,at:.003});noise(t,.09,1500,300,.22*v,mus);osc(f*1.5,t,.5,'sine',.12*v,rev,{sl:f*.7})};
export const pattern=(t,s)=>{const S=SCN[s],e=60/S.bpm/4,i=step%16,bar=Math.floor(step/16)%8,c=S.c[bar],tr=S.tr||0,g=Math.min(1,.35+n/420);
 if(i===0){const d=e*16;for(const p of c.slice(1))for(const q of[-6,6])osc(hz(p+tr),t,d,'sawtooth',.0165*S.pad,mus,{at:.5,rel:.7,cut:s===3?480:900+n*.9,det:q});for(const p of c.slice(1))osc(hz(p+tr),t,d,'sine',.02*S.pad,rev,{at:.6,rel:.8});
  osc(hz(c[0]+tr),t,d*.94,S.sub?'sine':'triangle',S.sub?.26:.17,mus,{at:.03,rel:.2,cut:600})}
 if(s>=4&&s<6&&i%2===0)osc(hz(c[0]+(i%8===6?12:0)+tr),t,e*1.7,'sawtooth',.1,mus,{cut:700+n*.5});
 if(S.arp.includes(i)){const k=S.arp.indexOf(i)+bar,p=c[1+k%3]+(k%4===3?24:12)+tr;osc(hz(p),t,s===3?1.8:.42,s===4?'sawtooth':'triangle',(s===4?.03:.055)*g,mus,{cut:s===4?1800:4000});osc(hz(p),t,.9,'sine',.03*g,rev)}
 const m=S.m[step%128];if(m&&!(silent>0)){lead(S.lead,m[0]+tr,t,m[1]*e*4,1);if(n>420&&s!==3)lead(S.lead,m[0]+tr-(s===2||s===4?3:12),t,m[1]*e*4,.45)}
 if(S.dr===1){if(i===0||i===10)osc(74,t,.3,'sine',.3,mus,{sl:44});if(n>90&&i%4===2)noise(t,.05,7500,6500,.035,mus,'highpass')}
 if(S.dr===2){if(i===0)taiko(t,.55,70);if(i===10||(i===13&&bar%2))taiko(t,.3,96);if(n>200&&i%4===2)noise(t,.06,6000,5000,.03,mus,'highpass')}
 if(S.dr>=3){if([0,6,10].includes(i))taiko(t,.75,76);if([3,8,12,14].includes(i))taiko(t,.4,118);if(bar%4===3&&i>=12)taiko(t,.5+.1*(i-12),100+i*4);noise(t,i%4===2?.07:.025,8500,7500,i%4===2?.05:.022,mus,'highpass');if(S.dr===4&&(i===4||i===12))noise(t,.2,3600,1200,.13,mus)}
 step++;return e};
function build(ctx){ac=ctx;out=ac.createDynamicsCompressor();out.threshold.value=-15;out.ratio.value=5;out.attack.value=.004;out.release.value=.2;const ms=ac.createGain();ms.gain.value=.95;out.connect(ms).connect(ac.destination);build.ms=ms;
 lp=ac.createBiquadFilter();lp.frequency.value=5200;lp.Q.value=.4;duck=ac.createGain();mus=ac.createGain();mus.gain.value=.62;mus.connect(duck).connect(lp).connect(out);sfx=ac.createGain();sfx.gain.value=.75;sfx.connect(out);
 const L=ac.sampleRate*2.6|0,ir=ac.createBuffer(2,L,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<L;i++){const k=i/L;y+=((R()*2-1)-y)*(.55-.45*k);d[i]=y*Math.pow(1-k,2.6)}}const cv=ac.createConvolver();cv.buffer=ir;rev=ac.createGain();rev.gain.value=1;const rg=ac.createGain();rg.gain.value=.9;rev.connect(cv).connect(rg).connect(duck);
 const s2=ac.createGain();s2.gain.value=.25;sfx.connect(s2).connect(cv);
 nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
 // 海の中のこもった音と、群れが水を切る音
 const am=(f,q,v,ty)=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const b=ac.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=v;s.connect(b).connect(g).connect(out);s.start();return{b,g}};build.deep=am(170,.6,.16,'lowpass');build.rush=am(900,.5,0,'bandpass')}
export const snd={
 start(){if(!ac){try{navigator.audioSession&&(navigator.audioSession.type='playback')}catch{}try{build(new(window.AudioContext||window.webkitAudioContext)())}catch{return}setInterval(()=>this.tick(),60)}ac.resume&&ac.resume()},
 offline(ctx){build(ctx)},set(o){sc=o.sc??sc;n=o.n??n},play(t,s){return pattern(t,s)},
 tick(){if(!ac||ac.state!=='running'||!on)return;if(next<ac.currentTime)next=ac.currentTime+.06;while(next<ac.currentTime+.24)next+=pattern(next,sc);if(silent>0)silent-=.06},
 scene(i){if(i!==sc){sc=i;step=0;if(ac)next=Math.max(next,ac.currentTime+.05)}},
 live(k,sp,open){n=k;if(!ac)return;const t=ac.currentTime;build.rush.g.gain.setTargetAtTime(Math.min(.1,.012+k*.00006+sp*.0012)*(air?.6:1),t,.2);build.rush.b.frequency.setTargetAtTime(500+sp*28+(open?0:380),t,.12);lp.frequency.setTargetAtTime(air?16000:sc===3?2600:5200+k*3,t,.5)},
 air(v){air=v;if(ac)build.deep.g.gain.setTargetAtTime(v?.03:.16,ac.currentTime,.3)},
 mute(v){on=!v;if(ac)build.ms.gain.setTargetAtTime(v?0:.95,ac.currentTime,.03)},pause(p){if(ac)p?ac.suspend():ac.resume()},get on(){return on},
 join(){if(!ac||!on)return;const t=ac.currentTime;if(t-lastT<.042)return;if(t-lastJ>1.1)streak=0;lastJ=lastT=t;const P=[0,2,4,7,9],p=74+P[streak%5]+12*Math.min(1,Math.floor(streak/5)%3)+(SCN[sc].tr||0);streak++;osc(hz(p),t,.22,'sine',.13,sfx);osc(hz(p+12),t,.12,'triangle',.05,sfx);osc(hz(p),t,.5,'sine',.05,rev)},
 squeeze(){if(!ac)return;const t=ac.currentTime;noise(t,.24,500,2600,.17,sfx,'bandpass',.05,1.2);osc(150,t,.2,'sine',.13,sfx,{sl:330})},
 burst(k=1){if(!ac)return;const t=ac.currentTime;noise(t,.55,600,1900,.075*k,sfx,'bandpass',.14,.6);for(let i=0;i<5;i++){const f=880*2**((([0,4,7,11,14][i])+R()*.3)/12);osc(f,t+i*.035+R()*.02,.16,'sine',.035*k,rev,{at:.012,sl:f*1.25});osc(f*.5,t+i*.04,.09,'sine',.045*k,sfx,{at:.01,sl:f*.8})}},
 tornado(){if(!ac)return;const t=ac.currentTime;noise(t,3.4,250,1500,.24,sfx,'bandpass',1.6,1.6);noise(t+.2,3,900,3600,.09,sfx,'bandpass',1.5,3);osc(90,t,3,'sine',.2,sfx,{at:1.2,sl:240});for(let i=0;i<14;i++)osc(hz(62+[0,2,4,7,9][i%5]+12*Math.floor(i/5)),t+i*.11,.5,'triangle',.07,rev)},
 ready(){if(!ac)return;const t=ac.currentTime;osc(hz(81),t,.3,'sine',.08,sfx);osc(hz(88),t+.08,.4,'sine',.07,rev)},
 bird(){if(!ac)return;const t=ac.currentTime;osc(1700,t,.22,'sawtooth',.07,sfx,{sl:1150,cut:3400,vib:90});osc(1900,t+.26,.3,'sawtooth',.06,sfx,{sl:1000,cut:3400,vib:90});noise(t+.35,.75,600,4200,.11,sfx,'bandpass',.65,2.5)},
 plunge(){if(!ac)return;const t=ac.currentTime;noise(t,.7,5200,400,.3,sfx,'lowpass',.02);osc(170,t,.35,'sine',.22,sfx,{sl:50});for(let i=0;i<7;i++){const f=300+R()*700;osc(f,t+.12+i*.06,.09,'sine',.07,sfx,{sl:f*1.9})}},
 chase(){if(!ac)return;const t=ac.currentTime;for(let i=0;i<8;i++){osc(55,t+i*.42,.22,'sine',.45,sfx,{sl:38});osc(55,t+i*.42+.13,.16,'sine',.25,sfx,{sl:38})}},
 warn(k){if(!ac)return;const t=ac.currentTime;if(k===0){osc(49,t,1.6,'sawtooth',.2,sfx,{at:.4,cut:220});osc(52,t,1.6,'sawtooth',.16,sfx,{at:.4,cut:220})}else if(k===1){for(let i=0;i<4;i++)osc(64,t+i*(.36-i*.035),.2,'sine',.5,sfx,{sl:40});noise(t,1.4,120,1500,.18,sfx,'lowpass',1.2)}else if(k===2){osc(880,t,.1,'square',.045,sfx,{cut:2400});osc(880,t+.15,.1,'square',.045,sfx,{cut:2400})}else{osc(36,t,2,'sawtooth',.34,sfx,{at:1.3,cut:260,sl:74});noise(t,2,150,1200,.2,sfx,'lowpass',1.6)}},
 dash(){if(ac)noise(ac.currentTime,.7,500,3200,.2,sfx,'bandpass',.45,1.5)},bite(){if(!ac)return;const t=ac.currentTime;noise(t,.12,3000,200,.5);osc(120,t,.3,'square',.2,sfx,{sl:38,cut:700})},
 lunge(){if(!ac)return;const t=ac.currentTime;noise(t,1.7,2600,120,.65,sfx,'lowpass',.02);osc(70,t,1.4,'sine',.55,sfx,{sl:26});this.whale(.5)},
 whale(k=1){if(!ac)return;const t=ac.currentTime;osc(150,t+.1,1.7,'triangle',.13*k,rev,{at:.35,sl:260,rel:.3,vib:30});osc(300,t+.1,1.6,'sine',.06*k,rev,{at:.4,sl:510,rel:.3});osc(240,t+2,2,'triangle',.12*k,rev,{at:.5,sl:105,rel:.4,vib:20})},
 dodge(){if(!ac)return;const t=ac.currentTime;noise(t,.8,4500,250,.38,sfx,'bandpass',.01,.7);[74,78,81,86].forEach((p,i)=>osc(hz(p),t+i*.055,.7,'triangle',.12,rev));duck.gain.setTargetAtTime(.25,t,.03);duck.gain.setTargetAtTime(1,t+.45,.2)},
 good(k=0){if(!ac)return;const t=ac.currentTime,b=69+[0,2,4,5,7][k%5];[0,4,7].forEach((q,i)=>{osc(hz(b+q),t+i*.05,.42,'triangle',.1,sfx);osc(hz(b+q+12),t+i*.05,.7,'sine',.05,rev)})},
 call(){if(!ac)return;const t=ac.currentTime;[62,66,69,74,78,81].forEach((p,i)=>{osc(hz(p),t+i*.06,.9,'triangle',.11,rev);osc(hz(p),t+i*.06,.35,'sine',.1,sfx)})},
 hurt(){if(!ac)return;const t=ac.currentTime;osc(220,t,.4,'sawtooth',.12,sfx,{sl:80,cut:900});noise(t,.3,900,150,.3)},
 morph(){if(!ac)return;const t=ac.currentTime;silent=2.6;noise(t,2.4,200,5000,.26,sfx,'bandpass',2.2,.8);osc(36.7,t,3,'sawtooth',.22,sfx,{at:2,cut:500,sl:73.4});for(let i=0;i<12;i++)osc(hz([50,57,62,66,69,74][i%6]+12*(i>5)),t+i*.17,1.6,'triangle',.07,rev);setTimeout(()=>this.roar(),2300)},
 roar(){if(!ac)return;const t=ac.currentTime;for(const[f,q]of[[82,0],[87,9],[164,-6]])osc(f,t,1.9,'sawtooth',.2,sfx,{at:.12,sl:f*.6,cut:1100,det:q,vib:70});noise(t,1.8,1600,260,.32,sfx,'bandpass',.1,.9);taiko(t,1.3,60)},
 ram(){if(!ac)return;const t=ac.currentTime;taiko(t,1.3,70);noise(t,.3,3500,300,.4)},
 splash(){if(!ac)return;const t=ac.currentTime;noise(t,2.6,9000,500,.7,sfx,'lowpass',.012);noise(t+.1,1.8,5000,2500,.25,sfx,'highpass',.1);osc(60,t,.9,'sine',.5,sfx,{sl:30})},
 tap(){if(ac)osc(620,ac.currentTime,.08,'sine',.14,sfx,{sl:880})}};

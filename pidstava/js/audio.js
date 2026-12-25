// Звук: усе синтезується тут, жодного файлу. Одна гама (ре дорійський) для ударів, ланцюга й музики.
(function(G){
'use strict';
let AC=null,out=null,mus=null,nb=null,next=0,step=0,duck=1;
const on=()=>G.S.d.set.snd,mon=()=>G.S.d.set.mus;
const P=[0,3,5,7,10],hz=n=>146.83*Math.pow(2,n/12); // ре
const note=i=>hz(P[((i%5)+5)%5]+12*Math.floor(i/5)+12);
function wake(){try{if(!AC){const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;AC=new C();out=AC.createGain();out.gain.value=.95;const k=AC.createDynamicsCompressor();out.connect(k);k.connect(AC.destination);mus=AC.createGain();mus.gain.value=.0001;mus.connect(k);
   nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;next=0}
  if(AC.state!=='running'&&AC.resume){const r=AC.resume();if(r&&r.catch)r.catch(()=>{})}}catch(e){AC=null}}
function sleep(){try{if(AC&&AC.suspend){const r=AC.suspend();if(r&&r.catch)r.catch(()=>{})}}catch(e){}}
const live=()=>AC&&AC.state==='running';
function tone(f,d,o={}){if(!live()||(!on()&&!o.bus))return;const t=o.t||AC.currentTime+(o.at||0),os=AC.createOscillator(),g=AC.createGain();os.type=o.type||'sine';const df=f*(1+(o.wob===0?0:(Math.random()-.5)*.012));os.frequency.setValueAtTime(df,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.2,t+(o.atk||.005));g.gain.exponentialRampToValueAtTime(.0001,t+d);let q=g;if(o.lp){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;g.connect(l);q=l}
 os.connect(g);q.connect(o.bus||out);os.start(t);os.stop(t+d+.04)}
function noise(d,o={}){if(!live()||(!on()&&!o.bus))return;const t=o.t||AC.currentTime+(o.at||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;f.type=o.type||'lowpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);f.Q.value=o.q||1;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.2,t+(o.atk||.004));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(o.bus||out);s.start(t,Math.random()*.5);s.stop(t+d+.04)}
// голос: два форманти на пилці. Кожен дім бурчить по-своєму
const VO=[[260,700,1500],[190,500,1000],[330,900,2100],[230,600,1700],[125,420,900]];
function voice(c,d=.16,up=1,at=0,v=.16){if(!live()||!on())return;const q=VO[c]||[210,560,1200],t=AC.currentTime+at,os=AC.createOscillator(),g=AC.createGain();os.type='sawtooth';const f=q[0]*(.94+Math.random()*.12);os.frequency.setValueAtTime(f*up,t);os.frequency.exponentialRampToValueAtTime(f*(up>1?.8:1.25),t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);for(const k of[1,2]){const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.setValueAtTime(q[k]*(k===1?1.3:1),t);b.frequency.exponentialRampToValueAtTime(q[k]*.7,t+d);b.Q.value=5;os.connect(b);b.connect(g)}g.connect(out);os.start(t);os.stop(t+d+.03)}
const metal=(f,d,v,at=0)=>[1,2.76,5.4].forEach((k,i)=>tone(f*k,d/(1+i*.7),{v:v/(1+i),at,type:i?'sine':'triangle'}));
const A={wake,sleep,note,tone,noise,
 touch(){tone(note(7),.05,{type:'triangle',v:.07})},
 slide(){tone(note(8),.04,{type:'triangle',v:.04})},
 btn(){tone(note(5),.07,{type:'triangle',v:.1});tone(note(8),.08,{v:.05,at:.03})},
 poof(){noise(.22,{type:'bandpass',f:900,to:3200,q:.8,v:.2});tone(300,.16,{to:760,v:.1,type:'triangle'});tone(note(9),.12,{v:.05,at:.07})},
 pull(n){tone(180+n*16,.09,{to:260+n*22,v:.04,type:'sawtooth',lp:900})},
 loose(n){tone(520+n*36,.11,{to:190,v:.16,type:'triangle'});noise(.12,{type:'highpass',f:2600,to:6000,v:.07})},
 hit(n,c){const q=Math.min(n,14);tone(120,.16,{to:52,v:.4});noise(.05,{f:1400,v:.16});metal(760+q*30,.18,.06);tone(note(q+3),.34,{type:'triangle',v:.2});tone(note(q+5),.22,{v:.07,at:.02});if(n>5)tone(note(q-4),.3,{v:.12});voice(c,.17,1.35,.03,Math.max(.05,.15-n*.008))},
 angry(c){voice(c,.13,.85,0,.13)},
 clang(){metal(1180,.55,.13);noise(.05,{type:'highpass',f:4000,v:.12})},
 bounce(){metal(1500,.1,.025)},
 wall(){tone(210,.07,{to:120,v:.22,type:'square',lp:900});for(let i=0;i<5;i++)tone(170-i*8,.03,{v:.06/(i+1),at:.06+i*.045,type:'triangle'})},
 boom(){noise(.7,{f:1500,to:70,v:.6,atk:.01});tone(75,.6,{to:28,v:.6});noise(.12,{type:'highpass',f:3000,v:.1})},
 horse(){for(let i=0;i<9;i++)noise(.05,{f:i%3?420:640,v:.17,at:i*.055});[0,.09].forEach(a=>tone(720,.25,{to:380,v:.05,type:'sawtooth',lp:1800,at:a}))},
 heart(){tone(note(9),.4,{type:'triangle',v:.13});tone(note(11),.5,{type:'triangle',v:.12,at:.09})},
 sorry(){tone(330,.2,{to:300,type:'sawtooth',lp:1300,v:.07});tone(277,.42,{to:215,type:'sawtooth',lp:1200,v:.08,at:.2})},
 bell(){[1,2.0,2.41,3.0,4.5].forEach((k,i)=>tone(196*k,1.6/(1+i*.4),{v:.12/(1+i*.6),wob:0}))},
 calm(){noise(.5,{type:'bandpass',f:700,to:1500,q:3,v:.05,atk:.2});tone(note(6),.3,{v:.05,at:.1})},
 crack(){noise(.09,{type:'highpass',f:2200,v:.18});tone(note(0),.4,{v:.16,type:'triangle'});tone(note(2),.4,{v:.12,type:'triangle',at:.05})},
 nobody(){for(let k=0;k<2;k++)for(let i=0;i<4;i++)tone(4200,.02,{v:.025,at:k*.24+i*.03})},
 wakeup(){voice(1,.3,.6,0,.1)},
 drop(){tone(240,.08,{to:130,v:.13,type:'square',lp:700});tone(200,.06,{to:120,v:.08,type:'square',lp:700,at:.1})},
 join(i=0){tone(note(8+i),.25,{type:'triangle',v:.14});tone(note(11+i),.3,{v:.07,at:.06})},
 word(n){const b=n>=12?5:n>=8?4:n>=5?3:2;for(let i=0;i<b;i++)tone(note(5+i*2),.5+b*.12,{type:'triangle',v:.13,at:i*.035});tone(hz(-12),.5,{v:.22})},
 win(n){noise(1.2,{type:'bandpass',f:5200,q:1.4,v:.05,atk:.3});[0,7,12,16,19,24].forEach((s,i)=>tone(hz(s),1.5,{type:'triangle',v:.11,at:i*.045,wob:0}));tone(hz(-12),1.4,{v:.28,wob:0});
  [12,14,16,19,24].forEach((s,i)=>tone(hz(s+12),.22,{type:'square',lp:2600,v:.035,at:.28+i*.09,wob:0}));tone(hz(36),.7,{v:.04,at:.75})},
 lose(){[[233,.28],[220,.28],[208,.28],[196,.75]].forEach(([f,d],i)=>tone(f,d,{type:'sawtooth',lp:900,v:.12,at:i*.24,to:i===3?165:f*.985,wob:0}));tone(70,.3,{to:40,v:.3,at:.02})},
 star(i){tone(note(9+i*2),.3,{type:'triangle',v:.16});tone(note(12+i*2),.4,{v:.06,at:.05})},
 hint(){[10,12,15].forEach((n,i)=>tone(note(n),.28,{v:.09,at:i*.08}))},
 whistle(){for(const[a,f]of[[0,1900],[.13,2350]]){tone(f,.12,{to:f*1.12,v:.13,at:a,wob:0});tone(f*2,.1,{v:.025,at:a,wob:0});noise(.1,{type:'bandpass',f:f*1.5,q:6,v:.05,at:a})}},
 step(){noise(.03,{f:500,v:.05})},
 duck(v){duck=v},
 // музика: лютня, бас і бубон. Тихо, вісім тактів, трохи інакше щоразу
 tick(){if(!live())return;const want=mon()?.5*duck:.0001;mus.gain.setTargetAtTime(want,AC.currentTime,.12);if(!mon()){next=0;return}
  if(!next||next<AC.currentTime-.5){next=AC.currentTime+.08}
  const ch=[[0,7,12,15],[-2,5,10,14],[3,10,15,19],[-2,5,10,12],[0,7,12,15],[5,12,17,20],[-2,5,10,14],[0,7,12,19]],pat=[0,2,1,3,2,1],ml=[24,26,27,26,24,22,19,22,24,27,29,27,26,24,22,24];
  while(next<AC.currentTime+.22){const b=Math.floor(step/6)%8,s=step%6,c=ch[b],t=next,big=Math.floor(step/48);
   if(s===0)tone(hz(c[0]-12),.7,{t,bus:mus,type:'triangle',v:.34,lp:600,wob:0});
   tone(hz(c[pat[s]]+(s===3?12:0)),.42,{t,bus:mus,type:'triangle',v:s%3?.13:.19,lp:2600});
   if(s===0||s===3)noise(.05,{t,bus:mus,type:'highpass',f:5200,v:s?.045:.03});if(s===0&&b%2===0)tone(95,.12,{t,bus:mus,to:60,v:.25});
   if(big%3!==0&&(s===0||s===3||(s===5&&big%2))){const m=ml[(b*2+(s===3?1:0)+big*3)%16];tone(hz(m),.36,{t,bus:mus,type:'square',v:.045,lp:1700});}
   step++;next+=.185}}
};
A.vib=p=>{try{if(G.S.d.set.vib&&globalThis.navigator&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
G.A=A})(globalThis.PID=globalThis.PID||{});

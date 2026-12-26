// Сторінка: палець, час, звук, початок і кінець бою.
(function(G){
'use strict';
const V=G.Vyd,W=G.BW,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,KEY='kordon-1',P=G.PID||{};
let cv,B,U,S,D={w:0,n:0,k:0,own:[],ls:0,snd:1};const A=()=>P.A;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
function load(){try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&typeof q==='object'){for(const k of['w','n','k','ls'])if(Number.isInteger(q[k])&&q[k]>=0)D[k]=q[k];if(Array.isArray(q.own))D.own=q.own.map(k=>k==='boloto'?'hata':k).filter((k,i,a)=>G.CR.includes(k)&&a.indexOf(k)===i);D.snd=q.snd===0?0:1}}catch(e){}}
// --- звук: той самий гурт, що в «Підставі» ---
const ins=(...a)=>{try{A()&&A().ins(...a)}catch(e){}},noi=(...a)=>{try{A()&&A().noise(...a)}catch(e){}},call=(k,...a)=>{try{A()&&A()[k](...a)}catch(e){}};
const SC=[62,65,67,69,72,74,77,79,81,84,86,89];let fl=0,flT=0,creak=0,drum=0;
const Z={cut(){noi(.09,{type:'highpass',f:2600,v:.5});ins('bu',46,.7);ins('kl',72,.4,.02);fl=0},flip(){ins('cy',SC[Math.min(SC.length-1,fl)],.2);ins('lu',SC[Math.min(SC.length-1,fl++)]-12,.2)},
 selo(m){(m?[69,74,77]:[72,69,62]).forEach((n,i)=>ins('lu',n,.4,i*.09,.5));if(m)ins('cy',81,.2,.2)},grow(){ins('kl',60,.25);ins('kl',64,.2,.1)}};
V.V.onflip=()=>{const n=S.t;if(n-flT>.05){flT=n;Z.flip()}};

function start(){const w=innerWidth,h=innerHeight,H=V.lenFor(w,h),first=!D.n;const lv=first?-1:Math.max(-.6,Math.min(6,(D.w-1.5)*.5)-Math.min(3,D.ls)*.5);
 const l3=Math.min(3,D.w),dx=6.9+l3*1.15;B=G.B=new G.Bii({H,op:w>h?[[-7.2-l3*.35,0],[8.6+l3*.2,0],[-6.6-l3*.3,-8]]:[[-dx,-.6],[dx,-.6],[-dx,5]],easy:first,own:D.own,hard:Math.max(0,Math.round(lv)),seed:G.SEED||0});U=new G.Susid(B,1,lv);V.clear();V.plan(B);
 S={t:0,bt:0,rate:1,snd:D.snd,lvl:Math.min(3,D.w),own:D.own.slice(),nozh:D.k<3,first,rv:0,hand:null,nk0:null,nk1:null,word:null,shake:0,vid:first?0:.6,stop:0,sr:sa('r'),st:sa('t')};
 fit();B.live=!first;S.demo=first?0:-1;P.P={L:{u:[]},id:1001+5*(D.n%5),st:{}};P.Scr={at:'play'}}
const sa=k=>{try{return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s'+k))||0}catch(e){return 0}};
let dq=0;function fit(){const w=innerWidth,h=innerHeight,m=Math.max(w,h)>1200?1.5:2;if(!dq)dq=Math.min(m,devicePixelRatio||1);V.size(w,h,dq,B.H)}

// --- палець ---
let pid=null;const at=e=>{const[x,y]=V.back(e.clientX,e.clientY);return[cl(x,0,W),cl(y,0,B.H)]};
function down(e){if(G.Meniu&&G.Meniu.down(e)){e.preventDefault&&e.preventDefault();return}e.preventDefault&&e.preventDefault();call('wake');/*гучність у меню*/if(P.S&&!G.Meniu)P.S.d.set.snd=P.S.d.set.mus=D.snd;
 const i=S.ic;if(i&&hyp(e.clientX-i[0],e.clientY-i[1])<i[2]){D.snd=S.snd=D.snd?0:1;if(P.S)P.S.d.set.snd=P.S.d.set.mus=D.snd;save();return}
 if(B.over){if(S.btn&&S.btn.k>.5){S.btn.dn=1;call('btn')}return}if(pid!==null)return;pid=e.pointerId;
 if(S.demo>=0){S.demo=-1;S.hand=null;B.inp[0].on=false;B.live=true;S.bt=0}
 const I=B.inp[0],q=at(e);for(const v of B.sela)if(hyp(v.x-q[0],v.y-q[1])<3){v.k0=1;Z.grow()}
 I.on=true;I.nw=1;I.x=q[0];I.y=q[1];S.tap=1}
function move(e){if(G.Meniu&&G.Meniu.move(e)){e.preventDefault&&e.preventDefault();return}if(e.pointerId!==pid||B.over)return;const q=at(e);B.inp[0].x=q[0];B.inp[0].y=q[1]}
function up(e){if(G.Meniu&&G.Meniu.up(e)){e.preventDefault&&e.preventDefault();return}if(S.btn&&S.btn.dn){start();pid=null;return}if(e.pointerId!==pid)return;pid=null;
 B.inp[0].on=false}

// показ перед першим боєм: рука тисне, лінія повзе, відпустила, лінія вертається
function demo(dt){S.demo+=dt;const T=3.6,u=S.demo%T,I=B.inp[0],y0=B.mid,x0=W/2+Math.sin(Math.floor(S.demo/T)*2.1)*7;const h=S.hand=S.hand||{};h.al=cl(Math.min(u/.3,(T-u-.7)/.3),0,1);h.dn=u>.5&&u<2.3;const k=cl((u-.6)/1.3,0,1);h.x=x0;h.y=y0+1.5-k*k*(3-2*k)*13;if(u<=.5)h.y+=(.5-u)*5;
 if(h.dn&&!I.on)I.nw=1;I.on=h.dn;I.x=h.x;I.y=h.y;if(u>2.4){const f=B.f,g=B.f0,q=1-Math.exp(-dt*4.5);for(let i=0;i<f.length;i++)f[i]+=(g[i]-f[i])*q}}

function neckView(k,s,dt){const n=B.neck[s],o=S[k];let ok=n&&(s?n.n>=4&&n.d<9.5&&n.area>32:n.n>=7&&n.d<8&&n.area>60)&&!B.over&&B.live;if(ok){const m=B.at(B.L,(cl(n.u0,0,B.L.len)+cl(n.u1,0,B.L.len))/2),X=n.ax+n.bx,Y=n.ay+n.by,tx=m.x*.55+X*.225,ty=m.y*.55+Y*.225;
  if(!o||o.al<.05)S[k]={...n,tx,ty,al:0};else if(hyp(o.ax+o.bx-X,o.ay+o.by-Y)>11)ok=false;// шийка перескочила: стара гасне, тоді з'являється нова
  else{const q=1-Math.exp(-dt*9);for(const j of['ax','ay','bx','by'])o[j]+=(n[j]-o[j])*q;o.tx+=(tx-o.tx)*q*.6;o.ty+=(ty-o.ty)*q*.6;if(n.n>o.n)o.up=1;o.n=n.n;o.d=n.d}}const p=S[k];if(p)p.al=cl(p.al+(ok?dt*5:-dt*6),0,s?1:.85)}

function events(){for(const e of B.ev){
  if(e.k==='kotel'){const my=e.s===1;V.pocket(e);V.ripple(e.x,e.y,Math.min(1.5,.5+e.n*.035));if(e.vz){V.caps.push({x:e.gx,y:e.gy,s:0,t:0});call('win')}if(e.n>=3){S.stop=.11;S.slow=.4;S.shake=Math.min(1,.35+e.n*.03);Z.cut();if(my){D.k++;S.nozh=D.k<3;S.teach=0;S.hand=null;save()}try{if(P.S&&P.S.d.set.vib&&navigator.vibrate)navigator.vibrate(my?[18,40,30]:60)}catch(q){}}}
  else if(e.k==='selo'){e.v.k0=1;Z.selo(e.s===0);V.puff(e.v.x,e.v.y,e.s,12,1.3)}
  else if(e.k==='dim'){B.z[e.s].sc=1;if(S.t-(S.dt||0)>.07){S.dt=S.t;ins('lu',e.s?50:SC[Math.min(11,3+((S.di=(S.t-(S.d0||0)<.6?(S.di||0)+1:0))%8))],.12);S.d0=S.t}}
  else if(e.k==='vbyto'){V.down(e);noi(.05,{type:'highpass',f:1800,v:.16})}
  else if(e.k==='vabank'){[50,50,57].forEach((n,i)=>ins('lu',n,.5,i*.16,.6));S.shake=Math.max(S.shake,.35)}
  else if(e.k==='win')win();else if(e.k==='lose')lose()}B.ev.length=0}
// по бою всі біжать до замку й стрибають довкола
function home(M,z){M.forEach((b,i)=>{const k=i%2,n=Math.ceil(M.length/2),a=((i>>1)/n+k*.5/n)*Math.PI*2,r=k?10.2:8.6;b.hm=[cl(z.x+Math.cos(a)*r*1.05,1,W-1),cl(z.y+Math.sin(a)*r*.86,1,B.H-.8)];b.wait=Math.max(b.wait||0,.55+Math.random()*.5);b.run=0})}
const take=s=>{for(const b of B.dom||[]){b.c=s;delete b.flip;B.m[s].push(b)}B.dom=null};
function win(){const z=B.z[1],c=B.sela.filter(v=>v.o===0&&!D.own.includes(v.k)).map(v=>v.k);S.won=1;S.end=0;S.word={s:'Перемога!',c:'#ffd23e',t:-.45};S.wave={x:z.x,y:z.y,t:0};S.fall={s:1,t:0};S.shake=1;S.slow=.5;for(const b of B.m[1]){b.c=0;b.wait=.1+hyp(b.x-z.x,b.y-z.y)/60;b.flip=1;B.m[0].push(b)}B.m[1]=[];take(0);home(B.m[0],B.z[0]);D.w++;D.n++;D.ls=0;if(c.length)S.gift=c[c.length-1];if(S.gift)D.own.push(S.gift);save();call('win')}
function lose(){const z=B.z[0];S.lost=1;S.end=0;S.word={s:B.z[1].n<26?'Майже!':'Замок узяли',c:'#ff8f7a',t:-.45};S.wave={x:z.x,y:z.y,t:0};S.fall={s:0,t:0};S.shake=1;S.slow=.5;for(const b of B.m[0]){b.c=1;b.wait=.1+hyp(b.x-z.x,b.y-z.y)/60;b.flip=1;B.m[1].push(b)}B.m[0]=[];take(1);home(B.m[1],B.z[0]);D.n++;D.ls++;save();call('lose')}

function step(dt){S.t+=dt;S.shake=Math.max(0,S.shake-dt*2.6);S.vid=Math.max(0,S.vid-dt*2.4);
 if(B.over){S.end+=dt;S.nk0=S.nk1=S.hand=null;S.wave.t+=dt;S.fall.t+=dt;S.word.t+=dt;for(const s of[0,1])for(const b of B.m[s])if(b.wait>0)b.wait-=dt;for(const v of B.sela){const o=S.won?0:1;if(v.o!==o&&hyp(v.x-S.wave.x,v.y-S.wave.y)<S.wave.t*70){v.o=o;v.k0=1}}
  if(S.gift&&S.end>1.25){if(!S.neww){S.neww=S.gift;S.own.push(S.gift);S.newt=0}const o=S.newt;S.newt+=dt;if(o<.45&&S.newt>=.45){S.shake=.5;ins('bu',48,.7);[62,69,74].forEach((n,i)=>ins('lu',n,.35,.05+i*.05,.8));V.puff(W/2,B.H-5,0,14,1.4)}}
  if(S.end>(S.gift?2.1:1.5)){S.btn=S.btn||{k:0,s:S.won?'Далі':'Ще раз'};S.btn.k=Math.min(1,S.btn.k+dt*2.6)}return}
 let r=1;if(S.stop>0){S.stop-=dt;r=.04}else if(S.slow>0){S.slow-=dt;r=.45}
 // перша нагода відрізати: час тягнеться, рука показує рух поперек язика
 if(S.first&&!D.k&&B.live){const n=B.neck[1];if(S.teach===undefined&&n&&n.n>=9&&n.d<8.5&&n.area>70)S.teach=7;if(B.rk[0]&&S.teach>0){S.teach=0;S.hand=null}if(S.teach>0){S.teach-=dt;if(n&&n.d<9.5){r=Math.min(r,B.inp[0].on?.6:.22);if(!B.inp[0].on){const u=(S.t*.75)%1,k=cl((u-.15)/.6,0,1),l=n.d||1,ux=(n.bx-n.ax)/l,uy=(n.by-n.ay)/l;S.hand={x:n.ax-ux*2+(n.bx-n.ax+ux*4)*k,y:n.ay-uy*2+(n.by-n.ay+uy*4)*k,al:cl(Math.min(u/.12,(1-u)/.12),0,1),dn:u>.1&&u<.85}}else S.hand=null}else S.hand=null}else if(S.demo<0)S.hand=null}
 if(S.demo>=0)demo(dt);
 // правила йдуть рівним кроком 1/60, хоч скільки кадрів тягне телефон: однаковий палець, однаковий бій
 const q=1/60;S.ak=Math.min(.06,(S.ak||0)+(Math.abs(dt-q)<.003?q:dt)*r);while(S.ak>=q-1e-6){S.ak-=q;if(B.live){U.step(q);S.bt+=q}B.step(q);S.ni=(S.ni||0)+1;if(S.ni%6===0&&B.live)B.necks()}neckView('nk1',1,dt);neckView('nk0',0,dt);
 // тісто поскрипує, поки повзе; під мурами гупає
 const F=B.foc[0];if(B.live&&F&&F.go>.3&&B.inp[0].p>.5&&S.t>creak){creak=S.t+.17;noi(.2,{type:'bandpass',f:260+Math.random()*160,to:420,q:3,v:.07,atk:.06})}if((B.z[0].sg||B.z[1].sg)&&S.t>drum){drum=S.t+.42;ins('bu',B.z[1].sg?50:44,.55);S.shake=Math.max(S.shake,.12)}
 events()}

let last=0,sl=0,fr=0,busy=0;function loop(t){requestAnimationFrame(loop);const n=(t-last)/1000||.016;last=t;const a=performance.now();{const q=cl(n,.001,.045),run=k=>{if(k)step(k);V.frame(B,S,k)};G.Meniu?G.Meniu.tick(q,run):run(q)}call('tick');
 // ?m показує, скільки мілісекунд їсть кадр; ?x=6 удає вшестеро слабший процесор
 let ms=performance.now()-a;if(G.SLOW>1){const e=a+ms*G.SLOW;while(performance.now()<e);}busy=busy*.95+ms*.05;if(G.MET){const x=cv.getContext('2d');x.setTransform(V.V.d,0,0,V.V.d,0,0);x.fillStyle='#000';x.fillRect(4,4,150,20);x.fillStyle='#fff';x.font='13px monospace';x.textAlign='left';x.textBaseline='top';x.fillText(busy.toFixed(1)+'ms '+(1/(fr||.016)).toFixed(0)+'fps d'+V.V.d+' '+(G.ERR||''),8,8)}
 fr=fr*.95+n*.05;if(n>.026)sl++;else sl=Math.max(0,sl-.7);if(sl>50&&dq>1){sl=0;dq=Math.max(1,dq-.5);V.size(innerWidth,innerHeight,dq,B.H)}}
G.boot=(c,img)=>{cv=c;load();V.init(c,img);start();for(const[k,f]of[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up]])c.addEventListener(k,f,{passive:false});
 addEventListener('resize',()=>{const w=innerWidth,h=innerHeight;if(B.live&&!B.over||Math.abs(V.lenFor(w,h)-B.H)<4)fit();else start()});document.addEventListener('visibilitychange',()=>{if(document.hidden){call('sleep');last=performance.now()}else call('wake',1)});document.addEventListener('contextmenu',e=>e.preventDefault());requestAnimationFrame(loop)};
G.Hra={step,start,down,move,up,get B(){return B},get S(){return S},get D(){return D},get U(){return U},initNode(c,i){cv=c;load();V.init(c,i);start()}}})(typeof globalThis!=='undefined'?globalThis:window);

// Основа: час, пружини, розкладка екрана, збереження.
(function(G){
'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const E={lin:t=>t,in:t=>t*t,out:t=>1-(1-t)*(1-t),io:t=>t<.5?2*t*t:1-2*(1-t)*(1-t),
 back:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
 el:t=>t<=0?0:t>=1?1:Math.pow(2,-9*t)*Math.sin((t*8-.75)*2.094)+1,
 bounce:t=>{const n=7.56,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984}};
// Годинник: сценарії (генератори, що віддають паузу в мс) і плавні зміни чисел
class Clock{constructor(){this.now=0;this.rate=1;this.p=[];this.t=[]}
 run(g){const p={g,w:0,done:false,until:null};this.p.push(p);return p}
 kill(p){if(p){p.done=true}}
 clear(){this.p.length=0;this.t.length=0}
 tw(o,to,ms,e=E.out,delay=0){for(const q of this.t)if(q.o===o&&!q.done)for(const k in to)if(k in q.to&&q.start+q.ms>this.now+delay)delete q.to[k];
  const q={o,to:{...to},from:null,ms:Math.max(1,ms),e,start:this.now+delay,done:false};this.t.push(q);return q}
 after(ms,f){this.run((function*(){yield ms;f()})())}
 step(dt){dt*=this.rate;this.now+=dt;
  for(const q of this.t){if(q.done||this.now<q.start)continue;if(!q.from){q.from={};for(const k in q.to)q.from[k]=q.o[k]||0}const u=clamp((this.now-q.start)/q.ms,0,1),v=q.e(u);for(const k in q.to)q.o[k]=q.from[k]+(q.to[k]-q.from[k])*v;if(u>=1)q.done=true}
  let n=0;for(const q of this.t)if(!q.done)this.t[n++]=q;this.t.length=n;
  for(let i=0;i<this.p.length;i++){const p=this.p[i];if(p.done)continue;p.w-=dt;let g=0;while(!p.done&&p.w<=0&&g++<400){if(p.until){if(!p.until())break;p.until=null}const r=p.g.next();if(r.done)p.done=true;else if(typeof r.value==='number')p.w+=r.value;else if(typeof r.value==='function'){p.until=r.value;p.w=0;if(!r.value())break;p.until=null}}if(p.until&&p.w<0)p.w=0}
  n=0;for(const p of this.p)if(!p.done)this.p[n++]=p;this.p.length=n}}

// Розкладка. Поле 7x9 у портреті; боком повертаємо його на бік, щоб бійці лишались великі:
// кожна клітинка лишається на тому самому місці скла, коли телефон повернули ліворуч.
const V={w:390,h:664,dpr:2,sa:{t:0,r:0,b:0,l:0},land:false,c:50,ox:0,oy:0,
 fit(w,h,dpr,sa){V.w=w;V.h=h;V.dpr=dpr;V.sa=sa=sa||{t:0,r:0,b:0,l:0};V.land=w>h*1.12;
  const u=V.u=clamp(Math.min(w,h)/390,.82,1.5);V.head=44*u;V.foot=58*u;V.chips=38*u;
  if(!V.land){const cw=Math.min(w-sa.l-sa.r-10,660),ah=h-sa.t-sa.b-V.head-V.chips-V.foot-26*u;V.c=Math.floor(Math.min(cw/7,ah/9.35,92));
   const fh=V.c*9,free=ah-V.c*9.35;V.ox=(w-V.c*7)/2;V.oy=sa.t+8*u+V.head+V.chips+V.c*.42+Math.max(0,free*.55);V.fw=V.c*7;V.fh=fh;
   V.px=sa.l+10;V.pw=w-sa.l-sa.r-20;V.chipY=V.oy-V.c*.61-V.chips*.5-2;V.footY=h-Math.max(sa.b,10)-V.foot*.5-2;V.headY=sa.t+8+V.head/2;
   const m=Math.max(0,(w-700)/2);V.px+=m;V.pw-=2*m}
  else{const side=clamp(w*.25,150,280);V.side=side;
   // велике вікно на комп'ютері: поле більше, а поле й табличка тримаються разом посередині; зайва ширина йде в береги, краєвид тягнеться на все вікно
   if(h>=560){const m=Math.max(0,(w-sa.l-sa.r-side-40-Math.min((h-sa.t-sa.b-14)/7.5,118)*9)/2);V.sa=sa={...sa,l:sa.l+m,r:sa.r+m}}
   V.c=Math.floor(Math.min((w-sa.l-sa.r-side-16)/9,(h-sa.t-sa.b-14)/7.5,h>=560?118:92));V.fw=V.c*9;V.fh=V.c*7;
   const aw=w-sa.l-sa.r-side;V.ox=sa.l+Math.max(4,(aw-V.fw)/2);V.oy=sa.t+Math.max(V.c*.42,(h-sa.t-sa.b-V.fh)/2+V.c*.14);V.px=w-sa.r-side+4;V.pw=side-14;V.headY=sa.t+10+V.head/2;V.chipY=V.headY+V.head+10*u}
  V.cx=V.ox+V.fw/2;V.cy=V.oy+V.fh/2},
 X:(x,y)=>V.ox+((V.land?y:x)+.5)*V.c,
 Y:(x,y)=>V.oy+((V.land?6-x:y)+.5)*V.c,
 // напрям із поля на екран
 dx:(x,y)=>V.land?y:x,dy:(x,y)=>V.land?-x:y};

// Збереження: пам'ять браузера може бути закрита чи зіпсована, гра тоді просто грає далі
const KEY='pidstava-1';
const blank=()=>({v:1,open:1,cur:1,done:{},band:[],set:{snd:1,mus:1,vib:1,calm:0},seen:{},game:null,hints:0,end:null});
// raw: що лежить у пам'яті браузера з нашого погляду. Лежить інше, то писала друга вкладка: зливаємо, поступ ніколи не меншає
let raw=null;const take=()=>{try{return localStorage.getItem(KEY)}catch(e){S.ok=false;return null}};
function read(r){const b=blank();try{let q=r?JSON.parse(r):null;if(G.Moves)q=G.Moves.up(q);if(q&&typeof q==='object'&&!Array.isArray(q)){
   const N=G.LEVELS?G.LEVELS.length:50,int=(v,a,z,f)=>Number.isInteger(v)&&v>=a&&v<=z?v:f;
   b.open=int(q.open,1,N+1,1);b.cur=int(q.cur,1,N+1,1);if(int(q.w,1,1e15,0))b.w=q.w;
   if(q.done&&typeof q.done==='object')for(const k in q.done)if(int(+k,1,N,0)&&int(q.done[k],1,2,0))b.done[k]=q.done[k];
   if(Array.isArray(q.band))b.band=q.band.filter(x=>x&&int(x.p,0,999,-1)>=0&&int(x.c,0,4,-1)>=0).slice(0,400).map(x=>({p:x.p,c:x.c,l:x.l|0}));
   if(q.set&&typeof q.set==='object')for(const k in b.set)if(k in q.set)b.set[k]=q.set[k]?1:0;
   if(q.seen&&typeof q.seen==='object')for(const k in q.seen)b.seen[k]=1;
   if(q.selo&&typeof q.selo==='object')b.selo={n:int(q.selo.n,0,1e6,0),v:int(q.selo.v,0,1e6,0)};
   if(q.end&&typeof q.end==='object')b.end={n:int(q.end.n,1,1e6,1),k:int(q.end.k,0,9999,-1)};
   if(q.game&&typeof q.game==='object'&&Array.isArray(q.game.t)&&q.game.t.length<30&&q.game.t.every(m=>Number.isInteger(m)||Array.isArray(m)&&m.length<4))b.game={l:int(q.game.l,1,1e6,0),t:q.game.t,h:q.game.h|0,x:q.game.x|0,r:q.game.r?1:0,e:q.game.e?1:0}}}catch(e){}
  return b}
const S={d:blank(),ok:true,
 load(){raw=take();return S.d=read(raw)},
 // забираємо те, що записала інша вкладка. false: там новіша гра, писати поверх не можна
 sync(ext){const r=ext||take();if(r===raw||!r)return true;let q=null;try{q=JSON.parse(r)}catch(e){}if(!q||typeof q!=='object'||Array.isArray(q))return true;if((q.pk|0)>(G.PK|0))return false;
  const o=read(r),d=S.d,dw=d.w||0,ow=o.w||0,play=G.Scr&&G.Scr.at==='play';if(ow<dw)return true;
  // там стерли все: беремо чисте
  if(ow>dw){S.load();return true}
  raw=r;if(o.open>d.open){d.open=o.open;if(!play){d.cur=o.cur;d.game=o.game}}for(const k in o.done)d.done[k]=Math.max(d.done[k]||0,o.done[k]);for(const k in o.seen)if(k!=='nov')d.seen[k]=1;
  const id=z=>z.p+'.'+z.l,[a,b]=o.band.length>d.band.length?[o.band,d.band]:[d.band,o.band],h=new Set(a.map(id));d.band=a.concat(b.filter(z=>!h.has(id(z)))).slice(-400);
  if(o.selo)d.selo=d.selo?{n:Math.max(d.selo.n,o.selo.n),v:Math.max(d.selo.v,o.selo.v)}:o.selo;if(o.end&&(!d.end||o.end.n>d.end.n))d.end=o.end;d.hints=Math.max(d.hints|0,o.hints|0);
  const m=q.druh&&q.druh.m;if(m&&typeof m==='object'&&d.druh)for(const k in m)if(!(k in d.druh.m)&&m[k]&&Number.isInteger(m[k].p)&&m[k].p>=0&&m[k].c>=0&&m[k].c<5)d.druh.m[k]={p:m[k].p,c:m[k].c};
  return true},
 save(){try{if(!S.sync())return;const t=JSON.stringify({...S.d,pk:G.PK});localStorage.setItem(KEY,t);raw=t;S.ok=true}catch(e){S.ok=false}},
 // w: мітка стирання, щоб друга вкладка не повернула старого
 wipe(){const s=S.d.set;S.d=blank();S.d.set=s;S.d.w=Date.now();S.save()}};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// мішечок: варіанти без повтору двох останніх
function bag(){const last={};return(key,arr)=>{const q=last[key]||(last[key]=[]);let i,n=0;do{i=Math.random()*arr.length|0}while(q.includes(i)&&n++<20&&arr.length>2);q.push(i);if(q.length>2)q.shift();return arr[i]}}
Object.assign(G,{clamp,lerp,E,Clock,V,S,rng,pick:bag(),clock:new Clock(),ui:new Clock()})})(globalThis.PID=globalThis.PID||{});

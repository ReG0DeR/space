// Кімната на двох: хто прийшов, хто готовий, бій, обрив, повернення, рахунок. Суддя тут.
// Не знає ні про Cloudflare, ні про сокети: conn це {send(рядок), close()}, час і таймери дають ззовні (o.now, o.every, o.after).
(function(G){'use strict';const K=G.KP;
const VIDLIK=3000,DALI=1500,TYSHA=2500,VIDPUST=1200,CHEKAI=60000,ZABRATY=15000,STARE=60000;
const nik=s=>String(s??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff<>]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
// вигляд гравця: колір, земля, замок. Сервер їх не розуміє, лише переказує другові
const VYD=['kol','zem','zam'],vyd=(q,m)=>{for(const k of VYD)q[k]=typeof m[k]==='string'&&/^[\w-]{1,12}$/.test(m[k])?m[k]:''},pro=(q,g)=>{const o={n:q.nick,g,on:q.conn?1:0};for(const k of VYD)if(q[k])o[k]=q[k];return o};
const tok=s=>typeof s==='string'&&/^[\w-]{8,64}$/.test(s)?s:'';
class Kimnata{
 constructor(o={}){this.now=o.now||(()=>Date.now());this.every=o.every||((f,ms)=>{const t=setInterval(f,ms);return()=>clearInterval(t)});this.after=o.after||((f,ms)=>{const t=setTimeout(f,ms);return()=>clearTimeout(t)});
  this.save=o.save||(()=>{});this.rand=o.rand||(()=>crypto.getRandomValues(new Uint32Array(1))[0]);this.log=o.log||(()=>{});
  this.m=[null,null];this.rah=[0,0];this.ph='lobby';this.ep=0;this.d=null;this.code=o.code||''}
 // --- сон лобі: що записати й що прочитати
 zapys(){return this.m.some(Boolean)?{m:this.m.map(q=>q&&{tok:q.tok,id:q.id,nick:q.nick,kol:q.kol,zem:q.zem,zam:q.zam,got:q.got,seen:q.seen}),rah:this.rah,code:this.code}:null}
 vidnova(z,conns=[]){this.rah=z.rah||[0,0];this.code=z.code||this.code;z.m.forEach((q,s)=>{if(q)this.m[s]={...q,got:!!q.got&&!!conns[s],conn:conns[s]||null}})}
 seat(c){return this.m.findIndex(q=>q&&q.conn===c)}
 send(s,o){const q=this.m[s];if(q&&q.conn)try{q.conn.send(typeof o==='string'?o:JSON.stringify(o))}catch(e){}}
 all(o){const t=JSON.stringify(o);this.send(0,t);this.send(1,t)}
 say(c,o,end){try{c.send(JSON.stringify(o));if(end)c.close()}catch(e){}}
 lobby(){const p=this.m.map(q=>q&&pro(q,q.got?1:0));for(const s of[0,1])this.send(s,{t:'kim',you:s,code:this.code,ph:this.ph,p,rah:this.rah});this.save()}
 // --- вхідне
 msg(c,text){if(typeof text!=='string'||text.length>4000)return;let m;try{m=JSON.parse(text)}catch(e){return}if(!m||typeof m!=='object')return;const s=this.seat(c);
  if(s<0){if(m.t==='hi')this.hi(c,m);return}const q=this.m[s];q.seen=this.now();
  if(m.t==='i')this.ruh(s,m);
  else if(m.t==='ping')this.say(c,{t:'pong',at:+m.at||0});
  else if(m.t==='got'){if(this.ph==='lobby'){q.got=!!m.v;this.lobby();this.mozhe()}else if(this.ph==='count'&&!m.v){q.got=false;this.stopCount();this.lobby()}}
  else if(m.t==='nick'){q.nick=nik(m.nick)||q.nick;this.lobby()}
  else if(m.t==='full')this.full(s);
  else if(m.t==='zzz'){if(this.ph==='play')this.vidpav(s);else if(this.ph==='count'){q.got=false;this.stopCount();this.lobby()}}
  else if(m.t==='tut'){if(this.ph==='play'){q.tut=true;this.povernuvs()}}
  else if(m.t==='zab'){if(this.ph==='play'&&this.pz&&this.pz.s===1-s&&this.now()-this.pz.t>=ZABRATY)this.kinets(s,1)}
  else if(m.t==='bye')this.pishov(s)}
 hi(c,m){if(m.v!==K.PROT||m.r!==K.ver)return this.say(c,{t:'stara',r:K.ver},1);const t=tok(m.tok);if(!t)return this.say(c,{t:'ni',w:'tok'},1);
  let s=this.m.findIndex(q=>q&&q.tok===t);
  // той самий гравець з іншої вкладки, а його місце мовчить
  if(s<0&&tok(m.id))s=this.m.findIndex(q=>q&&!q.conn&&q.id===m.id);
  if(s<0){if(this.ph!=='lobby')return this.say(c,{t:'ni',w:'bii'},1);
   if(!m.mk&&!this.m.some(Boolean))return this.say(c,{t:'ni',w:'nema'},1);
   s=this.m.findIndex(q=>!q);if(s<0){s=this.m.findIndex(q=>!q.conn&&this.now()-q.seen>STARE);if(s>=0)this.rah=[0,0]}
   if(s<0)return this.say(c,{t:'ni',w:'povna'},1);this.m[s]={nick:'',got:false}}
  const q=this.m[s],old=q.conn;q.tok=t;q.id=tok(m.id);q.nick=nik(m.nick)||q.nick||'Гість';vyd(q,m);q.conn=c;q.seen=this.now();if(old&&old!==c)this.say(old,{t:'ni',w:'dubl'},1);
  if(this.ph==='play'){this.send(s,{t:'kim',you:s,code:this.code,ph:'play',p:this.m.map(q=>pro(q,1)),rah:this.rah});this.send(s,{t:'go',seed:this.seed,e:this.ep,re:1});if(!this.pz){q.conn=null;this.vidpav(s);q.conn=c}this.full(s);q.tut=true;this.povernuvs();if(this.pz)this.pzMsg(s)}
  else{if(this.ph==='count')this.stopCount();this.lobby();this.mozhe()}}
 close(c){const s=this.seat(c);if(s<0)return;const q=this.m[s];q.conn=null;q.seen=this.now();if(this.ph==='play')this.vidpav(s);else{q.got=false;this.stopCount();this.lobby()}}
 // пішов сам
 pishov(s){const q=this.m[s],c=q.conn;if(this.ph==='play')this.kinets(this.m[1-s]?1-s:-1,1);this.stopCount();this.m[s]=null;this.rah=[0,0];if(c)try{c.close()}catch(e){}const o=this.m[1-s];if(o)o.got=false;this.lobby()}
 // --- бій. ph: lobby, count (відлік), play. У play ще бувають pz (хтось випав, стоїмо) і cd (відлік після паузи)
 mozhe(){if(this.ph!=='lobby'||!this.m.every(q=>q&&q.conn&&q.got))return;this.ph='count';const M=K.MISTSIA.length;this.seed=(this.rand()%400000000+1)*M+(this.kolo=(this.kolo===undefined?0:this.kolo+1))%M;this.d=new K.Duel(this.seed);this.pz=null;this.reset();this.all({t:'go',seed:this.seed,e:this.ep,k:0,in:VIDLIK});
  this.stop=this.after(()=>{this.ph='play';this.run();this.stop=this.every(()=>this.tick(),1000/K.TPS)},VIDLIK)}
 stopCount(){if(this.ph!=='count')return;this.stop&&this.stop();this.stop=null;this.d=null;this.ph='lobby';this.ep++;for(const q of this.m)if(q)q.got=false}
 // нова доба: рухи з попередньої більше не рахуються
 reset(){this.ep++;this.buf=[];this.k0=this.d.k;for(const q of this.m){q.q=new K.Cherha;q.q.top=this.d.k-1;q.l=99}}
 run(){this.t0=this.now()-this.d.k*1000/K.TPS;for(const q of this.m){q.tut=!!q.conn;q.seen=this.now()}this.m.forEach((q,s)=>{if(!q.conn)this.vidpav(s)})}
 ruh(s,m){const q=this.m[s];if(!this.d||this.pz||m.e!==this.ep||!Array.isArray(m.d)||m.d.length>90||!Number.isInteger(m.n))return;const T=this.d.k;if(m.n>T+120)return;if(this.ph==='play'&&!this.cd)q.l=Math.min(q.l,m.n-T);m.d.forEach((v,i)=>{if(K.okPal(v))q.q.push(m.n+i,v)})}
 tick(){if(this.ph!=='play'||this.cd)return;const t=this.now();
  if(this.pz){if(t-this.pz.t>=CHEKAI)this.kinets(this.m[1-this.pz.s].conn?1-this.pz.s:this.m[this.pz.s].conn?this.pz.s:-1,1);return}
  for(const s of[0,1])if(t-this.m[s].seen>TYSHA)return this.vidpav(s);
  let go=Math.floor((t-this.t0)*K.TPS/1000)-this.d.k,edge=false;if(go>12){this.t0+=(go-4)*1000/K.TPS;go=4}
  while(go-->0&&!this.d.over){const k=this.d.k,a=this.m.map(q=>{const w=q.q.v;let v=q.q.take(k);if(v&&t-q.seen>VIDPUST)v=q.q.v=0;if(!v!==!w)edge=true;return v});this.d.step(a[0],a[1]);this.buf.push(a[0],a[1])}
  if(this.buf.length>=4||edge||this.d.over)this.flush();
  if(this.d.over)this.kinets(this.d.over>0?0:1,0)}
 flush(){if(!this.buf.length)return;const o={t:'f',k:this.k0,a:this.buf};this.k0+=this.buf.length/2;this.buf=[];const c=Math.floor(this.k0/K.TPS);if(c!==this.hs){this.hs=c;o.h=this.d.hash()}
  for(const s of[0,1]){const q=this.m[s];o.q=q.q.n;o.l=q.l;q.l=99;this.send(s,o)}}
 full(s){if(!this.d||this.ph!=='play')return;this.flush();const q=this.m[s];this.send(s,{t:'full',e:this.ep,d:this.d.pack(),v:[this.m[0].q.v,this.m[1].q.v],q:q.q.n})}
 // хтось замовк: бій завмирає, другий бачить чому
 vidpav(s){if(this.ph!=='play')return;const q=this.m[s];q.tut=false;if(this.pz)return;if(this.cd){this.cd();this.cd=null}this.flush();this.ep++;this.pz={s,t:this.now()};this.pzMsg(0);this.pzMsg(1)}
 pzMsg(s){this.send(s,{t:'pz',s:this.pz.s,e:this.ep,ms:Math.max(0,CHEKAI-(this.now()-this.pz.t)),z:Math.max(0,ZABRATY-(this.now()-this.pz.t))})}
 povernuvs(){if(!this.pz||!this.m.every(q=>q.conn&&q.tut))return;this.pz=null;this.reset();this.all({t:'da',e:this.ep,k:this.d.k,in:DALI});this.cd=this.after(()=>{this.cd=null;this.run()},DALI)}
 // w: хто виграв, -1 ніхто; vyi: суперник не дограв
 kinets(w,vyi){if(this.stop)this.stop();if(this.cd)this.cd();this.stop=this.cd=null;const k=this.d?this.d.k:0;this.ph='lobby';this.ep++;this.pz=this.d=null;if(w>=0)this.rah[w]++;for(const q of this.m)if(q)q.got=false;this.all({t:'kin',w,vyi,k,rah:this.rah});this.log({w,vyi,k});this.lobby()}
}
K.Kimnata=Kimnata;K.nik=nik;
})(typeof globalThis!=='undefined'?globalThis:window);
(function(){
// простий гравець для перевірок мережі: тисне, ріже, помиляється. Бачить лише те, що й людина: стан бою
const K=globalThis.KP;class Bot{constructor(d,s,R){this.d=d;this.s=s;this.R=R;this.w=.5;this.st='';this.q=[0,0];this.to=[0,0]}
 act(d=this.d){const b=d.b,s=this.s,R=this.R,dt=1/30,L=b.L;this.w-=dt;const n=b.neck[1-s];
  if(this.st!=='r'&&n&&n.n>5&&n.d<8.5){this.see=(this.see||0)+dt;if(this.see>.35+R()*.3){this.see=0;if(this.st){this.st='';this.w=.03;return 0}const l=n.d||1,ux=(n.bx-n.ax)/l,uy=(n.by-n.ay)/l;this.st='r';this.w=.35;this.q=[n.ax-ux*1.5,n.ay-uy*1.5];this.to=[n.bx+ux*1.8,n.by+uy*1.8];this.v=(l+3.3)/.2;this.rz=R()<.5?.1:0}}
  else if(this.st===''&&this.w<=0){const u=(.1+R()*.8)*L.len,p=b.at(L,u),z=b.z[1-s],F=b.sela.filter(v=>v.o!==s),v=F[R()*F.length|0];this.st='p';this.w=1+R()*2.2;this.q=[p.x,p.y];const g=R()<.5&&v?v:z;this.to=[g.x+(R()-.5)*6,g.y+(R()-.5)*4];this.v=5+R()*5}
  if(!this.st)return 0;if(this.w<=0){this.st='';this.w=.2+R()*.7;return 0}
  const dx=this.to[0]-this.q[0],dy=this.to[1]-this.q[1],l=Math.sqrt(dx*dx+dy*dy),m=Math.min(l,this.v*dt);if(l>.01){this.q[0]+=dx/l*m;this.q[1]+=dy/l*m}
  const v=K.pal(1,Math.max(0,Math.min(40,this.q[0])),Math.max(0,Math.min(K.H,this.q[1])));if(this.rz>0&&(this.rz-=dt)<=0)return K.zrz(v);return v}}
window.KBot=Bot;
})();
// лише для проби в браузері: сервер прямо на сторінці й друг-бот, що заходить сам. ?drug=0 друг не прийде, ?lag=80 дорога, ?pauza=400, ?obryv=1 друг випадає
(function(G){const K=G.KP,q=new URLSearchParams(location.search),lag=+q.get('lag')||40,pau=+q.get('pauza')||0,T=()=>performance.now();const rooms={};let bl=0;if(pau)setInterval(()=>bl=T()+pau,4500);
const line=()=>{let l=0;return f=>{const t=Math.max(T()+lag/2,l+.01,bl);l=t;setTimeout(f,t-T())}};
class WS{constructor(u){this.readyState=0;const c=u.split('/').pop(),r=rooms[c]||(rooms[c]=new K.Kimnata({code:c})),up=line(),dn=line();this.r=r;this.c={send:s=>dn(()=>this.onmessage&&this.readyState===1&&this.onmessage({data:s})),close:()=>dn(()=>this.kin())};this.up=up;setTimeout(()=>{if(q.get('srv')==='nema')return this.kin();this.readyState=1;this.onopen&&this.onopen();if(!r.bot&&q.get('drug')!=='0'&&!G.LUNA_NO){r.bot=1;setTimeout(()=>drug(u),2500)}},lag)}
 send(s){this.up(()=>s==='{"t":"ping"}'?this.c.send('{"t":"pong"}'):this.r.msg(this.c,s))}kin(){if(this.readyState===3)return;this.readyState=3;this.r.close(this.c);this.onclose&&this.onclose()}close(){this.kin()}}
function drug(u){const d=new K.Druh({url:u,WS,id:'drug-drug-1',tok:'drug-drug-drug',nick:'Петро',mk:0,zmina(ph,was){if((ph==='lobi'&&d.vin||ph==='kin')&&!d.ya.g)setTimeout(()=>d.gotovyi(),1800)}});let bot,dn=0;G.LUNA=d;if(q.get('obryv'))setTimeout(()=>{d.z.ws&&d.z.ws.close();d.z.go=()=>{}; },16000);
 setInterval(()=>{d.tick();const b=d.boi;if(d.ph!=='bii'||!b)return;if(!bot||bot.d!==b.P)bot=new G.KBot(b.P,d.you,Math.random);const v=bot.act();if(v){if(!dn){dn=1;b.down(K.px(v),K.py(v))}else b.move(K.px(v),K.py(v),K.rz(v))}else if(dn){dn=0;b.up()}},33)}
G.KORDON_WS=WS})(window);

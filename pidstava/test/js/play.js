// Поле: стан рівня, дотик, ланцюг пострілів. Правила рахує rules.js, тут лише показ його подій.
(function(G){
'use strict';
const{V,E,A,R,fx,Art,clamp,lerp,pick}=G,T=G.clock,TAU=Math.PI*2,HO=Art.HOUSES,PINK='#ff4f93';
// тривалість ланки: упав, кільце, розлютився, вистрілив
const LINK=[450,430,375,325,285,255,235];
const P={L:null,id:0,st:null,hist:[],log:[],u:[],hero:null,busy:false,over:null,arrows:[],trail:[],mark:[],sel:-1,held:0,prev:null,down:false,lit:null,dimv:0,cnt:[],chain:0,best:0,extra:0,helps:0,losses:0,dead:false,hint:-1,slowmo:1,net:0,peek:false,last:null,crack:{},cards:0};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const say=(u,key,o)=>{const t=G.T.say[key];if(t)fx.bubble(pick(key,t),u,o)};
const calm=()=>G.S.d.set.calm;

function mk(q,i){return{i,k:q.k||'',c:q.c,x:q.x,y:q.y,z:0,rot:0,sx:1,sy:1,a:1,st:'up',aim:0,pull:.15,shakeB:0,mood:'',moodT:0,lx:0,ly:1,tx:0,ty:0,wait:0,blink:600+Math.random()*3500,ph:Math.random()*9,v:(i*7+3)%8,sh:q.k==='S',zz:q.k==='Z',hp:q.k==='K'?q.hp||1:0,love:q.love||0,name:q.name||'',helm:null,stars:0,hop:0,bow:1,hank:0,red:0}}
P.mk=mk;const all=(L,s)=>R.acts(L,s).concat(R.friends(L,s));function level(L){return{...L,taps:L.taps?L.taps+P.extra:0}}
// початок рівня; saved відновлює дотики з пам'яті
// старе поле з людиною, яку раніше не вберегти: фокус уже вивчено, тож він тут є
const tricked=L=>{if(!(L.later&&!L.trick&&!G.endless&&G.S.d.done[L.from]))return L;const i=L.u.findIndex(u=>u.name&&u.k!=='F');return{...L,trick:L.later,again:1,...(i>=0&&!L.goal&&!G.Scr.saved(L)?{goal:{k:'want',i}}:{})}};
// перша поява кожної фігури: рівень, на якому вона представляється сама
let firsts=null;const introOf=id=>{if(!firsts){firsts={};const seen={};G.LEVELS.forEach(l=>{const ks=l.u.map(u=>u.love?'love':u.k).concat(l.w&&l.w.length?['w']:[]);for(const k of ['K','F','S','w','B','H','M','love','Z','A'])if(ks.includes(k)&&!seen[k]){seen[k]=1;firsts[l.id]=firsts[l.id]||k}})}return firsts[id]};
P.start=function(L,id,saved){L=tricked(L);L={...L,intro:!G.endless&&!saved&&!G.S.d.done[id]?introOf(id):null};P.mode=null;P.hintM=null;T.clear();T.rate=1;fx.clear();P.L=L;P.id=id;P.busy=false;P.over=null;P.arrows=[];P.trail=[];P.mark=[];P.sel=-1;P.prev=null;P.down=false;P.lit=null;P.dimv=0;P.chain=0;P.best=0;P.extra=saved?saved.x|0:0;P.rew=saved?saved.r|0:0;P.helps=saved?saved.h|0:0;P.dead=P.deadShown=false;P.ribbon=null;P.hint=-1;P.net=0;P.peek=false;P.last=null;P.crack={};P.idle=0;P.gone=[];P.pony=null;P.slowmo=1;P.firstTap=true;P.cam={k:0,x:0,y:0};P.lift=0;P.kept={};P.hurt=null;
 if(!saved)P.losses=P.losses0||0;P.losses0=0;
 P.st=R.init(L);P.hist=[P.st];P.log=[];P.evs=[];P.toBench=[];let ok=true;
 if(saved&&saved.t.length)try{for(const i of saved.t){if(!all(level(L),P.st).some(m=>String(m)===String(i))){ok=false;break}const[z,e]=R.act(level(L),P.st,i);if(z.over)break;P.st=z;P.hist.push(z);P.log.push(i);P.evs.push(e)}}catch(e){ok=false}
 if(!ok){P.st=R.init(L);P.hist=[P.st];P.log=[];P.evs=[];P.extra=0;P.helps=0}
 P.u=L.u.map(mk);if(L.later&&!L.again)P.u.forEach(u=>{if(u.k!=='F')u.name=''});P.hero={x:0,y:0,z:0,rot:0,sx:1,sy:1,a:1,mood:'',moodT:0,lx:0,ly:0,hat:0,hv:0,blink:2000};P.walls=(L.w||[]).map((w,i)=>({x:w[0],y:w[1],v:id>=9000?0:id>1000?(id+i)%3:[0,0,1,2,0][G.Ch.look(id)],sh:0}));
 sync();P.busy=true;T.run(enter());P.save();G.Solver.ask(level(L),P.st)};
P.save=function(){if(G.School.on)return;const S=G.S.d;S.game=P.over?null:{l:G.endless?P.id-1000:P.id,t:P.log.slice(),h:P.helps,x:P.extra,r:P.rew?1:0,e:G.endless?1:0};G.S.save()};
function sync(){const s=P.st,W=R.who(P.L,s);P.u.forEach((u,i)=>{const live=s.live[i];u.c=W[i].c;u.love=W[i].love||0;T.t.forEach(q=>{if(q.o===u)q.done=true});Object.assign(u,{x:s.pos[i][0],y:s.pos[i][1],z:0,rot:0,sx:1,sy:1,a:1,st:live?'up':'gone',sh:s.sh[i],zz:s.zz[i],hp:s.hp[i],mood:'',helm:null,stars:0,bow:1,hank:0,red:0,pull:.15,hop:0});u.wait=0});
 const h=P.hero;h.x=s.hero[0];h.y=s.hero[1];h.z=h.rot=0;h.sx=h.sy=h.a=1;h.mood='';count();aimAll(0)}
function count(){P.cnt=[0,0,0,0,0].map((_,c)=>P.u.reduce((a,u)=>a+(u.c===c&&u.st==='up'?1:0),0))}
const housesOf=()=>[0,1,2,3,4].filter(c=>P.L.u.some(u=>u.c===c));
P.houses=housesOf;
// усі луки на блазня, хвилею від ближчих
function aimAll(step=25){const h=P.hero;P.u.filter(u=>u.st==='up').sort((a,b)=>dist(a,h)-dist(b,h)).forEach((u,i)=>{u.wait=i*step;u.tx=h.x;u.ty=h.y;u.foe=null});P.first=whoFirst()}
// хто вистрілить першим, якщо нічого не міняти: найближчий, що бачить
function whoFirst(){const s=P.st,L=P.L;if(!s||P.over)return -1;const ids=L.u.map((_,i)=>i).filter(i=>s.live[i]&&R.archer(L.u[i])&&!s.zz[i]&&!R.block(L,s,s.pos[i],s.hero,[i]));return R.nearest(s,ids,s.hero)}
function*enter(){const h=P.hero;P.hero.z=5;P.hero.a=0;const q=P.u.filter(u=>u.st==='up').sort((a,b)=>a.y-b.y||a.x-b.x);const st=calm()?0:Math.min(26,420/q.length);
 q.forEach((u,i)=>{if(calm()){u.a=0;T.tw(u,{a:1},200);return}u.z=2.4;u.a=0;T.tw(u,{a:1},90,E.lin,i*st);T.tw(u,{z:0},260,E.in,i*st);land(u,i*st+260)});
 yield q.length*st+150;h.a=1;if(calm())h.z=0;else{T.tw(h,{z:0},260,E.in);land(h,260)}yield 270;A.drop();if(!calm()){fx.part(V.X(h.x,h.y),V.Y(h.x,h.y)+V.c*.3,8,{k:'puff',c:'rgba(255,255,255,.6)',v:90,g:-20,s:6,l:350})}
 h.hv+=6;P.busy=false;aimAll(18);if(P.L.intro)T.run(intro(P.L.intro));G.Liudy.hello()}
function land(u,at){T.tw(u,{sx:1.2,sy:.8},60,E.out,at);T.tw(u,{sx:.94,sy:1.08},90,E.out,at+60);T.tw(u,{sx:1,sy:1},120,E.out,at+150)}
function hop(u,z=.28,ms=210){if(calm()){return}T.tw(u,{z},ms*.45,E.out);T.tw(u,{z:0},ms*.55,E.in,ms*.45);land(u,ms)}
// нова фігура представляється сама
function*intro(k){const q=P.u.filter(u=>u.st==='up'&&(u.k===k||k==='love'&&u.love));yield 350;for(const u of q.slice(0,3)){hop(u,.5,380);fx.ring(V.X(u.x,u.y),V.Y(u.x,u.y),'#ffe07a',V.c*.3,V.c*.95,600,4);A.touch();yield 260}if(k==='w')P.walls.forEach(w=>w.sh=1)}
const mood=(u,m,ms)=>{u.mood=m;u.moodT=ms};

// ---- дотик ----
// ціль: найближчий, кого можна підставити, у межах 36 px чи .62 клітинки
function find(px,py){const Q=G.School;let b=-1,bd=Math.max(36,V.c*.64);const L=level(P.L),pk=picks();for(const u of P.u)if((pk?pk.includes(u.i):R.canTap(L,P.st,u.i))&&(!Q.on||Q.may(u.i))){const d=Math.hypot(V.X(u.x,u.y)-px,V.Y(u.x,u.y)-V.c*.1-py);if(d<bd){bd=d;b=u.i}}return b}
// фокуси: свисток (хто вистрілить першим) й обмін (двоє чужих міняються місцями)
function picks(){const m=P.mode,L=level(P.L);if(!m)return null;if(m.k==='sv')return m.F>=0?null:R.legal(L,P.st).length?L.u.map((_,i)=>i).filter(f=>R.legal(L,P.st).some(x=>x!==f&&R.canWhistle(L,P.st,x).includes(f))):[];const A0=m.a>=0?L.u[m.a]:null;return L.u.map((_,i)=>i).filter(i=>{if(i===m.a||!R.canTrade(L,P.st,i))return false;const q=L.u[i];return!A0||q.c!==A0.c||(q.k||'')!==(A0.k||'')||!!q.love||!!A0.love||!!q.name||!!A0.name||P.st.sh[i]!==P.st.sh[m.a]||P.st.zz[i]!==P.st.zz[m.a]})}
P.picks=picks;
P.moveFor=function(x){const m=P.mode,L=level(P.L);return m&&m.k==='sv'&&m.F>=0&&R.canWhistle(L,P.st,x).includes(m.F)?['sv',x,m.F]:x};
P.trick=()=>P.L&&P.L.trick&&P.st&&P.st.tr?P.L.trick:null;
// свисток: стрільця вибрано, тепер торкнути можна лише того, кого він бачить. Інакше нічого не витрачаємо й показуємо, кого можна
P.canAim=function(x){const m=P.mode;return!(m&&m.k==='sv'&&m.F>=0)||x!==m.F&&R.canWhistle(level(P.L),P.st,x).includes(m.F)};
function refuse(x){G.Berezhy.no();const m=P.mode,F=P.u[m.F],L=level(P.L);A.slide();hop(P.u[x],.06,160);fx.bubble(x===m.F?G.T('play.torkny-inshoho'):G.T('play.ioho-ne-bachu'),F,{ms:1300});for(const i of R.legal(L,P.st))if(P.canAim(i)){const u=P.u[i];hop(u,.2,260);fx.ring(V.X(u.x,u.y),V.Y(u.x,u.y),'#ffe07a',V.c*.62)}P.first=m.F}
P.useTrick=function(){if(P.busy||P.over||!P.trick())return;if(P.mode){if(P.mode.k==='sv'&&P.mode.F>=0&&!P.hintM){P.mode.F=-1;P.first=-1;A.slide();return}P.mode=null;P.first=whoFirst();A.slide();return}P.mode={k:P.L.trick,F:-1,a:-1};P.first=-1;if(P.L.trick==='sv')A.whistle();else A.touch();P.hint=-1;const q=picks();P.u.forEach(u=>{if(q.includes(u.i))hop(u,.12,190)});P.aim()};
// лампа й фокус разом: коли свисток чи обмін уже в руці, показуємо, кого саме торкнути
P.aim=function(){const m=P.mode,h=P.hintM;if(!m||!h||h[0]!==m.k)return;const i=m.k==='sv'?(m.F<0?h[2]:h[1]):m.a<0||m.a===h[2]?h[1]:h[2];P.hint=i;fx.bubble(G.T('play.torkny-ioho'),P.u[i],{ms:1500})};
P.unmode=function(){P.mode=null;P.first=whoFirst()};
function choice(i){const m=P.mode;if(P.hintM&&(m.k==='sv'?i!==P.hintM[2]:!P.hintM.slice(1).includes(i))){P.hintM=null;P.hint=-1}if(m.k==='sv'){m.F=i;P.first=i;const u=P.u[i];u.mood='wide';u.moodT=500;hop(u,.3,240);A.whistle();if(P.hintM)P.aim();else fx.bubble(G.T('play.ia'),u,{ms:800});if(G.School.on)G.School.picked();return}
 if(m.a<0){m.a=i;hop(P.u[i],.2,200);A.touch();P.aim();if(G.School.on)G.School.picked();return}const a=m.a;P.mode=null;P.play(['ob',Math.max(a,i),Math.min(a,i)])}
P.inField=(px,py)=>px>V.ox-V.c*.6&&px<V.ox+V.fw+V.c*.6&&py>V.oy-V.c*.7&&py<V.oy+V.fh+V.c*.5;
P.press=function(px,py){P.idle=0;if(P.over)return;if(P.busy){if(G.School.on)return;T.rate=3;P.fast=true;return}P.down=true;P.held=0;P.sel=-1;choose(find(px,py),true);if(P.sel<0&&G.Goal&&G.Goal.far(px,py))return;
 if(P.sel<0){const h=P.hero;if(Math.hypot(V.X(h.x,h.y)-px,V.Y(h.x,h.y)-py)<V.c*.7){h.mood='joy';h.moodT=700;h.hv+=8;T.tw(h,{sy:.8,sx:1.1},90);T.tw(h,{sy:1,sx:1},200,E.back,110);A.touch();
   P.u.filter(u=>R.canTap(P.L,P.st,u.i)).sort((a,b)=>dist(a,h)-dist(b,h)).slice(0,3).forEach((u,i)=>hop(u,.2,200+i*40))}
  else{const q=P.u.filter(u=>u.st==='up'&&u.k!=='B'&&u.k!=='F').sort((a,b)=>Math.hypot(V.X(a.x,a.y)-px,V.Y(a.x,a.y)-py)-Math.hypot(V.X(b.x,b.y)-px,V.Y(b.x,b.y)-py));const k=P.u.find(u=>u.k==='K'&&u.st==='up'&&Math.hypot(V.X(u.x,u.y)-px,V.Y(u.x,u.y)-py)<V.c*.7);if(k){hop(k,.12,200);say(k,'kingtap')}else q.slice(0,2).forEach(u=>hop(u,.16,200))}}};
P.move=function(px,py){if(!P.down||P.busy)return;P.idle=0;choose(find(px,py),false)};
P.release=function(px,py,cancel){if(!P.down)return;P.down=false;const i=P.sel;choose(-1,false);if(i<0&&P.near&&!G.S.d.seen.off){G.S.d.seen.off=1}P.near=false;if(cancel||i<0||P.busy||P.over||G.School.on&&(!G.School.canPlay()||G.School.quiz(i)))return;if(P.mode&&picks()){choice(i);return}if(!P.canAim(i)){const m=P.mode,F=m.F;if(!G.School.on&&!P.hintM&&i===F){m.F=-1;P.first=-1;A.slide();hop(P.u[i],.1,180);return}refuse(i);return}const m=P.moveFor(i);P.mode=null;P.play(m)};
P.choose=choose;
function choose(i,first){if(i===P.sel)return;const o=P.u[P.sel];if(o)T.tw(o,{sx:1,sy:1},180,E.back);P.sel=i;if(i>=0)P.near=true;P.held=0;P.prev=P.soon=null;if(i>=0){const u=P.u[i];T.tw(u,{sx:1.1,sy:.88},60);first?A.touch():A.slide();A.vib(6);if(P.mode&&picks()||!P.canAim(i)){P.prev=null;return}
  const[z,ev]=R.act(level(P.L),P.st,P.moveFor(i)),ask=G.School.asking();P.prev=ask?null:ev;P.soon=ask?null:R.who(P.L,z).map((q,i)=>z.live[i]?q.c:-9);P.hint=-1}else if(!first&&o)A.slide()}

P.play=function(i){const L=level(P.L);if(!all(L,P.st).some(m=>String(m)===String(i)))return;P.idle=0;P.hint=-1;P.hintM=null;P.mode=null;P.busy=true;P.firstTap=false;P.fast=false;T.rate=1;clean(true);const[z,ev]=R.act(L,P.st,i);P.stale=P.deadShown?2:P.dead?1:0;P.log.push(i);P.st=z;P.hist.push(z);P.evs.push(ev);P.last=ev;P.over=null;P.dead=P.deadShown=false;P.ribbon=null;G.Solver.ask(L,z);
 const over=z.over;if(over==='win'&&!G.School.on)G.S.d.game=null;else P.save();if(G.School.on)G.School.played();else if(over==='win')G.won&&G.won();P.proc=T.run(chain(ev,over))};

// ---- ланцюг ----
function*chain(ev,over){const L0=P.L,U=P.u,h=P.hero;let n=0,k=0;P.chain=0;P.trail=[];P.mark=[];const fell=[],shots=ev.map((e,i)=>e.t==='shot'?i:-1).filter(i=>i>=0),lastShot=shots[shots.length-1],long=ev.filter(e=>e.t==='fall').length;
 // перші рівні повільніші: око ще вчиться стежити за чергою
 const slow=G.Chomu.on()?1:G.School.on?1.6:G.endless||G.S.d.done[P.id]?1:P.id===1?1.75:P.id<=3?1.5:P.id<=10?1.2:1,f=()=>LINK[Math.min(k,LINK.length-1)]/450*slow;let ring0=true,lastV=null;
 P.lit=new Set();
 const face=(u,v)=>{u.tx=v.x;u.ty=v.y;u.wait=0;u.foe=v};
 function*ringTo(from,to,c,ms){const k=G.Chomu.cur;if(k&&k.q.a===to.i&&k.s&&T.now-k.t>300)return;const r=Math.max(.5,dist(from,to))*V.c;fx.ring(V.X(from.x,from.y),V.Y(from.x,from.y),c,V.c*.3,r,ms+110,5,{hot:1,go:ms});yield ms}
 const hit=(u,by,e)=>{n++;P.chain=n;const src=by&&by!==u?by:null;let d=[0,-1];if(src){const l=dist(src,u)||1;d=[(u.x-src.x)/l,(u.y-src.y)/l]}if(e&&e.d)d=e.d;
   u.st='air';count();u.stars=1;u.red=0;u.mood='';const x=V.X(u.x,u.y),y=V.Y(u.x,u.y),col=Art.H(u.c);A.hit(n,u.c);if(u.k!=='F')P.crackCheck(u.c);
   const w=Math.min(24,6+n*3);fx.part(x,y-V.c*.15,w,{c:[col.l,'#fff',col.c],v:150+n*12,s:3.2,l:420,up:40});fx.ring(x,y,'#fff',V.c*.15,V.c*(.55+Math.min(n,6)*.06),240,4);if(n>=3)fx.kick(Math.min(3,n*.6));A.vib(n>4?18:10);
   const s=u.i%5,q=calm()?0:1;u.helm=u.k==='M'||u.k==='F'?null:{x:0,y:-.25,r:0,vx:d[0]*-.6+(s-2)*.18,vz:0,z:.2,t:0};
   T.tw(u,{x:clamp(u.x+d[0]*.16,V.land?-.2:0,V.land?6.2:6),y:clamp(u.y+d[1]*.16,V.land?0:-.2,V.land?8:8.2)},200);
   if(q){T.tw(u,{z:.42},100);T.tw(u,{z:0},130,E.in,100);T.tw(u,{rot:(s%2?1:-1)*TAU},220,E.out)}T.after(q?225:60,()=>{if(u.st==='air'){u.st='sit';u.rot=0;land(u,0);A.bounce();fx.part(V.X(u.x,u.y),V.Y(u.x,u.y)+V.c*.3,4,{k:'puff',c:'rgba(255,255,255,.5)',v:60,g:-10,s:5,l:280})}});
   P.mark.push({u,n,c:by&&by!==u?Art.H(by.c).c:col.c});fell.push(u);lastV=u;P.beat=T.now};
 const sweep=()=>{for(const t of P.trail.concat(P.mark))t.fade=t.fade||T.now};
 for(let i=0;i<ev.length;i++){const e=ev[i];if(i>lastShot&&/^(calm|join|sorry|shame|nobody|lose)$/.test(e.t))sweep();if(G.School.on){const w=G.School.gate(ev,i);if(w)yield w}{const w=G.Chomu.gate(ev,i);if(w)yield*w}
  if(e.t==='swap'){const x=U[e.x];x.mood='wide';x.moodT=0;const a={x:h.x,y:h.y},b={x:x.x,y:x.y};A.poof();A.vib(8);h.mood='joy';h.moodT=900;
   for(const p of[a,b])fx.part(V.X(p.x,p.y),V.Y(p.x,p.y),9,{k:'puff',c:['#fff','#ffd9ea','#e8dcff'],v:110,g:-30,s:8,l:380,dr:3});
   P.drawCard=1;P.cards=T.now;
   if(calm()){h.a=x.a=.2;h.x=b.x;h.y=b.y;x.x=a.x;x.y=a.y;T.tw(h,{a:1},180);T.tw(x,{a:1},180);yield 200}
   else{for(const q of[h,x]){T.tw(q,{sx:.55,sy:.55},55);T.tw(q,{z:.9},85,E.out,30);T.tw(q,{z:0},95,E.in,115);T.tw(q,{sx:1,sy:1},240,E.back,200)}T.tw(h,{x:b.x,y:b.y},175,E.io,35);T.tw(x,{x:a.x,y:a.y},175,E.io,35);T.tw(h,{rot:TAU},180,E.io,30);yield 215;h.rot=0;h.hv+=9;land(x,0)}
   P.lit.add(x);P.lit.add(h);if(P.firstTap!==null&&n===0)fx.bubble('?',x,{ms:420});yield 130*slow}
  else if(e.t==='druh')yield*G.Druh.anim(e);
  else if(e.t==='trade'){const a=U[e.a],b=U[e.b];A.poof();for(const p of[a,b])fx.part(V.X(p.x,p.y),V.Y(p.x,p.y),9,{k:'puff',c:['#fff','#d9ecff'],v:110,g:-30,s:8,l:380,dr:3});const pa={x:a.x,y:a.y},pb={x:b.x,y:b.y};for(const[q,to]of[[a,pb],[b,pa]]){q.mood='wide';q.moodT=900;if(!calm()){T.tw(q,{z:.8},110,E.out);T.tw(q,{z:0},110,E.in,110)}T.tw(q,{x:to.x,y:to.y},220,E.io)}yield 240;land(a,0);land(b,0);say(a,'trade',{ms:800});yield 260}
  else if(e.t==='shot'){const a=U[e.a],v=e.wall?null:U[e.v],goal=U[e.meant],wh=e.wall?G.wallHit([a.x,a.y],[goal.x,goal.y],e.at):0,to=wh?{x:wh[0],y:wh[1]}:v;P.lit.add(a);if(v)P.lit.add(v);
   if(ring0){ring0=false;yield*ringTo({x:goal.x,y:goal.y},a,'#fff',150*slow);hop(a,.16,150);a.mood='angry';A.angry(a.c);face(a,goal);yield 110*slow}
   if(a.k==='K')yield*G.Pokaz.king(a,goal);face(a,goal);T.tw(a,{pull:1},60*f());A.pull(k,e.bolt);yield 70*f();
   const last=i===lastShot&&(over==='win'||long>=4);let fl=Math.max(80,150*f())*(last?over==='win'?2.6:1.9:1);
   if(last){P.slowmo=over==='win'?.35:.55}
   fl=A.fit(fl,P.slowmo*T.rate);
   a.pull=0;a.rec=1;T.tw(a,{rec:0},160);A.loose(k,e.bolt);const ar={a,x0:a.x,y0:a.y,x1:to.x,y1:to.y,u:0,c:a.c,bolt:e.bolt};P.arrows.push(ar);T.tw(ar,{u:1},fl,E.lin);if(v){v.mood='wide'}
   // хто стоїть на дорозі, той і дістав
   yield fl;P.arrows.splice(P.arrows.indexOf(ar),1);P.trail.push({x0:a.x,y0:a.y,x1:to.x,y1:to.y,c:a.c,o:T.now,g:v!==goal?{x:goal.x,y:goal.y}:null});P.slowmo=1;k++;
   if(e.wall){A.wall();const w=P.walls.find(w=>w.x===e.at[0]&&w.y===e.at[1]);if(w)w.sh=1;P.stuck={x:to.x,y:to.y,a:Math.atan2(V.Y(to.x,to.y)-V.Y(a.x,a.y),V.X(to.x,to.y)-V.X(a.x,a.y)),c:a.c,t:T.now};fx.part(V.X(to.x,to.y),V.Y(to.x,to.y)-V.c*.2,7,{c:'#ddd',v:110,s:3});U.forEach(u=>{if(u.st==='up'){u.lx=0}});say(a,'wall');yield 320}
   else if(v!==goal&&!e.bolt){P.oops=v;yield 40}
   else yield 24}
  else if(e.t==='fall'){const u=U[e.i],by=U[e.by]||null;if(u.k==='K'){A.duck(0);u.mood='wide';yield 150;u.crown=T.now;fx.kick(5);A.crack()}const stray=P.oops===u;hit(u,by,e.d?e:null);const nx=ev[i+1];if(stray){P.oops=null;if(u.k!=='K'){say(u,'stray',{ms:800});yield 150}}
   yield nx&&nx.t==='fall'?(U[e.by]&&U[e.by].k==='H'&&U[e.by].st!=='up'?70:52):40*f();if(u.k==='F'||G.Berezhy.is(u)){P.hurt=u;say(u,'friend',{ms:1200});yield 500}}
  else if(e.t==='king'){const u=U[e.i];u.hp=e.hp;u.red=1;T.tw(u,{red:0},500);hop(u,.2,240);A.clang();A.vib(25);fx.kick(4);const x=V.X(u.x,u.y),y=V.Y(u.x,u.y);fx.part(x,y-V.c*.5,14,{c:['#ffd23e','#fff'],v:190,k:'star',s:6});P.gone.push({k:'crown',x,y:y-V.c*.8,vx:(Math.random()-.5)*160,vy:-260,r:0,t:0});say(u,e.hp>1?'king2':'king1',{ms:900});P.mark.push({u,n:'!'});lastV=u;yield 260*Math.max(.6,f())}
  else if(e.t==='angry'||e.t==='heart'){const u=U[e.i],v=U[e.v],c=e.t==='heart'?'#ff6b9d':Art.H(v.c).c,f0=f();U.forEach(q=>{if(q.st==='up'&&q.c===v.c){q.tx=v.x;q.ty=v.y;q.wait=0}});
   if(e.t==='heart'){A.heart();P.cord={a:v,b:u,t:T.now};fx.part(V.X(v.x,v.y),V.Y(v.x,v.y)-V.c*.4,6,{c:'#ff6b9d',v:80,k:'star',s:5,g:-60})}
   P.lit.add(v);yield*ringTo(v,u,c,130*f0);yield*G.Pokaz.call(v,u,e.t==='heart',f0);P.lit.add(u);u.mood='angry';u.moodT=0;u.red=1;T.tw(u,{red:0},700);hop(u,.26,190*Math.max(.7,f0));if(n===1||n%3===0)say(u,e.t==='heart'?'love':'angry',{ms:n===1?900*slow:620});else fx.bubble('!',u,{ms:360,c:'#ffe07a'});A.angry(u.c);fx.ring(V.X(u.x,u.y),V.Y(u.x,u.y),c,V.c*.55,V.c*.15,160,4);
   // розвертаємось на кривдника
   let sh=null;for(let j=i+1;j<ev.length;j++)if(ev[j].t==='shot'){sh=ev[j];break}if(sh&&!sh.wall)face(u,U[sh.meant]);yield Math.max(50,130*f0)}
  else if(e.t==='clang'){const u=U[e.i];u.sh=false;A.shchyt();A.vib(14);const x=V.X(u.x,u.y),y=V.Y(u.x,u.y);P.gone.push({k:'shield',c:u.c,x,y,vx:(Math.random()-.5)*220,vy:-300,r:0,t:0});fx.part(x,y,10,{c:['#fff','#ffe07a'],v:200,s:3});land(u,0);u.mood='angry';u.red=1;T.tw(u,{red:0},500);P.lit.add(u);say(u,'clang');yield 170}
  else if(e.t==='boom'){const u=U[e.i];const chainb=ev[i-1]&&ev[i-1].t!=='shot';u.st='air';T.tw(u,{sx:1.25,sy:1.25},90);yield chainb?70:110;u.st='gone';const x=V.X(u.x,u.y),y=V.Y(u.x,u.y);A.boom();A.vib([30,20,60]);fx.white(.3,'#ffe9b8');fx.kick(6);fx.ring(x,y,'#ffd27a',V.c*.2,V.c*1.9,420,7);fx.ring(x,y,'#fff',V.c*.1,V.c*1.4,300,4);fx.part(x,y,24,{k:'puff',c:['#ffcf6b','#ff8d4a','#6b5a70','#fff1cf'],v:260,g:-40,s:11,l:600,dr:3});yield 90}
  else if(e.t==='horse'){const u=U[e.i];A.horse();const far=Math.min(e.far,exitDist(u,e.d)+.6);const pn={x:u.x,y:u.y,u:0,c:u.c,d:e.d,flip:V.dx(e.d[0],e.d[1])<0};P.pony=pn;const ms=Math.max(180,far*62);T.tw(pn,{x:u.x+e.d[0]*far,y:u.y+e.d[1]*far},ms,E.lin);T.after(ms,()=>{if(P.pony===pn)P.pony=null});pn.falls=e.hit.length;yield e.hit.length?110:ms*.6}
  else if(e.t==='wake'){const u=U[e.i];u.zz=false;u.mood='wide';u.moodT=600;hop(u,.45,300);A.wakeup();say(u,'wake');face(u,h);yield 120}
  else if(e.t==='own'){const u=U[e.i];P.lit.add(u);A.loose(0);const ar={a:u,x0:u.x,y0:u.y,x1:u.x,y1:u.y,u:0,c:u.c,loop:1};P.arrows.push(ar);T.tw(ar,{u:1},560,E.io);u.mood='wide';yield 560;P.arrows.length=0;k++}
  else if(e.t==='nobody'){A.nobody();yield*G.Pokaz.nobody(ev)}
  else if(e.t==='shame'){A.bell();U.forEach(u=>{if(u.st==='up'){u.pull=0;mood(u,'sorry',1100);u.bow=.4;T.tw(u,{bow:1},300,E.out,800)}});say(lastV||h,'shame',{ms:1100});yield 620}
  else if(e.t==='sorry'){const a=U[e.a],v=U[e.i];A.sorry();a.red=1;T.tw(a,{red:0},1100);mood(a,'sorry',1300);if(a.st==='up'){a.sx=.94;T.tw(a,{sx:1},300)}say(a,'sorry',{ms:1000});yield 480}
  else if(e.t==='calm'){A.calm();if(lastV)fx.ring(V.X(lastV.x,lastV.y),V.Y(lastV.x,lastV.y),Art.H(e.c).c,V.c*.3,Math.max(V.fw,V.fh)*.8,620,2.5);const a=shots.length&&!ev[lastShot].wall?U[ev[lastShot].a]:null;if(a&&a.st==='up'){a.mood='';T.tw(a,{sy:1.08},90);T.tw(a,{sy:1},200,E.out,90)}yield 260}
  else if(G.Goal&&G.Goal.has(e))yield*G.Goal.play(e);
  else if(e.t==='join'){yield 180;yield*join(e.ids.map(i=>U[i]),e.king||e.dawn||e.gate||e.walk,e.yush)}
 }
 P.best=Math.max(P.best,n);P.lit=null;yield 120;
 // хвалимо лише те, після чого ще можна виграти. Відповідь розв'язувача чекаємо недовго
 if(!over&&!G.School.on){const L=level(P.L),t0=T.now;if(!G.Solver.known(L,P.st))yield()=>G.Solver.known(L,P.st)||T.now-t0>260;const r=G.Solver.known(L,P.st)?G.Solver.get(L,P.st):undefined;if(n>=3&&r){A.word(n);praise(n)}}
 if(over==='win'){sweep();yield*win(n,ev);return}
 if(over==='lose'){yield*lose(ev);return}
 // безнадію вже показано, а дотик нікого не звалив: це програш. Приховану на королівському полі тоді ж і показуємо
 if(P.stale&&!L0.taps&&!n&&!G.School.on){if(P.stale===2){yield*lose(ev);return}P.tell=true}
 T.after(350,()=>clean());T.after(600,()=>{P.trail.forEach(t=>t.fade=t.fade||T.now);P.mark.forEach(t=>t.fade=t.fade||T.now)});
 T.rate=1;P.busy=false;h.mood='';U.forEach(u=>{if(u.mood==='angry'||u.mood==='wide')u.mood=''});aimAll(25);P.idle=0;P.save();if(P.tell){P.tell=false;P.dead=true;P.tellDead()}else G.Learn.after(ev)}
const exitDist=(u,d)=>{let t=20;if(d[0]>.01)t=Math.min(t,(6.6-u.x)/d[0]);if(d[0]<-.01)t=Math.min(t,(-.6-u.x)/d[0]);if(d[1]>.01)t=Math.min(t,(8.6-u.y)/d[1]);if(d[1]<-.01)t=Math.min(t,(-.6-u.y)/d[1]);return Math.max(.4,t)};
// рядок поля, де найменше людей і слідів: сюди йдуть вигуки, щоб нікого не закрити
P.freeRow=function(){let b=1e9,y=V.cy;const R0=V.land?6:8;for(let q=.5;q<=R0-.3;q+=.5){const yy=V.oy+(q+.5)*V.c;let n=Math.abs(q-R0*.45)*.12;for(const u of P.u)if(u.st!=='gone'&&!u.hank){const d=Math.abs(V.Y(u.x,u.y)-V.c*(u.st==='pal'?.4:.22)-yy)/V.c-(u.st==='pal'?.35:0);if(d<1.1&&Math.abs(V.X(u.x,u.y)-V.cx)<V.c*3)n+=2*(1.25-d);if(u.st==='pal'&&Math.abs(V.Y(u.x,u.y)+V.c*.3-yy)<V.c*1.15)n+=1.5}for(const t of P.trail)if(!t.fade){const a=V.Y(t.x0,t.y0),c=V.Y(t.x1,t.y1);if(yy>Math.min(a,c)-V.c*.3&&yy<Math.max(a,c)+V.c*.3)n+=.35}for(const u of P.u)if(u.name&&u.st!=='gone'&&!u.hank&&u.st!=='pal')for(const d of[.5,-.8])if(Math.abs(V.Y(u.x,u.y)+d*V.c-yy)<36*V.u&&Math.abs(V.X(u.x,u.y)-V.cx)<150*V.u)n+=2;for(const q of G.Scr.tagsAt||[])if(Math.abs(q[1]-yy)<38*V.u&&Math.abs(q[0]-V.cx)<120*V.u+q[2])n+=3;if(P.over==='win'){const by=yy-54*V.u;for(const q of G.Scr.tagsAt||[])if(Math.abs(q[1]-by)<26*V.u&&Math.abs(q[0]-V.cx)<18*V.u+q[2])n+=3;for(const u of P.u.concat(P.hero))if(u===P.hero||u.st==='pal')if(Math.abs(V.X(u.x,u.y)-V.cx)<V.c*.5+20*V.u&&Math.abs(V.Y(u.x,u.y)-V.c*.3-by)<V.c*.55+20*V.u)n+=3}if(Math.abs(V.Y(P.hero.x,P.hero.y)-V.c*.6-yy)<V.c*1.45)n+=2;if(n<b){b=n;y=yy}}return y};
function praise(n){G.praised=P.log.length;const w=G.T.praise,q=n>=12?w[3]:n>=8?w[2]:n>=5?w[1]:w[0];fx.word(pick('praise'+q[0],q),V.cx,P.freeRow(),{size:n>=8?42:n>=5?36:30,c:n>=5?'#ffd23e':'#fff',ms:950,rot:-.04,id:'pr'})}
P.crackCheck=c=>{if(c>=0&&P.cnt[c]===0&&!P.crack[c]&&!P.kept[c]){P.crack[c]=T.now||1;A.crack()}};
// упалі махають хустинкою й тікають з поля
function clean(now){P.u.forEach(u=>{if(u.st==='sit'&&u!==P.hurt){if(now&&u.hank){u.st='gone';return}if(u.hank)return;u.hank=1;u.stars=0;const left=u.x<3;if(calm()||now){T.tw(u,{a:0},160);T.after(170,()=>{if(u.st==='sit')u.st='gone'})}else{if(V.land){T.tw(u,{x:left?-2.2:8.2},460+Math.random()*120,E.in);T.tw(u,{a:0},160,E.lin,330)}else{T.tw(u,{x:left?Math.min(u.x,-.1):Math.max(u.x,6.1)},420,E.in);T.tw(u,{a:0},260,E.lin,40)}T.after(520,()=>{if(u.st==='sit')u.st='gone'})}}})}
// останній з дому кидає лук, знімає шолом, і там людина. Наприкінці рівня показуємо повільно, посеред коротко
function*join(us,king,soup){const h=P.hero,end=P.st.over==='win',c1=calm(),full=end?1:.55;{const k=P.u.find(u=>u.k==='K')||h;if(king)us.sort((a,b)=>dist(a,k)-dist(b,k))}A.duck(.25);if(king)yield 420;P.lit=null;P.trail.forEach(t=>t.fade=t.fade||T.now);P.mark.forEach(t=>t.fade=t.fade||T.now);clean();us.forEach(u=>{if(u.c>=0)P.kept[u.c]=1});
 const all=P.evs.flatMap(e=>e.filter(q=>q.t==='join').flatMap(q=>q.ids));us.forEach((u,i)=>{const k=all.indexOf(u.i);u.who=P.whoId(k<0?P.whoBase()+i:k,P.L.u[u.i].name);u.face='shut';u.arms=0});const st=us.length>4?55:140*full;
 // у ряд, по клітинці на кожного, блазень поміж ними
 // стають на вільні клітинки поруч із блазнем: не на стіну й не за неї, найближчі перші
 const n=us.length;if(end){const cs=[],c=V.c,hx=X0(h),hy=Y0(h),W=(a,b)=>P.walls.some(w=>Math.abs(V.X(w.x,w.y)-a)<c*.7&&Math.abs(V.Y(w.x,w.y)-b)<c*.7)||P.u.some(q=>!us.includes(q)&&(q.goal||q.st==='up')&&Math.abs(X0(q.goal||q)-a)<c*.7&&Math.abs(Y0(q.goal||q)-b)<c*.7);for(let a=0;a<7;a++)for(let b=0;b<9;b++){const px=V.X(a,b),py=V.Y(a,b),dx=Math.abs(px-hx)/c,dy=Math.abs(py-hy)/c;if(dx<.7&&dy<.7||W(px,py))continue;cs.push({x:a,y:b,px,k:dx+dy*1.7+(dy>.5&&dx<.6?1.2:0)+(W(px,py+c)?1.2:0)})}
  const g=[];while(g.length<n&&cs.length){for(const q of cs)q.s=q.k+(g.some(z=>Math.abs(z.px-q.px)<c*.5&&Math.abs(V.Y(z.x,z.y)-V.Y(q.x,q.y))<c*1.5)?2.6:0)+(Math.abs(q.px-hx)<c*.5&&Math.abs(V.Y(q.x,q.y)-hy)<c*1.5?1.7:0);cs.sort((a,b)=>a.s-b.s);g.push(cs.shift())}g.sort((a,b)=>a.px-b.px);us.slice().sort((a,b)=>X0(a)-X0(b)).forEach((u,i)=>{const q=g[i%g.length];u.goal={x:q.x,y:q.y};u.nm=i%2})}
 us.forEach((u,i)=>T.after(i*st,()=>{u.mood='wide';u.moodT=0;if(i===0&&!king)say(u,end&&!soup?'alone':'join',{ms:700*full+200})}));yield 230*full;
 us.forEach((u,i)=>T.after(i*st,()=>{u.bow=0;A.drop();if(u.k!=='F'&&u.k!=='M')P.gone.push({k:'bow',c:u.c,x:X0(u),y:Y0(u),vx:(Math.random()-.5)*70,vy:-120,r:0,t:0})}));yield 210*full;
 us.forEach((u,i)=>T.after(i*st,()=>{u.st='pal';u.zz=false;u.face='shut';u.arms=1;u.helm=u.k==='F'||u.k==='M'?null:{x:0,y:-.3,r:0,vx:u.x<3?-.45:.45,z:.25,t:0,up:1};if(u.k==='F')u.c=homeOf(u.name);if(!c1){T.tw(u,{sy:1.12,sx:.93},90);T.tw(u,{sx:1,sy:1},200,E.back,90)}count();
   if(i===0&&end&&!c1&&!G.School.on&&frame([h,...us,...us.map(u=>u.goal).filter(Boolean),...P.u.filter(u=>u.st==='pal'&&!us.includes(u))])){T.tw(P.cam,{k:1},250,E.io);T.tw(P.cam,{k:0},260,E.io,620)}
   T.after(190*full,()=>{u.face='wide';u.arms=0;fx.part(X0(u),Y0(u)-V.c*.4,king?4:8,{k:'star',c:['#ffe07a','#fff'],v:90,s:5,g:40,l:600})});T.after(320*full,()=>{u.face='joy';u.arms=1;A.join(i%5);if(!end&&!G.School.on&&(us.length<4||P.L.u[u.i].name))u.tag=P.nameOf(u.who)})}));
 yield (end?720:330)+us.length*st*.6;const b=P.bench?P.bench():{x:V.cx,y:V.h};
 us.forEach((u,i)=>{if(end){T.tw(u,u.goal,330,E.io,i*25);if(!G.School.on&&(n<4||P.L.u[u.i].name))T.after(350+i*25,()=>u.tag=P.nameOf(u.who))}
  else{T.after(i*60,()=>{u.tag='';T.tw(u,{x:h.x+(i%2?.6:-.6),y:h.y},240,E.io);T.after(260,()=>{A.star(1);u.tag='';P.toBench.push({id:u.who,c:u.c,x:X0(u),y:Y0(u),t:0});u.st='gone'})})}});
 if(end){h.mood='joy';h.moodT=9e9;yield 360;A.star(2);us.forEach(u=>{hop(u,.22,200)});hop(h,.22,200);yield 170}else yield 60;A.duck(1)}
// наїзд камери: у рамку входять блазень і всі, хто переходить
function frame(q){const c=V.c,xs=q.map(X0),ys=q.map(Y0),a=[Math.min(...xs)-c*.75,Math.min(...ys)-c*1.3],b=[V.land?V.ox+V.fw+c*.16:Math.max(...xs)+c*.75,Math.max(...ys)+c*.7],A=V.land?[Math.min(...ys)-c*1.3<70*V.u?V.ox-c*.1:2,2]:[2,Math.max(V.oy-c*.6,V.chipY+V.chips*.43+4)],B=V.land?[V.px-6,V.h-2]:[V.w-2,Math.min(V.oy+V.fh+c*.3,V.footY-25*V.u)];
 const z=Math.min(1.35,(B[0]-A[0])/(b[0]-a[0]),(B[1]-A[1])/(b[1]-a[1]));if(z<1.06)return false;const f=i=>clamp((a[i]+b[i])/2,(b[i]*z-B[i])/(z-1),(a[i]*z-A[i])/(z-1));P.cam.x=clamp(f(0),0,V.w);P.cam.y=clamp(f(1),0,V.h);P.cam.z=z-1;P.cam.w=V.w;return true}
const X0=u=>V.X(u.x,u.y),Y0=u=>V.Y(u.x,u.y);
// номер людини сталий: хто перейшов на сьомому рівні, того самого видно й у таборі
P.whoBase=function(){let n=0;for(const e of P.evs.slice(0,-1))for(const q of e)if(q.t==='join')n+=q.ids.length;return n};
const NAMED={'Гнат':0,'Марта':29,'Панас':8,'Марко':26,'Устим':110,'Леся':117,'Ярина':113,'Левко':121};P.NAMED=NAMED;
// ті, кого переманюють після Устима й Ярини: звичайні люди з черги, та кожен приходить саме на свій рівень
const GOSTI={'Петро':395,'Богдан':419,'Клим':413,'Денис':362,'Сергій':383,'Оксана':402,'Марина':414,'Ольга':396,'Тамара':369,'Яна':408};for(const k in GOSTI)Object.defineProperty(NAMED,k,{value:GOSTI[k]});P.GOSTI=GOSTI;P.imenni=()=>Object.values(NAMED).concat(Object.values(GOSTI));
{const o=G.Liudy.order,g=Object.values(GOSTI);for(let i=o.length-1;i>=0;i--)if(g.includes(o[i]))o.splice(i,1);G.Liudy.N=o.length}
// старі збереження: людина з іменем стоїть у селі двічі (50 і 110 це той самий Устим). Одна лишається, замість другої новенький, тож людей стільки ж. Тут не зберігаємо: решта частин іще дочитує збереження
P.odyn=()=>{const B=G.S.d.band,L=G.Liudy,met=new Set(),own=new Set(Object.keys(NAMED).filter(k=>B.some(b=>b.p===NAMED[k])));
 B.forEach((b,i)=>{const k=Object.keys(NAMED).find(k=>b.p===NAMED[k]||b.p<60&&G.Oblychchya.NAMES[b.p]===k);if(!k)return;if(!met.has(k)&&(b.p===NAMED[k]||!own.has(k))){met.add(k);return}const p=L.order.find(p=>!B.some(z=>L.face(z.p)===L.face(p)));if(p!==undefined)B[i]={...b,p}})};
{const S=G.S,l=S.load;S.load=function(){const d=l.apply(S,arguments);P.odyn();return d}}
const homeOf=n=>{for(const L of G.LEVELS)for(const u of L.u)if(u.name===n&&u.k!=='F')return Math.max(0,u.c);return 3};P.homeOf=homeOf;const SEQ=[11,2,3,4,5,6,7,1,9,10].concat([...Array(60)].map((_,i)=>i).filter(i=>i<1||i>7&&i!==9&&i!==10&&i!==11)).filter(i=>!Object.values(NAMED).some(p=>p%60===i)&&!(G.Oblychchya.NAMES[i]in NAMED));
const BYP={};for(const n in NAMED)BYP[NAMED[n]]=n;P.nameOf=p=>G.T.nm(BYP[p]||G.Liudy.name(p)||G.Oblychchya.NAMES[p%60]);
P.whoId=function(k,name){if(name in NAMED)return NAMED[name];
 // у навчанні люди без імен і з кінця черги: у село вони прийдуть уже потім, як нові
 const O=G.Liudy.order;if(G.School.on)return O[O.length-1-(P.id*3+k)%12];return G.Liudy.next(k,G.S.d.band,G.endless?0:P.id,P.imenni())};
// повернулись по людину, а її збили
P.missed=function(){const L=P.L,q=L&&L.again&&L.u.find(u=>u.name&&u.k!=='F');if(!q||G.S.d.band.some(b=>b.p===NAMED[q.name])||P.joined().some(b=>b.p===NAMED[q.name]))return null;return['Марта','Панас'].includes(q.name)?[G.T('play.zbyly',{v:G.T.im(q.name)}),G.T.im(q.name)]:null};
P.joined=function(){const r=[];for(const e of P.evs)for(const q of e)if(q.t==='join')for(const i of q.ids)r.push({p:P.whoId(r.length,P.L.u[i].name),c:P.L.u[i].k==='F'?homeOf(P.L.u[i].name):Math.max(0,P.L.u[i].c),l:P.id});return r};
function*win(n,ev){P.over='win';const h=P.hero,x=V.cx;T.rate=1;A.win(n);A.vib([30,20,60]);fx.white(.24,'#fff3cf');const cols=housesOf().map(c=>HO[c].c).concat(['#fff',PINK]);
 fx.part(x-V.fw*.42,V.oy+V.fh*.2,34,{k:'conf',c:cols,v:430,a:-1.1,w:1.1,g:380,l:1500,s:5,dr:.8});fx.part(x+V.fw*.42,V.oy+V.fh*.2,34,{k:'conf',c:cols,v:430,a:-2.04,w:1.1,g:380,l:1500,s:5,dr:.8});
 if(!G.School.on)fx.word(P.missed()?P.missed()[0]:G.T.v('peremoha',P.id),V.cx,P.freeRow(),{size:42,c:'#ffd23e',ms:1500,rot:-.05});
 h.mood='joy';h.moodT=9e9;h.hv+=14;for(let i=0;i<2;i++){hop(h,.45,330);P.u.forEach(u=>{if(u.st==='pal'){u.arms=1;u.face='joy';hop(u,.3,300)}});yield 340}T.tw(h,{sy:.75,sx:1.1},140);T.tw(h,{sy:1,sx:1},260,E.back,220);yield 420;clean();G.onWin&&G.onWin(n)}
// поле спорожніло ще до світанку
P.nich=()=>{const g=P.L&&P.L.goal;return!!(g&&g.k==='dawn'&&P.over==='lose'&&P.st.taps<g.n&&!R.men(level(P.L),P.st))};
function*lose(ev){P.over='lose';const h=P.hero;T.rate=1;clean();T.after(700,()=>{P.trail.forEach(t=>t.fade=t.fade||T.now);P.mark.forEach(t=>t.fade=t.fade||T.now)});const fr=ev.some(e=>e.t==='lose'&&e.friend)||G.Berezhy.lost(ev),q=P.u.filter(u=>u.st==='up'&&u.k!=='B'&&u.k!=='F').sort((a,b)=>dist(a,h)-dist(b,h));P.first=-1;
 const c=P.u.find(u=>u.k==='K'&&u.st==='up')||q[0];if(c&&!fr){hop(c,.4,300);say(c,c.k==='K'?'laugh':'lose',{ms:1500});if(c.k==='K')c.mood='joy'}h.mood=fr?'sad':'wide';h.moodT=9e9;yield 420;A.lose();if(!fr&&P.nich()){h.mood='sad';fx.word(G.T('tsil.shche-nich'),V.cx,P.freeRow(),{size:40,c:'#c9d2ff',ms:1700});yield 900}else if(!fr){P.net=.01;T.tw(P,{net:1},calm()?120:260,E.in);yield 270;fx.kick(5);A.vib(30);T.tw(h,{sx:1.15,sy:.8},70);T.tw(h,{sx:1,sy:.92},180,E.out,70);h.mood='sad'}
 q.slice(0,8).forEach((u,i)=>T.after(i*70,()=>hop(u,.2,220)));yield 480;P.losses++;G.onLose&&G.onLose(fr)}
// чи видно програш і без нас: стріляти нікому або лишився один дім. Інакше мовчимо, хай гравець шукає сам
P.vpersya=()=>{const g=P.L&&P.L.goal,s=P.st;if(!g||g.k!=='walk'||!s.live[g.i])return false;const k=g.path.findIndex(p=>p[0]===s.pos[g.i][0]&&p[1]===s.pos[g.i][1]),q=g.path[k+1];return!!q&&P.L.u.some((u,i)=>i!==g.i&&s.live[i]&&s.pos[i][0]===q[0]&&s.pos[i][1]===q[1]&&!R.archer(u))};
P.plain=()=>{const L=P.L,s=P.st;return P.vpersya()||new Set(L.u.filter((u,i)=>s.live[i]&&R.archer(u)&&!s.zz[i]).map(u=>u.c)).size<=1};
P.setDead=function(){if(G.School.on||P.dead||P.over||!P.st||P.st.over)return;P.dead=true;if(P.plain())P.tellDead()};
// король сміється, щойно виграти вже ніяк
P.tellDead=function(){const k=P.u.find(u=>u.k==='K'&&u.st==='up');const go=()=>{if(P.over||!P.dead)return;P.deadShown=true;const why=G.Why.text(level(P.L),P.st);if(why)P.ribbon={s:why,t:200,k:'why'};if(k){hop(k,.3,240);k.mood='joy';k.moodT=1500;say(k,P.losses>1?'yawn':'laugh',{ms:1500});A.angry(k.c)}P.hero.mood='sad';P.hero.moodT=1600;if(P.vpersya()){const u=P.u[P.L.goal.i];u.mood='sad';u.moodT=9e8;hop(u,.16,260);A.nobody();fx.bubble(G.T('tsil.meni-dali-niiak'),u,{ms:2600,say:1})}G.onDead&&G.onDead()};if(P.busy)T.run((function*(){yield()=>!P.busy;yield 250;if(P.dead)go()})());else go()};
// назад до стану n: упалі схоплюються на ноги
P.back=function(n){if(P.busy&&!P.over)return;if(P.dead&&P.over!=='lose')P.losses++;P.rew=1;n=clamp(n,0,P.hist.length-1);const lost=P.over==='lose';T.clear();T.rate=1;P.st={...P.hist[n],over:null};P.hist=P.hist.slice(0,n+1);P.hist[n]=P.st;P.log=P.log.slice(0,n);P.evs=P.evs.slice(0,n);P.last=P.evs[n-1]||null;P.over=null;P.dead=P.deadShown=false;P.ribbon=null;P.busy=true;P.net=0;P.arrows=[];P.trail=[];P.mark=[];P.lit=null;P.hint=-1;P.crack={};P.kept={};P.hurt=null;P.stuck=null;P.cam.k=0;P.lift=0;P.pony=null;P.gone=[];P.oops=null;P.sel=-1;P.down=false;P.mode=null;P.hintM=null;
 const old=P.u.map(u=>({x:u.x,y:u.y,g:u.st==='gone'})),ho={x:P.hero.x,y:P.hero.y};sync();A.poof();P.hero.hv+=7;if(!calm()){P.u.forEach((u,i)=>{if(u.st!=='up')return;if(old[i].g){u.sx=u.sy=.3;T.tw(u,{sx:1,sy:1},260,E.back,i*9);fx.part(V.X(u.x,u.y),V.Y(u.x,u.y),2,{k:'puff',c:'#fff',v:60,g:-20,s:6,l:260})}else if(old[i].x!==u.x||old[i].y!==u.y){const a=u.x,b=u.y;u.x=old[i].x;u.y=old[i].y;T.tw(u,{x:a,y:b},230,E.io)}});const a=P.hero.x,b=P.hero.y;P.hero.x=ho.x;P.hero.y=ho.y;T.tw(P.hero,{x:a,y:b},230,E.io)}
 T.after(300,()=>{P.busy=false;aimAll(15);P.save();G.Solver.ask(level(P.L),P.st)});P.save();return lost};
P.more=function(){P.extra++;const n=P.hist.length-1;P.back(n);P.save()};
P.level=()=>level(P.L);
P.tapsLeft=()=>P.L&&P.L.taps?P.L.taps+P.extra-P.st.taps:-1;

// ---- щокадру ----
P.step=function(dt){const h=P.hero;if(!h)return;P.idle+=dt;if(P.down)P.held+=dt;P.dimv+=((P.lit||P.sel>=0&&P.held>70?1:0)-P.dimv)*Math.min(1,dt/70);
 h.hv+=(-h.hat*.06-h.hv*.085)*dt/16*1.4;h.hat+=h.hv*dt/16*.32;h.hat=clamp(h.hat,-5,5);if((h.blink-=dt)<0)h.blink=1800+Math.random()*2600;if(h.moodT>0&&(h.moodT-=dt)<=0)h.mood='';
 const sel=P.u[P.sel],lk=sel||null;h.lx+=((lk?Math.sign(V.X(lk.x,lk.y)-V.X(h.x,h.y))*.9:Math.sin(T.now*.0007)*.8)-h.lx)*.12;h.ly+=((lk?Math.sign(V.Y(lk.x,lk.y)-V.Y(h.x,h.y))*.8:-.4)-h.ly)*.12;
 for(const u of P.u){if(u.st==='gone')continue;if(u.moodT>0&&(u.moodT-=dt)<=0)u.mood='';if((u.blink-=dt)<0)u.blink=1600+Math.random()*4200;if(u.helm){const m=u.helm;m.t+=dt;if(m.z>0||m.up){m.vz=(m.vz===undefined?0:m.vz);if(m.v0===undefined){m.v0=1;m.vz=3.2}m.vz-=dt*.0135;m.z=Math.max(0,m.z+m.vz*dt/1000);m.x+=m.vx*dt/1000*1.5;m.r+=m.vx*dt/1000*9;if(m.z<=0&&m.up&&m.t>300)m.up=0}}
  if(u.st!=='up')continue;if(u.wait>0){u.wait-=dt;continue}const a=Math.atan2(V.Y(u.tx,u.ty)-V.Y(u.x,u.y),V.X(u.tx,u.ty)-V.X(u.x,u.y));let d=a-u.aim;d=Math.atan2(Math.sin(d),Math.cos(d));u.aim+=d*Math.min(1,dt/(u.foe?28:75));u.lx+=(Math.cos(a)-u.lx)*Math.min(1,dt/60);u.ly+=(Math.sin(a)-u.ly)*Math.min(1,dt/60);
  if(!P.busy){const want=P.first===u.i&&!P.over?.72:.12;u.pull+=(want-u.pull)*Math.min(1,dt/120)}}
 for(const w of P.walls)w.sh*=Math.exp(-dt/140);for(let i=P.gone.length-1;i>=0;i--){const g=P.gone[i];g.t+=dt;g.vy+=dt*.9;g.x+=g.vx*dt/1000;g.y+=g.vy*dt/1000;g.r+=g.vx*dt*.00006*TAU;if(g.t>750)P.gone.splice(i,1)}
 if(P.ribbon&&P.ribbon.tip){if((P.ribbon.t+=dt)>14000&&!P.down)P.ribbon=null}else if(P.ribbon&&P.ribbon.k!=='why'&&(P.ribbon.t+=dt)>4200)P.ribbon=null;else if(P.ribbon&&P.ribbon.t<900)P.ribbon.t+=dt;
 if(!P.busy&&!P.over&&!P.down&&Math.random()<dt/2600&&P.idle>1500){const q=P.u.filter(u=>u.st==='up'&&u.k!=='B'&&!u.zz);if(q.length){const u=q[Math.random()*q.length|0];u.blink=120;if(Math.random()<.35)hop(u,.07,160)}}};
G.P=P})(globalThis.PID=globalThis.PID||{});

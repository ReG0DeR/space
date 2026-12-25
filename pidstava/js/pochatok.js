// Перші хвилини без уроків: гра відкривається одразу полем, кожне правило показує саме поле. Слів майже нема, рівень зрозумілий і без них.
// Працює лише для того, хто почав із цим початком (S.d.seen.poch), і лише на непройдених рівнях 1-12. Хто вже грав, нічого з цього не бачить.
// Стоїть останнім у списку файлів гри. Поля рівнів у js/pershi.js. Докладно: gra-novi/pochatok/README.md
(function(G){
'use strict';
const{V,E,A,R,U,P,S,Art,fx,clamp,lerp,Scr}=G,T=G.clock,C=G.ui,TAU=Math.PI*2,INK=Art.INK,Le=G.Learn;
const RE=4,LAST=G.PERSHI||12,BARE=12,MUTE=5,STORY=4,FRIEND=16,HOLD=4,SAY=12,TRIES=2,RING=1000,TICK=8,FEW=3,ROPE=14,AID=16;
// село показуємо не після кожного рівня, а після шостого, десятого (кінець розділу, там і нагорода) й дванадцятого
const village=id=>id===6||id===10||id>=12;
// у скільки разів більші бійці на рівні: де людей мало, їх добре видно
const BIG=[1,1.5,1.4,1.3,1.18,1.18];
const Po={big:1,win:null,fail:null,t:0,ice:null,demo:null,re:null,lost:0,LAST,BARE};G.Poch=Po;
const calm=()=>!!S.d.set.calm,X=p=>V.X(p[0],p[1]),Y=p=>V.Y(p[0],p[1]),at=u=>[u.x,u.y],D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const on=Po.on=()=>!!(S.d.seen.poch||Po.re)&&Scr.at==='play'&&!G.endless&&!G.School.on&&P.id>=1&&P.id<=LAST&&!!P.L&&Po.id===P.id&&!P.peek;
// рівні 13-16 уже звичні, лише підказки з поля ще не всі зникли
const aid=Po.aid=()=>!!Po.aided&&Po.aided===P.id&&Scr.at==='play'&&!G.endless&&!G.School.on&&!!P.L&&!P.peek&&!G.Chomu.re;
// від 8-го галочка й хрестик приходять, лише коли подержав трьох різних: спершу вгадуєш сам, мотузка між тими, хто лишиться, видна завжди
const sign=f=>P.id<=SAY+1&&(P.id<TICK||Po.kin.size>=FEW)&&(P.id<=SAY||f==='lose');
const bare=()=>on()&&P.id<=BARE,free=()=>on()&&!P.busy&&!P.over&&!Scr.sheet&&!Scr.wipe&&!Po.fail;

// ---- збереження: новачок починає одразу з поля. Хто застряг у старому навчанні, для гри теж новачок, але його, як і всіх, зустрічає меню ----
const fresh=d=>d.open<2&&!d.done[1],born=d=>{Object.assign(d.seen,{school:1,nauka:1,poch:1,buv:1});d.set.poj=0};
{const load=S.load;S.load=function(){load();const d=S.d;if(!d.seen.school&&(d.seen.buv||d.seen.ist||!fresh(d))){if(fresh(d))born(d);else d.seen.school=1}
 // старих уроків словами більше нема ніде: ні перед рівнями, ні пропозицією в меню
 if(d.seen.school)d.seen.nauka=d.seen.urs2=1;
 // недограна гра на старому полі до нового не підходить
 if(!d.seen.poch2){if(d.game&&!d.game.e&&d.game.l<=LAST)d.game=null;d.seen.poch2=1}
 // 3-й рівень має нове поле: старий недограний хід до нього не підходить
 if(!d.seen.poch3){if(d.game&&!d.game.e&&d.game.l===3)d.game=null;d.seen.poch3=1}return d}}
Po.first=()=>{born(S.d);S.d.seen.poch2=S.d.seen.poch3=1;S.save();Scr.play(1)};

// ---- вхід на рівень ----
const mine=(id,L)=>(Po.re?id<=RE:!!S.d.seen.poch&&!S.d.done[id])&&!G.endless&&!G.School.on&&id>=1&&id<=LAST&&L&&L.uid===(G.LEVELS[id-1]||{}).uid;
{const n=G.School.need;G.School.need=L=>S.d.seen.poch&&L.id>=1&&L.id<=LAST?[]:n(L)}
let going=false;
{const pl=Scr.play;Scr.play=function(id,saved,keep,told){if(!going){kept();Po.re=null}Po.id=0;pl(id,saved,keep,told);if(on()){Scr.title=null;Scr.ttl=null}}}
{const pk=Le.pick;Le.pick=id=>mine(id,G.LEVELS[id-1])?(Le.cur=null):pk(id);const tp=Le.tip;Le.tip=k=>{if(!on())tp(k)};const af=Le.after;Le.after=ev=>{if(!on())af(ev)}}
let druhOff=null;
{const st=P.start;P.start=function(L,id,saved){const m=mine(id,L);Po.id=m?id:0;Po.aided=!m&&S.d.seen.poch&&!S.d.done[id]&&!G.endless&&!G.School.on&&id>LAST&&id<=AID&&L&&L.uid===(G.LEVELS[id-1]||{}).uid?id:0;Po.kin=new Set();Po.win=Po.fail=Po.ice=Po.demo=Po.hand=null;Po.t=0;Po.lost=0;Po.n=0;Po.quick=0;Po.hasty=Po.held=0;Po.latch=Po.near=Po.last=null;Po.hushed=0;Po.fresh=!saved;
 const big=m&&!V.land?BIG[id]||1:m?1+((BIG[id]||1)-1)*.6:1;if(big!==Po.big){Po.big=big;Art.setPx(V.c*1.06*V.dpr*big)}
 // друзі з фокусами приходять не відразу
 if(G.Druh){if(druhOff!==null){G.Druh.off=druhOff;druhOff=null}if((m||S.d.seen.poch&&!S.d.done[id]&&!G.endless)&&id<FRIEND){druhOff=G.Druh.off;G.Druh.off=true}}
 st(L,id,saved);if(m&&P.L.intro)P.L.intro=null}}
{const o=G.Chomu.on;G.Chomu.on=()=>!on()&&o()}

// «Навчання» в «Як грати»: ті самі перші чотири поля наново, далі назад у довідку
const step=id=>{going=true;try{Scr.play(id)}finally{going=false}};
// поле, з якого відкрили навчання, чекає недоторкане
const kept=()=>{if(Po.re&&S.d.game!==Po.kept)S.d.game=Po.kept};
G.School.start=function(then){if(!Po.re)Po.kept=S.d.game;Po.re=then||(()=>Scr.play(Math.min(S.d.cur,G.LEVELS.length)));Scr.go(()=>{G.Menu.leave&&G.Menu.leave();step(1)},{x:V.w/2,y:V.h/2})};
{const w=G.won;G.won=function(){if(Po.re&&on()){Scr.newbies=[];kept();return}
 if(on()&&P.walls.length)S.d.seen.iw=1;w()};const s=P.save;P.save=function(){if(!(Po.re&&P.id<=RE))s()}}

// ---- вигуки: перші рівні без розмов, лише знаки ----
{const b=fx.bubble;fx.bubble=function(s,u,o){if(on()&&P.id<=MUTE){if(/\p{L}/u.test(s)){if(u.mood==='sorry')s='…';else if(P.over==='lose')return;else s='!'}}b(s,u,o)}}
{const w=fx.word;fx.word=function(s,...a){if(on()&&P.id<=MUTE&&!P.over)return;w(s,...a)}}

// ---- рівень 1: стріла вже летить і завмирає перед носом ----
const SHOT=0,PICK=1,HANG=.74;
function ice(dt){if(P.id!==1||!Po.fresh||P.log.length)return;const h=P.hero,a=P.u[SHOT];if(!a||a.st!=='up')return;const t=Po.t;
 if(!Po.ice){Po.ice={k:0};P.first=-1}const I=Po.ice;
 // спершу тиша: роздивитись, хто є хто
 if(I.k===0){P.first=-1;if(t>1150){I.k=1;a.mood='angry';a.tx=h.x;a.ty=h.y;A.angry(a.c);T.tw(a,{z:.2},110);T.tw(a,{z:0},130,E.in,110);T.tw(a,{pull:1},420)}}
 else if(I.k===1){a.pull=Math.max(a.pull,.5);if(t>1750){I.k=2;a.pull=0;A.loose(0);I.ar={a,x0:a.x,y0:a.y,x1:h.x,y1:h.y,u:0,c:a.c};P.arrows=[I.ar];T.tw(I.ar,{u:HANG},calm()?200:620,E.out);h.mood='wide';h.moodT=9e9}}
 else if(I.k===2){a.pull=0;if(t>2450){I.k=3;Po.hand={i:PICK,t:0,say:1}}}
 else if(!calm()&&I.ar)I.ar.u=HANG+Math.sin(C.now*.02)*.006}
const refuse=i=>{const u=P.u[i];if(!u)return;A.slide();T.tw(u,{rot:.12},60);T.tw(u,{rot:-.12},90,E.io,60);T.tw(u,{rot:0},80,E.io,150);Po.hand={i:PICK,t:0,say:1};const q=P.u[PICK];fx.ring(V.X(q.x,q.y),V.Y(q.x,q.y),'#ffe07a',V.c*.3,V.c*.8,420,4)};
{const pr=P.press;P.press=function(px,py){if(on()&&!P.busy&&!P.over){stopDemo();if(Po.latch){Po.latch=null;P.choose(-1,true)}const I=Po.ice;if(P.id===1&&!P.log.length&&I&&I.k>0){const a=P.u[SHOT],b=P.u[PICK],d=u=>Math.hypot(V.X(u.x,u.y)-px,V.Y(u.x,u.y)-py);
   if(d(b)>Math.max(44,V.c*.85)){refuse(d(a)<V.c*.8?SHOT:PICK);return}px=V.X(b.x,b.y);py=V.Y(b.x,b.y)-V.c*.1}}pr(px,py)};
 const rl=P.release;P.release=function(px,py,c){const I=Po.ice;if(on()&&P.id===1&&I&&I.k>0&&P.sel===PICK&&!P.log.length){const b=P.u[PICK];if(Math.hypot(V.X(b.x,b.y)-px,V.Y(b.x,b.y)-py)<V.c*1.1){px=V.X(b.x,b.y);py=V.Y(b.x,b.y)}}// 4-й рівень: хід лише після повного кільця. Відпустив зарано, і рука показує ще раз; після двох таких разів кільце добігає саме, тож ніхто не застрягне
  if(on()&&P.id===HOLD&&P.down&&P.sel>=0&&!P.busy&&!c&&P.held<full()){const i=P.sel;rl(px,py,true);A.touch();if(++Po.quick>TRIES)latch(i);else Po.demo={i,t:640,on:0,own:1};return}
  if(on()&&P.down&&P.sel>=0&&!P.busy&&!c){Po.hasty=P.held<full();if(!Po.hasty)Po.held=1}
  // подержав і видно, що так не виграти: хід не робиться
  if((on()||aid())&&!c&&P.down&&P.sel>=0&&P.prev&&!P.busy&&P.held>=full()+(P.id===HOLD?0:200)&&sign('lose')&&fate(P.moveFor(P.sel))==='lose'){A.slide();rl(px,py,true);return}rl(px,py,c)}}
const latch=i=>{Po.latch={i,t:0};P.choose(i,true);P.held=60};
function held(dt){const q=Po.latch;if(!q)return;if(P.down||P.busy||P.over||Scr.sheet||P.sel!==q.i){Po.latch=null;if(!P.down&&P.sel>=0)P.choose(-1,true);return}P.held+=dt*haste();if(P.held<full()+500*haste())return;Po.latch=null;const m=P.moveFor(q.i),no=fate(m)==='lose';P.choose(-1,true);if(no)A.slide();else P.play(m)}
{const pl=P.play;P.play=function(m){if(on()){stopDemo();Po.hand=null;Po.n++}pl(m)}}

// ---- показ «тримай» на 4-му: рука притискає правильного лицаря, і видно весь ланцюг наперед ----
// чим скінчиться хід: win, lose або more, коли ще є хід і з ним можна виграти
const fate=m=>{const L=P.level(),s=R.act(L,P.st,m)[0];return s.over||(R.solve(L,s)?'more':'lose')};
const best=()=>{const q=G.Solver.get(P.level(),P.st);return q&&q.length&&!Array.isArray(q[0])?q[0]:-1};
function stopDemo(){if(Po.demo){Po.demo=null;if(P.sel>=0&&!P.down)P.choose(-1,true)}}
function demo(dt){if(!Po.demo){if(P.id!==HOLD||Po.latch||!free()||P.down||P.log.length||Po.hand||Po.t<1100)return;const i=best();if(i<0)return;Po.demo={i,t:0,on:0}}
 const d=Po.demo;d.t+=dt;if(P.busy||P.over||Scr.sheet||P.down){stopDemo();return}
 if(!d.on&&d.t>650){d.on=1;P.choose(d.i,true);P.held=60;d.end=full()+1700*haste()}else if(d.on===1&&P.sel===d.i){P.held+=dt*haste();if(P.held>d.end){P.choose(-1,true);d.on=2;d.t=0}}else if(d.on===2&&d.t>(d.own?600:1500)){if(d.own){Po.demo=null;Po.t=1100}else{d.on=0;d.t=0}}}
// на 4-му перегляд і кільце біжать швидше: повне кільце рівно за секунду, хоч би скільки пострілів у ланцюзі
const haste=()=>on()&&P.id===HOLD?Math.max(1,full()/RING):1;
// коли в перегляді вже видно всі постріли
const full=()=>{const n=P.prev?P.prev.filter(e=>e.t==='shot'||e.t==='own').length:0,i=n-1;return n?330+(i<3?i*310:930+(i-3)*110)+260:300};

// ---- рука показує лише правильний хід: на 2-му, коли довго думають, далі після невдачі (одразу після другої) ----
function help(){if(!free()||P.down||Po.demo||Po.latch||Po.hand||P.id===1||P.id===HOLD||P.id>BARE)return;const w=P.id===2&&!P.log.length?Po.lost?900:7000:Po.lost>=2||Po.lost&&(P.id===4||P.id===7)?900:Po.lost?5000:1e9;if(Po.t<w)return;const i=best();if(i>=0)Po.hand={i,t:0}}

// ---- кінець рівня ----
{const w=G.onWin;G.onWin=function(n){if(!on()||village(P.id)){w(n);return}Po.win={t:0}}}
const next=()=>{if(!Po.win||Scr.wipe)return;const id=P.id+1;Po.win=null;A.btn();if(Po.re){if(id>RE){const f=Po.re;kept();Po.re=null;Scr.go(f)}else Scr.go(()=>step(id));return}if(id===STORY&&!S.d.seen.ist){Scr.go(()=>{Po.hushed=1;G.Istoria.start(()=>Scr.play(id),{})},{x:V.w/2,y:V.h/2});return}Scr.go(()=>Scr.play(id))};
// програш без вікон: видно, хто лишився і чому (двоє одного кольору взялись за руки), і одна кнопка
{const l=G.onLose;G.onLose=function(fr){if(!on()){l(fr);return}l(fr);Scr.close();P.lift=0;fail()}}
// поки лишився хід, гра не зупиняє: програш настає лише тоді, коли ходи скінчились (або про це спитали лампу)
{const sd=P.setDead;P.setDead=function(){if(!on())sd()}}
{const td=P.tellDead;P.tellDead=function(){if(!on()){td();return}const go=()=>{if(P.over||!P.dead||Po.fail)return;P.deadShown=true;P.hero.mood='sad';P.hero.moodT=9e9;P.net=.01;T.tw(P,{net:1},calm()?120:260,E.in);A.lose();G.onDead&&G.onDead();fail()};if(P.busy)T.run((function*(){yield()=>!P.busy;yield 250;if(P.dead)go()})());else go()}}
// останній постріл і чому на ньому все стихло: own свій збив свого, calm мстити вже нікому, wall стіна
function lastShot(){const ev=P.last||[],s=ev.filter(e=>e.t==='shot').pop();if(!s||P.id<3||P.id>BARE)return null;const p=i=>P.st.pos[i],c=i=>P.L.u[i].c;return s.wall?{a:s.a,p:p(s.a),q:G.wallHit(p(s.a),p(s.meant),s.at),end:'wall'}:{a:s.a,v:s.v,p:p(s.a),q:p(s.v),end:c(s.a)===c(s.v)?'own':'calm'}}
function fail(){Po.fail={t:0};Po.lost++;Po.last=lastShot();A.vib(20);for(const g of groups(P.u.filter(u=>u.st==='up')))g.forEach((u,i)=>{u.mood='joy';u.moodT=9e9;if(!calm())for(let k=0;k<3;k++){T.tw(u,{z:.22},120,E.out,k*300+i*40);T.tw(u,{z:0},140,E.in,k*300+120+i*40)}})}
const again=()=>{if(!Po.fail||P.busy&&!P.over)return;const k=P.L.taps===1||P.hist.length<3?0:Scr.rescueAt;if(k<0){Po.wait=1;return}Po.wait=0;Po.fail=null;Po.t=0;Po.hand=null;Scr.rescueAt=-1;Scr.waitBack=false;P.back(k)};
Po.again=again;Po.next=next;Po.pips=(...a)=>pips(...a);Po.stay=(...a)=>stay(...a);
const groups=us=>{const by={};for(const u of us)if(!'BMKF'.includes(u.k||'-'))(by[u.c]=by[u.c]||[]).push(u);return Object.values(by).filter(g=>g.length>1)};

// ---- щокадру ----
{const st=Scr.step;Scr.step=function(dt){st(dt);kept();if(Po.hushed&&G.Istoria.mode==='intro'&&Scr.at==='ist'&&G.Istoria.t>CUT&&!Scr.wipe)G.Istoria.tap();if((on()||aid())&&P.down&&P.sel>=0&&P.prev&&P.held>=full())Po.kin.add(P.sel);if(!on()||Scr.wipe){return}P.ribbon=null;P.trail.forEach((t,i)=>{if(i<P.trail.length-2&&!t.fade)t.fade=T.now});if(P.id<=3)for(const u of P.u)u.tag='';Art.setPx(Math.min(210,V.c*1.06*V.dpr*Po.big));if(P.cam&&P.cam.z!==P.cam.pz){P.cam.z*=.4;P.cam.pz=P.cam.z}if(Po.win)Po.win.t+=dt;if(Po.fail){Po.fail.t+=dt;if(Po.wait)again()}if(Po.hand)Po.hand.t+=dt;if(Scr.sheet)return;
 // постріли неквапом, щоб око встигало; обійми й салют жвавіше
 if(P.busy&&P.log.length&&!P.fast&&!Po.win)T.rate=P.over||P.u.some(u=>u.st==='pal')?1.5:P.id===1?.6:P.id===2?.72:1;
 // стріла, що висіла, летить далі, а не починає з лука
 const I=Po.ice;if(P.id===1&&P.log.length&&I&&I.ar&&!I.done){const n=P.arrows.find(a=>a!==I.ar);if(n){n.u=I.ar.u;P.arrows=[n];I.done=1}else if(!P.busy){P.arrows=[];I.done=1}}
 if(P.down&&P.sel>=0&&P.prev)P.held+=dt*(haste()-1);if(!P.busy&&!P.over&&!P.down)Po.t+=dt;held(dt);if(free()){ice(dt);demo(dt);help();
  if(P.id===2||P.id===3){const z=wave();if(z<GROW)Po.woke=0;else if(!Po.woke&&P.first>=0&&!P.dead&&P.sel<0&&!P.down){Po.woke=1;if(z<GROW+400)look(P.u[P.first])}}}}}

// ---- історія: після третього рівня, рухома картинка без жодного напису. З меню та сама історія лишається зі словами ----
Object.defineProperty(Po,'hush',{get:()=>G.Istoria.mode==='ch'||!!Po.hushed&&G.Istoria.mode==='intro'});
const CUT=9250;// останню картинку, схожу на поле, пропускаємо: далі й так поле
// розмов біля вогнища на перших рівнях нема. Репліки рівнів 5-7 говорили про старі поля, тож їх не показуємо нікому
{const l=G.Story.line;G.Story.line=(id,...a)=>id<=LAST&&S.d.seen.poch||id>=5&&id<=7?null:l(id,...a)}

// ---- посеред пострілів: замість кіл видно, хто за кого. Мотузка кольору з'єднує збитого з тим, хто мстить; промінь показує, у кого цілив, коли хтось заступив ----
{const r=fx.ring;fx.ring=function(x,y,c,a,b,ms,w,o){if(on()&&P.busy&&(o&&o.hot||b>V.c*3))return;r(x,y,c,a,b,ms,w,o)};
 const g=G.Chomu.gate;G.Chomu.gate=function(ev,i){const q=g(ev,i);if(q||!on())return q;const e=ev[i];if(i===0){Po.rope=Po.miss=Po.near=null}
  // перший постріл на 2-му й 3-му: коло росте від місця, де стояв блазень, доки торкнеться найближчого. Саме він і стріляє
  if(e.t==='shot'&&(P.id===2||P.id===3)&&!Po.near){const w=ev.find(z=>z.t==='swap');if(w){Po.near={p:w.to,a:e.a,r:D(w.to,at(P.u[e.a])),t:T.now};return(function*(){let n=0;while(n<(P.fast?120:1150)){n+=60;yield 60;if(n===780)look(P.u[e.a])}})()}}
  if(e.t==='angry'){Po.rope={v:e.v,i:e.i,t:T.now};return(function*(){yield P.fast?60:P.id<=MUTE?330:200})()}
  if(e.t==='shot'&&!e.wall&&e.v!==e.meant){Po.miss={a:e.a,v:e.v,m:e.meant,t:T.now};return(function*(){yield P.fast?80:620})()}return q}}

// ---- малюнок під бійцями ----
const beam=(x,a,b,col,k,o={})=>{const c=V.c,l=Math.hypot(X(b)-X(a),Y(b)-Y(a));if(l<c*.9)return;const ux=(X(b)-X(a))/l,uy=(Y(b)-Y(a))/l,s=c*.5,e=l-c*(o.wall?.05:.62),lw=Math.max(1,c/62)*(o.w||1);x.save();x.globalAlpha*=k;x.lineCap='round';
 for(const[z,w]of[['rgba(30,18,46,.7)',10],[col,5.5]]){x.strokeStyle=z;x.lineWidth=w*lw;x.setLineDash([.1,13*lw]);x.lineDashOffset=calm()?0:-C.now*.035;x.beginPath();x.moveTo(X(a)+ux*s,Y(a)+uy*s);x.lineTo(X(a)+ux*e,Y(a)+uy*e);x.stroke()}x.setLineDash([]);
 if(!o.wall){const r=c*.17*(o.w||1);x.translate(X(a)+ux*(e+r*.9),Y(a)+uy*(e+r*.9));x.rotate(Math.atan2(uy,ux));x.beginPath();x.moveTo(0,0);x.lineTo(-r*1.7,-r);x.lineTo(-r*1.7,r);x.closePath();x.lineJoin='round';x.lineWidth=4.5*lw;x.strokeStyle='rgba(30,18,46,.85)';x.stroke();x.fillStyle=col;x.fill()}x.restore()};
const cross=(x,p,k,col='#cfc6dc')=>{const s=V.c*.16*k;x.save();x.translate(p[0],p[1]);x.lineCap='round';for(const[z,w]of[[INK,V.c*.16],[col,V.c*.08]]){x.strokeStyle=z;x.lineWidth=w;x.beginPath();x.moveTo(-s,-s);x.lineTo(s,s);x.moveTo(s,-s);x.lineTo(-s,s);x.stroke()}x.restore()};
const target=(x,p,k)=>{const c=V.c*Po.big;x.save();x.globalAlpha*=k;for(const[r,z]of[[.56,INK],[.52,'#ff4f6d'],[.38,'#fff3dc'],[.24,'#ff4f6d']]){x.fillStyle=z;x.beginPath();x.ellipse(X(p),Y(p)+c*.3,c*r,c*r*.42,0,0,TAU);x.fill()}x.restore()};
// коло росте до найближчого; далі за полем його не видно
const GROW=750;
// біла хвиля: торкнулась найближчого і згасла, а він озвався сам. Жовте кільце лишається тільки для «торкни» й «тримай»
function near(x,p,r,z){const c=V.c,e=calm()?1:E.out(clamp(z/GROW,0,1)),q=r*e,k=1-clamp((z-GROW-(calm()?500:60))/320,0,1),a=V.X(-.55,-.55),b=V.Y(-.55,-.55),a2=V.X(R.W-.45,R.H-.45),b2=V.Y(R.W-.45,R.H-.45);if(k<=0||z<=0||q<=.05)return;x.save();x.beginPath();x.rect(Math.min(a,a2),Math.min(b,b2),Math.abs(a2-a),Math.abs(b2-b));x.clip();x.globalAlpha*=k;
 x.beginPath();x.arc(X(p),Y(p),q*c,0,TAU);x.fillStyle='rgba(255,255,255,.07)';x.fill();for(const[s,w]of[['rgba(30,18,46,.55)',.085],['#fff',.04]]){x.strokeStyle=s;x.lineWidth=w*c;x.stroke()}x.restore()}
// хвиля дійшла: найближчий сердиться, підстрибує й над ним знак оклику
function look(u){if(!u||u.st!=='up')return;u.mood='angry';u.moodT=1500;fx.bubble('!',u,{ms:900});if(!calm())for(const d of[0,260]){T.tw(u,{z:.26},110,E.out,d);T.tw(u,{z:0},130,E.in,d+110)}}
const wave=()=>Po.t-(P.id===2?500:250);
// хто зараз вистрілить: промінь від найближчого до тебе. Ближчому, якому заважає стіна, сірий промінь до каменя
const rest=(x,k)=>{const h=P.hero,u=P.u[P.first],L=P.L,s=P.st;if(P.walls.length){const d=D(at(u),at(h));L.u.forEach((q,i)=>{if(!s.live[i]||!R.archer(q)||D(s.pos[i],s.hero)>=d)return;const b=R.block(L,s,s.pos[i],s.hero,[i]);if(!b||!b.w)return;const w=G.wallHit(s.pos[i],s.hero,b.w);beam(x,s.pos[i],w,'#cfc6dc',.8*k,{wall:1,w:.8});Po.x=(Po.x||[]);Po.x.push([X(w),Y(w)])})}
 beam(x,at(u),at(h),Art.H(u.c).l,k)};
function under(x){if(aid()&&!P.busy&&!P.over&&!P.dead&&!P.mode&&!Scr.sheet&&!Scr.wipe&&P.sel<0&&!P.down&&P.first>=0){const k=clamp((P.idle-250)/350,0,1);if(k>0)rest(x,k)}
 if(!on())return;const h=P.hero,I=Po.ice;
 if(free()&&P.sel<0&&!P.down){const k=P.dead?0:clamp((Math.min(Po.t,P.log.length?P.idle-250:1e9)-(P.id===2?1350:P.id===3?1100:250))/350,0,1);if((P.id===2||P.id===3)&&P.first>=0&&!P.dead)near(x,at(h),D(at(P.u[P.first]),at(h)),wave());if(P.id===1){if(I&&I.k===3&&I.ar)beam(x,at(P.u[SHOT]),at(h),Art.H(P.u[SHOT].c).l,.55)}
  else if(k>0&&P.first>=0)rest(x,k)}
 if(P.busy&&Po.near&&P.log.length){const q=Po.near,z=T.now-q.t;near(x,q.p,q.r,z)}
 if(P.busy&&Po.miss&&P.log.length){const m=Po.miss,z=T.now-m.t,k=clamp(z/160,0,1)*clamp((1700-z)/300,0,1),a=P.u[m.a],b=P.u[m.m];if(k>0&&a&&b){beam(x,at(a),at(b),Art.H(a.c).l,k*.9);const c=V.c*Po.big;x.save();x.globalAlpha=k;for(const[w,zc]of[[8,INK],[4,'#fff']]){x.strokeStyle=zc;x.lineWidth=w;x.beginPath();x.arc(X(at(b)),Y(at(b))-c*.06,c*.6,0,TAU);x.stroke()}x.restore()}}
 if(Po.win&&P.id<=3)recap(x);
 // після обміну: де ти стояв, там мішень
 if(P.busy&&P.last&&P.last[0]&&P.last[0].t==='swap'&&!P.trail.length&&P.log.length)target(x,P.last[0].to,1)}
// виграв, а чому? На перших трьох рівнях поле ще раз поволі малює, хто в кого влучив: стріла за стрілою, лежать лише шоломи
function recap(x){const L=P.L,ev=(P.last||[]).filter(e=>e.t==='shot'&&!e.wall),sw=(P.last||[]).find(e=>e.t==='swap');if(!ev.length||!sw)return;const c=V.c*Po.big,z=calm()?9e9:Po.win.t-250,k0=clamp(z/250,0,1),pos=i=>{const m=P.log[P.log.length-1];return i===m?sw.to:[L.u[i].x,L.u[i].y]},hit={};x.save();x.globalAlpha*=k0;target(x,sw.to,.55);x.restore();
 ev.forEach((e,j)=>{const k=clamp((z-j*750)/350,0,1);if(k<=0)return;beam(x,pos(e.a),pos(e.v),Art.H(L.u[e.a].c).l,k,{w:1.15});if(k>=1||z>j*750+300)hit[e.v]=j+1});
 for(const e of ev)for(const i of[e.a,e.v]){const p=pos(i);if(hit['d'+i])continue;hit['d'+i]=1;x.save();x.globalAlpha*=k0*(hit[i]?.95:.6);x.translate(X(p),Y(p)+c*(hit[i]?.12:-.1));if(hit[i])x.rotate(-.5);x.scale(c,c);Art.blit(x,Art.helm(L.u[i].k||'',L.u[i].c));x.restore();if(hit[i])cross(x,[X(p)+c*.3,Y(p)-c*.2],Po.big*.8,'#ff4f6d')}}
{const u=G.Druh.under;G.Druh.under=function(x){u(x);under(x)}}
// ---- поверх бійців ----
// ті, хто лишиться: кільце кожному, а однакових зв'язує стрічка їхнього кольору
function stay(x,us,k,red){const c=V.c,lw=Math.max(1,c/62),gs=groups(us);x.save();x.globalAlpha*=k;x.lineCap='round';for(const g of gs){const col=Art.H(g[0].c),q=g.slice(),ch=[q.shift()];while(q.length){let b=0,m=1e9;q.forEach((u,i)=>{const d=D(at(u),at(ch[ch.length-1]));if(d<m){m=d;b=i}});ch.push(q.splice(b,1)[0])}
  for(let i=1;i<ch.length;i++){const a=at(ch[i-1]),b=at(ch[i]),l=Math.hypot(X(b)-X(a),Y(b)-Y(a))||1,s=c*.5,dx=(X(b)-X(a))/l,dy=(Y(b)-Y(a))/l,wob=calm()?0:Math.sin(C.now*.006)*c*.05,sag=c*.16+wob;if(l<c*1.02)continue;for(const[z,w]of[[INK,13],[col.c,8],[col.l,3]]){x.strokeStyle=z;x.lineWidth=w*lw;x.beginPath();x.moveTo(X(a)+dx*s,Y(a)+dy*s+c*.12);x.quadraticCurveTo((X(a)+X(b))/2,(Y(a)+Y(b))/2+c*.12+sag,X(b)-dx*s,Y(b)-dy*s+c*.12);x.stroke()}}
  for(const u of g){const r=c*.56*(1+(calm()?0:Math.sin(C.now*.008)*.05));for(const[z,w]of[[INK,8],[red?'#ff4f6d':'#fff',4.5]]){x.strokeStyle=z;x.lineWidth=w*lw;x.beginPath();x.arc(V.X(u.x,u.y),V.Y(u.x,u.y)-c*.06,r,0,TAU);x.stroke()}}}x.restore()}
// повільний повтор: стріла летить удруге, а тоді видно, чому далі тиша
const WAIT=1300,SLOW=4300;
function man(x,i,p,k,o={}){x.save();x.globalAlpha*=k;G.drawUnit(x,{...P.u[i],x:p[0],y:p[1],z:0,rot:0,sx:1,sy:1,a:1,tu:0,tl:0,st:'up',mood:o.mood||'',moodT:9e9,helm:null,red:0,rec:0,bow:o.bow===undefined?1:o.bow,pull:o.pull||0,...(o.to?{aim:Math.atan2(Y(o.to)-Y(p),X(o.to)-X(p)),lx:0,ly:0}:{})});x.restore()}
function mute(x,p,k,col){const c=V.c*Po.big,r=c*.38*E.back(clamp(k,0,1));if(r<=0)return;x.save();x.translate(X(p)+(X(p)>V.ox+V.fw/2?-1:1)*c*.52,Y(p)-c*.5);x.scale(r,r);x.beginPath();x.arc(0,0,1,0,TAU);x.fillStyle='#fff6df';x.fill();x.lineWidth=.42;x.strokeStyle=INK;x.stroke();x.save();x.translate(-.42,.02);x.scale(1.75,1.75);Art.bow(x,0,0,col,false);x.restore();x.lineWidth=.24;x.strokeStyle='#ff4d5e';x.beginPath();x.arc(0,0,1,0,TAU);x.moveTo(-.68,-.68);x.lineTo(.68,.68);x.stroke();x.restore()}
// такого кольору більше нема
function none(x,p,k,col){const c=V.c*Po.big,r=c*.44*E.back(clamp(k,0,1));if(r<=0)return;const up=Y(p)-c*1.5<V.oy-c*.4,sx=X(p)>V.ox+V.fw/2?-1:1;x.save();x.translate(X(p)+(up?sx*c*1.05:0),Y(p)-(up?c*.1:c*.98));x.scale(r,r);x.beginPath();x.arc(0,0,1,0,TAU);x.fillStyle='#fff6df';x.fill();x.lineWidth=.2;x.strokeStyle=INK;x.stroke();x.save();x.translate(0,.5);x.scale(1.5,1.5);Art.blit(x,Art.helm('',col));x.restore();x.lineCap='round';for(const[z,w]of[[INK,.46],['#ff4d5e',.26]]){x.strokeStyle=z;x.lineWidth=w;x.beginPath();x.moveTo(-.62,-.62);x.lineTo(.62,.62);x.stroke()}x.restore()}
function replay(x,q,z){const c=V.c,k=clamp(z/250,0,1)*clamp((SLOW-z)/250,0,1),L=P.L.u,cl=L[q.a].c,H=Art.H(cl),fly=clamp((z-500)/1100,0,1),hit=z>1600,ax=P.u[q.a].st==='up'&&D(at(P.u[q.a]),q.p)<.3,e=[q.p[0]+(q.q[0]-q.p[0])*fly,q.p[1]+(q.q[1]-q.p[1])*fly];
 if(!ax)man(x,q.a,q.p,k,{to:q.q,pull:z<500?1:0,mood:hit&&q.end==='own'?'sorry':'angry'});if(q.v!==undefined){if(!hit)man(x,q.v,q.q,k,{mood:'wide',bow:0});else{x.save();x.globalAlpha*=k;x.translate(X(q.q),Y(q.q)+c*.1);x.rotate(-.5);x.scale(c*Po.big,c*Po.big);Art.blit(x,Art.helm('',L[q.v].c));x.restore()}}
 // стріла тягне за собою слід
 if(z>500){const l=Math.hypot(X(e)-X(q.p),Y(e)-Y(q.p)),ux=(X(q.q)-X(q.p))/(Math.hypot(X(q.q)-X(q.p),Y(q.q)-Y(q.p))||1),uy=(Y(q.q)-Y(q.p))/(Math.hypot(X(q.q)-X(q.p),Y(q.q)-Y(q.p))||1),s=c*.5,m=Math.max(s,l-(hit?c*.45:0));x.save();x.globalAlpha*=k;x.lineCap='round';for(const[zc,w]of[[INK,.17],[H.l,.09]]){x.strokeStyle=zc;x.lineWidth=w*c;x.beginPath();x.moveTo(X(q.p)+ux*s,Y(q.p)+uy*s);x.lineTo(X(q.p)+ux*m,Y(q.p)+uy*m);x.stroke()}x.translate(X(q.p)+ux*m,Y(q.p)+uy*m);x.rotate(Math.atan2(uy,ux));x.beginPath();x.moveTo(c*.16,0);x.lineTo(-c*.16,-c*.15);x.lineTo(-c*.16,c*.15);x.closePath();x.lineJoin='round';x.lineWidth=c*.08;x.strokeStyle=INK;x.stroke();x.fillStyle=H.l;x.fill();x.restore()}
 if(!hit)return;const t=clamp((z-1750)/300,0,1),two=Art.H(L[q.v===undefined?q.a:q.v].c);x.save();x.globalAlpha*=k;
 // свій збив свого: обидва одного кольору, і лук опущено
 if(q.end==='own'){for(const p of[q.p,q.q]){for(const[zc,w]of[[INK,.14],[two.c,.09]]){x.strokeStyle=zc;x.lineWidth=w*c;x.beginPath();x.arc(X(p),Y(p)-c*.06,c*.6*Po.big*t,0,TAU);x.stroke()}}mute(x,q.p,clamp((z-2050)/250,0,1),cl)}
 // мстити нікому: коло шукає такий самий колір по всьому полю й нікого не знаходить
 else if(q.end==='calm'){if(!calm())for(let j=0;j<2;j++){const g=((z-1700)/1300+j*.5)%1;if(z-1700+j*650<650)continue;x.globalAlpha=k*(1-g)*.8;x.strokeStyle=two.l;x.lineWidth=c*.08;x.beginPath();x.arc(X(q.q),Y(q.q),g*c*4.5,0,TAU);x.stroke()}x.globalAlpha=k;none(x,q.q,t,L[q.v].c)}
 else{cross(x,[X(q.q),Y(q.q)],1.4*t,'#ff4f6d')}x.restore()}
function rope(x){const r=Po.rope;if(!r||!P.busy)return;const z=T.now-r.t,k=clamp(z/140,0,1)*clamp((900-z)/250,0,1),a=P.u[r.v],b=P.u[r.i];if(k<=0||!a||!b||b.st!=='up')return;const c=V.c,lw=Math.max(1,c/62),H=Art.H(b.c),p=at(a),q=at(b),l=Math.hypot(X(q)-X(p),Y(q)-Y(p))||1,s=c*.42*Po.big;if(l<s*2)return;const dx=(X(q)-X(p))/l,dy=(Y(q)-Y(p))/l;x.save();x.globalAlpha*=k;x.lineCap='round';for(const[zc,w]of[[INK,13],[H.c,8],[H.l,3]]){x.strokeStyle=zc;x.lineWidth=w*lw;x.beginPath();x.moveTo(X(p)+dx*s,Y(p)+dy*s);x.lineTo(X(q)-dx*s,Y(q)-dy*s);x.stroke()}x.restore()}
function badge(x,a,b,ok,k){const r=V.c*.27*E.back(clamp(k,0,1));if(r<=0)return;x.save();x.translate(a,b);x.fillStyle=ok==='lose'?'#e8395c':ok==='more'?'#ffd23e':'#2fae6b';x.strokeStyle=INK;x.lineWidth=V.c*.07;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();x.fill();if(ok==='more'){x.save();x.clip();x.translate(0,r*.62);x.scale(r*1.75,r*1.75);Art.blit(x,Art.hero(0));Art.face(x,0,0,'joy',false);x.restore()}else U.icon(x,ok==='lose'?'close':'check',0,0,r*.55);x.restore()}
// кільце, що наповнюється, поки тримаєш
function gauge(x,u,k){const c=V.c,a=V.X(u.x,u.y),b=V.Y(u.x,u.y)-c*.06,r=c*.62*Po.big;k=clamp(k,0,1);x.save();x.lineCap='round';x.strokeStyle='rgba(30,18,46,.75)';x.lineWidth=c*.17;x.beginPath();x.arc(a,b,r,0,TAU);x.stroke();if(k>0){x.strokeStyle='#ffd23e';x.lineWidth=c*.1;x.beginPath();if(k>=1)x.arc(a,b,r,0,TAU);else x.arc(a,b,r,-Math.PI/2,-Math.PI/2+TAU*k);x.stroke()}x.restore()}
// рука, що тримає: біля неї годинник, і він наповнюється
const free4=u=>{const c=V.c,q=Math.min(1.2,Po.big),a=V.X(u.x,u.y),b=V.Y(u.x,u.y),B=P.sel===u.i&&P.bub;let m=1e9,o=null;for(const[i,j]of u.x>4.4?[[-.95,.2],[1.12,.2],[-.95,-.95],[.95,-.95],[-.95,1.05],[.95,1.05]]:[[1.12,.2],[-.95,.2],[.95,-.95],[-.95,-.95],[.95,1.05],[-.95,1.05]]){const e=a+i*c*q,f=b+j*c*q;let n=e<c*.42||e>(V.land?V.ox+V.fw:V.w)-c*.42?9:0;if(f<V.oy-c*.3||f>V.oy+V.fh+c*.2)n+=4;if(B)n+=Math.max(0,1.02-Math.hypot(a+B[0]*c-e,b+B[1]*c-f)/c)*9;for(const w of P.u)if(w!==u&&w.st==='up')n+=Math.max(0,.7-Math.hypot(V.X(w.x,w.y)-e,V.Y(w.x,w.y)-f)/c);if(n<m-.01){m=n;o=[e,f]}}return o};Po.clockAt=free4;
function clock(x,u,k,a=1){if(k>=1&&P.sel===u.i)return;const c=V.c*Math.min(1.2,Po.big),[p,y]=free4(u),r=c*.3;k=clamp(k,0,1);x.save();x.globalAlpha*=a;x.translate(p,y);x.fillStyle=INK;x.beginPath();x.arc(0,0,r*1.28,0,TAU);x.rect(-r*.22,-r*1.62,r*.44,r*.5);x.fill();x.fillStyle='#fff3dc';x.beginPath();x.arc(0,0,r,0,TAU);x.fill();if(k>0){x.fillStyle='#ffb02e';x.beginPath();x.moveTo(0,0);x.arc(0,0,r*.86,-Math.PI/2,-Math.PI/2+TAU*Math.min(.9999,k));x.closePath();x.fill()}x.strokeStyle=INK;x.lineWidth=r*.17;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(Math.sin(TAU*k)*r*.66,-Math.cos(TAU*k)*r*.66);x.stroke();x.restore()}
// одне слово на весь рівень: під полем, на ноутбуці збоку
function word(x){const u=V.u,s=1+(calm()?0:Math.sin(C.now*.006)*.045),cx=V.land?V.px+V.pw/2:V.w/2,y=V.land?V.h-V.sa.b-(P.id===HOLD?60:112)*u:V.footY;x.save();x.translate(cx,y);x.scale(s,s);U.text(x,G.PW('pochatok.trymay'),0,0,34,{w:900,c:'#ffd23e',st:INK,sw:.26,max:V.land?V.pw:V.w-150*u});x.restore()}
// нагадуємо тримати: на 5-му, а далі лише після програшу від швидкого дотику
const nag=()=>P.id>HOLD&&P.id<=SAY&&!P.log.length&&!P.busy&&!P.over&&!Po.fail&&!Scr.sheet&&(P.id===HOLD+1&&!Po.held||Po.lost>0&&Po.hasty);
let pk=null,po='';
// тримаєш: що лишиться і, поки рано вгадувати самому, чим скінчиться
function ahead(x){const c=V.c;if(!(P.sel>=0&&P.prev&&P.soon&&!P.busy&&P.id<=ROPE))return;if(pk!==P.prev){pk=P.prev;po=fate(P.moveFor(P.sel))}const k=clamp((P.held-full())/260,0,1);if(k<=0)return;
 const spot=i=>i===P.sel?{...P.u[i],x:P.hero.x,y:P.hero.y}:P.u[i],left=P.u.map((u,i)=>i).filter(i=>P.soon[i]>=0&&P.u[i].st==='up').map(spot);
 if(po==='lose'&&(P.L.taps||9)-P.st.taps<2)stay(x,left,k,1);
 // хід виграє, і хто лишиться сам, той не ворог: над ним серце, бо він іде до тебе. На інших ходах серця нема, щоб не хвалило поганий хід
 if(P.id>=TICK&&po==='win')for(const e of P.prev)if(e.t==='join')for(const i of e.ids){const u=spot(i);pal(x,u,k)}
 if(sign(po)&&po&&P.bub){const u=P.u[P.sel];badge(x,clamp(V.X(u.x,u.y)+(P.bub[0]+.36)*c,c*.36,V.w-c*.36),V.Y(u.x,u.y)+(P.bub[1]+.34)*c,po,k)}}
function pal(x,u,k){const c=V.c,r=c*.2*E.back(clamp(k,0,1)),b=calm()?0:Math.abs(Math.sin(C.now*.006))*c*.06;if(r<=0)return;x.save();x.translate(V.X(u.x,u.y),V.Y(u.x,u.y)-c*.74-b);G.heart(x,r);x.restore()}
function top(x){if(!on()){if(!aid())return;if(Po.x){for(const p of Po.x)cross(x,p,1);Po.x=null}if(!Scr.sheet&&!P.over)ahead(x);return}const c=V.c;if(Po.x){for(const p of Po.x)cross(x,p,1);Po.x=null}
 rope(x);ahead(x);
 if(Po.fail){const z=Po.fail.t-WAIT,run=Po.last&&z>0&&z<SLOW;stay(x,P.u.filter(u=>u.st==='up'),clamp((Po.fail.t-60)/240,0,1)*(run?1-.72*clamp(z/250,0,1)*clamp((SLOW-z)/250,0,1):1),1);if(run)replay(x,Po.last,z)}
 const d=Po.demo,hd=Po.hand;
 if(P.sel>=0&&(P.id===HOLD&&!P.log.length&&(d||P.down||Po.latch)||P.down&&nag())){const u=P.u[P.sel];gauge(x,u,P.held/full());clock(x,u,P.held/full())}
 if(P.id===HOLD&&!P.log.length&&!P.busy&&!Po.fail&&!Scr.sheet&&(Po.quick||Po.t>900||P.down||d||Po.latch)&&!(P.sel>=0&&P.held>=full()+150)||nag()&&(Po.t>700||P.down)&&!(P.sel>=0&&P.held>=full()+150))word(x);
 if(d&&d.on<2){const u=P.u[d.i],z=d.on?1:clamp(d.t/500,0,1);x.save();x.globalAlpha=clamp(d.t/250,0,1);U.hand(x,V.X(u.x,u.y)+4,V.Y(u.x,u.y)+c*(.16+(1-z)*.7+(d.on?0:.12)),c*1.15,d.on?-1:0);x.restore()}
 else if(hd&&!P.busy&&!P.down&&!P.over){const u=P.u[hd.i];if(u&&u.st==='up'&&P.id>=HOLD){const q=hd.t%2600,dn=q>500&&q<2100;x.save();x.globalAlpha=clamp(hd.t/220,0,1);if(dn)gauge(x,u,(q-500)/1300);clock(x,u,dn?(q-500)/1300:0);U.hand(x,V.X(u.x,u.y)+4,V.Y(u.x,u.y)+c*(dn?.16:.34),c*1.05,dn?-1:0);x.restore()}else if(u&&u.st==='up'){const z=(hd.t%1300)/1300,dn=z>.45&&z<.68,px=V.X(u.x,u.y),py=V.Y(u.x,u.y);x.save();x.globalAlpha=clamp(hd.t/220,0,1);if(dn){const e=(z-.45)/.23;x.strokeStyle='#fff';x.lineWidth=4;x.globalAlpha*=1-e*.7;x.beginPath();x.arc(px,py,c*(.35+e*.5),0,TAU);x.stroke();x.globalAlpha=1}U.hand(x,px+4,py+c*(dn?.16:.34),c*1.05,dn?-1:0);x.restore()}}}
{const f=G.drawField;G.drawField=function(x){Po.x=null;f(x);top(x)}}

// скільки ходів лишилось: стільки блазнів угорі. Походив, і один зник
const moves=(x,cx,y)=>pips(x,cx,y,P.L.taps,clamp(P.L.taps-P.st.taps,0,P.L.taps),1e9);
function pips(x,cx,y,n,left,mx){const u=V.u,s=30*u,w=Math.min(40*u,(mx-36*u)/Math.max(1,n-1));for(let i=0;i<n;i++){const live=i<left,a=cx+(i-(n-1)/2)*w;x.save();x.translate(a,y);x.fillStyle=live?'#fff3dc':'rgba(255,243,220,.16)';x.strokeStyle=live?INK:'rgba(30,18,46,.5)';x.lineWidth=2.5*u;x.beginPath();x.arc(0,0,17*u,0,TAU);x.fill();x.stroke();x.beginPath();x.arc(0,0,16*u,0,TAU);x.rect(-17*u,-26*u,34*u,27*u);x.clip();if(!live)x.globalAlpha*=.22;x.translate(0,14*u);x.scale(s*1.25,s*1.25);Art.blit(x,Art.hero(0));Art.face(x,0,0,live?'joy':'sad',false);x.restore()}}
// ---- рамка екрана: на перших рівнях лише номер і лампа, далі звична ----
Po.hud=function(x){if(!bare())return false;const u=V.u;Scr.rects={};Scr.trickAt=null;if(V.land)Scr.gap=null;
 if(P.id===1){const l=V.land?V.px:G.Menu.edge()+6*u,r=V.px+V.pw;U.text(x,G.T&&G.T.add?G.T('nazva'):'Підстава',V.land?V.px+V.pw/2:Math.max(V.w/2,l+(r-l)/2),V.land?V.headY+16*u:V.headY+4*u,V.land?26:30,{w:900,c:'#ffd23e',st:INK,sw:.24,max:V.land?V.pw:Math.min(r-l,2*(r-Math.max(V.w/2,l+(r-l)/2)))})}
 else U.text(x,G.T&&G.T.add?G.T('screens.riven',{id:P.id}):'Рівень '+P.id,V.land?V.px+V.pw/2:V.px+V.pw-2,V.headY,17,{al:V.land?'center':'right',w:800,st:'rgba(20,12,40,.6)',sw:.2});
 if(P.id>1)moves(x,V.land?V.px+V.pw/2:V.w/2,V.headY+(V.land?46*u:0));
 if(P.id>=5&&!P.over&&!Po.fail){const b=46*u,e=V.px+V.pw-b/2-2,f=V.land?V.h-V.sa.b-14-b/2:V.footY;if(P.log.length)U.btn(x,'undo',V.px+b/2+2,f,b,b,{icon:'back',kind:'ghost',r:b/2,dis:P.busy,f:Scr.undo});U.btn(x,'hint',e,f,b,b,{icon:'bulb',kind:P.busy?'ghost':'gold',r:b/2,dis:P.busy,pulse:P.losses>=2&&!P.busy&&P.hint<0,f:Scr.hint})}
 return true};
function buttons(x){if(!on()||Scr.sheet||Scr.wipe)return;const w=Po.win,f=Po.fail;if(!w&&!f)return;const q=G.Menu.gold(0),go=w?next:again,k=clamp(((w||f).t-(w?0:350))/200,0,1);if(k<=0)return;U.hit('pochall',0,V.headY+30*V.u,V.w,V.h,(w||f).t>500?go:()=>{},{quiet:1,exact:1});{const H=U.hits(),i=H.findIndex(h=>h.id==='dim'||h.id==='pause');if(i>=0)H.splice(i,0,H.pop())}x.save();x.globalAlpha=k;const bw=V.land?Math.min(q.w,V.pw):q.w*.78,cx=V.land?V.px+V.pw/2:q.x;U.btn(x,'poch',cx,q.y,bw,q.h,{icon:w?'play':'again',label:G.PW(w?'pochatok.dali':'pochatok.shche-raz'),kind:'gold',fs:19,pulse:1,f:go});x.restore()}
{const d=Scr.draw;Scr.draw=function(x,dt){const z=Po.fail&&!P.over&&on();if(z)P.over='lose';try{d(x,dt)}finally{if(z)P.over=null}buttons(x)}}
})(globalThis.PID=globalThis.PID||{});

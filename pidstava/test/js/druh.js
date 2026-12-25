// Друг на рівні: кого береш із собою, його кнопка біля поля, хід фокусом і картинка, що пояснює фокус без слів.
// Правила фокусів у rules.js (розділ ДРУГ), назви й пороги в gurt.js. Тут лише вибір, показ і дотики.
(function(G){
'use strict';
const{V,E,A,R,U,P,S,Art,fx,clamp,lerp,Scr}=G,T=G.clock,C=G.ui,Gu=G.Gurt,TAU=Math.PI*2,INK=Art.INK,rr=Art.rr,TEAL='#19b5a5';
const calm=()=>S.d.set.calm;
// off: перевіркам, які грають без друга; ask: чекаємо на вибір; m: режим «кого торкнути»; hint: хід, який радить лампа; vis: друг вибіг на поле; at: де його кнопка
const Dr={ask:false,m:null,hint:null,doubt:null,vis:null,at:null,save:false,cart:false};

// ---- збереження: S.d.druh={k кого брали востаннє, a рівень, на якому востаннє з кимось знайомили, m{ключ:{p,c}} господарі будівель, g{l,d} хто зараз на полі} ----
const isId=k=>typeof k==='string'&&!!Gu.by(k),blank=()=>({k:'',m:{},g:null});
const load=S.load;S.load=function(){load();const d=blank();try{const q=JSON.parse(localStorage.getItem('pidstava-1')).druh;if(q&&typeof q==='object'){if(isId(q.k))d.k=q.k;for(const k in q.m||{}){const z=q.m[k];if(isId(k)&&z&&Number.isInteger(z.p)&&z.p>=0&&z.p<1000&&Number.isInteger(z.c)&&z.c>=0&&z.c<5)d.m[k]={p:z.p,c:z.c}}if(q.g&&Number.isInteger(q.g.l)&&isId(q.g.d))d.g={l:q.g.l,d:q.g.d};if(Number.isInteger(q.n)&&q.n>=0)d.n=q.n;if(Number.isInteger(q.a)&&q.a>0)d.a=q.a}}catch(e){}if(d.n===undefined)d.n=S.d.band.length;S.d.druh=d;return S.d};
const wipe=S.wipe;S.wipe=function(){wipe();S.d.druh=blank()};
const my=()=>S.d.druh||(S.d.druh=blank());
// S.d.druh.n: скільки людей було, коли востаннє вибирали друга. «Відкрилась» кажемо лише про будівлю, що стала після того, бо саме її щойно показало село;
// у старому збереженні з людьми, але без друзів, просто знайомимо з ними по одному, від першого
const total=()=>G.Selo&&G.Selo.count?G.Selo.count():S.d.band.length;
// хто вже може піти: [{...рядок таблиці, p, c}]. Господаря запам'ятовуємо, щоб він не мінявся
const list=()=>{const d=my(),B=S.d.band;return Gu.open(total()).map(b=>{const q=d.m[b.id]||(d.m[b.id]=(({p,c})=>({p,c}))(Gu.keeper(b.id,B)||B[B.length-1]||{p:2,c:0}));return{...b,p:q.p,c:q.c}})};
const seen=k=>S.d.seen[k],mark=k=>{if(!seen(k)){S.d.seen[k]=1;S.save()}};
Dr.list=list;
// ---- рівень ----
const bare=L=>({...L,dr:undefined,u:L.u.filter(u=>!u.sp)});
const quit=()=>{Dr.m=null;if(P.ribbon&&P.ribbon.k==='dm')P.ribbon=null};
// чи є тут кого торкнути цим фокусом: фарбі й коханню треба двоє сусідів, і не на кожному рівні вони є
const able=(L,id)=>{const A=R.arm(L,id);return R.friends(A,R.init(A)).length>0},can=id=>!Dr.able||Dr.able[id]!==false;
// аркуш сам відкривається лише заради нового друга. Щойно збудований іде одразу, а з рештою зі старого збереження знайомимо не частіше, ніж раз на три рівні.
// Знайомимо там, де фокус можна зробити
const fresh=(q,id)=>{const d=my(),w=q.filter(b=>!seen('d_'+b.id)&&can(b.id));return w.filter(b=>b.need>d.n).pop()||(!d.k||!d.a||Math.abs(id-d.a)>=3?w[0]:null)||null};
// хто йде без запитань: той, кого вибрали востаннє, а коли йому тут нема що робити, останній зі знайомих, хто може
const pal0=q=>{const d=my(),w=q.filter(b=>seen('d_'+b.id)&&can(b.id));return w.some(b=>b.id===d.k)?d.k:w.length?w[w.length-1].id:''};
const start=P.start;P.start=function(L,id,saved){quit();Dr.hint=Dr.vis=Dr.to=null;Dr.ask=Dr.cart=false;Dr.nod=null;Dr.job=null;Dr.bye=false;L=bare(L);
 Dr.able={};if(id<9000&&!G.School.on&&!Dr.off){const d=my(),q=list();for(const b of q)Dr.able[b.id]=able(L,b.id);
  // рівні, що вчать свистка чи обміну (L.must), блазень проходить сам: з другом їх можна виграти й без нового фокуса
  if(saved&&d.g&&d.g.l===id)L=R.arm(L,d.g.d);else if(L.must){d.g=null;Dr.bye=!saved&&q.length>0&&!S.d.done[id]}else if(q.length&&!(saved&&saved.t.length)){if(fresh(q,id))Dr.ask=true;else{const k=pal0(q);if(k)L=R.arm(L,k);d.g=k?{l:id,d:k}:null;d.n=total()}if(Dr.ask)d.g=null}}
 start(L,id,saved)};
const back=P.back;P.back=function(n){quit();Dr.hint=Dr.vis=Dr.to=null;Dr.cart=false;const r=back(n);if(P.last&&P.last[0].t!=='swap')P.last=null;return r};
const useTrick=P.useTrick;P.useTrick=function(){quit();Dr.hint=null;useTrick()};
const play=P.play;P.play=function(m){quit();Dr.hint=null;play(m);if(P.last&&P.last[0].t!=='swap')P.last=null};
// до першого ходу друга можна змінити: кнопка з його обличчям у вільному кутку поля
const free=()=>Scr.at==='play'&&!G.School.on&&!Dr.off&&!Scr.sheet&&!Scr.wipe&&!P.busy&&!P.over&&!P.log.length&&!Dr.m&&!P.mode&&!Dr.ask&&!P.L.must&&P.id<9000&&list().length>1;
Dr.open=of=>{const d=my(),q=list();Scr.title=null;P.ribbon=null;Scr.open({k:'druh',sel:P.L.dr||(q.some(b=>b.id===d.k)?d.k:q[0].id),nw:'',of:of?1:0,at:C.now})};
// місце кнопки «інший друг»: там, де після першого ходу стане «назад»
const spot=()=>Scr.undoAt;
Dr.slot=()=>Scr.at==='play'&&!!P.st&&!P.log.length&&!P.over&&!G.School.on&&!Dr.off&&!P.L.must&&P.id<9000&&list().length>1;
// кому цей рівень до смаку: з ним є фокус і один хід, що виграють, хоча самому треба більше. Рахуємо потроху, показуємо одного
function*suit(){const L0=bare(P.L),r=[];let n=0;if((L0.min||0)>1)for(const b of list()){const L=R.arm(L0,b.id),s=R.init(L);let ok=false;for(const m of R.friends(L,s)){const z=R.friend(L,s,m)[0];if(z.over==='win'){ok=true;break}for(const x of R.legal(L,z)){if(++n%20===0)yield;if(R.tap(L,z,x)[0].over==='win'){ok=true;break}}if(ok)break}if(ok)r.push(b.id)}const o=r.filter(k=>k!==my().k),q=o.length?o:r;return q.length?q[P.id%q.length]:''}
// чи можна радити фокус: з кожною ціллю питаємо розв'язувач, чи виграти рівень і після нього. good: null ще рахуємо, false нічого радити, інакше хід, після якого виграти можна
function*safe(L,s){for(const m of R.friends(L,s)){const z=R.friend(L,s,m)[0];if(z.over==='win')return m;if(z.over)continue;if(yield*G.Solver.find(L,z))return m}return false}
let gs=null,gj=null;Dr.good=null;
function judge(){if(gs!==P.st){gs=P.st;gj=null;Dr.good=null}if(Dr.good!==null||!Dr.has()||P.busy||Scr.wipe||G.Solver.busy()||!Dr.m&&seen('du')&&seen('du_'+P.L.dr))return;if(!gj)gj=safe(P.level(),P.st);const t=G.time();do{const r=gj.next();if(r.done){Dr.good=r.value||false;gj=null;return}}while(G.time()-t<3)}
// рівень закрив саме фокус: останній стан, з якого ще можна було виграти, стоїть просто перед ним. Кажемо про це там, де гра пояснює програш
function blame(){const k=Scr.rescueAt,h=P.hist[k],s=Scr.sheet&&Scr.sheet.k==='lose'?Scr.sheet:null,rb=P.ribbon&&P.ribbon.k==='why'?P.ribbon:null;if(!(k>=0)||!h||!s&&!rb||!isF(P.log[k])||!G.Solver.get(P.level(),{...h,over:null}))return;const b=Gu.by(P.log[k][0]),t=G.T('druh.zavadyv-fokus-sprobui-inakshe',{fok:b.fok});if(s&&!s.fr)s.why=t;if(rb&&!(s&&s.fr))rb.s=t}
function take(id,keep){const d=my();mark('d_'+id);if(!keep)d.k=id;d.g={l:P.id,d:id};P.L=R.arm(bare(P.L),id);P.u=P.u.slice(0,P.L.u.filter(u=>!u.sp).length);P.L.u.forEach((q,i)=>{if(q.sp){const u=P.mk(q,i);u.st='gone';P.u.push(u)}});P.st=R.init(P.L);P.hist=[P.st];d.n=total();if(Dr.ask)d.a=P.id;Dr.ask=false;Dr.in=C.now;P.save();S.save();G.Solver.ask(P.level(),P.st);A.join(1)}
Dr.take=take;
Dr.who=()=>P.L&&P.L.dr&&!G.School.on?list().find(q=>q.id===P.L.dr)||null:null;
Dr.on=()=>!!(P.L&&P.L.dr&&P.st&&!G.School.on);
Dr.has=()=>Dr.on()&&P.st.dr&&!P.over;
const moves=()=>R.friends(P.level(),P.st);
// передумали: сказати вголос, бо тихе скасування ніхто не помічає. Фокус лишається
const cancel1=()=>{quit();A.slide();bub(G.T('druh.fokus-skasovano'),'friend',1300)};
// ---- режим «кого торкнути» ----
Dr.use=function(){if(P.busy||P.over||!P.st.dr)return;if(Dr.m){cancel1();return}const q=moves(),b=Gu.by(P.L.dr);if(!q.length){bub(G.T('druh.zaraz-nikomu'),'friend');A.nobody();return}P.mode=null;P.hint=-1;P.hintM=null;Scr.title=null;Dr.m={b,q,a:-1,sel:null,first:!seen('du_'+b.id)};mark('du_'+b.id);mark('du');A.touch();P.u.forEach(u=>{if(aims().some(t=>t.i===u.i))hopu(u)})};
const hopu=u=>{if(calm())return;T.tw(u,{z:.14},90,E.out);T.tw(u,{z:0},110,E.in,90)};
// куди зараз можна торкнути: [{x,y,i,mv}]
function aims(){const m=Dr.m;if(!m)return[];if(m.b.pick==='cell')return m.q.map(q=>({x:q[1],y:q[2],i:-1,mv:q}));if(m.b.pick==='one')return m.q.map(q=>({x:P.u[q[1]].x,y:P.u[q[1]].y,i:q[1],mv:q}));
 const ids=m.a<0?[...new Set(m.q.flatMap(q=>[q[1],q[2]]))]:m.q.filter(q=>q[1]===m.a||q[2]===m.a).map(q=>q[1]===m.a?q[2]:q[1]);return ids.map(i=>({x:P.u[i].x,y:P.u[i].y,i,mv:m.a<0?null:m.q.find(q=>q[1]===m.a&&q[2]===i||q[2]===m.a&&q[1]===i)}))}
Dr.aims=aims;
const near=(px,py)=>{let b=null,bd=Math.max(34,V.c*.64);for(const t of aims()){const d=Math.hypot(V.X(t.x,t.y)-px,V.Y(t.x,t.y)-(t.i<0?0:V.c*.1)-py);if(d<bd){bd=d;b=t}}return b};
const press=P.press;P.press=function(px,py){if(Dr.ask)return;if(!Dr.m){press(px,py);return}P.idle=0;Dr.m.sel=near(px,py);Dr.m.dn=true;Dr.m.t=C.now;if(Dr.m.sel){A.touch();A.vib(6)}};
const move=P.move;P.move=function(px,py){if(!Dr.m){move(px,py);return}if(!Dr.m.dn)return;const t=near(px,py),o=Dr.m.sel;if((t&&t.x+'|'+t.y)!==(o&&o.x+'|'+o.y)){Dr.m.sel=t;if(t)A.slide()}};
const release=P.release;P.release=function(px,py,cancel){const m=Dr.m;if(!m){release(px,py,cancel);return}if(!m.dn)return;m.dn=false;const t=m.sel;m.sel=null;if(cancel)return;if(!t){if(P.inField(px,py)&&!m.miss){m.miss=1;A.sorry();fx.bubble(G.T('druh.ne-siudy'),{...inv(px,py),z:-.35},{ms:900});P.u.forEach(u=>{if(aims().some(q=>q.i===u.i))hopu(u)});return}cancel1();return}if(!t.mv){m.a=t.i;hopu(P.u[t.i]);A.touch();return}P.play(t.mv)};
// лампа радить друга
Dr.advise=function(m){if(!isF(m)){quit();P.hint=-1;P.hintM=null;Dr.doubt=P.st;fx.bubble(G.T('druh.tut-vazhko-skazaty-krashche'),P.hero,{ms:2600});return}Dr.hint=m;P.hint=-1;P.hintM=null;quit();bub(G.T('druh.poklych-mene'),'friend',1800)};
const isF=m=>Array.isArray(m)&&!!Gu.by(m[0]);
// лампа приносить сюди кожну пораду. Пошук не дорахував, а записаний розв'язок сюди не веде: це здогад, його не показуємо
Dr.is=m=>isF(m)||guess();
function guess(){const L=P.level(),st=P.st;if(!P.log.length||!G.Solver.known(L,st)||G.Solver.get(L,st)!==undefined)return false;const s=P.L.sol;return!(s&&s[P.log.length]!==undefined&&P.log.every((q,i)=>String(q)===String(s[i])))}
const unsure=()=>!!Dr.doubt&&Dr.doubt===P.st&&!P.busy&&!P.over;

// ---- поле й екран у різні боки ----
const inv=(px,py)=>{const a=(px-V.ox)/V.c-.5,b=(py-V.oy)/V.c-.5;return V.land?{x:6-b,y:a}:{x:a,y:b}};
// місце для хмаринки шукає fx.place, та блазня й друга вона не бачить: показуємо їх їй, а ще місце, куди блазень зараз поїде
// коли хмаринка вистрибує, вона на мить ширша: лишаємо їй місце від краю вікна
const fpl=fx.place;fx.place=(p,a,b,w,h)=>{const U0=P.u,ex=[...Array(8).fill(P.hero),Dr.vis,Dr.to,Dr.to].filter(z=>z&&z!==p.u);P.u=U0.concat(ex);try{const q=fpl(p,a,b,w,h),lo=w*.56+9,X=clamp(a+q[0],lo,Math.max(lo,V.w-lo));q[0]=X-a;q[4]=X;return q}finally{P.u=U0}};
function bub(s,u,ms=900){const fr=u==='friend';if(fr){if(Dr.vis)u=Dr.vis.home||Dr.vis;else{if(!Dr.at)return;u={...inv(Dr.at[0],Dr.at[1]),z:0}}}fx.bubble(s,u,{ms,many:fr?1:0})}
// ---- показ фокуса на полі: викликає ланцюг у play.js ----
const COL=G.T.list('druh.col');
const recount=()=>{P.cnt=P.cnt.map((_,c)=>P.u.reduce((a,u)=>a+(u.c===c&&u.st==='up'?1:0),0))};
const splash=(x,y,c,n=14)=>fx.part(V.X(x,y),V.Y(x,y)-V.c*.1,n,{c,v:170,s:5,l:460,up:40});
const puff=(x,y,n=8)=>fx.part(V.X(x,y),V.Y(x,y)+V.c*.25,n,{k:'puff',c:['#fff','#e8dcff'],v:90,g:-30,s:7,l:360,dr:3});
// де стати другові: вільна клітинка поля поруч із ціллю, не впритул до блазня й не на шляху поштовху. Збоку краще, а просто над кимось ні: закрив би йому шолом
function place(k,g,to){const st=P.st,h=P.hero,busy=new Set([h.x+','+h.y,...(P.L.w||[]).map(w=>w+''),...P.u.filter(u=>u.st==='up').map(u=>Math.round(u.x)+','+Math.round(u.y)),g.x+','+g.y,st.hero+'']);let b=null,bv=1e9;
 for(let y=0;y<R.H;y++)for(let x=0;x<R.W;x++){const d=Math.hypot(x-g.x,y-g.y);if(d>2.9||busy.has(x+','+y))continue;let n=d*1.5+Math.abs(V.dy(x-g.x,y-g.y))*.5;if(k!=='vizo')n+=Math.max(0,2-Math.hypot(x-h.x,y-h.y))*6;if(busy.has(V.land?x-1+','+y:x+','+(y+1)))n+=1.6;
  // просто під блазнем не ставати: репліка над другом лягла б йому на обличчя
  const vx=Math.abs(V.dx(h.x-x,h.y-y)),vy=V.dy(h.x-x,h.y-y);if(vy<-.4&&vy>-1.6&&vx<2.2)n+=14;else if(vy<=-1.6&&vy>-2.6&&vx<1.2)n+=3;if(to){const t=(x-g.x)*Math.sign(to[0]-g.x)+(y-g.y)*Math.sign(to[1]-g.y),o=to[0]===g.x?Math.abs(x-g.x):Math.abs(y-g.y);if(t>0&&o<1)n+=9}if(n<bv){bv=n;b=[x,y]}}
 return b||[g.x,g.y]}
Dr.anim=function*(e){const k=e.k,cell=k==='vizo'||k==='bary',u=cell?null:P.u[e.a],h=P.hero,w=Dr.who()||{p:2,c:0},at=cell?{x:e.a,y:e.b}:{x:u.x,y:u.y},goal=k==='vizo'?h:at;
 const X=V.X(goal.x,goal.y),Y=V.Y(goal.x,goal.y),cell0=place(k,goal,e.to),spot=[0,V.X(...cell0),V.Y(...cell0)],sd=spot[1]>X?1:-1,p0=Dr.at?inv(Dr.at[0],Dr.at[1]):inv(V.cx,V.h),p1=inv(spot[1],spot[2]);Dr.to=k==='vizo'?at:null;const v=Dr.vis={x:p0.x,y:p0.y,z:0,p:w.p,c:w.c,m:'joy',arms:0,home:{x:p1.x,y:p1.y,z:0}};
 const run=(to,ms)=>{if(calm()){v.x=to.x;v.y=to.y;return 60}T.tw(v,{x:to.x,y:to.y},ms,E.io);for(let i=0;i<3;i++){T.tw(v,{z:.22},ms/6,E.out,i*ms/3);T.tw(v,{z:0},ms/6,E.in,(i+.5)*ms/3)}return ms};
 A.poof();yield run(p1,330);v.arms=1;
 if(k==='yush'){bub(G.T('druh.iushka-hotova'),'friend',900);A.fokus('yush');for(let i=0;i<3;i++){fx.part(V.X(v.x,v.y)-sd*V.c*.35,V.Y(v.x,v.y)-V.c*.1,5,{k:'puff',c:['#fff3dc','#ffe0a8'],v:60,g:-60,s:8,l:520});yield 130}u.mood='wide';u.moodT=900;if(!calm()){T.tw(u,{z:.25},110,E.out);T.tw(u,{z:0},120,E.in,110)}yield 300}
 else if(k==='vizo'){bub(G.T('druh.sidai-pidvezu'),'friend',800);yield 260;Dr.cart=true;h.mood='joy';h.moodT=1200;A.fokus('vizo');const l=Math.hypot(at.x-h.x,at.y-h.y),ms=calm()?80:170+l*110;T.tw(h,{x:at.x,y:at.y},ms,E.io);for(let i=0;i<4;i++){yield ms/4;puff(h.x,h.y,2)}yield 90;Dr.cart=false;h.hv+=9}
 else if(k==='koly'){bub(G.T('druh.liuli-liuli'),'friend',1000);A.fokus('koly');u.mood='';yield 380;u.pull=0;u.zz=true;T.tw(u,{sy:.86,sx:1.07},160);T.tw(u,{sy:1,sx:1},260,E.out,160);yield 560;bub(G.T('druh.khrrr'),u,900);yield 420}
 else if(k==='bary'){bub(G.T('druh.oberezhno-kotytsia'),'friend',850);const b=P.u[P.L.u.findIndex(q=>q.sp)];b.x=at.x;b.y=at.y;b.a=1;b.st='up';b.z=calm()?0:1.6;T.tw(b,{z:0},230,E.in);yield 235;A.fokus('bary');fx.kick(2);puff(at.x,at.y);T.tw(b,{sx:1.2,sy:.82},60);T.tw(b,{sx:1,sy:1},160,E.back,60);yield 240}
 else if(k==='shch'){bub(G.T('druh.trymai-shchyt'),'friend',800);yield 220;u.sh=true;A.fokus('shch');A.vib(12);splash(u.x,u.y,['#fff','#ffe07a'],10);T.tw(u,{sx:1.16,sy:.86},70);T.tw(u,{sx:1,sy:1},190,E.back,70);u.mood='wide';u.moodT=700;yield 540;bub(G.T('druh.oho-diakuiu'),u,800);yield 420}
 else if(k==='mlyn'){bub(G.T('druh.anu-posunsia'),'friend',800);yield 620;const l=Math.hypot(e.to[0]-u.x,e.to[1]-u.y),ms=calm()?120:110+l*75;u.mood='wide';u.moodT=900;bub(G.T('druh.aaa'),u,ms+200);A.fokus('mlyn');if(!calm()){T.tw(u,{rot:(sd>0?-1:1)*TAU},ms,E.lin);T.tw(u,{z:.35},ms/2,E.out);T.tw(u,{z:0},ms/2,E.in,ms/2)}T.tw(u,{x:e.to[0],y:e.to[1]},ms,E.lin);yield ms;u.rot=0;A.wall();fx.kick(3);A.vib(16);puff(u.x,u.y);T.tw(u,{sx:1.25,sy:.72},60);T.tw(u,{sx:1,sy:1},240,E.back,60);yield 280}
 else if(k==='farb'){const c=Art.H(e.c);bub(G.T('druh.tobi-lychyt'),'friend',800);yield 200;A.fokus('farb');splash(u.x,u.y,[c.c,c.l,c.d],20);fx.ring(V.X(u.x,u.y),V.Y(u.x,u.y),c.c,V.c*.2,V.c*.9,340,6);u.c=e.c;recount();u.mood='wide';u.moodT=900;T.tw(u,{sx:1.18,sy:.84},70);T.tw(u,{sx:1,sy:1},200,E.back,70);yield 560;bub(G.T('druh.meni',{col:COL[e.c]}),u,850);yield 480}
 else if(k==='svat'){const b=P.u[e.b];bub(G.T('druh.hliante'),'friend',900);yield 300;for(const q of[u,b]){q.love=99;q.mood='wide';q.moodT=900;fx.part(V.X(q.x,q.y),V.Y(q.x,q.y)-V.c*.4,8,{c:['#ff6b9d','#fff'],v:90,k:'star',s:5,g:-50})}u.tx=b.x;u.ty=b.y;b.tx=u.x;b.ty=u.y;u.wait=b.wait=0;A.fokus('svat');if(!calm())for(const q of[u,b]){T.tw(q,{z:.28},120,E.out);T.tw(q,{z:0},130,E.in,120)}yield 640;bub(G.T('druh.okh'),u,800);yield 480}
 v.arms=0;run(p0,260);T.after(calm()?70:270,()=>{if(Dr.vis===v)Dr.vis=Dr.to=null})};

// ---- щокадру ----
let was=null;
Dr.step=function(dt){if(Scr.at!=='play'||G.School.on)return;
 if((Dr.ask||Scr.sheet&&Scr.sheet.k==='druh')&&Dr.nod===null){if(!Dr.job)Dr.job=suit();const t=G.time();do{const r=Dr.job.next();if(r.done){Dr.nod=r.value;Dr.job=null;break}}while(G.time()-t<3)}if(P.over&&Dr.m)quit();
 if(Dr.ask&&!Scr.wipe&&!Scr.sheet&&!P.busy&&!P.over){const q=list(),f=fresh(q,P.id),nw=f?[f]:[],fr=f&&f.need>my().n,k=f?f.id:pal0(q)||q[q.length-1].id;if(!f||Dr.of===P.id){take(k&&seen('d_'+k)?k:pal0(q)||k,1);return}Dr.of=P.id;Scr.title=null;P.ribbon=null;Scr.open({k:'druh',sel:k,nw:nw.length?k:'',fr:fr?1:0,at:C.now});if(nw.length)A.word&&A.word(5);return}
 // рівень, що вчить: друг показується на мить і каже, чому сьогодні лишається вдома
 if(Dr.bye&&!P.busy&&!Scr.wipe&&!Scr.sheet&&!P.log.length&&P.st){Dr.bye=false;const c=spot(),q=list(),b=q.find(z=>z.id===my().k)||q[0];if(c&&b){const v=Dr.vis={x:c[0],y:c[1],z:0,p:b.p,c:b.c,m:'joy',arms:1,home:{x:c[0],y:c[1],z:0}};T.after(300,()=>{if(Dr.vis===v)bub(G.T('druh.tut-i-bez-mene'),'friend',2400)});T.after(2800,()=>{if(Dr.vis===v)Dr.vis=null})}}
 if(P.ribbon&&P.ribbon.k==='sw'&&(P.ribbon.t>5200||!free()))P.ribbon=null;
 if(Dr.vis&&P.busy&&!P.L.dr)Dr.vis=null;
 // вийшли в меню чи в село просто з відкритого аркуша: вертаємось теж у нього
 if(Scr.sheet&&Scr.sheet.k==='druh')Dr.ws={id:P.id,of:Scr.sheet.of};else if(Dr.ws&&Dr.ws.id!==P.id)Dr.ws=null;else if(Dr.ws&&!Dr.ask&&free()){Dr.open(Dr.ws.of);return}
 // двічі програли те саме поле: пропонуємо іншого друга, один раз
 if(P.losses>=2&&Dr.of!==P.id&&free()&&!P.down&&!P.ribbon&&!Scr.title&&list().filter(b=>can(b.id)).length>1){Dr.of=P.id;P.ribbon={s:G.T('druh.mozhe-z-inshym-druhom'),t:200,k:'sw',tip:'swap'}}
 if(Dr.m&&(P.hint>=0||P.hintM))quit();
 judge();if(P.over==='lose'||P.deadShown)blame();
 if(Dr.m)P.ribbon={s:Dr.m.b.ask[Dr.m.a<0?0:1]||'',t:600,k:'dm'};
 // звідси без друга вже ніяк, а з другом ще можна: хай гукне
 if(P.st!==was){was=P.st;Dr.save=null}if(Dr.has()&&Dr.save===null&&!P.busy){const L=P.level();if(G.Solver.known(L,P.st)){const r=G.Solver.get(L,P.st);Dr.save=!!(r&&r.some(isF));if(Dr.save&&P.st.taps)bub(G.T('druh.ia-dopomozhu'),'friend',1700)}}};
// ---- малюнок на полі ----
const ringAt=(x,a,b,r,c,w,dash)=>{x.setLineDash([]);x.strokeStyle=INK;x.lineWidth=w+3;x.beginPath();x.arc(a,b,r,0,TAU);if(!dash)x.stroke();x.strokeStyle=c;x.lineWidth=w;if(dash)x.setLineDash([6,6]);x.stroke();x.setLineDash([])};
const fits=(t,m)=>!m?false:!t.mv?m[1]===t.i:String(m)===String(t.mv),isHint=t=>fits(t,Dr.hint);
function arrow(x,p,q,c,w=5,gap=.42){const a=V.X(p[0],p[1]),b=V.Y(p[0],p[1]),d=V.X(q[0],q[1]),e=V.Y(q[0],q[1]),an=Math.atan2(e-b,d-a),s=V.c*gap,x0=a+Math.cos(an)*s,y0=b+Math.sin(an)*s,k=V.c*.2;x.lineCap='round';for(const[cc,ww]of[[INK,w+4],[c,w]]){x.strokeStyle=cc;x.lineWidth=ww;x.beginPath();x.moveTo(x0,y0);x.lineTo(d-Math.cos(an)*k*.6,e-Math.sin(an)*k*.6);x.stroke()}x.save();x.translate(d,e);x.rotate(an);x.beginPath();x.moveTo(0,0);x.lineTo(-k*1.3,-k*.75);x.lineTo(-k*1.3,k*.75);x.closePath();x.strokeStyle=INK;x.lineWidth=4;x.lineJoin='round';x.stroke();x.fillStyle=c;x.fill();x.restore()}
// під бійцями: кого й куди можна
Dr.under=function(x){const m=Dr.m;if(!m||P.busy)return;const c=V.c,pu=calm()?1:1+Math.sin(C.now*.007)*.05,k=m.b.id;
 for(const t of aims()){const a=V.X(t.x,t.y),b=V.Y(t.x,t.y),tip=isHint(t);if(t.i<0){if(k==='bary'&&!tip){const n=P.u.reduce((q,z)=>q+(z.st==='up'&&R.isMan(z)&&Math.hypot(z.x-t.x,z.y-t.y)<=R.BLAST+1e-9?1:0),0);x.save();x.globalAlpha=n?1:.35;x.fillStyle=n?'#ffe9b8':'#fff';x.beginPath();x.arc(a,b,c*(n?.1+.03*Math.min(n,4):.12),0,TAU);if(n){x.strokeStyle=INK;x.lineWidth=2;x.stroke()}x.fill();x.restore();continue}const r=c*.3;x.fillStyle=tip?'#ffe07a':'rgba(255,255,255,.55)';x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.arc(a,b,(tip?c*.32:r)*pu,0,TAU);x.stroke();x.fill();continue}
  const col=tip?'#ffe07a':k==='farb'?Art.H(R.who(P.L,P.st)[R.hue(P.L,P.st,t.i)].c).c:k==='svat'?'#ff7eb0':'#fff';ringAt(x,a,b-c*.05,c*.58*pu,col,tip||k==='farb'||k==='svat'?4.5:3,false)}
 if(m.a>=0){const u=P.u[m.a];ringAt(x,V.X(u.x,u.y),V.Y(u.x,u.y)-c*.05,c*.6,'#ff4f93',5)}};
// над бійцями: стрілка поштовху й те, що буде, поки палець на місці
Dr.over=function(x){const m=Dr.m,c=V.c;if(m&&!P.busy){const k=m.b.id,s=m.sel;
  if(k==='mlyn')for(const t of aims())if(!s||s.i===t.i){const to=R.shove(P.L,P.st,t.i),d=[Math.sign(to[0]-t.x),Math.sign(to[1]-t.y)];arrow(x,[t.x,t.y],s?to:[t.x+d[0]*1.12,t.y+d[1]*1.12],s?'#ffe07a':'#fff',s?5:4,s?.5:.66)}
  if(k==='yush')for(const t of aims())arrow(x,[t.x,t.y],P.st.hero,'#ffe07a',4);
  if(s){const a=V.X(s.x,s.y),b=V.Y(s.x,s.y),put=(f,al=.8)=>{x.save();x.globalAlpha=al;x.translate(a,b);x.scale(c,c);f();x.restore()};
   if(k==='bary'){x.save();x.beginPath();x.rect(V.ox,V.oy,V.fw,V.fh);x.clip();x.fillStyle='rgba(255,140,60,.22)';x.strokeStyle='#ffb55e';x.lineWidth=3;x.beginPath();x.arc(a,b,c*R.BLAST,0,TAU);x.fill();x.setLineDash([7,7]);x.stroke();x.setLineDash([]);x.restore();put(()=>Art.blit(x,Art.unit('B',-1)),.95)}
   if(k==='vizo')put(()=>{cart(x);Art.blit(x,Art.hero(0));Art.face(x,0,0,'joy')},.9);
   if(k==='shch')put(()=>{x.translate(-.1,.15);Art.blit(x,Art.shield(P.u[s.i].c))},1);
   if(k==='koly')put(()=>Art.blit(x,Art.cap()),1);
   if(k==='mlyn'){const to=R.shove(P.L,P.st,s.i),u=P.u[s.i];x.save();x.globalAlpha=.55;G.drawUnit(x,{...u,x:to[0],y:to[1],bow:0,helm:null});x.restore()}
   if(k==='farb'){const u=P.u[s.i],n=R.who(P.L,P.st)[R.hue(P.L,P.st,s.i)].c;G.drawUnit(x,{...u,c:n,bow:0,mood:'wide',helm:null})}}}
 const v=Dr.vis;if(v){x.save();x.translate(V.X(v.x,v.y),V.Y(v.x,v.y)-v.z*c);x.scale(c*1.02,c*1.02);x.save();x.translate(0,.34+v.z);Art.blit(x,Art.shadow());x.restore();Art.blit(x,Art.buddy(v.p,v.c,v.m,v.arms));x.restore()}};
function cart(x){const{sh,el}=Art;for(const s of[-.27,.27])sh(x,'#8a5630',el(s,.36,.13),.045);sh(x,'#b9793f',x=>rr(x,-.44,.1,.88,.22,.06),.045);sh(x,0,x=>{x.moveTo(.44,.2);x.lineTo(.62,.12)},.05)}
// віз під блазнем, поки їде
Dr.drawCart=x=>{if(!Dr.cart)return;const h=P.hero;x.save();x.translate(V.X(h.x,h.y),V.Y(h.x,h.y));x.scale(V.c,V.c);cart(x);x.restore()};
// ---- кнопка-друг біля поля: стоїть людина, поруч її значок ----
Dr.btn=function(x,a,b,s){const q=Dr.who();if(!q)return;Dr.at=[a,b,s];if(Scr.sheet&&Scr.sheet.k==='druh')return;const live=!!P.st.dr&&!P.over,k=U.k('druh'),u=V.u,on=!!Dr.m,call=live&&!P.busy&&(!seen('du_'+q.id)&&Dr.good||Dr.hint||Dr.save),j=calm()?0:call?Math.abs(Math.sin(C.now*.006))*5*u:Math.sin(C.now*.003)*1,e=Dr.in?E.back(clamp((C.now-Dr.in)/320,0,1)):1,m=P.over==='win'?'joy':P.over==='lose'?'sad':call||on?'joy':'ok';
 x.save();x.translate(a,b);x.scale((1-k*.06)*Math.max(.01,e),(1-k*.06)*Math.max(.01,e));
 if(live){x.fillStyle='#170d2b';x.beginPath();x.arc(0,1.5,s/2+3,0,TAU);x.fill();x.fillStyle='#0f7d72';x.beginPath();x.arc(0,3*u,s/2,0,TAU);x.fill();x.fillStyle=P.busy?'#1c6f69':TEAL;x.beginPath();x.arc(0,0,s/2,0,TAU);x.fill();if(on||call){x.strokeStyle=on?'#fff':'#ffe07a';x.lineWidth=3.5;x.beginPath();x.arc(0,0,s/2-1,0,TAU);x.stroke()}}
 if(!Dr.vis){x.save();x.translate(0,(live?-s*.2:0)-j);x.scale(s*1.1,s*1.1);if(!live)x.globalAlpha=.75;Art.blit(x,Art.buddy(q.p,q.c,m,on||call&&!calm()?1:0));x.restore()}
 if(live){const r=s*.25,iy=handBtn()?-s*.34:s*.3,ix=handBtn()?s*.42:s*.36;x.fillStyle='#fff3dc';x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.arc(ix,iy,r,0,TAU);x.stroke();x.fill();Dr.icon(x,q.ic,ix,iy,r*.68)}x.restore();
 if(live&&!P.busy)U.hit('druh',a-s/2,b-s*.75,s,s*1.25,Dr.use)};
const handBtn=()=>!P.mode&&!P.down&&!P.busy&&!P.over&&!Scr.sheet&&!Scr.title&&Dr.has()&&!Dr.m&&!!Dr.at&&!unsure()&&(!seen('du')&&!!Dr.good||!!Dr.hint)&&!(P.ribbon&&P.ribbon.k!=='dm'&&P.ribbon.k!=='why')&&P.idle>700;
// рука на кнопку, поки друга ще жодного разу не кликали, і на ціль, коли цей фокус уперше чи ціль одна. Лише тоді, коли після нього рівень ще виграється
Dr.draw=function(x){Dr.over(x);Dr.swap(x);if(unsure()&&!Scr.sheet){const h=U.hits().find(z=>z.id==='undo');if(h){G.School.glow(x,[h.x,h.y,h.w,h.h]);const z=(C.now%1500)/1500,dn=z>.42&&z<.62;U.hand(x,h.x+h.w/2+3,h.y+h.h*(dn?.55:.75),46*V.u,dn?-1:0)}return}if(P.busy||P.over||Scr.sheet||Scr.title||!Dr.has())return;const z=(C.now%1500)/1500,dn=z>.42&&z<.62;if(handBtn()){const[a,b,s]=Dr.at;V.land?U.hand(x,a+s*.12,b+s*(dn?-.24:-.08),s*.78,dn?-1:0):U.hand(x,a+3,b+s*(dn?.05:.25),s*.95,dn?-1:0)}
 else if(Dr.m&&!Dr.m.dn){const t=Dr.hint?aims().find(isHint):(Dr.m.first||Dr.m.b.id==='yush')&&Dr.good?aims().find(t=>fits(t,Dr.good)):null;if(t)U.hand(x,V.X(t.x,t.y)+4,V.Y(t.x,t.y)+V.c*(dn?.1:.28),V.c*.8,dn?-1:0)}};
// кнопка «інший друг»: обличчя того, хто зараз іде, і дві стрілки. Є ще незнайомі, то з рожевою цяткою
Dr.swap=function(x){if(!free()||Scr.title)return;const c=spot();if(!c)return;const q=list(),b=q.find(z=>z.id===P.L.dr)||q[0],u=V.u,r=c[2]/2-2,a=c[0],y=c[1],k=U.k('swap'),e=calm()?1:E.back(clamp((C.now-(Dr.in||0))/320,0,1));
 x.save();x.translate(a,y);x.scale((1-k*.07)*Math.max(.01,e),(1-k*.07)*Math.max(.01,e));x.fillStyle='rgba(23,13,43,.5)';x.beginPath();x.arc(0,3*u,r+2,0,TAU);x.fill();x.fillStyle='#fff3dc';x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.stroke();x.save();x.beginPath();x.arc(0,0,r-1.5,0,TAU);x.clip();x.scale(r*1.75,r*1.75);Art.blit(x,Art.face1(b.p,0,'ok'));x.restore();
 x.fillStyle=TEAL;x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.arc(r*.72,r*.68,r*.46,0,TAU);x.fill();x.stroke();U.icon(x,'trade',r*.72,r*.68,r*.28,'#fff');
 if(q.some(z=>!seen('d_'+z.id))){x.fillStyle='#ff4f93';x.beginPath();x.arc(-r*.7,-r*.68,r*.24,0,TAU);x.fill();x.stroke()}x.restore();const h=Math.max(22,r+2);U.hit('swap',a-h,y-h,h*2,h*2,()=>{mark('sw');A.touch();Dr.open()});
 // порада стоїть у рядку під полем, а кнопка світиться: на полі слова щоразу когось закривали б
 if(!seen('sw')&&seen('du')&&!Scr.title&&!Dr.hey&&!P.ribbon&&!P.down){Dr.hey=1;P.ribbon={s:G.T('druh.tut-mozhna-zminyty-druha'),t:200,k:'sw',tip:'swap'}}
 if(P.ribbon&&P.ribbon.k==='sw'&&!P.down){G.School.glow(x,[a-h,y-h,h*2,h*2]);const z=(C.now%1500)/1500,dn=z>.42&&z<.62;U.hand(x,a+3,y+r*(dn?.1:.4),r*2,dn?-1:0)}};
const myTurn=()=>Dr.has()&&(!seen('du')&&Dr.good!==false||!!Dr.hint||!!Dr.m||!!Dr.doubt);
const learn=G.Learn.draw;G.Learn.draw=function(x){const c=G.Learn.cur;if(Dr.m||P.mode&&c&&c.k!=='btn'||c&&c.k==='btn'&&(myTurn()||unsure())){if(G.Learn.glow)G.Learn.glow(x);return}
 // друг мовчить, бо його фокус тут зайвий: решта порад іде своїм ходом
 const h=Dr.has;if(Dr.good===false&&!seen('du'))Dr.has=()=>false;try{learn(x)}finally{Dr.has=h}};
const btn=U.btn;U.btn=function(x,id,...a){if(V.land&&Scr.sheet&&Scr.sheet.k==='druh'&&['hint','undo','trick'].includes(id))return;btn(x,id,...a)};
// боком аркуш стоїть на місці рядка «Не лиши двох…»: поки він відкритий, рядка нема
const sdr=Scr.draw;Scr.draw=function(x,dt){if(!(V.land&&Scr.sheet&&Scr.sheet.k==='druh')){sdr(x,dt);return}const t=G.Ch.goalTill,g=G.Goal&&G.Goal.short;G.Ch.goalTill=0;if(g)G.Goal.short=()=>'';try{sdr(x,dt)}finally{G.Ch.goalTill=t;if(g)G.Goal.short=g}};
// поки фокус чекає на ціль, рука на екрані лише одна: та, що веде цей фокус. Хто б не малював іншу
let mine=false;const hand=U.hand;U.hand=function(...a){if(!mine&&!G.School.on&&Scr.at==='play'&&(Dr.m||P.mode)&&!G.Berezhy.mine)return;hand(...a)};
const draw0=Dr.draw;Dr.draw=function(x){mine=true;try{draw0(x)}finally{mine=false}};
// ---- значки фокусів ----
Dr.icon=function(x,n,a,b,r,c=INK){x.save();x.translate(a,b);x.scale(r,r);x.fillStyle=x.strokeStyle=c;x.lineWidth=.24;x.lineCap=x.lineJoin='round';x.beginPath();
 if(n==='pot'){x.moveTo(-.75,-.1);x.lineTo(.75,-.1);x.quadraticCurveTo(.75,.85,0,.85);x.quadraticCurveTo(-.75,.85,-.75,-.1);x.fill();x.lineWidth=.16;for(const q of[-.35,.05,.45]){x.beginPath();x.moveTo(q,-.35);x.quadraticCurveTo(q-.18,-.6,q,-.9);x.stroke()}}
 else if(n==='cart'){rr(x,-.85,-.45,1.5,.65,.12);x.fill();x.beginPath();x.moveTo(.6,-.1);x.lineTo(1,-.4);x.stroke();for(const q of[-.45,.3]){x.beginPath();x.arc(q,.5,.27,0,TAU);x.stroke()}}
 else if(n==='moon'){x.arc(0,0,.85,.6,5.2);x.quadraticCurveTo(-.35,0,.7,.48);x.fill()}
 else if(n==='keg'){x.moveTo(-.5,-.75);x.lineTo(.5,-.75);x.quadraticCurveTo(.85,0,.5,.8);x.lineTo(-.5,.8);x.quadraticCurveTo(-.85,0,-.5,-.75);x.fill();x.strokeStyle='#ffcc33';x.lineWidth=.2;x.beginPath();x.moveTo(-.55,-.3);x.lineTo(.55,-.3);x.moveTo(-.55,.35);x.lineTo(.55,.35);x.stroke()}
 else if(n==='shield'){x.moveTo(-.7,-.75);x.quadraticCurveTo(0,-1,.7,-.75);x.lineTo(.7,.05);x.quadraticCurveTo(.6,.7,0,1);x.quadraticCurveTo(-.6,.7,-.7,.05);x.closePath();x.fill()}
 else if(n==='push'){x.lineWidth=.34;x.moveTo(-.9,-.45);x.lineTo(-.9,.45);x.moveTo(-.45,0);x.lineTo(.6,0);x.stroke();x.beginPath();x.moveTo(1,0);x.lineTo(.3,-.55);x.lineTo(.3,.55);x.closePath();x.fill()}
 else if(n==='paint'){x.moveTo(0,-1);x.bezierCurveTo(.2,-.4,.75,0,.7,.4);x.arc(0,.35,.7,0,Math.PI);x.bezierCurveTo(-.75,0,-.2,-.4,0,-1);x.fill()}
 else if(n==='heart'){x.restore();x.save();x.translate(a,b);x.scale(r,r);const q=.72;x.fillStyle=c===INK?'#d1246a':c;x.beginPath();x.moveTo(0,q*1.2);x.bezierCurveTo(-q*1.8,-q*.1,-q*.9,-q*1.5,0,-q*.45);x.bezierCurveTo(q*.9,-q*1.5,q*1.8,-q*.1,0,q*1.2);x.fill()}
 x.restore()};
// ---- картинка, що показує фокус: коло 3,2 с. Одиниця = клітинка ----
function kn(x,a,b,c,o={}){x.save();x.translate(a,b-(o.z||0));if(o.rot)x.rotate(o.rot);if(o.sit){x.translate(0,.05);Art.blit(x,Art.sit('',c,o.sit));for(let i=0;i<3;i++){const q=C.now*.005+i*TAU/3;x.fillStyle='#ffe07a';x.save();x.translate(Math.cos(q)*.3,-.42+Math.sin(q)*.09);fx.star(x,.08);x.restore()}x.restore();return}
 x.save();x.translate(0,.34+(o.z||0));Art.blit(x,Art.shadow());x.restore();Art.blit(x,Art.unit('',c));Art.eyes(x,'',Math.cos(o.a||0),Math.sin(o.a||0),o.m||'',!!o.zz);if(o.zz)Art.blit(x,Art.cap());else if(o.a!==undefined){x.save();x.translate(0,.11);Art.bow(x,o.a,o.p||.2,c);x.restore()}if(o.sh){x.translate(-.1,.15);Art.blit(x,Art.shield(c))}if(o.love){x.translate(.35,-.33);G.heart(x,.15)}x.restore()}
const fly=(x,a,b,d,e,q,c)=>{if(q<=0||q>=1)return;x.save();x.translate(lerp(a,d,q),lerp(b,e,q)+.05);x.rotate(Math.atan2(e-b,d-a));Art.blit(x,Art.arrow(c));x.restore()};
const pal=(x,a,b,q,m,arms,z=0)=>{x.save();x.translate(a,b-z);Art.blit(x,Art.buddy(q.p,q.c,m,arms));x.restore()};
const jest=(x,a,b)=>{x.save();x.translate(a,b);Art.blit(x,Art.hero(0));Art.face(x,0,0,'joy');x.restore()};
const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1),PI=Math.PI;
const SCENE={
 yush(x,t,q){const g=seg(t,.3,.42),w=E.io(seg(t,.45,.8));pal(x,-1.25,0,q,'joy',t<.5?1:0);x.save();x.translate(-.62,.2);x.scale(.36,.36);Dr.icon(x,'pot',0,0,1,'#2b1d3a');x.scale(.8,.8);Dr.icon(x,'pot',0,.05,1,'#8a90a8');x.restore();if(g<1)kn(x,lerp(1.25,1.25,w),0,1,{a:t<.3?PI:undefined,m:t>.18?'wide':'',z:Math.sin(seg(t,.2,.3)*PI)*.2});else{const s={p:q.p+7,c:1};pal(x,lerp(1.25,.1,w),0,s,'joy',w>0&&w<1?0:1,Math.abs(Math.sin(w*PI*3))*.12)}for(let i=0;i<3;i++){const f=(t*3+i/3)%1;x.fillStyle='rgba(255,243,220,'+(.7*(1-f)).toFixed(2)+')';x.beginPath();x.arc(-.62+f*(t<.45?1.4:.1),-.1-f*.45,.08+f*.08,0,TAU);x.fill()}},
 vizo(x,t){const w=E.io(seg(t,.25,.6)),a=lerp(-1.2,1.1,w);x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=.05;x.setLineDash([.12,.1]);x.beginPath();x.arc(1.1,.1,.42,0,TAU);x.stroke();x.setLineDash([]);x.save();x.translate(a,0);if(t>.12&&t<.72)cart(x);x.restore();jest(x,a,-(t>.12&&t<.72?.08+Math.abs(Math.sin(w*14))*.05:0))},
 koly(x,t,q){const s=t>.42;pal(x,-1.1,0,q,'joy',s?0:1);kn(x,.95,0,0,{a:s?undefined:PI,zz:s});x.fillStyle='#fff3dc';x.font=G.font(1,800).replace(/[\d.]+px/,'1px');for(let i=0;i<3;i++){const f=(t*2.4+i/3)%1;x.save();x.globalAlpha=1-f;x.translate(s?1.2+f*.3:lerp(-.7,.6,f),s?-.5-f*.5:-.25-Math.sin(f*PI)*.3);x.scale(.32,.32);x.fillText(s?'z':'♪',0,0);x.restore()}},
 bary(x,t){const d=seg(t,.1,.24),b=t>.62;if(!b){kn(x,-.62,0,1,{m:d>=1?'wide':''});kn(x,.62,0,1,{m:d>=1?'wide':''});x.save();x.translate(0,-(1-E.in(d))*1.3);if(d>0)Art.blit(x,Art.unit('B',-1));x.restore();kn(x,-1.75,0,0,{a:0,p:seg(t,.35,.48)*(t<.5?1:0)});fly(x,-1.6,0,-.1,0,seg(t,.5,.62),0)}else{kn(x,-1.75,0,0,{a:0});kn(x,-.72,0,1,{sit:1});kn(x,.72,0,1,{sit:2});const f=seg(t,.62,.78);if(f<1){x.fillStyle='rgba(255,190,90,'+(.8*(1-f)).toFixed(2)+')';x.beginPath();x.arc(0,0,.3+f*1.1,0,TAU);x.fill()}}},
 shch(x,t){const s=t>.2&&t<.56,hit=t>=.56;kn(x,-1.2,0,1,hit&&t>.8?{sit:1}:{a:0,p:seg(t,.3,.45)*(t<.46?1:0)});kn(x,1.1,0,0,{sh:s,a:t>.56?PI:undefined,m:hit?'angry':'',p:seg(t,.58,.68)*(t<.7?1:0)});fly(x,-1,0,.95,0,seg(t,.46,.56),1);fly(x,.9,0,-1.1,0,seg(t,.7,.8),0);if(hit&&t<.76){const f=seg(t,.56,.76);x.save();x.translate(1+f*.5,.1-Math.sin(f*PI)*.7);x.rotate(f*4);Art.blit(x,Art.shield(0));x.restore()}},
 mlyn(x,t,q){const w=E.lin(seg(t,.3,.52)),a=lerp(-.35,1.25,w);x.save();x.translate(1.95,0);Art.blit(x,Art.wall(0));x.restore();pal(x,-1.15+Math.sin(seg(t,.2,.36)*PI)*.3,0,q,'joy',t>.2&&t<.5?2:0);const f=seg(t,.52,.62);x.save();if(f>0&&f<1){x.translate(a,.34);x.scale(1-.25*Math.sin(f*PI),1+.12*Math.sin(f*PI));x.translate(-a,-.34)}kn(x,a,0,0,{rot:w>0&&w<1?w*TAU:0,z:Math.sin(w*PI)*.25,m:t>.3?'wide':''});x.restore()},
 farb(x,t,q){const c=t>.45?1:0;pal(x,-1.35,0,q,'joy',t>.25&&t<.55?1:0);kn(x,.05,0,c,{m:t>.4?'wide':''});kn(x,1.05,0,1,{});if(t>.28&&t<.62){const f=seg(t,.28,.45),g=seg(t,.45,.62);x.fillStyle=Art.H(1).c;for(let i=0;i<7;i++){const an=i*.9;x.beginPath();x.arc(f<1?lerp(-1,.05,f)+Math.cos(an)*.08:.05+Math.cos(an)*(.2+g*.55),f<1?-.1-Math.sin(f*PI)*.4+Math.sin(an)*.08:-.05+Math.sin(an)*(.2+g*.5),.09*(1-g*.7),0,TAU);x.fill()}}},
 svat(x,t){x.translate(.35,0);const l=t>.18,f=t>.62;kn(x,-.55,0,0,f?{sit:1}:{love:l});kn(x,.5,0,1,{love:l,m:f?'angry':l&&t<.4?'wide':'',a:f?PI:undefined,p:seg(t,.68,.8)*(t<.82?1:0)});kn(x,-1.85,0,3,t>.92?{sit:2}:{a:0,p:seg(t,.4,.5)*(t<.52?1:0)});fly(x,-1.7,0,-.6,0,seg(t,.52,.62),3);fly(x,.3,-.12,-1.7,-.12,seg(t,.82,.92),1);if(t>.18&&t<.4){x.save();x.translate(0,-.62-seg(t,.18,.4)*.25);G.heart(x,.2*E.back(seg(t,.18,.28)));x.restore()}}};
Dr.scene=function(x,q,a,b,w,h,age){const t=calm()?.7:(age%3400)/3400,s=Math.min(h*.6,w/4.7);x.save();x.beginPath();rr(x,a,b,w,h,14*V.u);x.clip();const L=G.Field.look(P.id);x.fillStyle=L.a;x.fillRect(a,b,w,h);x.fillStyle=L.b;for(let i=0;i*s<w+s;i+=2)x.fillRect(a+i*s,b,s,h);x.translate(a+w/2,b+h*.6);x.scale(s,s);SCENE[q.id](x,t,q);x.restore();x.strokeStyle=INK;x.lineWidth=3;x.beginPath();rr(x,a,b,w,h,14*V.u);x.stroke()};
// ---- аркуш вибору. Поле видно над ним (боком: ліворуч від нього) ----
// широке вікно: аркуш стає праворуч від поля, а коли тісно, трохи меншає, та не дрібніше, ніж на телефоні
Dr.sheet=function(x,s){const u0=V.u,k=V.land?Math.min(1,(V.w-10-V.px)/(330*u0)):0,side=k*u0>=.95;if(side)V.u=u0*k;try{sheet(x,s,side)}finally{V.u=u0}};
function sheet(x,s,side){const u=V.u,q=list(),land=V.land,cur=q.find(b=>b.id===s.sel)||q[0],nx=Gu.next(total()),lone=q.length===1,cards=lone?[]:q.concat(nx?[{...nx,lock:1}]:[]).slice(0,8),n=cards.length,nw=s.nw&&s.nw===cur.id,go=()=>{const id=s.sel;Dr.ws=null;Scr.close();take(id)},no=!can(cur.id),top=nw?s.fr?G.T('bud-hotova',{bud:cur.bud,v:cur.v}):G.T('druh.znaiomsia-tse',{a:P.nameOf(cur.p)}):s.of?G.T('druh.mozhe-z-inshym-druhom'):'',pad=11*u;
 // торкнув поле чи кнопку «Поле»: аркуш згортається в рядок, і видно все
 const flip=()=>{s.low=s.low?0:1;A.slide()};U.hit('veil',0,0,V.w,V.h,flip,{quiet:1,exact:1});
 s.q=(s.q===undefined?0:s.q)+((s.low?1:0)-(s.q||0))*(calm()?1:.25);
 const w=side?330*u:land?Math.min(330*u,V.w*.52):Math.min(V.w-12,460*u),bh=(land?44:50)*u,per=n>4?4:Math.max(n,1),rows=Math.ceil(n/per),ch0=(land?52:62)*u,hd=top?(land?25:31)*u:0,sw=w*(nw?(land?.4:.45):.31),tw=w-sw-2*pad-10*u,fz=land?13:14,txt=no?G.T('druh.ale-tut-nema-susidiv',{s:cur.s}):cur.nav?cur.s+' '+cur.nav:cur.s,sh=Math.max((nw?(land?62:86):54)*u,U.wrap(x,txt,0,0,fz,tw,{dry:1,w:600})+21*u);
 const hb0=hd+sh+8*u+(n?rows*(ch0+6*u):0),low=pad+bh+pad+3*u,top0=(q=>q?q[1]+q[3]:0)(Scr.rects&&Scr.rects.chips)+8,fit=!land||V.h-V.sa.b-6-low-hb0>=top0,hA=V.h-V.sa.b-6-V.sa.t-4,ch=fit||!n?ch0:ch0+clamp((hA-low-hb0)/rows*.8,0,ch0*.45),hb=hb0+(n?rows*(ch-ch0):0),hF=low+hb,hO=fit?hF:Math.max(hF,hA),h=lerp(hO,hF-hb,s.q),X0=side?V.px:land?V.w-V.sa.r-w-6:(V.w-w)/2,yF=land?V.h-V.sa.b-6-hO:V.h-Math.max(6,V.sa.b)-hF,yL=V.h-Math.max(6,V.sa.b)-(hF-hb),Y0=lerp(yF,yL,s.q)+(1-s.v)*(h+40);
 x.save();U.panel(x,X0,Y0,w,h,20*u);U.hit('pan',X0,Y0,w,h,()=>{},{quiet:1,exact:1});const cx=X0+w/2;let y=Y0+pad+(hO-hF)*.45*(1-s.q);
 if(s.q<.5){x.globalAlpha=clamp(1-s.q*2,0,1);if(top){U.text(x,top,cx,y+hd*.42,land?18:21,{w:800,c:'#ffe07a',max:w-24*u});y+=hd}
 // боком аркуш або стоїть під лічильниками, або, коли місця мало, закриває стовпчик цілком: розрізаних рядків не буває
 // ліворуч картинка, праворуч хто й що
 if(!s.t0||s.for!==cur.id){s.for=cur.id;s.t0=C.now}const lk=s.lk&&C.now-s.lk<3200?nx:null,tx=X0+pad+sw+10*u;
 // торкнули замкненого: там, де опис, на мить кажемо, скільки ще людей треба
 if(lk){x.fillStyle='#251a42';x.beginPath();rr(x,X0+pad,y,sw,sh,12*u);x.fill();U.icon(x,'lock',X0+pad+sw/2,y+sh/2,Math.min(sw,sh)*.2,'#8d80b8')}else Dr.scene(x,cur,X0+pad,y,sw,sh,C.now-s.t0);U.text(x,lk?G.T('druh.zamok',{bud:lk.bud,fok:lk.fok}):nw&&!s.fr?cur.fok:G.T('druh.khto',{im:P.nameOf(cur.p),fok:cur.fok}),tx,y+9*u,land?14.5:16,{al:'left',w:800,c:'#fff',max:tw});U.wrap(x,lk?G.T('druh.shche-liudei',{n:lk.left}):txt,tx,y+19*u,fz,tw,{al:'left',w:600,c:'#e6dcff'});y+=sh+8*u;
 // картки
 const cw=(w-2*pad-(per-1)*7*u)/per;cards.forEach((b,i)=>{const r=Math.floor(i/per),k=i%per,m=Math.min(per,n-r*per),a=cx+(k-(m-1)/2)*(cw+7*u),t=y+r*(ch+6*u),on=b.id===cur.id,pr=U.k('dc'+b.id);x.save();x.translate(a,t+ch/2);x.scale(1-pr*.05,1-pr*.05);const ga=x.globalAlpha;if(!b.lock&&!can(b.id)&&!on)x.globalAlpha=ga*.55;x.fillStyle=on?'#ffe07a':'#170d2b';x.beginPath();rr(x,-cw/2-2.5,-ch/2-2.5,cw+5,ch+5,15*u);x.fill();x.fillStyle=b.lock?'#251a42':on?TEAL:'#46367a';x.beginPath();rr(x,-cw/2,-ch/2,cw,ch,13*u);x.fill();
  const fs=ch*.62;if(b.lock){U.icon(x,'lock',0,-ch*.16,ch*.17,'#8d80b8');U.text(x,G.T('druh.shche',{left:b.left}),0,ch*.28,13,{w:800,c:'#c9bdf0',max:cw-6})}
  else{x.save();x.translate(-cw*.1,-ch*.1);x.scale(fs*1.25,fs*1.25);const nd=Dr.nod===b.id,hp=nd&&!calm()?Math.max(0,Math.sin(C.now*.008))*.13:0;x.translate(0,-hp);Art.blit(x,Art.face1(b.p,0,on||nd?'joy':'ok'));x.restore();x.fillStyle='#fff3dc';x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.arc(cw*.5-ch*.2,-ch*.24,ch*.17,0,TAU);x.stroke();x.fill();Dr.icon(x,b.ic,cw*.5-ch*.2,-ch*.24,ch*.115);U.text(x,b.fok,0,ch*.36,12.5,{w:800,c:'#fff',max:cw-6,st:INK,sw:.2});if(!seen('d_'+b.id)&&!on){x.fillStyle='#ff4f93';x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.arc(-cw/2+6*u,-ch/2+6*u,6*u,0,TAU);x.stroke();x.fill()}}
  if(Dr.nod===b.id){x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.arc(-cw/2+ch*.17,-ch/2+ch*.13,ch*.18,0,TAU);x.stroke();x.fill();U.text(x,'!',-cw/2+ch*.17,-ch/2+ch*.15,14,{w:900,c:'#d1246a'})}
  x.restore();U.hit('dc'+b.id,a-cw/2,t,cw,ch,b.lock?()=>{s.lk=C.now;A.slide()}:()=>{s.lk=0;if(can(cur.id))mark('d_'+cur.id);s.sel=b.id})});y+=n?rows*(ch+6*u):0;}
 const by=Y0+h-pad-3*u-bh/2,b1=(land?92:104)*u,b2=w-2*pad-b1-8*u;x.globalAlpha=1;U.btn(x,'dpole',X0+pad+b1/2,by,b1,bh,{label:s.low?G.T('druh.druzi'):G.T('druh.pole'),kind:'dark',fs:15.5,f:flip});U.btn(x,'dgo',X0+w-pad-b2/2,by,b2,bh,{label:G.T('druh.khodimo'),icon:'play',kind:'gold',pulse:C.now-s.at>1500,f:go});x.restore();Scr.box={x:X0,y:Y0,w,h}}
G.Druh=Dr})(globalThis.PID=globalThis.PID||{});

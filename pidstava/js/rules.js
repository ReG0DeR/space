// Правила гри без графіки. Той самий файл рахує рівні й підказки.
(function(G){
'use strict';
// «Підстава», правила v2. Без графіки, без залежностей: один файл для гри, підказок і перевірки рівнів.
// Рівень: {id,taps,hero:[x,y],u:[{x,y,c,k?,hp?,love?}],w:[[x,y]...]}  taps:0 або нема = без ліміту
// Є король: перемога, коли впав останній. Нема короля: перемога, коли на полі нікого. Одинаки завжди самі йдуть до героя.
//  поле 7x9, x 0..6, y 0..8 (0 вгорі)
//  trick: 'sv' свисток | 'ob' обмін: фокус героя, раз на рівень. name: іменна людина. jo у стані: хто перейшов до героя
//  c: дім 0..4 (чернець -1, друг -2, бочка -1)
//  k: нема лучник | S щитник | H вершник | A арбалетник | Z соня | M чернець | K король | F звʼязаний друг | B бочка
//  goal: мета, інша ніж «прибери всіх» (розділ МЕТИ нижче). Нема goal, усе як було
//  hp: скільки стріл тримає король (1..3).  love: спільний номер пари закоханих.  old:1 вимикає правило одинака (лише для звірки з першою версією)
const W=7,H=9,R=.38,BLAST=1.5,WALL=.47;
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function init(L){return{live:L.u.map(u=>!u.sp),sh:L.u.map(u=>u.k==='S'),zz:L.u.map(u=>u.k==='Z'),hp:L.u.map(u=>u.k==='K'?u.hp||1:0),pos:L.u.map(u=>[u.x,u.y]),hero:L.hero.slice(),taps:0,tr:L.trick?1:0,dr:L.dr?1:0,ov:null,jo:[],over:null}}
const clone=s=>({live:s.live.slice(),sh:s.sh.slice(),zz:s.zz.slice(),hp:s.hp.slice(),pos:s.pos.slice(),hero:s.hero.slice(),taps:s.taps,tr:s.tr,dr:s.dr,ov:s.ov,jo:s.jo.slice(),over:s.over});
const isFoe=u=>u.k!=='B'&&u.k!=='F';
const isMan=isFoe;
const archer=u=>!'BMKF'.includes(u.k||'-');
// усе, що стоїть на лінії a->b, від ближчого: [{t,i}|{t,w}]
function line(L,s,a,b,skip){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,r=[];if(!l)return r;
 const chk=(p,o)=>{const t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l;if(t>.02&&t<.98&&Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)<R)r.push({...o,t})};
 for(let i=0;i<L.u.length;i++)if(s.live[i]&&!skip.includes(i))chk(s.pos[i],{i});
 // стіна закриває всю свою клітинку: між двома стінами впритул стріла не пролізе. t там, де стріла входить у камінь
 for(const w of L.w||[]){let lo=0,hi=1;for(const k of[0,1]){const d=k?dy:dx,p=a[k]-w[k];if(!d){if(Math.abs(p)>=WALL)hi=-1;continue}const u=(-WALL-p)/d,v=(WALL-p)/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))}if(hi-lo>1e-9)r.push({w,t:lo})}
 return r.sort((m,n)=>m.t-n.t)}
const block=(L,s,a,b,skip)=>line(L,s,a,b,skip)[0]||null;
// найближчий із списку до точки; нічия: вищий на екрані, потім лівіший. G збирає відрив від другого
function nearest(s,ids,p,G){let b=-1,bd=99,sd=99;for(const i of ids){const d=D(s.pos[i],p);if(d<bd-1e-9||Math.abs(d-bd)<1e-9&&(s.pos[i][1]<s.pos[b][1]||s.pos[i][1]===s.pos[b][1]&&s.pos[i][0]<s.pos[b][0])){sd=bd;bd=d;b=i}else if(d<sd)sd=d}if(G&&b>=0)G.push(sd-bd);return b}
// ---- МЕТИ ---- L.goal={k, ...}
//  want {i}: перемога, щойно людина i перейшла до героя; впала, то програш
//  gate {at:[x,y], r}: герой має стати поруч із ворітьми (до 1.5 клітинки); мінятись може лише з тими, хто не далі r. Хто стоїть поруч (не далі r) у мить перемоги, іде з ним
//  walk {i, path:[[x,y]...]}: звʼязаний друг i щоходу робить крок шляхом, якщо клітинка вільна; дійшов до кінця, то перемога; зачепили, то програш
//  dawn {n}: протриматись n ходів. Нема з ким мінятись раніше, то програш. Після n ходів усі, хто вцілів, переходять до героя
const near=(L,s,x)=>!L.goal||L.goal.k!=='gate'||D(s.hero,s.pos[x])<=L.goal.r+1e-9;
const canTap=(L,s,x)=>!s.over&&s.live[x]&&isFoe(L.u[x])&&L.u[x].k!=='K'&&near(L,s,x);
const legal=(L,s)=>L.u.map((_,i)=>i).filter(i=>canTap(L,s,i));
const men=(L,s)=>L.u.reduce((a,u,i)=>a+(s.live[i]&&isFoe(u)?1:0),0);
// дотик по x. Повертає [стан, події, відриви «найближчий проти другого»]
// F: свисток, першим стріляє саме F (лише з canWhistle)
function tap(L,s0,x,F=-1){const s=clone(s0),ev=[],gap=[],U=who(L,s);s.taps++;const O=s.hero,X=s.pos[x];s.hero=X;s.pos[x]=O;ev.push({t:'swap',x,from:X,to:O});
 const can=i=>archer(U[i])&&!s.zz[i],mst=i=>can(i)||U[i].k==='K';// король сам не починає, але мстить за свій дім
 const ids=f=>U.map((_,i)=>i).filter(i=>s.live[i]&&f(U[i],i));
 let friend=false,king=false,down=[];
 // хтось упав; шум будить сонь поруч
 const fall=(i,by)=>{if(s.hp[i]>1){s.hp[i]--;ev.push({t:'king',i,by,hp:s.hp[i]});return}s.live[i]=false;s.sh[i]=false;down.push(i);ev.push({t:'fall',i,by});if(U[i].k==='F')friend=true;if(U[i].k==='K')king=true;
  ids((u,j)=>s.zz[j]&&D(s.pos[j],s.pos[i])<=BLAST+1e-9).forEach(j=>{s.zz[j]=false;ev.push({t:'wake',i:j})})};
 // 1. хто стріляє в підставленого: найближчий лучник, що його бачить
 if(F>=0){s.tr=0;ev.push({t:'whistle',i:F})}
 let sh=F>=0?F:nearest(s,ids((u,i)=>i!==x&&can(i)&&!block(L,s,s.pos[i],O,[i,x])),O,gap),tgt=x;
 if(sh<0){ // ніхто інший не бачить: якщо сам мав чисту лінію, тихо переходить до героя
  if(can(x)&&!block(L,s,X,O,[x])){s.live[x]=false;s.sh[x]=false;s.jo.push(x);ev.push({t:'join',ids:[x],quiet:1})}else ev.push({t:'nobody'})}
 const monk=()=>down.some(i=>U[i].k==='M');let guard=0;
 while(sh>=0&&guard++<80){
  down=[];const on=line(L,s,s.pos[sh],s.pos[tgt],[sh,tgt]),bolt=U[sh].k==='A';let v=tgt,pierced=[];
  if(bolt){ // арбалет прошиває всіх до цілі; спиняють лише стіна й бочка
   const stop=on.findIndex(o=>o.w||U[o.i].k==='B'),cut=stop<0?on:on.slice(0,stop);pierced=cut.map(o=>o.i);
   if(stop>=0){if(on[stop].w){if(!pierced.length){ev.push({t:'shot',a:sh,at:on[stop].w,wall:1,bolt:1,meant:tgt});break}v=pierced.pop()}else v=on[stop].i}}
  else if(on[0]){if(on[0].w){ev.push({t:'shot',a:sh,at:on[0].w,wall:1,meant:tgt});break}v=on[0].i}
  ev.push({t:'shot',a:sh,v,meant:tgt,...(bolt?{bolt:1,through:pierced}:{})});
  pierced.forEach(i=>fall(i,sh));
  if(U[v].k==='B'){ // бочка: падають усі поруч, сусідні бочки теж; мстять за найближчого до неї
   const boom=[],q=[v];s.live[v]=false;while(q.length){const z=q.shift();const h=ids((u,i)=>D(s.pos[i],s.pos[z])<=BLAST+1e-9);ev.push({t:'boom',i:z,hit:h.slice()});
     for(const i of h){if(U[i].k==='B'){s.live[i]=false;q.push(i)}else{fall(i,v);if(!s.live[i]&&!'FKM'.includes(U[i].k||'-'))boom.push(i)}}}
   if(!boom.length||!s.live[sh]){if(!friend&&monk())ev.push({t:'shame'});break}v=nearest(s,boom,s.pos[v],gap)}
  else if(s.sh[v]&&!bolt){s.sh[v]=false;ev.push({t:'clang',i:v});if(s.zz[v]){s.zz[v]=false;ev.push({t:'wake',i:v})}if(U[v].c===U[sh].c){ev.push({t:'sorry',a:sh,i:v});break}tgt=sh;sh=v;continue}
  else{fall(v,sh);if(s.live[v]){if(U[v].c===U[sh].c){ev.push({t:'sorry',a:sh,i:v});break}tgt=sh;sh=v;continue} // король устояв і відповідає
   if(U[v].k==='H'){ // кінь несеться туди, куди летіла стріла, і збиває всіх до стіни чи краю
    const a=s.pos[sh],p=s.pos[v],l=D(a,p),d=[(p[0]-a[0])/l,(p[1]-a[1])/l],off=q=>{const t=(q[0]-p[0])*d[0]+(q[1]-p[1])*d[1];return[t,Math.hypot(q[0]-p[0]-t*d[0],q[1]-p[1]-t*d[1])]};
    let far=99;for(const w of L.w||[]){const[t,o]=off(w);if(t>0&&o<R+.1)far=Math.min(far,t)}
    const run=ids(u=>u.k!=='B').map(i=>[i,...off(s.pos[i])]).filter(([,t,o])=>t>.02&&t<far&&o<R+.1).sort((m,n)=>m[1]-n[1]).map(r=>r[0]);
    ev.push({t:'horse',i:v,d,far:Math.min(far,12),hit:run});run.forEach(i=>fall(i,v))}
   if(U[v].k==='M'){ev.push({t:'shame'});break}
   if(!s.live[sh])break}
  if(friend||king&&!ids(u=>u.k==='K').length)break;if(monk()){ev.push({t:'shame'});break}
  // 2. помста
  const hv=i=>U[i].love?ids((u,j)=>j!==sh&&u.love===U[i].love&&can(j))[0]:undefined;if(hv(v)===undefined){const q=nearest(s,down.filter(i=>hv(i)!==undefined),s.pos[v]);if(q>=0)v=q}
  const lv=U[v].love?ids((u,i)=>u.love===U[v].love&&can(i))[0]:undefined;let next;
  if(lv!==undefined&&lv!==sh){next=lv;ev.push({t:'heart',i:lv,v})}
  else{if(U[v].c===U[sh].c){ev.push({t:'sorry',a:sh,i:v});break}
   next=nearest(s,ids((u,i)=>i!==sh&&mst(i)&&u.c===U[v].c),s.pos[v],gap);if(next<0){ev.push({t:'calm',c:U[v].c});break}ev.push({t:'angry',i:next,v})}
  tgt=sh;sh=next}
 return[fin(L,s,ev,friend,1),ev,gap]}
// 3. кінець. Один на всі дії: дотик, фокус друга й обмін. turn: чи це був дотик (лише тоді друг іде дорогою, а ходи скінчуються)
function fin(L,s,ev,friend,turn){const U=who(L,s),ids=f=>U.map((_,i)=>i).filter(i=>s.live[i]&&f(U[i],i)),g0=L.goal,men0=g0?men(L,s):0;
 // упав останній король, усі живі кидають луки й ідуть до героя. Йде до героя й той, хто лишився сам на весь дім (король теж рахується)
 const kings=ids(u=>u.k==='K').length,had=U.some(u=>u.k==='K');
 if(!friend&&!L.old){const arm=ids(u=>archer(u)),cnt={},tied=()=>{const f=ids(u=>u.k==='F');f.forEach(i=>{s.live[i]=false;s.jo.push(i)});return f};(kings?ids(u=>archer(u)||u.k==='K'):arm).forEach(i=>(cnt[U[i].c]=cnt[U[i].c]||[]).push(i));
  const g=had&&!kings?arm.slice():Object.values(cnt).filter(a=>a.length===1).map(a=>a[0]).filter(i=>archer(U[i]));if(!kings&&g.length===arm.length)ids(u=>u.k==='M').forEach(i=>g.push(i));
  if(g.length){g.forEach(i=>{s.live[i]=false;s.jo.push(i)});if(!men(L,s)&&!(g0&&g0.k==='walk'))tied().forEach(i=>g.push(i));ev.push({t:'join',ids:g,...(had&&!kings?{king:1}:{})})}
  else if(!g0&&!men(L,s)){const f=tied();if(f.length)ev.push({t:'join',ids:f,gate:1})}}
 let why;if(g0)why=aim(L,s,g0,men0,friend,ev,turn);
 if(friend)s.over='lose';else if(s.over);else if(!men(L,s))s.over='win';
 else if(L.taps&&s.taps>=L.taps||!legal(L,s).length||kings&&!g0&&!ids(u=>archer(u)).length)s.over='lose';
 if(s.over)ev.push({t:s.over,...(friend?{friend:1}:{}),...(why?{goal:why}:{})});return s}
// чи досягнуто мети: ставить s.over, віддає назву мети
function aim(L,s,g,men0,friend,ev,turn){if(friend)return;const free=p=>!(s.hero[0]===p[0]&&s.hero[1]===p[1])&&!L.u.some((u,i)=>s.live[i]&&s.pos[i][0]===p[0]&&s.pos[i][1]===p[1]);
 if(g.k==='want'){if(s.jo.includes(g.i))s.over='win';else if(!s.live[g.i])s.over='lose';else return;return'want'}
 const clear=!men(L,s),put=q=>{const j=ev.length&&ev.at(-1).t==='join'?ev.length-1:ev.length;ev.splice(j,0,...q)}; // поле чисте: дорога вільна, до мети доходять самі
 if(g.k==='gate'){if(D(s.hero,g.at)<=1.5){const a=L.u.map((_,i)=>i).filter(i=>s.live[i]&&L.u[i].k!=='B'&&D(s.pos[i],s.hero)<=g.r+1e-9);s.over='win';ev.push({t:'gate'});if(a.length){a.forEach(i=>{s.live[i]=false;s.jo.push(i)});ev.push({t:'join',ids:a,gate:1})}return'gate'}if(clear){s.hero=[[3,0],[2,0],[4,0]].find(p=>!(L.w||[]).some(w=>w+''===p+'')&&(L.u.every((u,i)=>!s.live[i]||s.pos[i]+''!==p+'')))||s.hero;s.over='win';put([{t:'gate',clear:1,to:s.hero.slice()}]);return'gate'}return}
 if(g.k==='walk'){if(clear){const q=g.path.slice(g.path.findIndex(p=>p+''===s.pos[g.i]+'')+1).filter(p=>p+''!==s.hero+'');if(q.length)s.pos[g.i]=q.at(-1).slice();put(q.map(p=>({t:'walk',i:g.i,to:p.slice(),clear:1})));if(s.live[g.i]){s.live[g.i]=false;s.jo.push(g.i);ev.push({t:'join',ids:[g.i],walk:1})}s.over='win';return'walk'}if(!turn||!s.live[g.i])return;const P=s.pos[g.i],k=g.path.findIndex(p=>p[0]===P[0]&&p[1]===P[1]),q=g.path[k+1];if(q&&free(q)){s.pos[g.i]=q.slice();ev.push({t:'walk',i:g.i,to:q.slice()});if(k+2===g.path.length){s.over='win';s.live[g.i]=false;s.jo.push(g.i);ev.push({t:'join',ids:[g.i],walk:1});return'walk'}}else if(q)ev.push({t:'stay',i:g.i});return}
 if(g.k==='dawn'){if(s.taps>=g.n&&men0){const a=L.u.map((_,i)=>i).filter(i=>s.live[i]&&L.u[i].k!=='B');if(a.length){a.forEach(i=>{s.live[i]=false;s.jo.push(i)});ev.push({t:'join',ids:a,dawn:1})}s.over='win';return'dawn'}if(!men(L,s)){s.over='lose';return'dawn'}}}
// свисток: кого можна покликати, коли підставляєш x
const canWhistle=(L,s,x)=>s.tr&&L.trick==='sv'?L.u.map((_,i)=>i).filter(i=>i!==x&&s.live[i]&&archer(L.u[i])&&!s.zz[i]&&!block(L,s,s.pos[i],s.hero,[i,x])):[];
// обмін: двоє чужих міняються місцями, ніхто не стріляє, дотик не витрачається
const canTrade=(L,s,i)=>s.tr&&L.trick==='ob'&&canTap(L,s,i);
function trade(L,s0,a,b){const s=clone(s0);s.tr=0;[s.pos[a],s.pos[b]]=[s.pos[b],s.pos[a]];const ev=[{t:'trade',a,b}];return[fin(L,s,ev),ev,[]]}
// ---- ДРУГ ---- L.dr: ключ фокуса з js/gurt.js, рівень готує arm(L,ключ). Раз на рівень, ходу не забирає, ніхто не стріляє.
//  ['yush',i] юшка: найближчий до героя лицар переходить до нього | ['vizo',x,y] віз: герой переїздить на вільне місце до двох кроків
//  ['koly',i] засинає, як соня | ['bary',x,y] барило на вільне місце | ['shch',i] щит | ['mlyn',i] летить геть від героя, доки не впреться
//  ['farb',i] стає такого кольору, як чужий сусід упритул (вгорі, збоку чи внизу) | ['svat',a,b] двоє сусідів різних кольорів закохані
//  у стані: dr чи є ще фокус, ov {i:{c,love}} нові кольори й пари. Барило лежить у L.u запасом із sp:1
//  іменних і людину з мети юшка не кличе: по них є свої рівні
const arm=(L,dr)=>dr?{...L,dr,u:dr==='bary'&&!L.u.some(u=>u.sp)?L.u.concat({x:-9,y:-9,c:-1,k:'B',sp:1}):L.u}:L;
const who=(L,s)=>s.ov?L.u.map((u,i)=>s.ov[i]?{...u,...s.ov[i]}:u):L.u;
const empty=(L,s,x,y)=>x>=0&&x<W&&y>=0&&y<H&&!(s.hero[0]===x&&s.hero[1]===y)&&!(L.w||[]).some(w=>w[0]===x&&w[1]===y)&&!L.u.some((_,i)=>s.live[i]&&s.pos[i][0]===x&&s.pos[i][1]===y);
const cells=(L,s,r)=>{const o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(empty(L,s,x,y)&&D([x,y],s.hero)<=r)o.push([x,y]);return o};
// куди штовхає млин: уздовж довшої осі від героя, до перешкоди
function shove(L,s,i){const p=s.pos[i],dx=p[0]-s.hero[0],dy=p[1]-s.hero[1],d=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];let q=p;while(empty(L,s,q[0]+d[0],q[1]+d[1]))q=[q[0]+d[0],q[1]+d[1]];return q}
const pairs=(L,s,f)=>{const U=who(L,s),o=[];for(let a=0;a<U.length;a++)if(s.live[a]&&archer(U[a]))for(let b=0;b<U.length;b++)if(b!==a&&s.live[b]&&U[a].c!==U[b].c&&D(s.pos[a],s.pos[b])<=1.5&&f(U,a,b,o))o.push([a,b]);return o};
const one=(L,s,f)=>L.u.map((_,i)=>i).filter(i=>s.live[i]&&f(L.u[i],i)).map(i=>[i]);
const put=(s,i,o)=>{s.ov={...s.ov,[i]:{...(s.ov||{})[i],...o}}};
// від кого фарба: найближчий лицар чи король іншого кольору
function hue(L,s,a){const U=who(L,s);return nearest(s,U.map((_,i)=>i).filter(i=>s.live[i]&&(archer(U[i])||U[i].k==='K')&&U[i].c!==U[a].c),s.pos[a])}
const FR={
 yush:{can:(L,s)=>{const i=nearest(s,one(L,s,(u,i)=>archer(u)&&!u.name&&!(L.goal&&L.goal.i===i)).map(q=>q[0]),s.hero);return i<0?[]:[[i]]},go(L,s,i){s.live[i]=false;s.sh[i]=false;s.jo.push(i)}},
 vizo:{can:(L,s)=>cells(L,s,2.3),go(L,s,x,y){s.hero=[x,y]}},
 koly:{can:(L,s)=>one(L,s,(u,i)=>archer(u)&&!s.zz[i]),go(L,s,i){s.zz[i]=true}},
 bary:{can:(L,s)=>cells(L,s,99),go(L,s,x,y){const i=L.u.findIndex(u=>u.sp);s.live[i]=true;s.pos[i]=[x,y]}},
 shch:{can:(L,s)=>one(L,s,(u,i)=>archer(u)&&!s.zz[i]&&!s.sh[i]),go(L,s,i){s.sh[i]=true}},
 mlyn:{can:(L,s)=>one(L,s,(u,i)=>isFoe(u)&&u.k!=='K'&&shove(L,s,i)!==s.pos[i]),go(L,s,i){s.pos[i]=shove(L,s,i)}},
 farb:{can:(L,s)=>one(L,s,(u,i)=>archer(u)&&hue(L,s,i)>=0&&D(s.pos[i],s.pos[hue(L,s,i)])<=1.01),go(L,s,a){put(s,a,{c:who(L,s)[hue(L,s,a)].c})}},
 svat:{can:(L,s)=>pairs(L,s,(U,a,b)=>a>b&&archer(U[b])&&!U[a].love&&!U[b].love),go(L,s,a,b){put(s,a,{love:99});put(s,b,{love:99})}}};
// усі ходи друга з цього стану
const friends=(L,s)=>s.dr&&!s.over&&FR[L.dr]?FR[L.dr].can(L,s).map(q=>[L.dr,...q]):[];
function friend(L,s0,m){const s=clone(s0);s.dr=0;FR[m[0]].go(L,s,m[1],m[2]);const ev=[{t:'druh',k:m[0],a:m[1],b:m[2],...(m[0]==='mlyn'?{to:s.pos[m[1]]}:m[0]==='farb'?{b:hue(L,s0,m[1]),c:who(L,s)[m[1]].c}:{})},...(m[0]==='yush'?[{t:'join',ids:[m[1]],yush:1}]:[])];return[fin(L,s,ev),ev,[]]}
// хід: число = дотик; ['sv',x,F] = свисток і дотик; ['ob',a,b] = обмін
const act=(L,s,m)=>Array.isArray(m)?FR[m[0]]?friend(L,s,m):m[0]==='sv'?tap(L,s,m[1],m[2]):trade(L,s,m[1],m[2]):tap(L,s,m);
function acts(L,s){const t=legal(L,s),r=t.slice();if(s.tr&&!s.over){if(L.trick==='sv')for(const x of t)for(const f of canWhistle(L,s,x))r.push(['sv',x,f]);if(L.trick==='ob')for(let i=0;i<t.length;i++)for(let j=0;j<i;j++)r.push(['ob',t[i],t[j]])}return r}
const key=s=>s.live.map(v=>v?1:0).join('')+s.sh.map(v=>v?1:0).join('')+s.zz.map(v=>v?1:0).join('')+s.tr+'t'+s.hero+'h'+s.hp.join('')+'|'+s.pos.map((p,i)=>s.live[i]?p:'').join(';')+(s.dr?'d':'')+(s.ov?'o'+JSON.stringify(s.ov):'');
// найкоротший шлях до перемоги. Повертає список дотиків, null нема в межах depth, undefined вперлись у ліміт
// want: номер людини, яка має перейти до героя. Обмін дотиком не рахується
function solve(L,s0=init(L),{depth=L.taps?L.taps-s0.taps:9,cap=60000,want=-1}={}){const M={...L,taps:0};let fr=[[s0,[]]],n=0;const seen=new Set();
 for(let d=0;d<depth;d++){const nx=[];
  if(M.trick==='ob')for(const[s,p]of fr.slice())if(s.tr)for(const m of acts(M,s))if(Array.isArray(m)){const z=act(M,s,m)[0];if(z.over==='win'&&(want<0||z.jo.includes(want)))return p.concat([m]);if(!z.over)fr.push([z,p.concat([m])])}
  for(const[s,p]of fr)for(const m of acts(M,s)){if(m[0]==='ob')continue;const[z]=act(M,s,m);if(z.over==='win'&&(want<0||z.jo.includes(want)))return p.concat([m]);if(z.over)continue;if(++n>cap)return undefined;if(d<depth-1){const k=key(z);if(!seen.has(k)){seen.add(k);nx.push([z,p.concat([m])])}}}fr=nx}return null}
// «Назад, де ще не пізно»: hist це стани від початку рівня; повертає номер останнього, з якого ще можна виграти
function rescue(L,hist){for(let i=hist.length-1;i>=0;i--){const s={...hist[i],over:null};if(L.taps&&s.taps>=L.taps)continue;if(solve(L,s,{cap:20000})!==null)return i}return 0}

G.R={W,init,isFoe,isMan,archer,block,nearest,near,canTap,legal,men,tap,canWhistle,canTrade,trade,arm,who,empty,shove,hue,friends,friend,act,acts,key,solve,rescue,R,BLAST,WALL,H};
})(globalThis.PID=globalThis.PID||{});

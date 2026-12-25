// Правила гри без графіки. Той самий файл рахує рівні й підказки.
(function(G){
'use strict';
// «Підстава», правила v2. Без графіки, без залежностей: один файл для гри, підказок і перевірки рівнів.
// Рівень: {id,taps,hero:[x,y],u:[{x,y,c,k?,hp?,love?}],w:[[x,y]...]}  taps:0 або нема = без ліміту
// Є король: перемога, коли впав останній. Нема короля: перемога, коли на полі нікого; одинаки самі йдуть до героя.
//  поле 7x9, x 0..6, y 0..8 (0 вгорі)
//  trick: 'sv' свисток | 'ob' обмін: фокус героя, раз на рівень. name: іменна людина. jo у стані: хто перейшов до героя
//  c: дім 0..4 (чернець -1, друг -2, бочка -1)
//  k: нема лучник | S щитник | H вершник | A арбалетник | Z соня | M чернець | K король | F звʼязаний друг | B бочка
//  hp: скільки стріл тримає король (1..3).  love: спільний номер пари закоханих.  old:1 вимикає правило одинака (лише для звірки з першою версією)
const W=7,H=9,R=.38,BLAST=1.5;
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function init(L){return{live:L.u.map(()=>true),sh:L.u.map(u=>u.k==='S'),zz:L.u.map(u=>u.k==='Z'),hp:L.u.map(u=>u.k==='K'?u.hp||1:0),pos:L.u.map(u=>[u.x,u.y]),hero:L.hero.slice(),taps:0,tr:L.trick?1:0,jo:[],over:null}}
const clone=s=>({live:s.live.slice(),sh:s.sh.slice(),zz:s.zz.slice(),hp:s.hp.slice(),pos:s.pos.slice(),hero:s.hero.slice(),taps:s.taps,tr:s.tr,jo:s.jo.slice(),over:s.over});
const isFoe=u=>u.k!=='B'&&u.k!=='F';
const isMan=isFoe;
const archer=u=>!'BMKF'.includes(u.k||'-');
// усе, що стоїть на лінії a->b, від ближчого: [{t,i}|{t,w}]
function line(L,s,a,b,skip){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,r=[];if(!l)return r;
 const chk=(p,o)=>{const t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l;if(t>.02&&t<.98&&Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)<R)r.push({...o,t})};
 for(let i=0;i<L.u.length;i++)if(s.live[i]&&!skip.includes(i))chk(s.pos[i],{i});
 for(const w of L.w||[])chk(w,{w});return r.sort((m,n)=>m.t-n.t)}
const block=(L,s,a,b,skip)=>line(L,s,a,b,skip)[0]||null;
// найближчий із списку до точки; нічия: вищий на екрані, потім лівіший. G збирає відрив від другого
function nearest(s,ids,p,G){let b=-1,bd=99,sd=99;for(const i of ids){const d=D(s.pos[i],p);if(d<bd-1e-9||Math.abs(d-bd)<1e-9&&(s.pos[i][1]<s.pos[b][1]||s.pos[i][1]===s.pos[b][1]&&s.pos[i][0]<s.pos[b][0])){sd=bd;bd=d;b=i}else if(d<sd)sd=d}if(G&&b>=0)G.push(sd-bd);return b}
const canTap=(L,s,x)=>!s.over&&s.live[x]&&isFoe(L.u[x])&&L.u[x].k!=='K';
const legal=(L,s)=>L.u.map((_,i)=>i).filter(i=>canTap(L,s,i));
const men=(L,s)=>L.u.reduce((a,u,i)=>a+(s.live[i]&&isFoe(u)?1:0),0);
// дотик по x. Повертає [стан, події, відриви «найближчий проти другого»]
// F: свисток, першим стріляє саме F (лише з canWhistle)
function tap(L,s0,x,F=-1){const s=clone(s0),ev=[],gap=[],U=L.u;s.taps++;const O=s.hero,X=s.pos[x];s.hero=X;s.pos[x]=O;ev.push({t:'swap',x,from:X,to:O});
 const can=i=>archer(U[i])&&!s.zz[i],mst=i=>can(i)||U[i].k==='K';// король сам не починає, але мстить за свій дім
 const ids=f=>U.map((_,i)=>i).filter(i=>s.live[i]&&f(U[i],i));
 let friend=false,king=false;
 // хтось упав; шум будить сонь поруч
 const fall=(i,by)=>{if(s.hp[i]>1){s.hp[i]--;ev.push({t:'king',i,by,hp:s.hp[i]});return}s.live[i]=false;s.sh[i]=false;ev.push({t:'fall',i,by});if(U[i].k==='F')friend=true;if(U[i].k==='K')king=true;
  ids((u,j)=>s.zz[j]&&D(s.pos[j],s.pos[i])<=BLAST+1e-9).forEach(j=>{s.zz[j]=false;ev.push({t:'wake',i:j})})};
 // 1. хто стріляє в підставленого: найближчий лучник, що його бачить
 if(F>=0){s.tr=0;ev.push({t:'whistle',i:F})}
 let sh=F>=0?F:nearest(s,ids((u,i)=>i!==x&&can(i)&&!block(L,s,s.pos[i],O,[i,x])),O,gap),tgt=x;
 if(sh<0){ // ніхто інший не бачить: ловить власну стрілу, якщо сам мав чисту лінію
  if(can(x)&&!block(L,s,X,O,[x])){ev.push({t:'own',i:x});fall(x,x)}else ev.push({t:'nobody'})}
 let guard=0;
 while(sh>=0&&guard++<80){
  const on=line(L,s,s.pos[sh],s.pos[tgt],[sh,tgt]),bolt=U[sh].k==='A';let v=tgt,pierced=[];
  if(bolt){ // арбалет прошиває всіх до цілі; спиняють лише стіна й бочка
   const stop=on.findIndex(o=>o.w||U[o.i].k==='B'),cut=stop<0?on:on.slice(0,stop);pierced=cut.map(o=>o.i);
   if(stop>=0){if(on[stop].w){if(!pierced.length){ev.push({t:'shot',a:sh,at:on[stop].w,wall:1,bolt:1});break}v=pierced.pop()}else v=on[stop].i}}
  else if(on[0]){if(on[0].w){ev.push({t:'shot',a:sh,at:on[0].w,wall:1});break}v=on[0].i}
  ev.push({t:'shot',a:sh,v,meant:tgt,...(bolt?{bolt:1,through:pierced}:{})});
  pierced.forEach(i=>fall(i,sh));
  if(U[v].k==='B'){ // бочка: падають усі поруч, сусідні бочки теж; мстять за найближчого до неї
   const boom=[],q=[v];s.live[v]=false;while(q.length){const z=q.shift();const h=ids((u,i)=>D(s.pos[i],s.pos[z])<=BLAST+1e-9);ev.push({t:'boom',i:z,hit:h.slice()});
     for(const i of h){if(U[i].k==='B'){s.live[i]=false;q.push(i)}else{fall(i,v);if(!s.live[i]&&!'FKM'.includes(U[i].k||'-'))boom.push(i)}}}
   if(!boom.length||!s.live[sh])break;v=nearest(s,boom,s.pos[v],gap)}
  else if(s.sh[v]&&!bolt){s.sh[v]=false;ev.push({t:'clang',i:v});if(U[v].c===U[sh].c){ev.push({t:'sorry',a:sh,i:v});break}tgt=sh;sh=v;continue}
  else{fall(v,sh);if(s.live[v]){if(U[v].c===U[sh].c){ev.push({t:'sorry',a:sh,i:v});break}tgt=sh;sh=v;continue} // король устояв і відповідає
   if(U[v].k==='H'){ // кінь несеться туди, куди летіла стріла, і збиває всіх до стіни чи краю
    const a=s.pos[sh],p=s.pos[v],l=D(a,p),d=[(p[0]-a[0])/l,(p[1]-a[1])/l],off=q=>{const t=(q[0]-p[0])*d[0]+(q[1]-p[1])*d[1];return[t,Math.hypot(q[0]-p[0]-t*d[0],q[1]-p[1]-t*d[1])]};
    let far=99;for(const w of L.w||[]){const[t,o]=off(w);if(t>0&&o<R+.1)far=Math.min(far,t)}
    const run=ids(u=>u.k!=='B').map(i=>[i,...off(s.pos[i])]).filter(([,t,o])=>t>.02&&t<far&&o<R+.1).sort((m,n)=>m[1]-n[1]).map(r=>r[0]);
    ev.push({t:'horse',i:v,d,far:Math.min(far,12),hit:run});run.forEach(i=>fall(i,v))}
   if(U[v].k==='M'){ev.push({t:'shame'});break}
   if(!s.live[sh])break}
  if(friend||king&&!ids(u=>u.k==='K').length)break;
  // 2. помста
  const lv=U[v].love?ids((u,i)=>u.love===U[v].love&&can(i))[0]:undefined;let next;
  if(lv!==undefined&&lv!==sh){next=lv;ev.push({t:'heart',i:lv,v})}
  else{if(U[v].c===U[sh].c){ev.push({t:'sorry',a:sh,i:v});break}
   next=nearest(s,ids((u,i)=>i!==sh&&mst(i)&&u.c===U[v].c),s.pos[v],gap);if(next<0){ev.push({t:'calm',c:U[v].c});break}ev.push({t:'angry',i:next,v})}
  tgt=sh;sh=next}
 // 3. кінець: упав останній король, усі живі кидають луки й ідуть до героя. На полі без короля йде до героя той, хто лишився сам на весь дім
 const kings=ids(u=>u.k==='K').length,had=U.some(u=>u.k==='K');
 if(!friend&&!L.old&&!kings){const arm=ids(u=>archer(u)),cnt={};arm.forEach(i=>(cnt[U[i].c]=cnt[U[i].c]||[]).push(i));
  const g=had?arm.slice():Object.values(cnt).filter(a=>a.length===1).map(a=>a[0]);if(g.length===arm.length)ids(u=>u.k==='M').forEach(i=>g.push(i));
  if(g.length){g.forEach(i=>{s.live[i]=false;s.jo.push(i)});L.u.forEach((u,i)=>{if(u.k==='F'&&s.live[i]&&!men(L,s)){s.live[i]=false;s.jo.push(i);g.push(i)}});ev.push({t:'join',ids:g,...(had?{king:1}:{})})}}
 if(friend)s.over='lose';else if(!men(L,s))s.over='win';
 else if(L.taps&&s.taps>=L.taps||!legal(L,s).length)s.over='lose';
 if(s.over)ev.push({t:s.over,...(friend?{friend:1}:{})});return[s,ev,gap]}
// свисток: кого можна покликати, коли підставляєш x
const canWhistle=(L,s,x)=>s.tr&&L.trick==='sv'?L.u.map((_,i)=>i).filter(i=>i!==x&&s.live[i]&&archer(L.u[i])&&!s.zz[i]&&!block(L,s,s.pos[i],s.hero,[i,x])):[];
// обмін: двоє чужих міняються місцями, ніхто не стріляє, дотик не витрачається
const canTrade=(L,s,i)=>s.tr&&L.trick==='ob'&&canTap(L,s,i);
function trade(L,s0,a,b){const s=clone(s0);s.tr=0;[s.pos[a],s.pos[b]]=[s.pos[b],s.pos[a]];return[s,[{t:'trade',a,b}],[]]}
// хід: число = дотик; ['sv',x,F] = свисток і дотик; ['ob',a,b] = обмін
const act=(L,s,m)=>Array.isArray(m)?m[0]==='sv'?tap(L,s,m[1],m[2]):trade(L,s,m[1],m[2]):tap(L,s,m);
function acts(L,s){const t=legal(L,s),r=t.slice();if(s.tr&&!s.over){if(L.trick==='sv')for(const x of t)for(const f of canWhistle(L,s,x))r.push(['sv',x,f]);if(L.trick==='ob')for(let i=0;i<t.length;i++)for(let j=0;j<i;j++)r.push(['ob',t[i],t[j]])}return r}
const key=s=>s.live.map(v=>v?1:0).join('')+s.sh.map(v=>v?1:0).join('')+s.zz.map(v=>v?1:0).join('')+s.tr+'t'+s.hero+'h'+s.hp.join('')+'|'+s.pos.map((p,i)=>s.live[i]?p:'').join(';');
// найкоротший шлях до перемоги. Повертає список дотиків, null нема в межах depth, undefined вперлись у ліміт
// want: номер людини, яка має перейти до героя. Обмін дотиком не рахується
function solve(L,s0=init(L),{depth=L.taps?L.taps-s0.taps:9,cap=60000,want=-1}={}){const M={...L,taps:0};let fr=[[s0,[]]],n=0;const seen=new Set();
 for(let d=0;d<depth;d++){const nx=[];
  if(M.trick==='ob')for(const[s,p]of fr.slice())if(s.tr)for(const m of acts(M,s))if(Array.isArray(m))fr.push([act(M,s,m)[0],p.concat([m])]);
  for(const[s,p]of fr)for(const m of acts(M,s)){if(m[0]==='ob')continue;const[z]=act(M,s,m);if(z.over==='win'&&(want<0||z.jo.includes(want)))return p.concat([m]);if(z.over)continue;if(++n>cap)return undefined;if(d<depth-1){const k=key(z);if(!seen.has(k)){seen.add(k);nx.push([z,p.concat([m])])}}}fr=nx}return null}
// «Назад, де ще не пізно»: hist це стани від початку рівня; повертає номер останнього, з якого ще можна виграти
function rescue(L,hist){for(let i=hist.length-1;i>=0;i--){const s={...hist[i],over:null};if(L.taps&&s.taps>=L.taps)continue;if(solve(L,s,{cap:20000})!==null)return i}return 0}

G.R={W,init,isFoe,isMan,archer,block,nearest,canTap,legal,men,tap,canWhistle,canTrade,trade,act,acts,key,solve,rescue,R,BLAST,H};
})(globalThis.PID=globalThis.PID||{});

// Дорога після останнього рівня: поля складає програма й перевіряє тим самим розв'язувачем. Поле n завжди те саме.
(function(G){
'use strict';const R=G.R;
// тема поля: розміри домів, хто ще є, скільки фокусів понад найменше
const T=[
 G.T.o({s:[5,4,3],x:1,n:''},{n:'road.t.0.n'}),G.T.o({s:[5,4,2],S:2,x:1,n:''},{n:'road.t.1.n'}),G.T.o({s:[6,4,3],H:2,x:1,n:''},{n:'road.t.2.n'}),G.T.o({s:[5,4,3],B:2,x:1,n:''},{n:'road.t.3.n'}),G.T.o({s:[5,3,3],K:1,hp:2,n:''},{n:'road.t.4.n'}),
 G.T.o({s:[5,4,3],L:2,x:1,n:''},{n:'road.t.5.n'}),G.T.o({s:[5,4,3],w:3,S:1,x:1,n:''},{n:'road.t.6.n'}),G.T.o({s:[5,4,4],Z:3,x:1,n:''},{n:'road.t.7.n'}),G.T.o({s:[4,3,3,2],x:1,n:''},{n:'road.t.8.n'}),G.T.o({s:[5,4,3],K:1,hp:2,w:2,n:''},{n:'road.t.9.n'}),
 G.T.o({s:[5,4,3],A:2,x:1,n:''},{n:'road.t.10.n'}),G.T.o({s:[5,4,3],M:1,S:1,x:1,n:''},{n:'road.t.11.n'}),G.T.o({s:[6,4,3],B:1,H:2,x:1,n:''},{n:'road.t.12.n'}),G.T.o({s:[5,4,3],L:1,Z:2,x:1,n:''},{n:'road.t.13.n'}),G.T.o({s:[5,4,4],K:1,hp:2,S:1,n:''},{n:'road.t.14.n'})];
// кожне третє поле важче: щонайменше три дотики й жодного зайвого фокусу
const TH=[G.T.o({s:[5,4,3],S:3,w:2,x:0,n:''},{n:'road.th.0.n'}),G.T.o({s:[4,3,3],K:1,hp:3,n:''},{n:'road.th.1.n'}),G.T.o({s:[4,3,3,2],Z:4,x:0,n:''},{n:'road.th.2.n'}),G.T.o({s:[4,3,3],K:1,hp:3,Z:2,n:''},{n:'road.th.3.n'}),G.T.o({s:[4,3,3,2],w:3,S:1,x:0,n:''},{n:'road.th.4.n'}),G.T.o({s:[4,4,3],K:1,hp:3,S:2,n:''},{n:'road.th.5.n'})];
function make(seed,t){const r=G.rng(seed),used=new Set(['3,8']),hero=[3,8];const cell=f=>{for(let i=0;i<300;i++){const x=r()*7|0,y=r()*9|0;if(!used.has(x+','+y)&&Math.hypot(x-3,y-8)>1.4&&(!f||f(x,y))){used.add(x+','+y);return[x,y]}}return null};
 const L={hero,u:[],w:[],taps:0};for(let i=0;i<(t.w||0);i++){const p=cell((x,y)=>y>0&&y<8);if(!p)return null;L.w.push(p)}
 // доми міняються кольорами від поля до поля
 const sh=(seed%5+5)%5,col=c=>(c+sh)%5;if(t.K){const p=cell((x,y)=>y<=2&&x>0&&x<6);L.u.push({x:p[0],y:p[1],c:col(0),k:'K',hp:t.hp})}
 t.s.forEach((n,c)=>{for(let i=0;i<n;i++){const p=cell();if(p)L.u.push({x:p[0],y:p[1],c:col(c)})}});const pl=()=>{const a=L.u.filter(u=>!u.k&&!u.love);return a[r()*a.length|0]};
 for(const k of['S','H','A','Z'])for(let i=0;i<(t[k]||0);i++)pl().k=k;for(let i=0;i<(t.M||0);i++){const u=pl();u.k='M';u.c=-1}for(let i=0;i<(t.B||0);i++){const p=cell((x,y)=>y>0&&y<8);if(p)L.u.push({x:p[0],y:p[1],c:-1,k:'B'})}
 for(let i=1;i<=(t.L||0);i++){const a=pl();a.love=i;const q=L.u.filter(u=>!u.k&&!u.love&&u.c!==a.c),b=q[r()*q.length|0];if(!b)return null;b.love=i}return L}
const falls=e=>e.reduce((a,x)=>a+(x.t==='fall'?1:0),0);
// шукає поле шматочками; віддає рівень
const FIRST=G.T.o({s:[5,4,3],w:2,S:1,x:0,n:''},{n:'road.first.n'});
// після п'ятнадцятого поля до теми додається ще хтось, щоб дорога не ходила колом
const PLUS=[null,G.T.o({w:2,n:''},{n:'road.plus.1.n'}),G.T.o({B:1,n:''},{n:'road.plus.2.n'}),G.T.o({Z:2,n:''},{n:'road.plus.3.n'}),G.T.o({A:1,n:''},{n:'road.plus.4.n'}),G.T.o({H:1,n:''},{n:'road.plus.5.n'})];
const vary=(t,k)=>{const p=PLUS[k%PLUS.length];if(!p)return t;const o={...t,n:t.n+p.n};for(const q in p)if(q!=='n')o[q]=(o[q]||0)+p[q];return o};
function*find(n,k0){if(G.Doroha&&G.Doroha.mine(n,k0))return yield*G.Doroha.find(n,k0);const hard=n%3===0,t=vary(hard?TH[(n/3-1)%TH.length]:n===1?FIRST:T[(n-1)%T.length],hard||n<16?0:1+(n-16+Math.floor((n-16)/15))%5);let best=null,bs=-1;for(let k=k0||0;k<(k0!==undefined?k0+1:hard?400:260);k++){const L=make(n*9973+k*31,t);if(k%2===0)yield;if(!L)continue;let s=R.init(L);const cap=hard?4000:t.K?1500:2500;const g=G.Solver.bfs({...L,taps:hard?4:3},s,cap,0);let q;for(;;){q=g.next();if(q.done)break;yield}const sol=q.value;if(k0!==undefined){if(sol)return fin(L,sol,n,k,t);return null}if(!sol||sol.length<(hard?3:2))continue;
  let ok=true,last=0,first=0,gap=9;for(const i of sol){const[z,e,gs]=R.tap(L,s,i);gap=Math.min(gap,...gs);last=falls(e);if(!first)first=last;s=z}
  // без нічиїх на потрібних ходах, найбільше наприкінці, навмання не проходиться
  let wins=0,m=0;const o=R.legal(L,R.init(L));for(const i of o){const z=R.tap(L,R.init(L),i)[0];if(z.over==='win')wins++;m++}if(gap<.06||last<(hard?2:3)||first<1||wins)continue;// навмання: 14 спроб, легкі поля відкидаємо
  let lk=0;const q0=G.rng(k+7),lim=t.K?6:sol.length+(t.x||0);for(let a=0;a<14;a++){let z=R.init(L);const M={...L,taps:lim};while(!z.over){const l=R.legal(M,z);z=R.tap(M,z,l[q0()*l.length|0])[0]}if(z.over==='win')lk++}yield;if(lk>(hard?2:n===1?2:4))continue;
  // перший дотик має щось важити: частина ходів одразу веде в глухий кут
  if(!t.K){const M={...L,taps:lim};let al=0,all=0;for(const i of o){all++;const z=R.tap(M,R.init(L),i)[0];if(z.over)continue;const g=G.Solver.bfs(M,z,900,0);let q;for(;;){q=g.next();if(q.done)break;yield}if(q.value!==null)al++}if(al>all*(n===1?.5:.75))continue}const sc=last+(last>=first?2:0)+sol.length+(gap>.12?1:0);if(sc>bs){bs=sc;best=[L,sol,k]}if(bs>=9+t.s.length-2)break}
 return best?fin(best[0],best[1],n,best[2],t):null}
function fin(L,sol,n,k,t){return{...L,id:1000+n,name:t.n,ask:'',taps:t.K?0:sol.length+(t.x||0),min:sol.length,sol,k}}
let job=null,ready=null;
const D={T,find,make,
 // готуємо наступне поле, поки гравець біля вогнища
 prep(n,k){if(ready&&ready.id===1000+n||job&&job.n===n)return;ready=null;job={n,g:find(n,k)}},
 step(ms){if(!job)return;const t=G.time();do{const r=job.g.next();if(r.done){ready=r.value||make1(job.n);job=null;return}}while(G.time()-t<ms)},
 get:n=>ready&&ready.id===1000+n?ready:null,busy:()=>!!job,put(L){ready=L;job=null}};
// запас, якщо пошук нічого не дав: справжній рівень з гри
function make1(n){const L=G.LEVELS[10+(n*7)%(G.LEVELS.length-10)];return{...L,id:1000+n,k:0}}
G.Road=D})(globalThis.PID=globalThis.PID||{});

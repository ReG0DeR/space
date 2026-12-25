// Клавіатура. Enter або пробіл тисне велику золоту; Tab і стрілки ходять кнопками, рамка показує, де ти; на полі стрілки вибирають лицаря, Enter ходить.
// Вибір лицаря це той самий палець на полі: пунктир показує, що буде. Дотик чи миша рамку ховають.
(function(G){
'use strict';
const{V,U,S,P,Scr,Art,clamp}=G,M=G.Menu,Sc=G.School,C=G.ui,TAU=Math.PI*2;
const K={id:null,on:false,shift:false,rep:false,held:false,spot:null,gold:[]};
const MUTE=['ground','pan','veil','ist','fin','ttl','box','kfield','card'];
const mid=h=>[h.x+h.w/2,h.y+h.h/2],live=h=>{const[a,b]=mid(h);return U.find(a,b)===h};
const list=()=>U.hits().filter(h=>h.f&&(!h.quiet||h.slide)&&!MUTE.includes(h.id)&&h.x+h.w>4&&h.y+h.h>4&&h.x<V.w-4&&h.y<V.h-4&&live(h));
const cur=()=>K.id===null?null:list().find(h=>h.id===K.id)||null;
{const b=U.begin;U.begin=()=>{K.gold=[];b()}}
{const b=U.btn;U.btn=function(x,id,cx,cy,w,h,o={}){b(x,id,cx,cy,w,h,o);if(o.kind==='gold'&&!o.dis&&!(id==='hint'&&Scr.at==='play'))K.gold.push(id)}}
const gold=()=>{const L=list();for(let i=K.gold.length-1;i>=0;i--){const h=L.find(q=>q.id===K.gold[i]);if(h)return h}return null};
const push=h=>{if(h.slide)return;const[a,b]=mid(h);G.A.wake();U.down(a,b);U.up(a,b)};
// рядками зверху вниз, у рядку зліва направо
const order=()=>{const L=list().sort((a,b)=>mid(a)[1]-mid(b)[1]),R=[];for(const h of L){const r=R[R.length-1];if(r&&Math.abs(mid(r[0])[1]-mid(h)[1])<Math.min(r[0].h,h.h)*.45)r.push(h);else R.push([h])}return R.flatMap(r=>r.sort((a,b)=>a.x-b.x))};
const DIR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
const best=(L,at,d,pos)=>{let b=null,n=1e9;for(const q of L){const[a,c]=pos(q),dx=a-at[0],dy=c-at[1],al=dx*d[0]+dy*d[1],pr=Math.abs(dx*d[1])+Math.abs(dy*d[0]);if(al<4)continue;/* вузько збоку береться лише тоді, коли попереду нікого */const v=al+pr*2.4+(pr>al*3.2?1e5:0);if(v<n){n=v;b=q}}return b};
// Карта ходів стрілок по полю. Звичайно це найближчий у той бік. Але коли до когось так не дійти жодним шляхом,
// одну з непотрібних стрілок повертаємо на нього, і то лише в справжній його бік. Тож дійти можна від кожного до кожного
const DS=Object.values(DIR);let nk='',nv=null;
function nav(L,pos){const p=L.map(pos),n=L.length,key=L.map((q,i)=>q.i+':'+p[i].map(Math.round)).join();if(key===nk)return nv;const I=L.map((_,i)=>i),N=I.map(i=>DS.map(d=>{const b=best(I.filter(j=>j!==i),p[i],d,j=>p[j]);return b===null?-1:b}));
 const from=s=>{const h=new Set([s]),st=[s];while(st.length)for(const t of N[st.pop()])if(t>=0&&!h.has(t)){h.add(t);st.push(t)}return h},all=()=>I.reduce((a,s)=>a+from(s).size,0);
 let was=all();for(let k=0;was<n*n&&k<n*2;k++){let g=null;const R=I.map(from),s=I.find(i=>R[i].size<n);for(const z of I)if(!R[s].has(z))for(const a of R[s])DS.forEach((d,j)=>{const x=p[z][0]-p[a][0],y=p[z][1]-p[a][1],al=x*d[0]+y*d[1],pr=Math.abs(x*d[1])+Math.abs(y*d[0]);if(al<4)return;const o=N[a][j];N[a][j]=z;const c=all();N[a][j]=o;const v=al+pr*2.4;if(c>was&&(!g||c>g.c||c===g.c&&v<g.v))g={a,j,z,c,v}});if(!g)break;N[g.a][g.j]=g.z;was=g.c}
 nk=key;return nv=new Map(L.map((q,i)=>[q.i,Object.fromEntries(Object.keys(DIR).map((k,j)=>[k,N[i][j]<0?null:L[N[i][j]]]))]))}
const go=(L,at,d,pos)=>{const m=nav(L,pos).get(at);return m?m[Object.keys(DIR).find(k=>DIR[k]===d)]:null};
// ---- поле ----
const field=()=>Scr.at==='play'&&!Scr.sheet&&!P.over&&P.st&&P.u;
const men=()=>{const pk=P.picks(),L=P.level();return P.u.filter(u=>(pk?pk.includes(u.i):G.R.canTap(L,P.st,u.i))&&(!Sc.on||Sc.may(u.i)))};
const px=u=>[V.X(u.x,u.y),V.Y(u.x,u.y)-V.c*.1];
// питання уроку посеред пострілів (вибираємо будь-кого, хто на полі) і приціл друга (вибираємо клітинку)
const ask=()=>field()&&Sc.on&&Sc.Ur&&Sc.Ur.ask&&P.busy,aid=()=>field()&&!P.busy&&G.Druh&&G.Druh.m;
const spots=()=>ask()?P.u.filter(u=>u.st!=='gone'&&u.k!=='B').map(u=>({i:u.i,x:u.x,y:u.y})):aid()?[...Array(G.R.W*G.R.H)].map((_,i)=>({i,x:i%G.R.W,y:Math.floor(i/G.R.W)})):null;
function roam(d){const L=spots();let c=L.find(q=>q.i===K.spot);if(!c||!d){const h=P.hero;c=L.slice().sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))[0]}else{const q=ask()?go(L,c.i,d,px):best(L.filter(z=>z!==c),px(c),d,px);if(q)c=q}K.spot=c?c.i:null;K.id=null;G.A.slide();return true}
function let0(){if(K.held){K.held=false;P.release(-99,-99,true)}}
function aim(u){K.id=null;const[a,b]=px(u);if(K.held)P.move(a,b);else{P.press(a,b);K.held=P.down}}
function pick(d){if(P.busy)return true;const L=men();if(!L.length)return false;const at=K.held&&P.sel>=0?px(P.u[P.sel]):[V.X(P.hero.x,P.hero.y),V.Y(P.hero.x,P.hero.y)];const free=L.filter(u=>!(K.held&&u.i===P.sel));
 let u=d?K.held&&L.some(q=>q.i===P.sel)?go(L,P.sel,d,px):best(free,at,d,px):null;if(!u&&!K.held)u=L.slice().sort((a,b)=>Math.hypot(px(a)[0]-at[0],px(a)[1]-at[1])-Math.hypot(px(b)[0]-at[0],px(b)[1]-at[1]))[0];if(u)aim(u);return true}
function enter(){const h=K.on&&cur();if(h){push(h);return true}
 const sp=spots();if(sp){const c=K.on&&sp.find(q=>q.i===K.spot);if(!c){K.on=true;return roam(null)}const[a,b]=px(c);K.spot=null;P.press(a,b);if(aid()||P.down||!ask())P.release(a,b,false);return true}
 if(field()){if(P.busy){P.press(-999,-999);return true}if(K.held){K.held=false;const u=P.u[P.sel];if(u){const[a,b]=px(u);P.release(a,b,false)}else P.release(-99,-99,true);return true}}
 const g=gold();if(g){push(g);return true}
 if(Scr.sheet)return true;if(Scr.at==='ist'){G.Istoria.tap();return true}if(Scr.at==='final'){G.Final.done();return true}
 if(field()){if(Sc.on&&!men().length){Sc.tapAny();return true}K.on=true;pick(null);return true}return true}
function tab(back){let0();const L=order();if(!L.length)return true;const h=K.on?cur():null;if(!h){const g=gold();K.id=(g||L[0]).id}else{const i=L.indexOf(h);K.id=L[(i+(back?L.length-1:1))%L.length].id}K.on=true;return true}
function arrow(k){const d=DIR[k],h=K.on?cur():null;
 // повзунок: ліворуч і праворуч міняють гучність
 if(h&&h.slide&&d[0]){h.slide(d[0]);return true}
 if(field()&&!h){K.on=true;return spots()?roam(d):pick(d)}
 if(Scr.at==='map'&&!Scr.sheet){if(!h)return false;const n=/^n(\d+)$/.exec(h.id);if(n&&d[1]){const to='n'+(+n[1]-d[1]),q=U.hits().find(z=>z.id===to);if(q){K.id=to;const y=mid(q)[1];if(y<V.h*.3||y>V.h*.66)G.Mapa.push(78*V.u*d[1])}return true}const q=best(list().filter(z=>z!==h),mid(h),d,mid);if(q){K.id=q.id;return true}return d[0]?true:false}
 if(Scr.sheet&&Scr.sheet.k==='help')return false;
 if(!h){const g=gold()||order()[0];if(!g)return false;K.on=true;K.id=g.id;return true}
 const q=best(list().filter(z=>z!==h),mid(h),d,mid);if(q)K.id=q.id;else if(field()&&d){K.id=null;return pick(d)}return true}
{const k0=G.key;G.key=function(k){if(!Scr.wipe){if(k==='Enter'||k===' '){if(K.rep)return true;return enter()}if(k==='Tab')return tab(K.shift);if(k==='Escape'&&K.held){let0();return true}if(DIR[k]&&arrow(k))return true}else if(k==='Tab'||k===' '||k==='Enter')return true;return k0(k)}}
// палець чи миша: рамки нема, вибраного з клавіатури лицаря відпускаємо
{const d=G.down;G.down=function(a,b){let0();K.on=false;K.id=K.spot=null;d(a,b)}}
{const b=M.back;M.back=function(){let0();return b()}}
{const st=Scr.step;Scr.step=function(dt){if(K.held&&(!field()||Scr.wipe||P.busy))let0();if(K.spot!==null&&!spots())K.spot=null;st(dt)}}
// ---- рамка ----
{const dr=Scr.draw;Scr.draw=function(x,dt){dr(x,dt);if(!K.on||Scr.wipe)return;const w=S.d.set.calm?0:Math.sin(C.now*.006)*1.2,ring=(f)=>{for(const[c,l]of[['#170d2b',7],['#fff',3.4]]){x.strokeStyle=c;x.lineWidth=l*V.u**.5;x.beginPath();f();x.stroke()}};x.save();
  if(K.held&&P.sel>=0&&P.u[P.sel]){const[a,b]=px(P.u[P.sel]);ring(()=>x.arc(a,b,V.c*.6+w,0,TAU))}else if(K.spot!==null&&spots()){const c=spots().find(q=>q.i===K.spot);if(c){const[a,b]=px(c);ring(()=>x.arc(a,b,V.c*.6+w,0,TAU))}}else{const h=cur();if(h){if(G.Nal)G.Nal.show(h);const p=5+w,r=/^n\d+$/.test(h.id)||Math.abs(h.w-h.h)<9*V.u&&h.w<60*V.u?h.w/2+p:Math.min(h.h/2,18*V.u)+p;ring(()=>Art.rr(x,h.x-p,h.y-p,h.w+p*2,h.h+p*2-(h.h>30*V.u?1:0),r))}}x.restore()}}
{const st=G.start;G.start=function(){addEventListener('keydown',e=>{K.shift=e.shiftKey;K.rep=e.repeat},true);st()}}
K.nav=()=>nav(spots()||men(),px);
G.Klava=K})(globalThis.PID=globalThis.PID||{});

// ЗРОБЛЕНО zibraty-pravyla.mjs із js/bii.js. Руками не правити: сервер і сторінка мусять мати той самий файл.
(function(G){'use strict';const R=G.KP={ver:'c0cd7da1'};
// математика, однакова до останнього знака в Chrome, Safari й на сервері
const sq=x=>x*x,ET=new Float64Array(2050);{let s=1;for(let n=14;n>0;n--)s=1-s/(64*n);ET[0]=1;for(let i=1;i<2050;i++)ET[i]=ET[i-1]*s}
const dexp=x=>{if(x>0)return 1/dexp(-x);x*=-64;if(x>=2048)return 0;const i=x|0;return ET[i]+(ET[i+1]-ET[i])*(x-i)},dtanh=x=>{const e=dexp(-2*Math.abs(x)),r=(1-e)/(1+e);return x<0?-r:r};
const dsin=x=>{const k=Math.round(x/3.141592653589793),r=x-k*3.141592653589793,z=r*r;let s=1;for(let n=21;n>1;n-=2)s=1-z*s/(n*(n-1));return(k&1?-r:r)*s};
R.dsin=dsin;
// Бій: поле, жива лінія, військо, котли. Жодного малювання: те саме рахує і сторінка, і перевірка в Node.
// Поле f: +1 моя земля, -1 чужа, кордон там, де 0. Лінія рухається, бо по обидва боки стоїть військо і тисне.
(function(G){
'use strict';
const W=40,clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=(x,y)=>Math.sqrt(x*x+y*y);
const T={D:2.4,r:3.2,ten:.42,shR:10.5,shT:.6,shG:7,shtR:9,sht:.3,
 dim:130,bik:.4,vat:6,tiah:5.5,vtr:6,           // в'язкість тіста й натяг
 htr:2.6,ht0:.35,vt:55,vk:7,df:.9,ord:1.2,osh:.72,osp:1.5,zt:.3,zo:.03,zm:4,vtoma:0,dod:0,vol:.7,riv:1,tr0:1.6,tr1:3.2,lyp:.7,tik:1.3,voda:.02,lid:.8,oz:1.9,zam:1,zal:12,zah:3,nas:2.2,nast:2.2, // як швидко набирає силу удар; втома далеко від дому; полонені вертаються
 p0:.28,p1:1.05,h:.62,k:1.7,vm:6,       // тиск спокою, тиск удару, стійкість, хід лінії
 share:.62,sig:4.4,run:18,              // яка частка війська стікається, як купчиться, як швидко біжить
 n0:27,cap:64,gain:4,fast:.16,every:2.7,spear:1.6,horse:2.4, // військо: старт, межа, хто вибігає з узятої хатки, як часто людина виходить із замку й хатки
 gar:6,garR:4.6,castle:8,
 palV:85,lyud:1.5,                              // замок шле на лінію одного свого раз на стільки секунд
 // споруди: за скільки секунд заряджається (казарма, лучники, гармата); скільки тримати палець; пауза між двома; клин: збір, біг до пальця, удар, ширина, як далеко; стріли: залпи, коло, скільки лежать; гармата: коло, скільки падає
 zarK:12,zarL:11,zarH:9,zarP:.22,zarM:.8,klZ:.42,klB:36,klV:27,klR:5.8,klD:13,strN:3,strR:7,strL:2.1,harR:5.6,harV:2,bereh:5.6}; // цап: замах, біг, ширина, як далеко, скільки летять люди, хода додому; скільки секунд хатка відпочиває після приколу
// Сила це люди, вони в замку. Споруда на полі заряджається, готова блимає; тисне її господар на лінію, і вона б'є рівно туди, де палець. koni: казарма, клин із довгими списами; hata: вежа лучників, залпи; zuby: вежа з гарматами, ядро
const CR=['zuby','koni','hata'],ZAR={koni:'zarK',hata:'zarL',zuby:'zarH'};

// риса місцевості: зима рівна; озеро взимку (лід) розганяє лінію; осінь: річка, перейти лише бродами; спека: піски, лінія в'язне; туман: не видно, де в нього густо
// вигин річки: хвиля з парабол, без синуса, щоб усюди рахувалась однаково
const hvyl=x=>{let u=(x-20)*.0557;u-=Math.floor(u);return .9*(u<.5?16*u*(.5-u):-16*(u-.5)*(1-u))};
const MIS={zyma:'Зима',lid:'Лід',osin:'Осінь',speka:'Спека',tuman:'Туман'};
class Bii{
 constructor(o={}){this.H=o.H||70;const N=this.N=W*this.H;this.sid=this.seed=o.seed||1+(Math.random()*2e9|0);this.bl=[0,0];this.bk=[T.bik,T.bik];// скільки людей лишається на боках язика
  this.R=()=>{this.sid=this.sid*16807%2147483647;return(this.sid-1)/2147483646};// випадок у кожного бою свій
  
  this.f=new Float32Array(N);this.g=new Float32Array(N);this.A=new Float32Array(N);this.B=new Float32Array(N);this.lab=new Int16Array(N);
  this.t=0;this.ev=[];this.over=0;this.live=false;this.cs=[];this.L=null;this.neck=[null,null];this.hard=o.hard||0;this.easy=!!o.easy;
  // замки: мій унизу (сторона 0), його вгорі (сторона 1)
  this.z=[{x:W/2,y:this.H-T.castle,hp:1,n:o.n&&o.n[0]||T.dim,q:0},{x:W/2,y:T.castle,hp:1,n:o.n&&o.n[1]||T.dim,q:0}];
  this.inp=[{on:false,x:0,y:0,p:0},{on:false,x:0,y:0,p:0}];this.foc=[null,null];
  this.own=[(o.own||[]).slice(),(o.own2||[]).slice()];this.riv=o.riv||[{},{}];this.ot=[{},{}];this.sig=[T.sig,T.sig];this.pryk=[];this.op=o.op||[[-7,0],[7,0],[-7,5.4]];this.op2=o.op2||[[-7.4,-.4],[7.6,-.4],[-7.4,5]];this.rk=[null,null];this.tr=[0,0];this.shb=T.share;this.shots=[];this.guard=[0,0];this.lost=[0,0];this.lx=[-99,-99];
  this.m=[[],[]];this.gt=[0,0];this.ln=o.ln||[1,1];// ln: у кого густіша лінія на початку (дужчий сусід)
  this.mz=o.mz||[.4,.4];this.hz=o.hz||[1,1];this.ter=o.ter||0;this.tysha=0;for(const z of this.z)z.n0=z.n;// mz: яку частку війська бере один розріз; hz: у скільки разів щедріша хатка на полі; ter: сусід, що не нападає, скільки секунд він терпить твою тишу
  // ватажок сусіда: видно, куди він їде, туди й ударить. Хто відріже його самого, лишить сусіда без голови
  this.gen={x:W/2,y:T.castle+6,tx:W/2,ty:T.castle+6,cap:0,mad:0,go:0};
  this.mis=MIS[o.mis]?o.mis:'zyma';this.mistse();
  this.sela=o.sela||this.place(o);this.mid=this.H/2;
  const a=(this.R()-.5)*(this.geo.oz?.9:3.2);this.w0=x=>this.H/2+a*dsin((x/W-.5)*6.283185307179586);
  for(let y=0;y<this.H;y++)for(let x=0;x<W;x++)this.f[y*W+x]=dtanh((y+.5-this.w0(x+.5))/1.2);
  this.f0=this.f.slice();this.trace();
  for(const s of[0,1]){const n=Math.round((T.n0+(s?this.hard*2:0))*this.ln[s]);for(let i=0;i<n;i++){const p=this.at(this.L,(i+.5)/n*this.L.len);this.m[s].push({uid:this.uid=(this.uid|0)+1,x:p.x,y:p.y,px:p.x,py:p.y,u:0,run:0,id:i,t:0,c:s})}}
  for(const v of this.sela){const d=v.y-this.H/2;if(v.o<0&&!o.sela)v.o=d>3?0:d<-3?1:-1;v.on=true;v.up=1;v.hot=this.easy?0:1}this.step(0)}
 // одна в мене, така сама навпроти в нього, посередині нічия іншого виду. Ніколи не на воді й не на льоду
 place(o){const H=this.H,m=H/2,k=(o.kinds||CR).slice();if(!o.kinds)for(let i=2;i>0;i--){const j=this.R()*(i+1)|0;[k[i],k[j]]=[k[j],k[i]]}
  const fl=this.R()<.5,d=H*(.13+this.R()*.03),x=7.5+this.R()*3,X=fl?x:W-x,g=this.geo,q=this.R(),v=(x,y,k)=>({x,y,k,o:-1,up:0,g:0});
  if(g.brid){const b=g.brid[fl?0:1],c=g.brid[fl?1:0],e=T.bereh;return[v(b.x,m+e,k[0]),v(c.x,m-e,k[0])]}// річка: по хатці на своєму березі коло броду, наосліп через воду
  if(g.oz){const e=(W/2-g.oz.a)/2-.4;return[v(e,m,k[0]),v(W-e,m,k[1])]}// озеро: обидві нічиї, на берегах
  const S=[v(X,m+d,k[0]),v(W-X,m-d,k[0]),v(14+q*12,m,k[1])];if(g.hai){const a=g.hai[0].y>m?0:1;S[0].x=g.hai[a].x;S[0].y=g.hai[a].y;S[1].x=g.hai[1-a].x;S[1].y=g.hai[1-a].y;S[2].x=W/2}
  return o.easy?[S[2]]:S}// перший бій: одна посередині
 // місцевість: що робить земля з лінією. mob: у скільки разів швидше чи повільніше вона тут повзе. Завжди однаково для обох боків
 mistse(){const H=this.H,m=H/2,mb=this.mob=new Float32Array(this.N).fill(1),g=this.geo={};if(this.mis==='osin'){// річка посередині, перейти можна лише бродами
   const d=this.R()*3;g.y=m;g.w=2.1;g.brid=[{x:8.5+d,w:4.2},{x:W-8.5-d,w:4.2}]}
  else if(this.mis==='speka'){const x=9+this.R()*5,d=7+this.R()*2.5;g.hai=[{x,y:m-d,r:6},{x:W-x,y:m+d,r:6}]}// гаї: у них лінія в'язне
  else if(this.mis==='lid'){g.oz={x:W/2,y:m,a:11,b:9.5}}// замерзле озеро: лінія летить туди й назад
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x+.5,Y=y+.5;let k=1;if(g.brid){const d=Math.abs(Y-g.y-hvyl(X));if(d<g.w){k=T.voda;for(const b of g.brid)if(Math.abs(X-b.x)<b.w)k=1}}if(g.hai)for(const h of g.hai){const d=hyp(X-h.x,Y-h.y);if(d<h.r)k=Math.min(k,.32+.4*clamp((d-h.r+1.5)/1.5,0,1))}if(g.oz){const d=hyp((X-g.oz.x)/g.oz.a,(Y-g.oz.y)/g.oz.b);if(d<1)k=1+T.oz*clamp((1-d)*4,0,1)}mb[y*W+x]=k}}
 // --- поле ---
 val(x,y){x=clamp(x-.5,0,W-1.001);y=clamp(y-.5,0,this.H-1.001);const i=x|0,j=y|0,a=x-i,b=y-j,q=j*W+i,f=this.f;return(f[q]*(1-a)+f[q+1]*a)*(1-b)+(f[q+W]*(1-a)+f[q+W+1]*a)*b}
 grad(x,y){const e=.8,gx=this.val(x+e,y)-this.val(x-e,y),gy=this.val(x,y+e)-this.val(x,y-e),l=hyp(gx,gy)||1;return[gx/l,gy/l]}
 // лінії рівня нуль: усі, впорядковані точками. Кордон той, що ділить обидва замки
 trace(){const f=this.f,H=this.H,N=this.N,nb=this.nb||(this.nb=new Int32Array(N*4)),st=this.st||(this.st=new Int32Array(N*2)),s=this.sk=(this.sk||0)+1,E=[];
  const add=(e,q)=>{if(st[e]!==s){st[e]=s;nb[e*2]=nb[e*2+1]=-1;E.push(e)}if(nb[e*2]<0)nb[e*2]=q;else nb[e*2+1]=q},seg=(a,b)=>{add(a,b);add(b,a)};
  for(let y=0;y<H-1;y++)for(let x=0,i=y*W;x<W-1;x++,i++){const a=f[i]>0,b=f[i+1]>0,c=f[i+W+1]>0,d=f[i+W]>0;if(a===b&&b===c&&c===d)continue;
   const t=i,r=N+i+1,o=i+W,l=N+i,n=(a!==b)+(b!==c)+(c!==d)+(d!==a);
   if(n===2){const q=[];if(a!==b)q.push(t);if(b!==c)q.push(r);if(c!==d)q.push(o);if(d!==a)q.push(l);seg(q[0],q[1])}
   else if((f[i]+f[i+1]+f[i+W]+f[i+W+1]>0)===a){seg(t,r);seg(o,l)}else{seg(t,l);seg(r,o)}}
  const pt=e=>{if(e<N){const x=e%W,y=e/W|0,k=f[e]/(f[e]-f[e+1]);return[x+.5+k,y+.5]}e-=N;const x=e%W,y=e/W|0,k=f[e]/(f[e]-f[e+W]);return[x+.5,y+.5+k]};
  const cs=[],go=(e,op)=>{const xs=[],ys=[];const e0=e;let p=-1;while(e>=0&&st[e]===s){st[e]=-s;const q=pt(e);xs.push(q[0]);ys.push(q[1]);const a=nb[e*2],b=nb[e*2+1],n=a!==p&&a>=0&&st[a]===s?a:b>=0&&st[b]===s?b:-1;p=e;e=n}
   // клітинка кожного боку біля першої точки: чия земля поруч
   const k=e0<N?[e0,e0+1]:[e0-N,e0-N+W];const ca=f[k[0]]>0?k[0]:k[1];/* куди йде лінія, видно з двох клітинок обабіч першої точки: нахил на крутому краї вирви зрідка бреше, і земля вивертається */cs.push({x:xs,y:ys,op,a:ca,b:f[k[0]]>0?k[1]:k[0],o:xs.length>1?(xs[1]-xs[0])*((ca/W|0)+.5-ys[0])-(ys[1]-ys[0])*(ca%W+.5-xs[0]):0})};
  for(const e of E)if(st[e]===s&&nb[e*2+1]<0)go(e,true);for(const e of E)if(st[e]===s)go(e,false);
  // відкриті кінці дотягуємо до краю поля
  for(const c of cs){if(c.op){for(const j of[0,1]){const n=c.x.length,i=j?n-1:0,x=c.x[i],y=c.y[i];let X=x,Y=y;if(x<.6)X=0;else if(x>W-.6)X=W;else if(y<.6)Y=0;else if(y>H-.6)Y=H;if(X!==x||Y!==y){if(j){c.x.push(X);c.y.push(Y)}else{c.x.unshift(X);c.y.unshift(Y)}}}}
   else{c.x.push(c.x[0]);c.y.push(c.y[0])}
   // моя земля завжди праворуч по ходу: зліва направо, коли я внизу
   const n=c.x.length,q=Math.min(n-2,n>>1);if(q>=0){const dx=c.x[q+1]-c.x[q],dy=c.y[q+1]-c.y[q],mx=(c.x[q]+c.x[q+1])/2,my=(c.y[q]+c.y[q+1])/2,g=this.grad(mx,my);if(c.o<0){c.x.reverse();c.y.reverse()}}
   const s=c.s=new Float32Array(n);for(let i=1;i<n;i++)s[i]=s[i-1]+hyp(c.x[i]-c.x[i-1],c.y[i]-c.y[i-1]);c.len=s[n-1]||.01}
  this.cs=cs;if(!cs.length)return;if(cs.length===1){this.L=cs[0];return}
  this.split()}
 // земля відрізана від свого замку переходить тому, хто відрізав
 split(){const f=this.f,H=this.H,N=this.N,lab=this.lab,cs=this.cs;lab.fill(0);let n=0;const size=[0],mine=[0],Q=this.q||(this.q=new Int32Array(N));
  for(let i=0;i<N;i++){if(lab[i])continue;const m=f[i]>0;n++;let a=0,b=0;Q[b++]=i;lab[i]=n;while(a<b){const c=Q[a++],x=c%W;if(x>0&&!lab[c-1]&&f[c-1]>0===m){lab[c-1]=n;Q[b++]=c-1}if(x<W-1&&!lab[c+1]&&f[c+1]>0===m){lab[c+1]=n;Q[b++]=c+1}if(c>=W&&!lab[c-W]&&f[c-W]>0===m){lab[c-W]=n;Q[b++]=c-W}if(c<N-W&&!lab[c+W]&&f[c+W]>0===m){lab[c+W]=n;Q[b++]=c+W}}size[n]=b;mine[n]=m}
  const ci=s=>(this.z[s].y|0)*W+(this.z[s].x|0),h=[lab[ci(0)],lab[ci(1)]];
  if(f[ci(0)]<=0||f[ci(1)]>0){if(!this.L)this.L=cs.reduce((a,b)=>b.len>a.len?b:a);return}
  let main=null;for(const c of cs)if(lab[c.a]===h[0]&&lab[c.b]===h[1]&&(!main||c.len>main.len))main=c;
  if(main)this.L=main;else if(!this.L)this.L=cs[0];
  const near=(b,L)=>{let q=1e9;for(let i=0;i<L.x.length;i++){const d=sq(L.x[i]-b.px)+sq(L.y[i]-b.py);if(d<q)q=d}return q};
  for(let c=1;c<=n;c++){if(c===h[0]||c===h[1])continue;const s=mine[c]?0:1,e=1-s,to=e?-1:1,rim=cs.filter(q=>q!==main&&(lab[q.a]===c||lab[q.b]===c));
   if(size[c]>=9&&main&&this.live){this.rk[e]=null;const got=[];for(const b of this.m[s]){if(b.run)continue;const dm=near(b,main);for(const q of rim)if(near(b,q)<dm){got.push(b);break}}
    let bd=1e9,cx=0,cy=0;for(const q of rim)for(let i=0;i<q.x.length;i++)for(let j=0;j<main.x.length;j+=2){const d=sq(q.x[i]-main.x[j])+sq(q.y[i]-main.y[j]);if(d<bd){bd=d;cx=(q.x[i]+main.x[j])/2;cy=(q.y[i]+main.y[j])/2}}
    // один розріз усього війська не бере: хто ближче до шийки, той проривається додому
    const gen0=this.gen,vz0=s===1&&!gen0.cap&&lab[clamp(gen0.y|0,0,H-1)*W+clamp(gen0.x|0,0,W-1)]===c,mx=this.skilky(s,vz0);if(got.length>mx){got.sort((a,b)=>hyp(b.x-cx,b.y-cy)-hyp(a.x-cx,a.y-cy));for(const b of got.splice(mx)){b.run=1;b.wait=.05;b.pr=1.2;b.lo=0}}
    this.m[s]=this.m[s].filter(b=>!got.includes(b));for(const b of got){b.c=e;b.run=1;b.wait=.18+hyp(b.x-cx,b.y-cy)*.045;b.flip=b.wait;(this.dom||(this.dom=[])).push(b)}
    const gc=this.gen,vz=s===1&&!gc.cap&&lab[clamp(gc.y|0,0,H-1)*W+clamp(gc.x|0,0,W-1)]===c;if(vz)gc.cap=T.vtr;
    const zz=this.z[s],bulo=zz.n;if(got.length>=3||vz){// втрачені діра в лінії: замок одразу шле стільки ж своїх. Не стало кого слати, замок упав
     const nn=got.length+(vz?T.vat:0);const vo=this.volia(s,got.length,vz);zz.n=zz.n-nn<2?0:zz.n-nn;zz.hp=zz.n/T.dim;zz.q+=got.length;if(vo>0){zz.pol-=vo;zz.n-=vo;zz.hp=zz.n/T.dim;for(let i=0;i<vo;i++)(this.dom||(this.dom=[])).push({x:zz.x+(this.R()-.5)*3,y:zz.y,px:zz.x,py:zz.y,run:1,wait:.5+i*.05,c:e,kd:0,vo:1,id:i,t:0,u:0,nw:1});this.ev.push({k:'volia',s:e,n:vo})}this.z[e].pol=(this.z[e].pol||0)+got.length;zz.hit=1;this.lost[s]++;this.lx[s]=cx}
    this.ev.push({k:'kotel',v:got.length>=3||vz?Math.min(bulo,this.vsi(s,got.length,vz,this.vk)):got.length,s,vz,gx:gc.x,gy:gc.y,hp:zz.n,n:got.length,size:size[c],x:cx,y:cy,rim:rim.map(q=>({x:q.x.slice(),y:q.y.slice(),op:q.op}))})}
   for(let i=0;i<N;i++)if(lab[i]===c){f[i]=to*.96;const x=i%W;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,j=i+dy*W+dx;if(X<0||X>=W||j<0||j>=N||lab[j]!==h[e])continue;let ok=true;for(const[u,v]of[[2,0],[-2,0],[0,2],[0,-2]]){const k=j+v*W+u;if(k>=0&&k<N&&X+u>=0&&X+u<W&&lab[k]===h[s])ok=false}if(ok&&f[j]*to<.9)f[j]=to*.9}}}
  this.cs=main?[main]:cs}
 // скільки полонених утече, коли відріжуть n людей: до 70 % від них, та останніх дванадцятьох замок утримає. vsi: уся втрата, її й обіцяє число
 mezha(s){const z=this.z[s];return Math.max(14,Math.ceil(this.mz[s]*Math.max(z.n0,z.n)))}
 skilky(s,vz){return Math.max(3,this.mezha(s)-(vz?T.vat:0))}
 volia(s,n,vz){const z=this.z[s],v=n+(vz?T.vat:0);return this.vk=Math.max(0,Math.min(Math.round(n*T.vol),z.pol||0,Math.floor(z.n-v-T.zal),this.mezha(s)-v))}
 vsi(s,n,vz,k){n=Math.min(n,this.skilky(s,vz));return n+(vz?T.vat:0)+(n<3&&!vz?0:k===undefined?this.volia(s,n,vz):k)}
 at(L,u){const s=L.s,n=s.length;u=clamp(u,0,L.len);let a=0,b=n-1;while(b-a>1){const m=a+b>>1;if(s[m]<=u)a=m;else b=m}const k=(u-s[a])/((s[b]-s[a])||1);return{x:L.x[a]+(L.x[b]-L.x[a])*k,y:L.y[a]+(L.y[b]-L.y[a])*k}}
 near(L,x,y,a=-1e9,b=1e9){let q=1e9,u=0;const X=L.x,Y=L.y,s=L.s;for(let i=0;i<X.length-1;i++){if(s[i+1]<a||s[i]>b)continue;const dx=X[i+1]-X[i],dy=Y[i+1]-Y[i],l=dx*dx+dy*dy||1e-6,k=clamp(((x-X[i])*dx+(y-Y[i])*dy)/l,0,1),d=sq(X[i]+dx*k-x)+sq(Y[i]+dy*k-y);if(d<q){q=d;u=s[i]+(s[i+1]-s[i])*k}}return{u,d:Math.sqrt(q)}}

 step(dt){const L=this.L,f=this.f,H=this.H,N=this.N;this.t+=dt;
  // 1. куди тисне кожен: точка кордону найближча до пальця
  // X,Y це куди веде рука; сама точка біжить туди не швидше за palV, однаково для пальця, миші й на будь-якому екрані. vid: палець піднято, точка добігає
  for(const q of this.inp){if(!q.on){q.vid=0;continue}if(q.X===undefined)continue;const x=q.X-q.x,y=q.Y-q.y,d=hyp(x,y),m=T.palV*dt;if(d<=m){q.x=q.X;q.y=q.Y}else{q.x+=x/d*m;q.y+=y/d*m}if(q.vid&&(d<=m||(q.vt=(q.vt||0)+dt)>.15)){q.vid=0;q.on=false}}
  for(const s of[0,1]){const q=this.inp[s];this.tr[s]=Math.max(0,this.tr[s]-dt);q.tv=clamp((this.tr[s]-T.tr0)/(T.tr1-T.tr0),0,1);q.p+=((q.on?1:0)-q.p)*Math.min(1,dt*16);q.pl=q.on?Math.max(q.pl||0,q.p):(q.pl||0)*(1-Math.min(1,dt*T.lyp));// підняв палець: тиск зникає одразу, а юрба розходиться не вмить
   let F=this.foc[s];
   if(q.on){// новий дотик шукає найближче місце; далі тримаємось того самого берега, навіть коли палець уже перейшов чужий язик
    if(!F||q.nw){const n=this.near(L,q.x,q.y);F=this.foc[s]={u:n.u,d:n.d,x:0,y:0,ht:T.ht0,pull:0,by:n.d<4.5||n.d<9.5&&this.val(q.x,q.y)*(s?-1:1)<0};q.nw=0;q.nd=1;q.was=false;const p=this.at(L,n.u);F.x=p.x;F.y=p.y;}
    else{const c=this.near(L,F.x,F.y).u,n=this.near(L,q.x,q.y,c-7,c+7);if(n.d>12){const a=this.near(L,q.x,q.y);if(a.d<4){n.u=a.u;n.d=a.d}}F.u=n.u;F.d=n.d}
    const p=this.at(L,F.u),sl=dt?hyp(p.x-F.x,p.y-F.y)/dt:0;
    // удар набирає силу там, де палець тисне, і розсипається, коли він лише ковзає вздовж лінії
    const gg=this.grad(p.x,p.y),al=dt?Math.abs(-(p.x-F.x)*gg[1]+(p.y-F.y)*gg[0])/dt:0;F.ht=clamp(F.ht+(al>7?-dt*3.2:dt*T.htr),.22,1);F.x=p.x;F.y=p.y;const l=hyp(q.x-p.x,q.y-p.y)||1,dx=(q.x-p.x)/l,dy=(q.y-p.y)/l,k=s?-1:1;
    // тиснемо, лише коли між лінією й пальцем чужа земля
    let v=1;for(const e of[.9,1.8])v=Math.min(v,this.val(p.x+dx*Math.min(e,l),p.y+dy*Math.min(e,l))*k);F.go=clamp((.25-v)/.6,0,1);const a=Math.min(l,2.2);F.ax=p.x+dx*a*F.go;F.ay=p.y+dy*a*F.go;
    // потягнув палець до себе: лінія йде за ним, сусідові відкривається вм'ятина
    const inn=this.val(q.x,q.y)*k>.6&&F.go<.05&&F.by;F.hd=F.d<5&&F.go<.3&&this.val(q.x,q.y)*k>-.2?(F.hd||0)+dt:Math.max(0,(F.hd||0)-dt);F.df=F.hd>0&&F.go<.3?T.df*clamp(2.2-F.hd,0,1)*(1-F.pull):0;// палець на своїй землі: тут стоїмо насмерть
    if(F.go<.3&&F.pull<.3&&this.val(q.x,q.y)*k>-.2)this.tr[s]=Math.min(T.tr1+1,this.tr[s]+dt*2);// довго стояти юрбою на місці люди не хочуть і розходяться по лінії; новий дотик цього не обнуляє
    F.pull+=((inn?clamp((l-3)/2,0,1):0)-F.pull)*Math.min(1,dt*8)}
   else if(F){if(q.pl<.05)this.foc[s]=null;else{const n=this.near(L,F.x,F.y);F.u=n.u;F.go=0;F.df=0;F.pull=0}}}
  this.nakaz(dt);
  // 2. військо стоїть уздовж лінії й стікається до пальця, як намистини по нитці
  this.A.fill(0);this.B.fill(0);
  for(const s of[0,1]){const M=this.m[s],F=this.foc[s],q=this.inp[s],G2=s?this.B:this.A,cut=this.rk[s],tik=F?clamp(((F.pull||0)-.25)*3,0,1)*q.p:0,ord=T.zam&&tik<.5?this.rk[1-s]:null;// потягнув палець до себе: «назад!», і всі, хто в язику, тікають додому
   for(const b of M){b.t+=dt;if(b.pr>0)b.pr=Math.max(0,b.pr-dt);if(b.lez&&!b.run)b.lez=0;if(b.run){if(b.pol>0)b.pol=Math.max(0,b.pol-dt);if(b.wait>0){b.wait-=dt;continue}const n=this.near(L,b.x,b.y),p=this.at(L,n.u);const d=hyp(p.x-b.x,p.y-b.y),st=T.run*(b.kd===1?1.9:1.15)*dt;if(d<=st+.4){b.run=0;if(b.kd===1)b.nk=T.nast;b.px=p.x;b.py=p.y;b.u=n.u}else{b.x+=(p.x-b.x)/d*st;b.y+=(p.y-b.y)/d*st;b.px=b.x;b.py=b.y}continue}b.u=this.near(L,b.px,b.py).u}
   // піші стоять по всій лінії й частиною стікаються до пальця; вершники всі мчать до пальця
   for(const kd of[0,1]){const on=M.filter(b=>!b.run&&(b.kd===1)===(kd===1));if(!on.length)continue;on.sort((a,b)=>a.u-b.u);const n=on.length,sp=T.run*(kd?T.horse:1)*(cut?T.osp:1)*(1+tik*T.tik);
    const K=64,c=this.cum||(this.cum=new Float32Array(65)),sh=cut?(kd?.94:T.osh):F?(kd?.94:T.share)*q.pl*(1-Math.max(.6*(F.pull||0),tik))*(1-q.tv):0,sg=cut?3.4:this.sig[s];let S=0;const w=this.wt||(this.wt=new Float32Array(64));const gd=this.guard[s],gk=gd&&this.neck[s];let g1=0,g2=0;if(gk){g1=this.near(L,gk.ax,gk.ay).u;g2=this.near(L,gk.bx,gk.by).u}
    for(let i=0;i<K;i++){const u=(i+.5)/K*L.len;w[i]=cut?dexp(-.5*sq((u-cut.a)/sg))+dexp(-.5*sq((u-cut.b)/sg)):F?dexp(-.5*sq((u-F.u)/sg)):0;S+=w[i]}
    // решта тримає лінію завширшки з поле: боки довгого язика лишаються майже порожні
    const bs=this.bsw||(this.bsw=new Float32Array(64));let Q=0;{let a=this.at(L,0);for(let i=0;i<K;i++){const b=this.at(L,(i+1)/K*L.len),l=hyp(b.x-a.x,b.y-a.y)||1;bs[i]=this.bk[s]*(1-tik)+(1-this.bk[s]*(1-tik))*Math.abs(b.x-a.x)/l;Q+=bs[i];a=b}}
    c[0]=0;for(let i=0;i<K;i++)c[i+1]=c[i]+(1-sh)*bs[i]/Q+(S?sh*w[i]/S:0);
    // навчений сусід лишає сторожу біля шийки
    if(gk){let Z=0;const w2=this.wg||(this.wg=new Float32Array(64));for(let i=0;i<K;i++){const u=(i+.5)/K*L.len;w2[i]=dexp(-.5*sq((u-g1)/3))+dexp(-.5*sq((u-g2)/3));Z+=w2[i]}let a=0,p=0;for(let i=0;i<K;i++){const o=c[i+1];a+=(o-p)*(1-gd)+gd*w2[i]/Z;p=o;c[i+1]=a}}
    let j=0;const nf=1/3.2;
    for(let i=0;i<n;i++){const b=on[i],t=(i+.5)/n*c[K];while(j<K-1&&c[j+1]<t)j++;let u=(j+(t-c[j])/((c[j+1]-c[j])||1))/K*L.len;
     if(ord&&ord.a!==undefined){const l=ord.kr===-1?-1:Math.min(ord.a,ord.b),h=ord.kr===1?L.len+1:ord.kr===-1?ord.a:Math.max(ord.a,ord.b);if(b.lo===ord)u=clamp(u,l+.6,h-.6);else if(u>l&&u<h)u=u-l<h-u&&l>0||h>L.len?l:h}const sl=this.mis==='lid'?Math.max(1,this.mob[Math.min(H-1,b.py|0)*W+Math.min(W-1,b.px|0)]*T.lid):1,d=clamp(u-b.u,-sp*sl*dt,sp*sl*dt);// на льоду ковзають і люди
     if(b.nk>0)b.nk=Math.max(0,b.nk-dt);b.v=dt?d/dt:0;b.u+=d;const p=this.at(L,b.u);b.px=b.x=p.x;b.py=b.y=p.y;
     const X=p.x-.5,Y=p.y-.5,ww=(1-T.vtoma*clamp((s?p.y-H*.5:H*.5-p.y)/(H*.36),0,1))*nf*1.35,x0=Math.max(0,Math.ceil(X-3.6)),x1=Math.min(W-1,Math.floor(X+3.6)),y0=Math.max(0,Math.ceil(Y-3.6)),y1=Math.min(H-1,Math.floor(Y+3.6));
     for(let y=y0;y<=y1;y++){const e=(y-Y)*(y-Y);for(let x=x0;x<=x1;x++){const r=e+(x-X)*(x-X);if(r<13)G2[y*W+x]+=ww*(1-r/13)*(1-r/13)}}}}}
  // ватажок: їде по своїй землі
  {const g=this.gen;if(g.zh>0)g.zh=Math.max(0,g.zh-dt);if(g.cap>0){g.cap-=dt;if(g.cap<=0){g.cap=0;g.x=this.z[1].x;g.y=this.z[1].y+2;g.nw=1}}else{const d=hyp(g.tx-g.x,g.ty-g.y),v=Math.min(d,(g.mad?21:17)*dt);if(d>.05){g.x+=(g.tx-g.x)/d*v;g.y+=(g.ty-g.y)/d*v}g.far=d;
    const q=this.val(g.x,g.y);if(q>-.75){const e=this.grad(g.x,g.y),k=Math.min(1,dt*16)*(q+.9)*1.6;g.x=clamp(g.x-e[0]*k,1,W-1);g.y=clamp(g.y-e[1]*k,1,H-1)}}}
  // 3. лінія повзе туди, де сильніше
  if(dt)this.flow(dt);
  // 4. звідки люди: із замку і з кожної хатки під твоїм кольором, по одному, на очах
  const live=this.live&&!this.over;
  for(const v of this.sela){const q=this.val(v.x,v.y),o=q>.35?0:q<-.35?1:v.o;if(o!==v.o){const bulo=v.o;v.o=o;if(this.easy&&bulo===0)v.hz=v.hot;/* перший бій: відібрали хатку, але наповнювати її наново не доведеться */if(!(v.bi>0))v.hot=this.easy?v.hz||0:1;this.ev.push({k:'selo',v,s:o,bulo})}// щойно взята готова одразу, якщо не била хвилину тому з іншого боку
   if(live){v.bi=Math.max(0,(v.bi||0)-dt);if(this.easy&&v.o===1)v.hot=0;else if(v.o>=0&&v.hot<1){v.hot=Math.min(1,v.hot+dt/(T[ZAR[v.k]]*(this.easy?.24:1)/this.syla(v.o,v.k)));if(v.hot>=1)this.ev.push({k:'hotova',v,s:v.o})}}}
  if(live)this.zaryad(dt);
  if(this.pryk.length)this.prykoly(dt,live);
  if(live)for(const s of[0,1]){const z=this.z[s];this.gt[s]+=dt;if(z.q>0&&this.gt[s]>=T.fast){this.gt[s]=0;z.q--;this.born(s,z.x+(this.R()-.5)*2,z.y+(s?2:-2),0,0,z)}
   // замок потроху шле своїх на лінію
   this.ot[s].l=(this.ot[s].l===undefined?T.lyud:this.ot[s].l)-dt;if(this.ot[s].l<=0){this.ot[s].l=T.lyud;if(this.m[s].length<T.cap)this.born(s,z.x+(this.R()-.5)*3,z.y+(s?2:-2),0,0,z)}}
  // полонені біжать жити до мого замку
  if(this.dom){for(const b of this.dom){const z=this.z[b.c],d=hyp(z.x-b.x,z.y-b.y),st=T.run*1.5*dt;if(b.wait>0)b.wait-=dt;else if(d<2.5){b.end=1;z.n++;this.ev.push({k:'dim',s:b.c})}else{b.x+=(z.x-b.x)/d*st;b.y+=(z.y-b.y)/d*st;b.px=b.x;b.py=b.y}}this.dom=this.dom.filter(b=>!b.end)}
  // замок відстрілюється: хто стоїть у колі, той падає по одному. Зате кожен під мурами б'є в число сусіда
  if(live){for(const s of[0,1]){const z=this.z[s],e=1-s,M=this.m[e];let c=0,bb=null,bd=1e9;for(const b of M){if(b.run)continue;const d=hyp(b.px-z.x,b.py-z.y);if(d<T.shtR)c++;if(d<T.shR&&!b.cil){const k=d+(b.id%7)*.6;if(k<bd){bd=k;bb=b}}}
    z.c=c;z.sg=c>2;if(c>2)z.n=Math.max(0,z.n-dt*T.sht*c*(z.n<40?2:1)*(s&&this.easy?1.4:1));z.hp=Math.min(1,z.n/T.dim);
    // спершу поодинокі стріли, далі густіше: є час схаменутись
    z.zl=clamp((z.zl||0)+(bb?dt/T.shG:-dt/3),0,1);z.st=(z.st||0)-dt;if(bb&&z.st<=0){z.st=1.25+(T.shT-1.25)*z.zl;bb.cil=1;this.shots.push({s,b:bb,x:z.x+(this.R()-.5)*4,y:z.y-1,t:0})}}
   for(const o of this.shots){o.t+=dt;if(o.t>=.34&&!o.end){o.end=1;const e=1-o.s,i=this.m[e].indexOf(o.b);if(i>=0)this.vpav(e,o.b)}}if(this.shots.length)this.shots=this.shots.filter(o=>!o.end)}
  // січа: б'єш туди, де він стоїть густо, губиш своїх; де рідко, проходиш задарма
  if(live&&T.zt)for(const s of[0,1]){const F=this.foc[s],q=this.inp[s];if(!F||q.p<.5||F.go*F.ht<.35||this.rk[s])continue;const near=M=>{let c=0,k=null;for(const b of M){if(b.run)continue;const d=sq(b.px-F.x)+sq(b.py-F.y);if(d<22){c++;if(!k||this.R()<1/c)k=b}}return[c,k]},a=near(this.m[s]),d=near(this.m[1-s]);
   this.bl[s]+=dt*T.zt*Math.max(0,d[0]-T.zm);this.bl[1-s]+=dt*T.zo*Math.max(0,a[0]-T.zm)*(d[0]>T.zm?1:0);for(const[e,k]of[[s,a[1]],[1-s,d[1]]])if(this.bl[e]>=1){this.bl[e]--;if(k)this.vpav(e,k)}}
  // затягнулось: люди перебігають туди, де землі більше. Відтиснутого це добиває, рівним каже: тисни
  if(live&&T.vt){this.lt=(this.lt||0)-dt;if(this.lt<=0){this.lt=.5;let l=0;for(let i=0;i<N;i+=3)if(f[i]>0)l+=3;this.zem=l/N}
   if(this.t>T.vt){const l=this.zem-.5,s=l>0?1:0,z=this.z[s];this.vb=(this.vb||0)+dt*Math.max(0,Math.abs(l)-.02)*T.vk*(1+(this.t-T.vt)/20);if(this.vb>=1){this.vb--;if(z.n>0){z.n=Math.max(0,z.n-1);z.hp=Math.min(1,z.n/T.dim);(this.dom||(this.dom=[])).push({x:z.x+(this.R()-.5)*3,y:z.y,px:z.x,py:z.y,run:1,wait:0,c:1-s,kd:0,vt:1,id:this.t*10|0,t:0,u:0,nw:1});this.ev.push({k:'vtik',s})}}}}
  // сусід, що сам не нападає (Мур): стоїш і мовчиш надто довго, і твої люди нудяться та йдуть до нього
  if(live&&this.ter){const F=this.foc[0];if(F&&F.go>.3&&this.inp[0].p>.5||this.rk[0])this.tysha=0;else this.tysha+=dt;if(this.tysha>this.ter){this.tb=(this.tb||0)+dt*Math.min(6,1+(this.tysha-this.ter)*.35);if(this.tb>=1){this.tb--;const z=this.z[0];if(z.n>0){z.n=Math.max(0,z.n-1);z.hp=Math.min(1,z.n/T.dim);(this.dom||(this.dom=[])).push({x:z.x+(this.R()-.5)*3,y:z.y,px:z.x,py:z.y,run:1,wait:0,c:1,kd:0,vt:1,id:this.t*10|0,t:0,u:0,nw:1});this.ev.push({k:'vtik',s:0})}}}}
  if(dt)this.trace();
  if(!this.over&&this.live)for(const s of[0,1])if(this.z[s].n<=0&&!this.over){this.over=s?1:-1;this.ev.push({k:s?'win':'lose'})}
 }
 // один упав: на його місце виходить інший із замку
 vpav(e,b){const i=this.m[e].indexOf(b);if(i<0)return;this.m[e].splice(i,1);const z=this.z[e];if(z.n>0){z.n=Math.max(0,z.n-1);z.q++}this.ev.push({k:'vbyto',s:e,x:b.px,y:b.py,kd:b.kd})}
 // --- приколи ---
 syla(s,k){return(1+.12*(Math.min(4,this.riv[s][k]||1)-1))*this.hz[s]}
 // хто справді тисне на лінію, у того б'є найближча готова споруда. Дотик, розріз чи відступ її не чіпають
 zaryad(dt){for(const s of[0,1]){const q=this.inp[s],F=this.foc[s];q.zp=Math.max(0,(q.zp||0)-dt);const ok=q.on&&F&&F.go>.3&&F.pull<.1&&q.p>.6&&!this.rk[s]&&!q.cut;q.zt=ok?(q.zt||0)+dt:0;if(q.zt<T.zarP||q.zp>0)continue;
   let v=null,m=1e9;for(const h of this.sela)if(h.o===s&&h.hot>=1){const d=hyp(h.x-F.x,h.y-F.y);if(d<m){m=d;v=h}}if(!v)continue;q.zp=T.zarM;v.hot=0;v.bi=5;const P=this.syla(s,v.k),o={k:v.k,s,v,x:v.x,y:v.y,t:0,n:0};
   if(v.k==='koni')Object.assign(o,{st:0,d:0,dx:0,dy:s?1:-1,D:T.klD*P,r:T.klR});else if(v.k==='hata')Object.assign(o,{z:0,r:T.strR,L:[]});else Object.assign(o,{a:0,b:0,T:0,r:T.harR*Math.sqrt(P)});this.pryk.push(o);this.ev.push({k:'pryk',s,kd:v.k,v})}}
 // точка на лінії під пальцем і куди він тисне
 cil(s,o){const F=this.foc[s];if(F&&(this.inp[s].on||!o.c)){const k=s?1:-1,l=hyp(F.ax-F.x,F.ay-F.y);let x=l>.1?(F.ax-F.x)/l:0,y=l>.1?(F.ay-F.y)/l:k;y+=k*.7;const m=hyp(x,y)||1;return o.c=[F.x,F.y,x/m,y/m,clamp(l*.55,2.4,4.4)]}return o.c||[o.x,o.y,0,s?1:-1,2.6]}
 // людину підкинуло: летить і гепається, далі біжить назад на лінію
 kyd(b,x,y,T0){b.x0=b.px;b.y0=b.py;b.x=b.px=clamp(x,1,W-1);b.y=b.py=clamp(y,1.5,this.H-1.5);b.run=1;b.wait=b.pol=b.polT=T0;b.nk=0}
 // земля в крузі одразу стає моєю
 vyrv(s,x,y,r){const f=this.f,k=s?-1:1;for(let j=Math.max(0,y-r-2|0);j<=Math.min(this.H-1,y+r+2|0);j++)for(let i=Math.max(0,x-r-2|0);i<=Math.min(W-1,x+r+2|0);i++){const v=clamp((r-hyp(i+.5-x,j+.5-y))/1.3,-1,1)*.96,q=j*W+i;if(v>f[q]*k)f[q]=v*k}}
 prykoly(dt,live){for(const c of this.pryk){c.t+=dt;const s=c.s,e=1-s,z=this.z[e];if(!live&&c.k!=='koni'){c.end=1;continue}
   if(c.k==='koni'){// клин: збирається коло казарми, біжить до пальця, тоді пробиває лінію туди, куди тиснеш
    if(c.st===0){if(c.t>=T.klZ){c.st=1;c.t=0}}
    else if(c.st===1){const q=this.cil(s,c),a=q[0]-q[2]*2.5,b=q[1]-q[3]*2.5,d=hyp(a-c.x,b-c.y),st=T.klB*dt;if(d<=st+.3||c.t>2){c.st=2;c.t=0;c.dx=q[2];c.dy=q[3]}else{c.dx=(a-c.x)/d;c.dy=(b-c.y)/d;c.x+=c.dx*st;c.y+=c.dy*st}}
    else if(c.st===2){const st=T.klV*dt;c.x+=c.dx*st;c.y+=c.dy*st;c.d+=st;if(live)this.vyrv(s,c.x-c.dx*1.2,c.y-c.dy*1.2,c.r);
     for(const b of this.m[e])if(!b.run&&hyp(b.px-c.x,b.py-c.y)<c.r){const q=(b.px-c.x)*-c.dy+(b.py-c.y)*c.dx,u=5+this.R()*5;this.kyd(b,b.px+c.dx*u-c.dy*(q*1.3+(this.R()-.5)*5),b.py+c.dy*u+c.dx*(q*1.3+(this.R()-.5)*5),.7+this.R()*.4);c.n++}
     if(!c.b&&c.n>1){c.b=1;this.ev.push({k:'buc',s,x:c.x,y:c.y})}
     if(c.d>=c.D||hyp(c.x-z.x,c.y-z.y)<T.shR+1||c.x<2.5||c.x>W-2.5||!live){c.st=3;c.t=0}}
    else if(c.t>=.8)c.end=1;continue}
   if(c.k==='hata'){// лучники: кілька залпів, кожен падає туди, де палець тоді
    if(c.z<T.strN&&c.t>=.15+c.z*.45){c.z++;const q=this.cil(s,c),a=clamp(q[0]+q[2]*q[4],1,W-1),b=q[1]+q[3]*q[4];c.a=a;c.b=b;c.L.push({a,b,t:0,T:.45+hyp(a-c.x,b-c.y)/70});this.ev.push({k:'zalp',s,v:c.v,a,b})}
    for(const o of c.L){o.t+=dt;if(o.t<o.T||o.end)continue;o.end=1;let n=0;for(const m of this.m[e].slice())if(!m.run&&hyp(m.px-o.a,m.py-o.b)<c.r){n++;if(n===1){this.vpav(e,m);continue}this.kyd(m,m.px+(this.R()-.5)*2,m.py+(e?-1:1)*(1.5+this.R()*2),T.strL+this.R()*.7);m.lez=1}this.ev.push({k:'strily',s,a:o.a,b:o.b,x:o.a,y:o.b,r:c.r,n})}
    c.L=c.L.filter(o=>!o.end);if(c.z>=T.strN&&!c.L.length)c.end=1;continue}
   if(!c.T){if(c.t<.22)continue;const q=this.cil(s,c);c.a=clamp(q[0]+q[2]*q[4],2,W-2);c.b=clamp(q[1]+q[3]*q[4],T.castle+c.r+2,this.H-T.castle-c.r-2);c.t=0;c.T=.4+hyp(c.a-c.v.x,c.b-c.v.y)/60;this.ev.push({k:'postril',s,v:c.v,a:c.a,b:c.b})}
   else if(c.t>=c.T){c.end=1;this.vyrv(s,c.a,c.b,c.r);let n=0;for(const m of this.m[e].slice())if(!m.run){const X=m.px-c.a,Y=m.py-c.b,d=hyp(X,Y)||1;if(d<c.r+1){n++;if(n<=T.harV){this.vpav(e,m);continue}const u=c.r+1.5+this.R()*4;this.kyd(m,c.a+X/d*u,c.b+Y/d*u,.75+this.R()*.35)}}this.ev.push({k:'vybuh',s,x:c.a,y:c.b,a:c.a,b:c.b,r:c.r,n})}}
  this.pryk=this.pryk.filter(c=>!c.end)}
 born(s,x,y,w,kd=0,v=null){this.m[s].push({uid:this.uid=(this.uid|0)+1,from:v,kd,x,y,px:x,py:y,u:0,run:1,wait:w,id:this.m[s].length+(this.t*10|0),t:0,c:s,nw:1})}
 tasama(k){if(!k)return null;const L=this.L,a=this.near(L,k.ax,k.ay),b=this.near(L,k.bx,k.by),p=this.at(L,a.u),q=this.at(L,b.u),d=hyp(p.x-q.x,p.y-q.y);if(a.d>3||b.d>3||d>10||Math.abs(a.u-b.u)<d*1.5)return null;return{...k,ax:p.x,ay:p.y,bx:q.x,by:q.y,d,u0:Math.min(a.u,b.u),u1:Math.max(a.u,b.u)}}
 // провів пальцем упоперек шийки, хай і одним помахом: це наказ. Люди біжать на обидва береги й доріжуть самі
 nakaz(dt){const L=this.L;for(const s of[0,1]){const q=this.inp[s];
   const v=q.on&&q.was?hyp(q.x-q.lx,q.y-q.ly):0;q.lx=q.x;q.ly=q.y;q.st=q.on&&v<3*dt?(q.st||0)+dt:0;// спинився на мить: звідси й починається рух. Коло спершу наводять, а тоді ріжуть
   if(q.on){if(!q.was||q.nd||q.st>.1){q.nd=0;q.st=0;const n=this.neck[1-s];q.sx=q.x;q.sy=q.y;q.cut=0;q.k0=n?{...n}:null;q.kt=0}q.kt+=dt;
     // ріжеш ту шийку, яку бачив, коли торкнувся: поки ведеш, поруч могла знайтись інша, вужча
     for(const k of[this.neck[1-s],q.kt<.7?this.tasama(q.k0):null])
     if(k&&!this.rk[s]&&!q.cut&&k.d<10.1&&k.n>2){const rz=q.rz;const l=k.d||1,ux=(k.bx-k.ax)/l,uy=(k.by-k.ay)/l,al=(x,y)=>(x-k.ax)*ux+(y-k.ay)*uy,of=(x,y)=>Math.abs((y-k.ay)*ux-(x-k.ax)*uy),a=al(q.sx,q.sy),b=al(q.x,q.y);
       if(rz||Math.min(hyp(q.sx-k.ax,q.sy-k.ay),hyp(q.sx-k.bx,q.sy-k.by))<6&&of(q.sx,q.sy)<4.5&&of(q.x,q.y)<4.5&&Math.abs(b-a)>l*.6&&Math.max(a,b)>l*.6&&Math.min(a,b)<l*.4){q.cut=1;q.rz=0;this.rk[s]={ax:k.ax,ay:k.ay,bx:k.bx,by:k.by,t:0,f:T.ord,ea:k.ax<.1||k.ax>W-.1,eb:k.bx<.1||k.bx>W-.1};const o=this.rk[s];if(o.ea||o.eb)o.kr=k.u0<.1?-1:1;
         // хто був у язику, коли ти різонув, той там і лишається: скільки обіцяло число, стільки й відріжеш, якщо шийку не врятують
         if(T.zam)for(const b of this.m[1-s])if(!b.run)b.lo=b.u>k.u0&&b.u<k.u1?o:0}}}
   q.was=q.on;q.rz=0;
   const o=this.rk[s];if(o){o.t+=dt;const st=(x,y)=>{const n=this.near(L,x,y),p=this.at(L,n.u);return[p.x,p.y,n.u]};
     if(!o.ea){const p=st(o.ax,o.ay);o.ax=p[0];o.ay=p[1];o.a=p[2]}if(!o.eb){const p=st(o.bx,o.by);o.bx=p[0];o.by=p[1];o.b=p[2]}if(o.ea){o.ay=o.by;o.a=o.b}if(o.eb){o.by=o.ay;o.b=o.a}
     const d=hyp(o.ax-o.bx,o.ay-o.by);o.f=T.ord+clamp((4.4-d)/1.8,0,1)*1.4+clamp(o.t-.6,0,2)*1.1;if(o.t>3.2||d>12)this.rk[s]=null}}}
 flow(dt){const mb=this.mob,f=this.f,g=this.g,H=this.H,N=this.N,A=this.A,B=this.B,q0=this.foc[0],q1=this.foc[1],p0=this.inp[0].p,p1=this.inp[1].p,z=this.z,c0=this.rk[0],c1=this.rk[1];
  // розріз наказано: тиснуть обидва береги шийки
  const bank=(k,X,Y)=>Math.max(dexp(-(sq(X-k.ax)+sq(Y-k.ay))/14),dexp(-(sq(X-k.bx)+sq(Y-k.by))/14))*k.f;
  const gz=T.gar*clamp(1-(this.t-60)/60,.25,1),rr=2*4.6*4.6,gr=2*T.garR*T.garR;
  // береги майже зійшлись: клац, далі само
  const sn=(k,q)=>k&&q&&k.d<4.2&&Math.min(hyp(q.x-k.ax,q.y-k.ay),hyp(q.x-k.bx,q.y-k.by))<4.5?1+1.6*clamp((4.2-k.d)/1.8,0,1):1,n0=sn(this.neck[1],q0),n1=sn(this.neck[0],q1),pu0=q0&&p0>.02?q0.pull*p0:0,pu1=q1&&p1>.02?q1.pull*p1:0;
  for(let y=0;y<H;y++){const u=y?-W:0,d=y<H-1?W:0;for(let x=0,i=y*W;x<W;x++,i++){const c=f[i],l=f[x?i-1:i],r=f[x<W-1?i+1:i],a=f[i+u],b=f[i+d];
    if(c>.995&&l>.995&&r>.995&&a>.995&&b>.995){g[i]=1;continue}if(c<-.995&&l<-.995&&r<-.995&&a<-.995&&b<-.995){g[i]=-1;continue}
    const lap=l+r+a+b-4*c,gx=(r-l)*.5,gy=(b-a)*.5,g2=gx*gx+gy*gy;let v=T.D*lap+T.r*c*(1-c*c);
    if(g2>.002){// забираємо зайвий натяг, щоб язики не втягувались самі
     const lu=f[i+u-(x?1:0)],ru=f[i+u+(x<W-1?1:0)],ld=f[i+d-(x?1:0)],rd=f[i+d+(x<W-1?1:0)],xy=(rd-ld-ru+lu)*.25,k=((r+l-2*c)*gy*gy-2*gx*gy*xy+(a+b-2*c)*gx*gx)/(g2+.004);v-=(T.D-T.ten)*k}
    const e=1-c*c;if(e>.01){const X=x+.5,Y=y+.5;let ka=0,kb=0;
     if(q0&&p0>.02)ka=Math.max(q0.go*q0.ht*n0,q0.df||0)*p0*dexp(-(sq(X-q0.ax)+sq(Y-q0.ay))/rr);if(q1&&p1>.02)kb=Math.max(q1.go*q1.ht*n1,q1.df||0)*p1*dexp(-(sq(X-q1.ax)+sq(Y-q1.ay))/rr);
     if(c0)ka=Math.max(ka,bank(c0,X,Y));if(c1)kb=Math.max(kb,bank(c1,X,Y));
     const ga=gz*dexp(-(sq(X-z[0].x)+sq(Y-z[0].y))/gr),gb=gz*dexp(-(sq(X-z[1].x)+sq(Y-z[1].y))/gr);
     let va=A[i]*(T.p0+T.p1*ka)-T.h*(B[i]+gb),vb=B[i]*(T.p0+T.p1*kb)-T.h*(A[i]+ga);va=va>0?va:0;vb=vb>0?vb:0;
     const mx=T.vm+clamp((Math.max(va,vb)-3)*.8,0,3.5);let F=clamp(T.k*(va-vb),-mx,mx)*mb[i];if(pu0>.01)F-=T.tiah*pu0*dexp(-(sq(X-q0.x)+sq(Y-q0.y))/rr);if(pu1>.01)F+=T.tiah*pu1*dexp(-(sq(X-q1.x)+sq(Y-q1.y))/rr);v+=F*e*.83}
    let n=c+v*dt;n=n>1?1:n<-1?-1:n;
g[i]=n}}
  this.f=g;this.g=f;
  // мури стоять, поки ціле коло: замок не можна просто накрити
  if(!this.over)for(const s of[0,1]){const z=this.z[s],k=s?-1:1;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const i=((z.y|0)+dy)*W+(z.x|0)+dx;if(i>=0&&i<N&&this.f[i]*k<.9)this.f[i]=.9*k}}}


 // шийка: найвужче місце чужого язика, де його можна перетиснути. s: чий язик
 necks(){const L=this.L,n=Math.min(110,Math.ceil(L.len/1.1)),P=[];for(let i=0;i<=n;i++){const p=this.at(L,L.len*i/n);p.s=L.len*i/n;P.push(p)}
  const ar=new Float32Array(n+1);for(let i=1;i<=n;i++)ar[i]=ar[i-1]+(P[i-1].x*P[i].y-P[i].x*P[i-1].y)*.5;
  const best=[null,null],try1=(a,b,i,j,area,arc)=>{const d=hyp(a.x-b.x,a.y-b.y);if(d>10||d<.8||arc<13)return;const s=area>0?1:0,q=Math.abs(area);if(q<18)return;
    for(const k of[.25,.5,.75])if(this.val(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k)*(s?-1:1)<.0)return;
    const sc=q/(d+2.2)/(d+2.2);if(!best[s]||sc>best[s].sc)best[s]={s,ax:a.x,ay:a.y,bx:b.x,by:b.y,d,area:q,sc,u0:P[i].s,u1:P[j].s}};
  for(let i=0;i<=n;i++){for(let j=i+8;j<=n;j++){const a=P[i],b=P[j];if(Math.abs(a.x-b.x)>10||Math.abs(a.y-b.y)>10)continue;try1(a,b,i,j,-(ar[j]-ar[i]+(b.x*a.y-a.x*b.y)*.5),P[j].s-P[i].s)}}
  // язик попід самим краєм поля: шийка між лінією і краєм
  if(L.op)for(let i=6;i<=n-6;i++){const a=P[i];if(P[0].x<.1&&a.x<7){const b={x:0,y:a.y};try1(b,a,0,i,-(ar[i]+(a.x*b.y-b.x*a.y)*.5+(b.x*P[0].y-P[0].x*b.y)*.5),P[i].s+3)}if(P[n].x>W-.1&&a.x>W-7){const b={x:W,y:a.y};try1(a,b,i,n,-(ar[n]-ar[i]+(P[n].x*b.y-b.x*P[n].y)*.5+(b.x*a.y-a.x*b.y)*.5),L.len-P[i].s+3)}}
  for(const s of[0,1]){const k=best[s];if(k){k.n=this.m[s].filter(b=>!b.run&&b.u>k.u0&&b.u<k.u1).length;k.v=Math.min(this.z[s].n,this.vsi(s,k.n));k.sm=Math.min(k.n,this.skilky(s))>=this.z[s].n-2}}
  return this.neck=best}
}
G.MIS=MIS;G.HVYL=hvyl;G.Bii=Bii;G.BT=T;G.BW=W;G.CR=CR})(R);

})(typeof globalThis!=='undefined'?globalThis:window);
// Спільне для сервера й сторінки: бій на двох сталим кроком, знімок бою, черга пальця. Без мережі й без малювання.
(function(G){'use strict';const K=G.KP,W=K.BW;
const TPS=30,DT=1/TPS,H=76,MEZHA=180*TPS,LIUDY=130,MISTSIA=['zyma','osin','lid','speka'];
// --- палець: одне число. 0 відпущений, інакше 1 + x·50 + y·50·2048, а понад те RZ: цим кроком палець перейшов чужу шийку (riz() у palets.js)
const RZ=2048*4096,rz=v=>v>RZ,bez=v=>v>RZ?v-RZ:v,zrz=v=>v&&v<=RZ?v+RZ:v;
const pal=(on,x,y)=>on?1+Math.max(0,Math.min(2000,Math.round(x*50)))+2048*Math.max(0,Math.min(H*50,Math.round(y*50))):0;
const okPal=v=>{if(!Number.isInteger(v)||v<0)return false;const q=bez(v);return q<=1+2000+2048*H*50&&(q===0?v===0:(q-1)%2048<=2000)};
const px=v=>(v-1)%2048/50,py=v=>Math.floor((v-1)/2048)%4096/50;
const daleko=(a,b)=>a===b?0:!a||!b?99:Math.sqrt((px(a)-px(b))**2+(py(a)-py(b))**2);

// --- знімок: усе, від чого залежить бій далі. Чернетки кроку не беремо
const SKIP=new Set(['g','A','B','lab','nb','st','q','wt','wg','cum','bsw','f0','w0','R','cs','sk','ev','own','op','op2','mob','geo']);
function deep(v,m){if(!v||typeof v!=='object')return v;let r=m.get(v);if(r)return r;if(ArrayBuffer.isView(v)){m.set(v,r=v.slice());return r}
 if(Array.isArray(v)){r=new Array(v.length);m.set(v,r);for(let i=0;i<v.length;i++)r[i]=deep(v[i],m);return r}r={};m.set(v,r);for(const k in v){const q=v[k];r[k]=q&&typeof q==='object'?deep(q,m):q}return r}
function copy(d,s){const m=new Map;if(s.L)m.set(s.L,s.L);for(const k of Object.keys(s)){if(SKIP.has(k))continue;if(k==='f'){d.f.set(s.f);continue}const v=s[k];d[k]=v&&typeof v==='object'?deep(v,m):v}for(const k of Object.keys(d))if(!SKIP.has(k)&&!(k in s))d[k]=undefined;d.ev.length=0}
// у рядок для мережі: об'єкти за номерами, бо на одну людину дивляться і лінія, і стріла
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)},un64=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u};
function pack(b){const T=[],m=new Map,go=v=>{if(v===undefined)return{u:1};if(!v||typeof v!=='object')return v;if(m.has(v))return{r:m.get(v)};const n=T.length;m.set(v,n);T.push(0);if(v instanceof Float32Array)T[n]={f:b64(new Uint8Array(v.buffer,v.byteOffset,v.byteLength))};else if(Array.isArray(v))T[n]=v.map(go);else{const o={};for(const k in v)if(v[k]!==undefined)o[k]=go(v[k]);T[n]={o}}return{r:n}};
 const o={};for(const k of Object.keys(b))if(!SKIP.has(k)&&b[k]!==undefined)o[k]=go(b[k]);return{o,T}}
function unpack(d,{o,T}){const R=[],go=v=>{if(!v||typeof v!=='object')return v;if(v.u)return undefined;const n=v.r;if(R[n])return R[n];const t=T[n];if(Array.isArray(t)){const a=R[n]=new Array(t.length);t.forEach((q,i)=>a[i]=go(q));return a}if(t.f!==undefined)return R[n]=new Float32Array(un64(t.f).buffer);const a=R[n]={};for(const k in t.o)a[k]=go(t.o[k]);return a};
 const s={};for(const k in o)s[k]=go(o[k]);copy(d,s)}
// відбиток бою: два однакові бої дають одне число
const F8=new Float64Array(1),U8=new Uint32Array(F8.buffer);
function hash(b){let h=2166136261;const u=new Uint32Array(b.f.buffer,b.f.byteOffset,b.f.length);for(let i=0;i<u.length;i++)h=Math.imul(h^u[i],16777619);const n=v=>{F8[0]=v+0;h=Math.imul(h^U8[0],16777619);h=Math.imul(h^U8[1],16777619)};for(const s of[0,1]){n(b.z[s].n);n(b.z[s].q);n(b.m[s].length);for(const p of b.m[s]){n(p.px);n(p.py)}}for(const v of b.sela){n(v.o);n(v.hot)}n(b.pryk.length);for(const c of b.pryk){n(c.t);n(c.x);n(c.y)}n(b.sid);return h>>>0}

class Duel{
 constructor(seed){this.seed=seed;this.k=0;let r=(Math.imul(seed^0x5bd1e995,48271)>>>0)%2147483646+1;const R=()=>(r=r*16807%2147483647,(r-1)/2147483646);for(let i=0;i<4;i++)R();
  // місцевість каже сам номер бою, споруди ставлять самі правила (place): дзеркально, нічия посередині
  const mis=this.mis=MISTSIA[seed%MISTSIA.length],b=this.b=new K.Bii({H,seed:r%1000003+1,mis,n:[LIUDY,LIUDY],own:[],own2:[]}),S=b.sela;
  if(S.length===3)Object.assign(S[2],{x:W/2,o:-1});// нічия рівно посередині, щоб до неї обом було однаково
  // замки посередині клітинки, щоб мури лежали дзеркально
  Object.assign(b.z[0],{x:W/2+.5,y:H-7.5});Object.assign(b.z[1],{x:W/2-.5,y:7.5});
  b.gen.cap=1e9;b.live=true;b.ev.length=0}
 // один крок: два пальці. Кажемо лише, куди веде рука (X,Y); саму точку правила ведуть туди не швидше за palV.
 // Це рахує й сервер, тому підправлений телефон межі не обійде
 step(a,c){const b=this.b;for(const s of[0,1]){const v=s?c:a,q=b.inp[s];if(v){q.X=px(v);q.Y=py(v);if(!q.on||q.vid){q.on=true;q.nw=1;q.vid=0;q.vt=0;q.x=q.X;q.y=q.Y}if(rz(v))q.rz=1}else if(q.on&&!q.vid){q.vid=1;q.vt=0}}
  b.step(DT);this.k++;if(!b.over&&this.k%3===0)b.necks();
  if(!b.over&&this.k>=MEZHA){let l=0;for(let i=0;i<b.f.length;i++)l+=b.f[i];const n=Math.ceil(b.z[0].n)-Math.ceil(b.z[1].n);b.over=(n||l)>=0?1:-1;b.ev.push({k:b.over>0?'win':'lose',chas:1})}
  if(b.dom)for(const p of b.dom)if(p.uid===undefined)p.uid=b.uid=(b.uid|0)+1;const e=b.ev;b.ev=[];return e}
 get over(){return this.b.over}
 copy(o){copy(this.b,o.b);this.k=o.k;return this}
 clone(){return new Duel(this.seed).copy(this)}
 pack(){return{k:this.k,...pack(this.b)}}
 unpack(p){unpack(this.b,p);this.k=p.k;return this}
 hash(){return hash(this.b)}}

// Черга пальця. Сервер і телефон споживають її однаково, тому телефон угадує сервер. Запізнілі рухи дограються втричі швидше, та натиск і відпускання не губляться ніколи
class Cherha{constructor(){this.a=[];this.v=0;this.n=-1;this.top=-1}
 push(n,v){if(n<=this.top)return false;this.top=n;this.a.push([n,v]);return true}
 take(T){const a=this.a;if(!a.length||a[0][0]>T)return this.v;let skip=0,z=false;while(skip<2&&a.length>1&&a[1][0]<=T&&!a[0][1]===!this.v&&!a[0][1]===!a[1][1]){z=rz(a.shift()[1])||z;skip++}const s=a.shift();this.n=s[0];this.v=bez(s[1]);return z||rz(s[1])?zrz(this.v):this.v}// розріз спрацьовує раз і не губиться, коли рухи запізнились
 clone(){const c=new Cherha;c.a=this.a.slice();c.v=this.v;c.n=this.n;c.top=this.top;return c}}
Object.assign(K,{TPS,DT,H,MEZHA,LIUDY,MISTSIA,pal,okPal,px,py,rz,bez,zrz,daleko,Duel,Cherha,hash,PROT:1});
})(typeof globalThis!=='undefined'?globalThis:window);
// Бій на телефоні. C: певний бій, рахується лише з того, що сказав сервер. P: бій «зараз», мій палець у ньому діє одразу.
// Прийшло не те, що вгадали: P перераховується від C. Без DOM і без сокета: send(об'єкт) і now() дають ззовні.
(function(G){'use strict';const K=G.KP,TPS=K.TPS,MS=1000/TPS,STELIA=40;
// події, які показуємо раз, хоч би скільки разів перерахували: вікно в кроках, у якому така сама поруч уже та сама
const VIK={kotel:24,selo:24,pryk:24,hotova:24,postril:20,buc:20,vybuh:20,zalp:8,strily:8};
class Boi{
 constructor(o){this.s=o.s;this.now=o.now;this.send=o.send;this.onev=o.onev||(()=>{});this.C=new K.Duel(o.seed);this.P=new K.Duel(o.seed);this.pend=[];this.used=new Map;this.lo=0;this.lm=0;this.ack=-1;this.fing=[];this.cur=0;this.out=[];this.outN=0;this.last=0;this.quiet=0;this.off=0;this.t0=null;this.k0=0;this.e=o.e||0;this.shown=[];this.top=0;this.dirty=false;this.dl=0;
  this.pf=new Float32Array(this.P.b.f.length);this.err=new Float32Array(this.P.b.f.length);this.hasErr=false;this.pq=new K.Cherha;this.st={res:0,steps:0,full:0,mis:0,stel:0,maxSpan:0};this.stoit=true;this.kin=0}
 // почати чи продовжити з кроку k за ms мілісекунд; rtt дорога туди й назад
 start(k,e,ms,rtt=80){this.e=e;this.k0=k;this.t0=this.now()+ms;this.off=Math.min(8,rtt/MS)+1.5;this.pend=[];this.out=[];this.used.clear();this.fing=[];this.last=0;this.lm=0;this.lo=0;this.ack=k-1;this.P.copy(this.C);this.pq=this.nova();this.top=k;this.pf.set(this.P.b.f);this.err.fill(0);this.stoit=false;if(this.cur)this.fing.push(this.cur)}
 pauza(e){this.e=e;this.stoit=true;this.t0=null}
 nova(){const q=new K.Cherha;q.v=this.lm;q.n=q.top=this.C.k-1;return q}
 // палець у клітинках поля, вже з боку сервера
 down(x,y){this.cur=K.pal(1,x,y);this.fing.push(this.cur)}
 move(x,y,rz){if(!this.cur)return;this.cur=K.pal(1,x,y);const f=this.fing,n=f.length-1,q=n>=0?f[n]:0;if(q)f[n]=rz||K.rz(q)?K.zrz(this.cur):this.cur;else if(n>=0||rz)f.push(rz?K.zrz(this.cur):this.cur)}
 up(){if(!this.cur)return;this.cur=0;this.fing.push(0)}
 sample(){const f=this.fing;if(!f.length)return this.cur;
  // натиск, що прийшов одразу після відпускання, чекає свого кроку
  return f.shift()}
 time(){return this.t0===null?null:this.k0+(this.now()-this.t0)/MS+this.off}
 // посунути бій до «зараз». Вертає частку між двома останніми кроками для плавного показу
 advance(){const p=this.time();if(p===null||this.stoit)return 1;let to=Math.floor(p);if(to<=this.P.k&&!this.dirty)return Math.max(0,Math.min(1,p-this.P.k+1));
  if(to>this.C.k+STELIA){const d=to-(this.C.k+STELIA);this.off-=d;to-=d;this.st.stel++}
  if(this.dirty)this.redo();let n=0;while(this.P.k<to&&!this.P.over){if(++n>10){this.off-=to-this.P.k;break}this.one()}
  this.st.maxSpan=Math.max(this.st.maxSpan,this.P.k-this.C.k);this.flush();return Math.max(0,Math.min(1,p-to))}
 one(){const n=this.P.k,v=this.sample();this.pend.push([n,v]);if(!this.out.length)this.outN=n;this.out.push(v);if(!v!==!this.last)this.edge=1;this.last=v;this.pq.push(n,v);this.pf.set(this.P.b.f);this.go(n)}
 go(n){const me=this.pq.take(n),he=this.lo,a=this.s?he:me,b=this.s?me:he;this.used.set(n,[a,b]);const ev=this.P.step(a,b);this.st.steps++;for(const e of ev)this.show(e,this.P.k,n>=this.top);if(n>=this.top)this.top=n+1}
 redo(){const old=this.old||(this.old=new Float32Array(this.pf.length)),to=this.P.k;old.set(this.P.b.f);this.P.copy(this.C);this.pq=this.nova();for(const[n,v]of this.pend)this.pq.push2(n,v);for(let n=this.C.k;n<to;n++){if(n===to-1)this.pf.set(this.P.b.f);this.go(n)}
  if(this.P.k===to){const f=this.P.b.f,e=this.err;for(let i=0;i<f.length;i++){const d=old[i]-f[i]+e[i];e[i]=d>1.3||d<-1.3?0:d}this.hasErr=true}this.dirty=false;this.dl=0;this.st.res++}
 flush(){const o=this.out;if(!o.length)return;const idle=!this.last&&!this.edge;if(!this.edge&&o.length<(idle?8:2))return;this.edge=0;this.send({t:'i',e:this.e,n:this.outN,d:o});this.out=[]}
 // від сервера: справжні пальці обох
 frames(m){const C=this.C,n=m.a.length/2;let hard=false,soft=false;
  for(let i=0;i<n;i++){const k=m.k+i;if(k<C.k)continue;if(k>C.k){this.ask();return}const a=m.a[i*2],b=m.a[i*2+1],u=this.used.get(k);const ev=C.step(a,b);this.st.steps++;for(const e of ev){if(e.k==='win'||e.k==='lose'){this.kin=C.over;this.onev(e,this.s)}else this.show(e,C.k,false)}
   if(u){for(const[p,q]of[[u[0],a],[u[1],b]])if(p!==q){if(!p!==!q||K.rz(p)!==K.rz(q)||K.daleko(p,q)>.5)hard=true;else soft=true}this.used.delete(k)}else soft=true;this.lm=K.bez(this.s?b:a);this.lo=K.bez(this.s?a:b)}
  if(m.q!==undefined){this.ack=m.q;while(this.pend.length&&this.pend[0][0]<=m.q)this.pend.shift()}
  if(m.h!==undefined&&m.h!==C.hash()){this.st.mis++;this.ask();return}
  // чужий палець став в іншому місці, ніж ми думали
  const he=this.used.size?[...this.used.values()].pop()[this.s?0:1]:this.lo;if(he!==this.lo){if(!he!==!this.lo||K.daleko(he,this.lo)>1.2)hard=true;else soft=true}
  if(soft)this.dl+=n;if(hard||this.dl>=6)this.dirty=true;
  if(C.k>this.P.k){this.off+=C.k-this.P.k+1;this.dirty=false;this.P.copy(C);this.pq=this.nova();for(const[n,v]of this.pend)this.pq.push2(n,v);this.pf.set(C.b.f);this.top=Math.max(this.top,C.k)}
  // годинник: мої рухи мають приходити на крок раніше, ніж їх чекає сервер
  if(m.l<99){if(m.l<1)this.off+=Math.min(.6,(1-m.l)*.2);else if(m.l>2)this.off-=.04}}
 ask(){if(this.asked&&this.now()-this.asked<1500)return;this.asked=this.now();this.st.full++;this.send({t:'full'})}
 full(m){this.asked=0;this.C.unpack(m.d);this.lm=m.v[this.s];this.lo=m.v[1-this.s];this.ack=m.q;this.pend=this.pend.filter(p=>p[0]>m.q);this.e=m.e;const to=this.P.k;this.P.copy(this.C);this.pq=this.nova();this.top=Math.max(this.top,this.C.k);this.pf.set(this.C.b.f);if(this.t0!==null&&to>this.C.k&&to-this.C.k<60){for(const[n,v]of this.pend)this.pq.push2(n,v);while(this.P.k<to)this.go(this.P.k)}}
 // подія показується раз, хоч скільки разів бій перерахували
 show(e,k,fresh){const w=VIK[e.k];if(!w){if(fresh)this.onev(e,this.s);return}const o=e.x!==undefined?e:e.a!==undefined?{x:e.a,y:e.b}:e.v,x=o.x,y=o.y;this.shown=this.shown.filter(q=>k-q.k<90);
  const q=this.shown.find(q=>q.t===e.k&&q.s===e.s&&Math.abs(q.k-k)<=w&&Math.abs(q.x-x)+Math.abs(q.y-y)<14);if(q)return;this.shown.push({t:e.k,s:e.s,k,x,y});this.onev(e,this.s)}}
K.Cherha.prototype.push2=function(n,v){this.top=Math.max(this.top,n);this.a.push([n,v])};
K.Boi=Boi;
// --- сокет: сам вертається, сам помічає, що замовкло
class Zviazok{
 constructor(o){Object.assign(this,o);this.WS=o.WS||G.WebSocket;this.ended=false;this.tries=0;this.bulo=false;this.rtts=[];this.boi=false;this.go();this.tm=setInterval(()=>this.tick(),500)}
 go(){if(this.ended)return;this.ok=false;this.t0=Date.now();this.heard=Date.now();let w;try{w=this.ws=new this.WS(this.url)}catch(e){return this.vpav()}
  w.onopen=()=>{if(this.ws!==w)return;this.heard=Date.now();this.send(this.hi())};
  w.onmessage=e=>{if(this.ws!==w||this.ended)return;this.heard=Date.now();let m;try{m=JSON.parse(e.data)}catch(q){return}if(m.t==='pong'){if(this.pn){this.rtts.push(this.now()-this.pn);this.pn=0;if(this.rtts.length>8)this.rtts.shift()}return}if(!this.ok&&m.t==='kim'){this.ok=this.bulo=true;this.tries=0;for(let i=0;i<3;i++)setTimeout(()=>this.ping(),i*150)}if(m.t==='ni'||m.t==='stara'){this.end()}this.on(m)};
  w.onclose=w.onerror=()=>{if(this.ws===w)this.vpav()}}
 vpav(){const w=this.ws;this.ws=null;if(w)try{w.close()}catch(e){}if(this.ended)return;const b=this.ok;this.ok=false;if(b)this.on({t:'obryv'});this.tries++;if(!this.bulo&&this.tries>=2){this.end();this.on({t:'mertvyi'});return}clearTimeout(this.rt);this.rt=setTimeout(()=>this.go(),Math.min(3000,300*this.tries*this.tries))}
 tick(){const t=Date.now();if(this.ended||!this.ws)return;const q=t-this.heard;if(!this.ok){if(t-this.t0>5000)this.vpav();return}if(q>(this.boi?3000:7000))return this.vpav();if(t-(this.pt||0)>(this.boi?1000:2500))this.ping()}
 // на цей рядок відповідає сам Cloudflare, кімнату він не будить і нічого не коштує
 ping(){this.pt=Date.now();if(this.ws&&this.ws.readyState===1){this.pn=this.now();this.ws.send('{"t":"ping"}')}}
 rtt(){return this.rtts.length?Math.min(...this.rtts):90}
 send(o){if(this.ws&&this.ws.readyState===1)this.ws.send(JSON.stringify(o))}
 // телефон прокинувся: не чекаємо, поки сокет сам зрозуміє, що помер
 prokyn(){if(!this.ended&&Date.now()-this.heard>4000)this.vpav()}
 end(){this.ended=true;clearInterval(this.tm);clearTimeout(this.rt);const w=this.ws;setTimeout(()=>{try{w&&w.close()}catch(e){}},50)}}
// --- усе разом: кімната з мого боку. ph: zvid (дзвонимо), lobi, vidlik, bii, pauza, kin, ni, mertvyi, stara
class Druh{
 constructor(o){this.o=o;this.now=o.now||(()=>performance.now());this.zm=o.zmina||(()=>{});this.ph='zvid';this.kim=null;this.net=true;this.z=new Zviazok({url:o.url,WS:o.WS,now:this.now,hi:()=>({t:'hi',v:K.PROT,r:K.ver,id:o.id,tok:o.tok,nick:o.nick,mk:o.mk?1:0,...(G.Harderob?G.Harderob.hi():{})}),on:m=>this.on(m)})}
 get you(){return this.kim?this.kim.you:0}
 get ya(){return this.kim&&this.kim.p[this.you]}
 get vin(){return this.kim&&this.kim.p[1-this.you]}
 set(ph){if(ph==='bii'||ph==='vidlik'||ph==='pauza')this.z.boi=true;else this.z.boi=false;const was=this.ph;this.ph=ph;this.zm(ph,was)}
 on(m){const b=this.boi;switch(m.t){
  case'kim':this.net=true;this.kim=m;if(G.Nik&&G.Nik.chuzhi)for(const q of m.p||[])if(q&&q.n)q.n=G.Nik.chuzhi(q.n);if(m.ph==='lobby'){if(this.ph==='kin'){this.zm('kin','kin');break}if(this.ph==='bii'||this.ph==='pauza')this.boi=null;this.set('lobi')}break;
  case'go':this.kin=null;this.boi=new Boi({s:this.you,seed:m.seed,e:m.e,now:this.now,send:o=>this.z.send(o),onev:(e,s)=>this.o.podia&&this.o.podia(e,s)});if(m.re){this.vid=0;this.set('pauza')}else{this.boi.start(0,m.e,m.in,this.z.rtt());this.vid=this.now()+m.in;this.set('vidlik')}break;
  case'f':if(b)b.frames(m);break;
  case'full':if(b)b.full(m);break;
  case'pz':if(b){b.pauza(m.e);this.vid=0;this.pz={s:m.s,do:this.now()+m.ms,z:this.now()+m.z};if(!this.shov)this.z.send({t:'tut'});this.set('pauza')}break;
  case'da':if(b){this.pz=null;b.start(m.k,m.e,m.in,this.z.rtt());this.vid=this.now()+m.in;this.set('vidlik')}break;
  case'kin':this.kin=m;if(G.Misto&&this.vin)G.Misto.druh(this.vin,m.w===this.you?1:m.w===1-this.you?0:-1);if(b)b.stoit=true;this.pz=null;this.kim={...this.kim,rah:m.rah};this.set('kin');break;
  case'obryv':this.net=false;if(b&&!this.kin)b.stoit=true;this.zm(this.ph,this.ph);break;
  case'mertvyi':this.set('mertvyi');break;
  case'stara':this.set('stara');break;
  case'ni':this.why=m.w;this.set('ni')}}
 // щокадру: час відліку минув, отже бій
 tick(){if(this.ph==='vidlik'&&this.now()>=this.vid)this.set('bii');return this.boi?this.boi.advance():1}
 gotovyi(v=1){this.z.send({t:'got',v:v?1:0})}
 nick(n){this.o.nick=n;this.z.send({t:'nick',nick:n})}
 zabraty(){this.z.send({t:'zab'})}
 skhov(h){this.shov=h;if(h)this.z.send({t:'zzz'});else{this.z.send({t:'tut'});this.z.prokyn()}}
 vyity(){this.z.send({t:'bye'});this.z.end()}}
K.Zviazok=Zviazok;K.Druh=Druh;
})(typeof globalThis!=='undefined'?globalThis:window);
// «З другом» на сторінці: кімната, бій на двох моїми очима, кінець, код для іншого пристрою.
// Малює бій той самий Vyd, що й завжди. З меню зустрічається через G.Meniu.tick/down/move/up, решта своя. Вхід: Dvoe.vidkryty(), Dvoe.prystrii()
(function(G){'use strict';if(!G.document&&!G.DVOE_TEST)return;
const K=G.KP,W=40,H=K.H,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,D=G.document,ACC='kordon-ya',MIS='kordon-misce';
const q0=new URLSearchParams(G.location?location.search:''),loc=/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const SRV=loc.test(q0.get('srv')||'')?q0.get('srv'):G.KORDON_SRV||'https://kordon.bytik-sasha.workers.dev';
const LIT='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>LIT[b&31]).join('');
const P=()=>G.PID||{},A=()=>P().A,ins=(...a)=>{try{A()&&A().ins(...a)}catch(e){}},noi=(...a)=>{try{A()&&A().noise(...a)}catch(e){}},call=(k,...a)=>{try{A()&&A()[k](...a)}catch(e){}};
const nal=k=>{try{return P().S.d.set[k]}catch(e){return 0}};
let ya={id:'',nick:''};try{ya={...ya,...JSON.parse(localStorage.getItem(ACC)||'{}')}}catch(e){}if(!/^[\w-]{8,64}$/.test(ya.id))ya.id=rnd(20);if(G.Nik)Object.defineProperty(ya,'nick',{enumerable:true,get:()=>G.Nik.v,set:v=>{G.Nik.stav(v)}});
const zber=()=>{try{localStorage.setItem(ACC,JSON.stringify(ya))}catch(e){}};
const tok=()=>{let t='';try{t=sessionStorage.getItem(MIS)||'';if(!t)sessionStorage.setItem(MIS,t=rnd(20))}catch(e){t=tok.t||(tok.t=rnd(20))}return t};

// ============ мої очі: той самий бій, та я завжди внизу і моє завжди моє ============
class Ochi{
 constructor(boi,sd){this.boi=boi;this.sd=sd;const c=boi.C.b,X=this.X=x=>sd?W-x:x,Y=this.Y=y=>sd?H-y:y;this.os=o=>o<0?o:sd?1-o:o;
  const b=this.b=new K.Bii({H,seed:c.seed,mis:c.mis,own:[],own2:[],sela:c.sela.map(v=>({x:X(v.x),y:Y(v.y),k:v.k,o:-1,up:1,g:0}))});if(sd&&c.geo){const g=b.geo=JSON.parse(JSON.stringify(c.geo));for(const L of[g.brid,g.hai])if(L)for(const p of L){p.x=X(p.x);if(p.y!==undefined)p.y=Y(p.y)}}else b.geo=c.geo;b.live=false;b.dvoe=1;b.gen.cap=1e9;b.own=[[],[]];b.op=b.op2=[[0,0],[0,0],[0,0]];b.m=[[],[]];b.ev.length=0;this.map=new Map;this.pk=new Map;this.gen=0;this.sync(1)}
 flip(d,s,neg){const N=s.length;if(this.sd)for(let i=0;i<N;i++)d[i]=neg?-s[N-1-i]:s[N-1-i];else d.set(s)}
 one(p,dom){let v=this.map.get(p.uid);if(!v){v={uid:p.uid,id:p.id,kd:p.kd|0,nw:p.run&&!dom?1:0};this.map.set(p.uid,v)}v.g=this.gen;v.px=v.x=this.X(p.px);v.py=v.y=this.Y(p.py);v.run=p.run;v.wait=p.wait;v.nk=p.nk;v.pr=p.pr;if(p.pol>0){v.pol=p.pol+this.do;v.polT=p.polT;v.x0=this.X(p.x0);v.y0=this.Y(p.y0);v.lez=p.lez}else v.pol=0;v.c=this.os(p.c);if(dom&&p.flip!==undefined&&!v.fl){v.fl=1;v.flip=1}return v}
 // al: частка між попереднім кроком і останнім; dt: згладити поправку після перерахунку
 sync(al,dt=0){const o=this.boi,c=o.P.b,b=this.b,sd=this.sd,X=this.X,Y=this.Y,N=b.f.length,f=b.f,p=o.pf,n=c.f,e=o.err;this.gen++;this.do=(1-al)*K.DT;
  if(o.hasErr){const k=Math.exp(-dt*13);let m=0;for(let i=0;i<N;i++){const q=e[i]*=k;if(q>m)m=q;else if(-q>m)m=-q}if(m<.02){e.fill(0);o.hasErr=false}}
  for(let i=0;i<N;i++){let v=p[i]+(n[i]-p[i])*al+e[i];v=v>1?1:v<-1?-1:v;if(sd)f[N-1-i]=-v;else f[i]=v}b.trace();b.ev.length=0;
  this.flip(b.A,sd?c.B:c.A);this.flip(b.B,sd?c.A:c.B);
  for(const s of[0,1]){const q=sd?1-s:s,z=b.z[s],u=c.z[q];z.x=X(u.x);z.y=Y(u.y);for(const k of['n','hp','zl','sg','q','c'])z[k]=u[k];b.m[s]=c.m[q].map(p=>this.one(p));
   const k=c.neck[q];b.neck[s]=k?{...k,s,ax:X(k.ax),ay:Y(k.ay),bx:X(k.bx),by:Y(k.by),um:sd?1-(k.u0+k.u1)/2/c.L.len:(k.u0+k.u1)/2/c.L.len}:null}
  b.dom=c.dom&&c.dom.length?c.dom.map(p=>this.one(p,1)):null;b.shots=c.shots.map(s=>({s:this.os(s.s),b:this.map.get(s.b.uid),x:X(s.x),y:Y(s.y),t:s.t+(al-1)*K.DT})).filter(s=>s.b);
  c.sela.forEach((v,i)=>{const w=b.sela[i];w.o=this.os(v.o);w.hot=v.hot});b.pryk=c.pryk.map(p=>this.pryk(p));const F=c.foc[sd];b.foc[0]=F?{...F,x:X(F.x),y:Y(F.y),ax:X(F.ax),ay:Y(F.ay)}:null;{const F=c.foc[1-sd];b.foc[1]=F?{...F,x:X(F.x),y:Y(F.y),ax:X(F.ax),ay:Y(F.ay)}:null}b.inp[0].p=c.inp[sd].p;b.inp[0].tv=c.inp[sd].tv||0;{const I=b.inp[0],Q=c.inp[sd],m=K.BT.palV;I.on=Q.on;if(m&&Q.on){const x=X(Q.x),y=Y(Q.y),l=hyp(I.x-x,I.y-y),q=m*.04;if(l>q){I.x=x+(I.x-x)/l*q;I.y=y+(I.y-y)/l*q}}}/* коло там, де точка справді, а не де палець, що її обігнав */const J=c.inp[1-sd];b.inp[1].on=J.on;b.inp[1].x=X(J.x);b.inp[1].y=Y(J.y);b.rk[0]=c.rk[sd];b.rk[1]=c.rk[1-sd];b.t=c.t;
  if(this.gen%30===0)for(const[k,v]of this.map)if(v.g<this.gen-60)this.map.delete(k)}
 // удар споруди: той самий предмет із кадру в кадр, бо вигляд тримає в ньому своє. Бій перераховується, і справжні предмети щоразу нові
 pryk(p){const c=this.boi.P.b,X=this.X,Y=this.Y,m=this.sd?-1:1,s=this.os(p.s),i=c.sela.indexOf(p.v),key=i+'|'+s;let q=this.pk.get(key);if(!q||this.gen-q.g>40||q.k!==p.k)this.pk.set(key,q={k:p.k,s,v:this.b.sela[i],Z:[]});const d=this.do,V=p.k==='koni'?p.st===1?K.BT.klB:p.st===2?K.BT.klV:0:0;
  q.g=this.gen;q.n=p.n;q.r=p.r;q.st=p.st;q.D=p.D;q.d=p.d;q.T=p.T;q.t=p.T&&p.t>p.T-.08?p.t:Math.max(0,p.t-d);q.dx=(p.dx||0)*m;q.dy=(p.dy||0)*m;q.x=X(p.x)-q.dx*V*d;q.y=Y(p.y)-q.dy*V*d;q.z=p.z;if(p.a!==undefined){q.a=X(p.a);q.b=Y(p.b)}q.c=p.c?[X(p.c[0]),Y(p.c[1]),p.c[2]*m,p.c[3]*m,p.c[4]]:null;
  if(p.L){const n=p.z-p.L.length;q.L=p.L.map((o,j)=>{const w=q.Z[n+j]||(q.Z[n+j]={});w.a=X(o.a);w.b=Y(o.b);w.T=o.T;w.t=Math.max(0,o.t-d);return w})}return q}
 pod(e){const X=this.X,Y=this.Y,o={...e};if('s'in e)o.s=this.os(e.s);if('x'in e){o.x=X(e.x);o.y=Y(e.y)}if('a'in e){o.a=X(e.a);o.b=Y(e.b)}if(e.rim)o.rim=e.rim.map(r=>({x:r.x.map(X),y:r.y.map(Y),op:r.op}));if(e.v)o.i=this.boi.P.b.sela.findIndex(v=>v.x===e.v.x&&v.y===e.v.y);return o}}

// ============ бій на екрані ============
const V=()=>G.Vyd;let dr=null,o=null,S=null,on=false,pid=null,kod='',kinT=0;
const SC=[62,65,67,69,72,74,77,79,81,84,86,89];let creak=0,drum=0,di=0,d0=0,d1=0,wrd='';
let hv0=null;function scena(){const v=V(),m=Math.max(innerWidth,innerHeight)>1200?1.5:2,d=v.V.d||Math.min(m,G.devicePixelRatio||1);G.B=o.b;if(!hv0)hv0=G.HVYL;G.HVYL=K.HVYL;v.clear();v.plan(o.b);v.size(innerWidth,innerHeight,d,H)}
function pochaty(){if(G.Harderob)G.Harderob.suprotyvnyk(dr.vin||{});o=new Ochi(dr.boi,dr.you);S={t:0,bt:0,snd:1,lvl:1,own:[],nozh:true,first:false,hand:null,nk0:null,nk1:null,word:null,shake:0,vid:.6,stop:0,sr:0,st:0,dvoe:1};on=true;pid=null;pokaz=[];wrd='';creak=drum=0;scena();if(P().Scr)P().Scr.at='play'}
// назад у меню: повертаємо полю його бій
function dodomu(){if(!on)return;on=false;if(G.Harderob)G.Harderob.suprotyvnyk(null);const h=G.Hra,v=V();o=S=null;if(hv0)G.HVYL=hv0;if(h&&h.B){G.B=h.B;v.clear();v.plan(h.B);v.size(innerWidth,innerHeight,v.V.d,h.B.H)}if(P().Scr&&G.Meniu)P().Scr.at=G.Meniu.at||'menu'}
function neckView(k,s,dt){const b=o.b,n=b.neck[s],w=S[k];const n0=S.nk0,zh=!b.over&&dr.ph==='bii';let ok=n&&(s?n.n>=4&&n.d<9.5&&n.area>32:n.n>=7&&(n.d<8||w&&w.al>.3&&n.d<9.5)&&(n.area>60||n.n>=12&&n.d<7.5||w&&w.al>.3))&&zh;if(w){if(ok)w.hl=.4;else if((w.hl=(w.hl||0)-dt)>0&&zh&&n&&hyp(w.ax+w.bx-n.ax-n.bx,w.ay+w.by-n.ay-n.by)<9)ok=true}/* ножиці не блимають */if(ok){const m=b.at(b.L,cl(n.um,0,1)*b.L.len),X=n.ax+n.bx,Y=n.ay+n.by,tx=m.x*.55+X*.225,ty=m.y*.55+Y*.225;
  if(!w||w.al<.05)S[k]={...n,tx,ty,al:0};else if(hyp(w.ax+w.bx-X,w.ay+w.by-Y)>11)ok=false;else{const q=1-Math.exp(-dt*9);for(const j of['ax','ay','bx','by'])w[j]+=(n[j]-w[j])*q;w.tx+=(tx-w.tx)*q*.6;w.ty+=(ty-w.ty)*q*.6;if(n.v>w.n)w.up=1;w.d=n.d}}if(S[k]&&ok&&n){S[k].n=n.v;S[k].smert=n.sm;if(!s)riska(S[k],n,dt)}/* число: уся втрата разом із полоненими */const p=S[k];if(p)p.al=cl(p.al+(ok&&!(s&&n0&&n0.al>.4&&n0.n>n.v+4)?dt*5:-dt*6),0,s?1:.85)}
// мій язик от-от відріжуть: hv наскільки звузився, 0..1; chas за скільки секунд розітнуть (99: ніхто не ріже). Те саме, що в hra.js, лише без замаху бота
function riska(w,n,dt){const b=o.b,h=cl((9.5-n.d)/6.9,0,1);w.hv=w.hv===undefined?h:w.hv+(h-w.hv)*(1-Math.exp(-dt*10));w.zamah=false;if(w.rd!==undefined&&n.d!==w.rd)w.sv=(w.sv||0)*.6+(w.rd-n.d)*10*.4;w.rd=n.d;w.chas=b.rk[1]?Math.max(0,n.d-2.4)*.1:w.sv>.8&&b.inp[1].on?Math.max(0,n.d-2.4)/w.sv:99}
// чим пишатись після перемоги
function pamiat(){const m=Math.max(1,Math.round(S.mal===undefined?999:S.mal)),r=Math.round(S.mxr||0);if(m<=26)return'Трималось на '+m+' '+(m%10===1&&m%100!==11?'людині':'людях');return r>=30?'Найбільший розріз: '+r:''}
let pokaz=[];function podia(e0){if(!o||!S||S.kin)return;const e=o.pod(e0),v=V(),b=o.b;if(e.i>=0||'n'in e)pokaz.push(e.i>=0?{...e,v:b.sela[e.i]}:e);
 if(e.k==='kotel'){S.ost=e;S.osT=S.t;v.pocket({...e,n:e.v});v.ripple(e.x,e.y,Math.min(1.5,.5+e.n*.035));if(e.n>=3){S.shake=Math.min(1,.35+e.n*.03);noi(.09,{type:'highpass',f:2600,v:.5});ins('bu',46,.7);ins('kl',72,.4,.02);if(e.s===1){S.kot=(S.kot||0)+1;S.mxr=Math.max(S.mxr||0,e.v)}try{if(nal('vib')&&navigator.vibrate)navigator.vibrate(e.s===1?[18,40,30]:60)}catch(q){}}}
 else if(e.k==='selo'){const w=b.sela[e.i];if(w){w.k0=1;v.puff(w.x,w.y,e.s,12,1.3);(e.s===0?[69,74,77]:[72,69,62]).forEach((n,i)=>ins('lu',n,.4,i*.09,.5))}}
 else if(e.k==='dim'){b.z[e.s].sc=1;if(S.t-d1>.07){d1=S.t;di=S.t-d0<.6?di+1:0;d0=S.t;ins('lu',e.s?50:SC[Math.min(11,3+di%8)],.12)}}
 else if(e.k==='vbyto'){v.down(e);noi(.05,{type:'highpass',f:1800,v:.16})}
 // споруди: ті самі звуки, що в бою з сусідом, лише без сповільнення, бо час на двох один
 else if(e.k==='hotova'){if(e.s===0){ins('kl',79,.32);ins('kl',86,.26,.08)}}
 else if(e.k==='pryk'){const w=b.sela[e.i];if(w)w.k0=1;if(e.kd==='koni'){(e.s?[50,50,55]:[57,57,62]).forEach((m,i)=>call('tone',440*Math.pow(2,(m-69)/12),i<2?.09:.26,{type:'sawtooth',v:.17,at:i*.1,lp:1300}));trus(.25)}else if(e.kd==='zuby')noi(.2,{type:'highpass',f:5200,v:.16})}
 else if(e.k==='zalp')noi(.24,{type:'bandpass',f:2600,to:900,q:2,v:.4});
 else if(e.k==='strily'){for(let i=0;i<5;i++)noi(.03,{type:'bandpass',f:1500+i*160,q:3,v:.3,at:i*.022});trus(.35);vib(18)}
 else if(e.k==='postril'){ins('bu',40,.85);noi(.2,{type:'lowpass',f:700,to:160,v:.7});trus(.4)}
 else if(e.k==='buc'){trus(1);ins('bu',40,.9);noi(.14,{type:'lowpass',f:420,v:.7});vib([30,30,50]);v.ripple(e.x,e.y,1.5);v.puff(e.x,e.y,e.s,12,1.4)}
 else if(e.k==='vybuh'){trus(1);ins('bu',33,1);noi(.45,{type:'lowpass',f:260,v:.9});noi(.1,{type:'highpass',f:1800,v:.35});vib([50,30,80]);v.ripple(e.x,e.y,1.5);v.puff(e.x,e.y,e.s,16,2);v.puff(e.x,e.y,1-e.s,12,1.6)}}
const trus=k=>{S.shake=Math.max(S.shake,k)},vib=a=>{try{if(nal('vib')&&navigator.vibrate)navigator.vibrate(a)}catch(q){}};
const home=(M,z)=>M.forEach((b,i)=>{const k=i%2,n=Math.ceil(M.length/2),a=((i>>1)/n+k*.5/n)*Math.PI*2,r=k?10.2:8.6;b.hm=[cl(z.x+Math.cos(a)*r*1.05,1,W-1),cl(z.y+Math.sin(a)*r*.86,1,H-.8)];b.wait=Math.max(b.wait||0,.55+Math.random()*.5);b.run=0});
// кінець: земля хвилею переходить переможцеві, як у звичайному бою
function kinets(){const w=dr.kin.w===dr.you?0:1,b=o.b;S.kin=1;S.end=0;S.nk0=S.nk1=null;b.over=w?-1:1;b.pryk=[];pid=null;if(dr.kin.w<0){S.word={s:'Нічия',c:'#fff',t:-.3};return}
 const e=1-w,z=b.z[e];S.won=w?0:1;S.pam=w||dr.kin.vyi?'':pamiat();S.word={s:w?(b.z[1].n<26?'Майже!':'Твій замок узяли'):'Перемога!',c:w?'#ff8f7a':'#ffd23e',t:-.45};S.fall={s:e,t:0};const pz=S.pz=G.Ruiny.pochaty(e,S,b);S.wave={x:z.x,y:z.y,t:-pz};S.word.t=-pz-.3;for(const p of b.m[e]){p.lez=p.pol=0;p.c=w;p.wait=pz+.1+hyp(p.px-z.x,p.py-z.y)/60;p.flip=1;b.m[w].push(p)}b.m[e]=[];for(const p of b.dom||[]){p.c=w;delete p.flip;b.m[w].push(p)}b.dom=null;b.shots=[];home(b.m[w],b.z[w?1:0])}
// останній розріз був далеко від замку: переможці добігають туди, і лише тоді «Перемога!», як у бою з сусідом
function shturm(){const w=dr.kin.w===dr.you?0:1,b=o.b,s=1-w,e=S.ost,z=b.z[s];if(dr.kin.w<0||dr.boi.C.b.z[o.os(s)].n>0||!e||e.s!==s||S.t-S.osT>1.5)return false;if(hyp(e.x-z.x,e.y-z.y)<9)return false;o.sync(1);const T=cl(hyp(e.x-z.x,e.y-z.y)/27,.6,1.2),M=b.m[w].filter(p=>!(p.wait>.5)).map(p=>[hyp(p.px-e.x,p.py-e.y),p]).sort((a,c)=>a[0]-c[0]).slice(0,16);
 b.over=w?-1:1;b.pryk=[];pid=null;S.nk0=S.nk1=null;S.shturm={s,x:e.x,y:e.y,T:T+.3,t:0,L:M.map(([,p],i)=>({b:p,x:p.px,y:p.py,d:.3+i*.022,X:z.x+Math.cos(i*2.4)*(1+i*.28),Y:z.y+(s?1:-1)*3+Math.sin(i*2.4)*(1+i*.16)}))};for(const q of S.shturm.L){q.b.run=1;q.b.wait=0}const ms=(T+.42)*1000+2600;kinT=Date.now()+ms;setTimeout(()=>dr&&dr.ph==='kin'&&Date.now()>=kinT-30&&kin(),ms);return true}
function bizhat(dt){const h=S.shturm;h.t+=dt;for(const q of h.L){const k=cl((h.t-q.d)/(h.T-.3),0,1),b=q.b;b.x=b.px=q.x+(q.X-q.x)*k;b.y=b.py=q.y+(q.Y-q.y)*k}if(S.t>drum){drum=S.t+.16;ins('bu',44,.4)}if(h.t>=h.T+.12){for(const q of h.L)q.b.run=0;h.k=1;kinets()}}
function kadr(dt){const al=dr.tick(),b=o.b,v=V();S.t+=dt;S.shake=Math.max(0,S.shake-dt*2.6);S.vid=Math.max(0,S.vid-dt*2.4);if(nal('calm'))S.shake=S.vid=0;S.pal=pid!==null&&G.Palets&&!S.kin?G.Palets.p:null;
 if(G.B!==b||v.V.H!==H||v.V.w!==innerWidth||v.V.h!==innerHeight)scena();
 if(dr.kin&&!S.kin&&dr.ph==='kin'){if(S.shturm)bizhat(dt);else if(!shturm())kinets()}
 if(S.kin){S.end+=dt;if(S.wave){S.wave.t+=dt;G.Ruiny.krok(S,b,dt);if(!S.zvuk&&S.fall.t>S.pz+.12){S.zvuk=1;call(S.won?'win':'lose')}for(const s of[0,1])for(const p of b.m[s])if(p.wait>0)p.wait-=dt;for(const h of b.sela){const n=S.won?0:1;if(h.o!==n&&hyp(h.x-S.wave.x,h.y-S.wave.y)<S.wave.t*70){h.o=n;h.k0=1}}}S.word.t+=dt}
 else if(!S.shturm){o.sync(al,dt);/* дуга від хатки до удару: той самий показ, що в бою з сусідом, лише без сповільнення (pz: усе вже показано) */{const q=pokaz;pokaz=[];if(G.Pokaz)for(const e of q)G.Pokaz.podiia(e,b,S,{pz:63})}if(dr.ph==='bii'){S.bt+=dt;S.mal=Math.min(S.mal===undefined?999:S.mal,b.z[0].n)}neckView('nk1',1,dt);neckView('nk0',0,dt);{const a=S.nk1,q=S.nk0;if(a&&q&&a.al>.05&&q.al>.05&&hyp(a.tx-q.tx,a.ty-q.ty)<9){const m=a.n>=q.n*1.3?q:a;m.al=Math.max(0,m.al-dt*9)}}
  if(dr.ph==='vidlik'&&dr.vid){const n=Math.ceil((dr.vid-dr.now())/1000),s=String(n);if(n>0&&s!==wrd){wrd=s;S.word={s,c:'#fff',t:0};ins('lu',n===1?74:69,.45)}}else if(dr.ph==='bii'&&wrd){if(wrd!=='go'){wrd='go';S.word={s:'Тисни!',c:'#ffd23e',t:0};ins('lu',81,.5)}else if(S.word&&S.word.t>.7){S.word=null;wrd=''}}else if(dr.ph==='pauza'){S.word=null;wrd=''}if(S.word)S.word.t+=dt;
  const F=b.foc[0];if(F&&F.go>.3&&pid!==null&&S.t>creak){creak=S.t+.17;noi(.2,{type:'bandpass',f:260+Math.random()*160,to:420,q:3,v:.07,atk:.06})}if((b.z[0].sg||b.z[1].sg)&&S.t>drum){drum=S.t+.42;ins('bu',b.z[1].sg?50:44,.55);S.shake=Math.max(S.shake,nal('calm')?0:.12)}}
 v.frame(b,S,dt);hud()}
// --- палець ---
// точка дії вище пальця, те саме, що в бою з сусідом: palets.js
const at=(e,k)=>{const L=G.Palets,[x,y]=L&&k?L[k](e,o.b):V().back(e.clientX,e.clientY);return[cl(x,0,W),cl(y,0,H)]};
const Pal={down(e){call('wake');if(pid!==null||!dr.boi||S.kin||dr.ph!=='bii'&&dr.ph!=='vidlik')return true;pid=e.pointerId;try{e.target.setPointerCapture(pid)}catch(q){}const r=at(e),p=at(e,'down'),I=o.b.inp[0];I.x=p[0];I.y=p[1];S.tap=1;dr.boi.down(o.X(p[0]),o.Y(p[1]));for(const v of o.b.sela)if(hyp(v.x-r[0],v.y-r[1])<3){v.k0=1;ins('kl',60,.25)}return true},
 move(e){if(e.pointerId!==pid||!dr.boi)return true;const p=at(e,'move'),I=o.b.inp[0];I.x=p[0];I.y=p[1];dr.boi.move(o.X(p[0]),o.Y(p[1]),!!(G.Palets&&G.Palets.riz()));return true},
 up(e){if(e.pointerId!==pid)return true;pid=null;if(dr.boi)dr.boi.up();return true}};
function hak(){const M=G.Meniu;if(!M||M.dvoe)return;M.dvoe=1;const t=M.tick;M.tick=(dt,run)=>on?kadr(dt):t.call(M,dt,run);for(const k of['down','move','up']){const f=M[k];M[k]=e=>on?Pal[k](e):f.call(M,e)}}

// ============ аркуші поверх гри ============
const el=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!==undefined)e.textContent=h;return e};let root=null,card=null,hu=null,vyd='';
const CSS=`.kd{--ink:#33233f;--pan:#fffaf0;--rim:#e2cfa4;--row:#f3e6c8;--gold:#ffcb30;--goldd:#d98e17;--dim:#7d6a50;--red:#e0432f;position:fixed;inset:0;z-index:5;pointer-events:none;font:700 16px/1.25 KorInter,Inter,system-ui,sans-serif;color:var(--ink);-webkit-user-select:none;user-select:none}
.kd *{box-sizing:border-box}.kd[hidden],.kd [hidden]{display:none!important}
.kd .veil{position:absolute;inset:0;background:rgba(30,28,50,.5);pointer-events:auto;display:flex;align-items:flex-end;justify-content:center;padding:max(10px,env(safe-area-inset-top)) 12px max(14px,env(safe-area-inset-bottom));overflow:auto;touch-action:manipulation}
@media(orientation:landscape){.kd .veil{align-items:center}}.kd .veil.lehko{background:rgba(30,28,50,.18)}
.kd .card{width:100%;max-width:400px;background:var(--pan);border:2.5px solid var(--rim);border-radius:22px;padding:16px;box-shadow:0 5px 0 rgba(30,28,60,.28);display:flex;flex-direction:column;gap:10px;margin:auto 0 0;animation:kd .22s ease-out}@media(orientation:landscape){.kd .card{margin:auto}}
@keyframes kd{from{transform:translateY(26px);opacity:0}}@media(prefers-reduced-motion:reduce){.kd .card{animation:none}}
.kd h2{margin:0;font-size:21px;font-weight:900;color:var(--ink);text-align:center}.kd p{margin:0;text-align:center;color:#5a4a5e;font-size:15.5px}
.kd button{font:inherit;color:var(--ink);border:0;background:#fff4dc;border-radius:16px;min-height:48px;padding:10px 16px;box-shadow:0 4px 0 #d9c39a,0 7px 0 rgba(30,28,60,.2);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.kd button:active{transform:translateY(3px);box-shadow:0 1px 0 #d9c39a}.kd button:focus-visible,.kd input:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.kd button.g{background:var(--gold);color:var(--ink);box-shadow:0 4px 0 var(--goldd),0 7px 0 rgba(30,28,60,.2);font-weight:900;font-size:19px;min-height:56px}.kd button.t{background:none;box-shadow:none;color:var(--dim);min-height:44px;padding:6px}.kd button:disabled{background:#eadcbc;box-shadow:none;color:var(--dim);cursor:default;transform:none}
.kd .two{display:flex;gap:10px}.kd .two>*{flex:1;min-width:0}
.kd .hr{display:flex;align-items:center;gap:10px;background:var(--row);border-radius:16px;padding:8px 12px;min-height:56px}.kd .hr svg{flex:none}.kd .hr b{font-weight:900;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}.kd .hr i{font-style:normal;color:var(--dim);font-size:14px;white-space:nowrap}.kd .hr i.ok{color:#5f8a2f}
.kd input{font:900 17px KorInter,Inter,system-ui,sans-serif;color:var(--ink);background:#fff;border:2px solid var(--rim);border-radius:12px;height:44px;padding:0 12px;width:100%;min-width:0;-webkit-user-select:text;user-select:text}.kd input::placeholder{color:#a8977c}.kd input.k{text-align:center;letter-spacing:.22em;text-transform:uppercase}
.kd .kod{font-weight:900;font-size:34px;letter-spacing:.16em;text-align:center;color:#b8720f;-webkit-user-select:text;user-select:text;padding-left:.16em}.kd .rah{font-weight:900;font-size:30px;text-align:center}
.kd .hud{position:absolute;left:calc(env(safe-area-inset-left) + 9px);top:calc(env(safe-area-inset-top) + 9px);display:flex;gap:8px;align-items:center;max-width:62vw}.kd .hud button{pointer-events:auto;min-height:44px;width:44px;height:44px;padding:0;border-radius:50%;background:#fff4dc;box-shadow:0 3px 0 #d9c39a;display:grid;place-items:center;flex:none}
.kd .chip{color:#fff;background:var(--ink);border-radius:14px;padding:6px 11px;font-size:14px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.92}.kd .chip:empty{display:none}.kd .chip.v{color:#ffb199}
.kd .chas{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:50%;transform:translateX(-50%);font-size:20px}`;
function dim(){if(root)return;const s=el('style');s.textContent=CSS;D.head.appendChild(s);root=el('div','kd');root.hidden=true;hu=el('div','');hu.hidden=true;const h=el('div','hud'),b=el('button');b.setAttribute('aria-label','Вийти з бою');b.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#33233f" stroke-width="3.4" stroke-linecap="round"><path d="M4 4l12 12M16 4L4 16"/></svg>';b.onclick=()=>{call('btn');pytai()};hu.n=el('span','chip v');h.append(b,hu.n);hu.c=el('span','chip chas');hu.append(h,hu.c);root.append(hu);D.body.append(root);root.addEventListener('pointerdown',()=>{tys=1},true);for(const k of['pointerup','pointercancel'])G.addEventListener(k,vidp,true)}
const btn=(s,f,c)=>{const b=el('button',c||'',s);b.type='button';b.onclick=()=>{call('wake');call('btn');f(b)};return b};
// поки палець на кнопці, аркуш не перемальовуємо, інакше дотик пропаде
let tys=0,chek=null;const vidp=()=>{if(!tys)return;setTimeout(()=>{tys=0;const c=chek;chek=null;if(c)c()},30)};
function ark(k,title,L,leh){dim();if(tys&&vyd===k&&card){chek=()=>vyd===k&&ark(k,title,L,leh);return}chek=null;root.hidden=false;const same=vyd===k&&card;vyd=k;const v=el('div','veil'+(leh?' lehko':'')),c=el('div','card');c.setAttribute('role','dialog');c.setAttribute('aria-label',title||'Гра з другом');if(title)c.append(el('h2','',title));for(const e of L)if(e)c.append(e);if(same)c.style.animation='none';v.append(c);if(card)card.replaceWith(v);else root.append(v);card=v}
const skhov=()=>{vyd='';if(card){card.remove();card=null}if(root)root.hidden=!on};
const para=s=>el('p','',s);
let hs='';function hud(){if(!hu)return;const b=dr.ph==='bii'||dr.ph==='vidlik'||dr.ph==='pauza';hu.hidden=!b;if(!b)return;const k=dr.boi.P.k,l=K.MEZHA-k,c=l<31*K.TPS&&l>0?'0:'+String(Math.floor(l/K.TPS)).padStart(2,'0'):'',n=dr.vin?dr.vin.n:'';if(c+n!==hs){hs=c+n;hu.c.textContent=c;hu.n.textContent=n}if(dr.ph==='pauza')pauza()}

// ============ шлях гравця ============
const link=()=>location.origin+location.pathname+'?room='+kod+(G.Zapros?G.Zapros.hvist():'');
const adr=c=>{try{const u=new URL(location.href);c?u.searchParams.set('room',c):u.searchParams.delete('room');u.searchParams.delete('o');history.replaceState(history.state,'',u)}catch(e){}};
// «назад» телефона чи жест: з бою питає, з лобі виходить у меню, гру не закриває
let hd=0;const bii=()=>dr&&(dr.ph==='bii'||dr.ph==='vidlik'||dr.ph==='pauza'),vpered=()=>{if(!hd)try{history.pushState({...(history.state||{}),kd:1},'');hd=1}catch(e){}};
function nazadTel(){if(!hd){if(!dr)adr('');return}hd=0;if(!dr)return adr('');if(bii()){vpered();adr(kod);if(vyd!=='pyt')pytai()}else vyity()}
function dzvin(c,mk){hak();dim();vpered();if(dr)dr.z.end();dodomu();kod=c;adr(c);zber();const url=SRV.replace(/^http/,'ws')+'/api/room/'+c;dr=new K.Druh({url,WS:G.KORDON_WS,id:ya.id,tok:tok(),nick:ya.nick,mk,podia:e=>podia(e),zmina});ark('zvid','З другом',[para(mk?'Відчиняю кімнату…':'Шукаю кімнату…'),btn('Назад',vyity,'t')])}
function vyity(){const d=dr;dr=null;if(d)d.vyity();dodomu();kod='';pyt=0;adr('');if(hd){hd=0;try{history.back()}catch(e){}}hu&&(hu.hidden=true);skhov()}
function zmina(ph,was){if(!this&&0)return;if(ph==='vidlik'||ph==='bii'||ph==='pauza'){if(!on||!o||o.boi!==dr.boi)pochaty();if(ph!=='pauza')skhov();else{pauT='';pauza()}if(ph==='vidlik')call('wake');return}
 if(ph==='kin'){if(was!=='kin'){kinT=Date.now()+(on?2600:0);setTimeout(()=>dr&&dr.ph==='kin'&&Date.now()>=kinT-30&&kin(),on?2600:0)}else if(Date.now()>=kinT)kin();return}
 if(ph==='lobi'){if(on)dodomu();lobi()}
 else if(ph==='zvid')0;
 else{dodomu();adr('');const nove=()=>btn('Створити свою',()=>dzvin(rnd(4),1),'g');
  if(ph==='mertvyi')ark('ne','З другом',[para(navigator.onLine===false?'Нема інтернету.':'Гра з другом зараз не відповідає.'),para('Сам на сам із сусідом грати можна.'),btn('Ще раз',()=>dzvin(kod||rnd(4),1),'g'),btn('Назад',vyity,'t')]);
  else if(ph==='stara'){let r=0;try{r=+sessionStorage.getItem('kordon-onov')||0;sessionStorage.setItem('kordon-onov',Date.now())}catch(e){r=Date.now()}if(Date.now()-r>60000){const u=new URL(location.href);u.searchParams.set('room',kod);u.searchParams.set('o',Date.now()%1e6);location.replace(u);return}ark('ne','Вийшла нова версія',[para('Закрий гру й відкрий посилання ще раз.'),btn('Назад',vyity,'t')])}
  else{const t={nema:['Кімната вже порожня','Попроси в друга нове посилання або поклич його до себе.'],povna:['Тут уже двоє','У цій кімнаті є пара.'],bii:['Там уже бʼються','У цій кімнаті йде бій на двох.'],dubl:['Гра відкрита деінде','Ти зайшов у цю кімнату з іншої вкладки.']}[dr.why]||['Не вийшло','Спробуй ще раз.'];ark('ne',t[0],[para(t[1]),dr.why==='dubl'?null:nove(),btn('Назад',vyity,'t')])}}}
const riad=(n,s,c,ok)=>{const r=el('div','hr');r.innerHTML='<svg width="30" height="32" viewBox="-10 -11 20 21" aria-hidden="true"><ellipse cy="6" rx="7" ry="4" fill="'+c+'" stroke="#170d2b" stroke-width="2"/><circle r="7" fill="#ffe0c2" stroke="#170d2b" stroke-width="2"/><path d="M-7.6-1.4a7.6 7.6 0 0 1 15.2 0z" fill="'+c+'" stroke="#170d2b" stroke-width="2" stroke-linejoin="round"/><circle cx="-2.4" cy="1.4" r="1.1" fill="#170d2b"/><circle cx="2.4" cy="1.4" r="1.1" fill="#170d2b"/></svg>';r.append(n,el('i',ok?'ok':'',s));return r};
async function klych(b){const u=link(),t='Ходи битися в «Кордон»';const touch=G.matchMedia&&matchMedia('(pointer:coarse)').matches;if(touch&&navigator.share)try{await navigator.share({title:'Кордон',text:t,url:u});return}catch(e){if(e&&e.name==='AbortError')return}
 let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch(e){const i=el('input');i.value=u;D.body.append(i);i.select();try{ok=D.execCommand('copy')}catch(q){}i.remove()}if(ok){b.textContent='Скопійовано, кидай другу';setTimeout(()=>{b.textContent='Кинути посилання'},2600)}else ark('lobi','Посилання',[Object.assign(el('input'),{value:u,readOnly:true,onclick(){this.select()}}),btn('Готово',lobi,'g')])}
function lobi(){const d=dr;if(!d||!d.kim)return;const me=d.ya,he=d.vin,ae=D.activeElement,edit=ae&&ae.dataset&&ae.dataset.n;
 const nm=el('input');nm.dataset.n='1';nm.maxLength=14;nm.placeholder='Як тебе звати?';nm.value=edit?ae.value:ya.nick;nm.autocomplete='off';nm.enterKeyHint='done';nm.setAttribute('aria-label','Твоє імʼя');const zap=()=>{const v=nm.value.replace(/\s+/g,' ').trim();if(v!==ya.nick){ya.nick=v;zber();nm.value=ya.nick;if(dr===d)d.nick(ya.nick||'Гість')}};nm.readOnly=!!(G.Nik&&G.Nik.svij);nm.onchange=nm.onblur=zap;nm.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')nm.blur()};
 const his=el('b','',he?he.n:'Чекаємо друга…');const L=[riad(nm,he?(me.g?'Готовий':''):'',G.Kolir?G.Kolir.m.c:'#ffcb30',1),riad(his,he?(!he.on?'вийшов на хвильку':he.g?'Готовий':'ще ні'):'','#ff5a3c',he&&he.g)];
 if(d.kim.rah[0]+d.kim.rah[1])L.unshift(rahunok());
 if(!he)L.push(btn('Кинути посилання',klych,'g'),el('div','kod',kod),para('або хай друг уведе цей код'),btn('У мене є код друга',vvesty,'t'));
 else L.push(me.g?Object.assign(btn(he.on?'Чекаємо, '+he.n+' ще не готовий':'Чекаємо, поки '+he.n+' вернеться',()=>{}),{disabled:true}):btn('Готовий',()=>{zap();d.gotovyi()},'g'));
 {const z=G.Zapros&&G.Zapros.riadok();if(z)L.push(para(z))}L.push(btn('Вийти',vyity,'t'));ark('lobi','Бій із другом',L);if(edit){nm.focus();try{nm.setSelectionRange(ae.selectionStart,ae.selectionEnd)}catch(e){}}
 if(he&&!d.buv){d.buv=1;[69,74,77].forEach((n,i)=>ins('lu',n,.4,i*.09,.5))}}
const rahunok=()=>{const r=dr.kim.rah,s=dr.you,e=el('div','rah');const a=el('span','',r[s]);a.style.color='#c4800f';const b=el('span','',r[1-s]);b.style.color='#e0432f';e.append(a,' : ',b);return e};
function vvesty(){const i=el('input','k');i.maxLength=4;i.autocapitalize='characters';i.autocomplete='off';i.placeholder='КОД';i.setAttribute('aria-label','Код друга');const go=()=>{const c=i.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length===4){if(dr)dr.vyity();dr=null;dzvin(c,0)}else i.focus()};i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')go()};ark('kod','Код друга',[i,btn('Зайти',go,'g'),btn('Назад',lobi,'t')]);i.focus()}
let pauT='';function pauza(){const p=dr.pz;if(!p)return;const mine=!dr.net||p.s===dr.you,l=Math.max(0,Math.ceil((p.do-dr.now())/1000)),z=!mine&&dr.now()>=p.z,t=[mine,l,z,dr.net].join();if(t===pauT||pyt)return;pauT=t;const n=dr.vin?dr.vin.n:'Друг';
 ark('pz',mine?'Звʼязок пропав':'Бій чекає',[para(mine?'Вертаюсь у бій…':n+' випав із гри. Чекаємо ще '+l+' с.'),z?btn('Забрати перемогу',()=>dr.zabraty(),'g'):null,btn('Вийти',vyity,'t')],1)}
function kin(){const d=dr,k=d.kin,he=d.vin,me=d.ya;if(!k)return;const L=[rahunok()];if(k.vyi)L.push(para(k.w===d.you?(he?he.n+' не догравав.':'Друг вийшов із гри.'):'Бій закінчився без тебе.'));
 if(!he)L.push(btn('Кинути посилання',klych,'g'));else if(me.g)L.push(Object.assign(btn('Чекаємо, '+he.n+' думає',()=>{}),{disabled:true}));else L.push(btn('Ще раз',()=>d.gotovyi(),'g'),he.g?para(he.n+' уже хоче ще!'):null);L.push(btn('Вийти',vyity,'t'));ark('kin','',L,1)}
let pyt=0;function pytai(){pyt=1;const nazad=()=>{pyt=0;pauT='';skhov();if(dr&&dr.ph==='pauza')pauza();else if(dr&&dr.ph==='kin')kin()};ark('pyt','Вийти з бою?',[para('Перемога дістанеться другові.'),btn('Битися далі',nazad,'g'),btn('Вийти',()=>{pyt=0;vyity()},'t')],1)}

// ============ інший пристрій ============
const zbir=()=>{const s={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^kordon[\w-]{0,40}$/.test(k)&&!['kordon-bak','kordon-vhid','kordon-slovo'].includes(k))s[k]=localStorage.getItem(k)}return s};
async function api(p,b){const c=G.AbortController?new AbortController:null,t=setTimeout(()=>c&&c.abort(),8000);try{const r=await fetch(SRV+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b),keepalive:D.hidden&&JSON.stringify(b).length<60000,signal:c&&c.signal}),j=await r.json().catch(()=>({}));return{ok:r.ok,...j}}catch(e){return{ok:false,w:'net'}}finally{clearTimeout(t)}}
// гру з іншого пристрою ставимо замість тутешньої, тутешню ховаємо в kordon-bak
const zamina=n=>{const old=zbir();localStorage.setItem('kordon-bak',JSON.stringify(old));for(const q in old)localStorage.removeItem(q);for(const q in n)if(/^kordon/.test(q))localStorage.setItem(q,n[q])};
const POM={google:'Google не підтвердив вхід. Спробуй ще раз.',net:'Сервер зараз не відповідає. Спробуй трохи згодом.',chasto:'Забагато спроб. Зачекай десять хвилин.',nema:'Такого коду нема. Він живе десять хвилин і діє один раз.'};
function prystrii(){zber();if(vh.on===null)vh.pytai(()=>vyd==='pr'&&prystrii());ark('pr','Інший пристрій',[para('Перенеси свою гру на інший телефон чи компʼютер.'),...(vh.on?vh.riadky():[]),btn('Взяти код тут',async b=>{b.disabled=true;b.textContent='Хвилинку…';const r=await api('/api/kod/novyi',{save:zbir()});if(vyd!=='pr')return;if(!r.ok)return pomylka(r.w,prystrii);const k=r.kod.slice(0,4)+' '+r.kod.slice(4);ark('pr2','Твій код',[Object.assign(el('div','kod',k),{style:'letter-spacing:.08em'}),para('На іншому пристрої: Налаштування, Інший пристрій, Увести код. Код діє десять хвилин.'),btn('Готово',skhov,'g')])},'g'),btn('Увести код',uvesty),btn('Назад',skhov,'t')])}
const pomylka=(w,f)=>ark('pr2','Не вийшло',[para(POM[w]||'Спробуй ще раз.'),btn('Ще раз',f,'g'),btn('Назад',skhov,'t')]);
function uvesty(){const i=el('input','k');i.maxLength=9;i.autocapitalize='characters';i.autocomplete='off';i.setAttribute('aria-label','Код з іншого пристрою');let bulo=0;try{bulo=(JSON.parse(localStorage.getItem('kordon-1')||'{}').n|0)>0}catch(e){}const go=async b=>{const k=i.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(k.length!==8)return i.focus();b.disabled=true;const r=await api('/api/kod/vziaty',{kod:k});if(vyd!=='uv')return;if(!r.ok)return pomylka(r.w,uvesty);try{zamina(r.save)}catch(e){return pomylka('',uvesty)}vh.dirty();location.reload()};const b=btn('Перенести',go,'g');i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')go(b)};ark('uv','Увести код',[i,bulo?para('Гру на цьому пристрої замінить та, з іншого.'):null,b,btn('Назад',skhov,'t')]);i.focus()}

// ============ Google: одна гра на всіх пристроях. Сховано, поки сервер не скаже, що ввімкнено ============
const VK='kordon-vhid',SL='kordon-slovo',vh={on:null,busy:0,
 get d(){try{return JSON.parse(localStorage.getItem(VK)||'null')}catch(e){return null}},set d(v){try{v?localStorage.setItem(VK,JSON.stringify(v)):localStorage.removeItem(VK)}catch(e){}},
 async pytai(f){vh.on=false;try{const r=await(await fetch(SRV+'/api/health',{cache:'no-store'})).json();if(r.google){vh.on=true;f&&f()}}catch(e){vh.on=null}},
 sud:()=>{const s=zbir();delete s[MIS];return JSON.stringify(s)},vh:s=>{let h=0;for(let i=0;i<s.length;i++)h=h*31+s.charCodeAt(i)|0;return h},
 riadky(){return vh.d?[para('Google: гра зберігається сама.'),btn('Вийти з Google',async()=>{const d=vh.d;vh.d=null;prystrii();api('/api/gra/vyity',{kl:d.kl})})]:[btn('Увійти через Google',vh.start,'g')]},
 async start(){const u=s=>btoa(String.fromCharCode(...s)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),w=u(crypto.getRandomValues(new Uint8Array(32)));try{localStorage.setItem(SL,w)}catch(e){return}const c=u(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(w))));location.assign(SRV+'/api/google/start?c='+c)},
 // повернулись від Google
 async kinets(code){let w='';try{w=localStorage.getItem(SL)||'';localStorage.removeItem(SL)}catch(e){}history.replaceState(history.state,'',location.pathname+location.search);if(code==='no'||!w)return;ark('g','Google',[para('Хвилинку…')]);const r=await api('/api/gra/vhid',{code,word:w});if(!r.ok)return pomylka(r.w==='net'?'net':'google',vh.start);
  vh.d={kl:r.kl,ver:r.gra?r.gra.ver:0,h:0};if(!r.gra){await vh.poklasty();return ark('g','Готово',[para('Тепер твоя гра зберігається в Google.'),btn('Добре',skhov,'g')])}vh.vybir(r.gra)},
 per:s=>{try{return JSON.parse(s['kordon-1']||'{}').w|0}catch(e){return 0}},
 // гра є і тут, і там: вибирає людина, ніхто нічого не затирає мовчки
 vybir(g){const tut=zbir(),a=vh.per(tut),b=vh.per(g.save),vz=()=>{const d=vh.d;zamina(g.save);vh.d={kl:d.kl,ver:g.ver,h:vh.vh(vh.sud())};location.reload()};if(!a)return vz();if(JSON.stringify(tut['kordon-1'])===JSON.stringify(g.save['kordon-1']))return vz();
  ark('g','Яку гру лишити?',[btn('Ту, що в Google: перемог '+b,vz,b>=a?'g':''),btn('Цю, що тут: перемог '+a,async()=>{await vh.poklasty(1);skhov()},a>b?'g':'')])},
 dirty(){const d=vh.d;if(d){d.h=0;vh.d=d}},
 async poklasty(syla){const d=vh.d;if(!d||vh.busy)return;const s=vh.sud(),h=vh.vh(s);if(h===d.h&&!syla)return;vh.busy=1;const r=await api('/api/gra/poklasty',{kl:d.kl,ver:d.ver,save:JSON.parse(s),syla});vh.busy=0;const n=vh.d;if(!n)return;if(r.ok)vh.d={...n,ver:r.ver,h};else if(r.w==='kliuch')vh.d=null;else if(r.w==='nova'&&!on&&!dr)vh.vybir(r.gra)},
 // на старті: на іншому пристрої могли пограти
 async zvir(){const d=vh.d;if(!d)return;const r=await api('/api/gra/vziaty',{kl:d.kl});if(!r.ok){if(r.w==='kliuch')vh.d=null;return}const same=vh.vh(vh.sud())===d.h;if(r.gra&&r.gra.ver!==d.ver){if(same){zamina(r.gra.save);vh.d={kl:d.kl,ver:r.gra.ver,h:vh.vh(vh.sud())};if(!on&&!dr&&(!G.Meniu||G.Meniu.at==='menu'))location.reload()}else if(!on&&!dr)vh.vybir(r.gra)}else if(!same)vh.poklasty()}};
// ============ вхід ============
const vidkryty=()=>dzvin(rnd(4),1);
function start(){hak();const gc=/^#google=(.+)$/.exec(location.hash||'');if(gc)vh.kinets(decodeURIComponent(gc[1]));else if(vh.d)vh.zvir();const c=(q0.get('room')||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length===4){dzvin(c,0)}}
if(D){G.addEventListener('popstate',nazadTel);D.addEventListener('visibilitychange',()=>{if(dr&&(dr.ph==='bii'||dr.ph==='pauza'||dr.ph==='vidlik'))dr.skhov(D.hidden);else if(dr&&!D.hidden)dr.z.prokyn();if(D.hidden)vh.poklasty()});
 // меню готове, коли готова гра
 const w=()=>G.Meniu&&G.Hra&&G.Hra.B?start():setTimeout(w,60);G.Dvoe_w=w;if(!G.DVOE_STOP)w()}
G.Dvoe={start:()=>G.Dvoe_w(),vidkryty,prystrii,vh,vyity,Ochi,get dr(){return dr},get S(){return S},get o(){return o},get on(){return on},SRV,_:{podia,kadr,pochaty,Pal,set dr(v){dr=v},hak,dzvin,zmina}};
})(typeof globalThis!=='undefined'?globalThis:window);

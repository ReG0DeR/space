/*СТРІЛКИ*/// Бій: поле, жива лінія, військо, котли. Жодного малювання: те саме рахує і сторінка, і перевірка в Node.
// Поле f: +1 моя земля, -1 чужа, кордон там, де 0. Лінія рухається, бо по обидва боки стоїть військо і тисне.
(function(G){
'use strict';
const W=40,clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const T={D:2.4,r:3.2,ten:.42,shR:10.5,shT:.6,shG:7,shtR:9,sht:.3,
 dim:130,bik:.4,vat:6,tiah:5.5,vtr:6,           // в'язкість тіста й натяг
 htr:2.6,ht0:.35,vt:55,vk:7,df:.9,ord:1.2,osh:.72,osp:1.5,zt:.3,zo:.03,zm:4,vtoma:0,dod:0,vol:.7,riv:1,tr0:1.6,tr1:3.2,lyp:.7,tik:1.3,voda:.02,lid:.8,oz:1.9,zam:1,zal:12,zah:3,nas:2.2,nast:2.2, // як швидко набирає силу удар; втома далеко від дому; полонені вертаються
 p0:.28,p1:1.05,h:.62,k:1.7,vm:6,       // тиск спокою, тиск удару, стійкість, хід лінії
 share:.62,sig:4.4,run:18,              // яка частка війська стікається, як купчиться, як швидко біжить
 n0:27,cap:64,gain:4,fast:.16,every:2.7,spear:1.6,horse:2.4, // військо: старт, межа, хто вибігає з узятої хатки, як часто людина виходить із замку й хатки
 gar:6,garR:4.6,castle:8,
 palV:85,lyud:1.5,                              // замок шле на лінію одного свого раз на стільки секунд
 // споруди: за скільки секунд заряджається (казарма, лучники, гармата); скільки тримати палець; пауза між двома; клин: збір, біг до пальця, удар, ширина, як далеко; стріли: залпи, коло, скільки лежать; гармата: коло, скільки падає
 // стрілки: найдовша, скільки їх одразу, частка війська на товщину 1,2,3.., скільки стоїть на місці й розсипається, відступ
 sLEN:15,sMAX:3,sSH:[0,.56,.67,.75,.8,.82],sVT:4.2,sLT:9,sNZ:2.4,sPO:.8,sPA:.18,sZA:.9,zarK:12,zarL:11,zarH:9,zarP:.22,zarM:.8,klZ:.42,klB:36,klV:27,klR:5.8,klD:13,strN:3,strR:7,strL:2.1,harR:5.6,harV:2,bereh:5.6}; // цап: замах, біг, ширина, як далеко, скільки летять люди, хода додому; скільки секунд хатка відпочиває після приколу
// Сила це люди, вони в замку. Споруда на полі заряджається, готова блимає; тисне її господар на лінію, і вона б'є рівно туди, де палець. koni: казарма, клин із довгими списами; hata: вежа лучників, залпи; zuby: вежа з гарматами, ядро
const CR=['zuby','koni','hata'],ZAR={koni:'zarK',hata:'zarL',zuby:'zarH'};

// риса місцевості: зима рівна; озеро взимку (лід) розганяє лінію; осінь: річка, перейти лише бродами; спека: піски, лінія в'язне; туман: не видно, де в нього густо
// вигин річки: хвиля з парабол, без синуса, щоб усюди рахувалась однаково
const hvyl=x=>{let u=x*.0557;u-=Math.floor(u);return .9*(u<.5?16*u*(.5-u):-16*(u-.5)*(1-u))};
const MIS={zyma:'Зима',lid:'Лід',osin:'Осінь',speka:'Спека',tuman:'Туман'};
class Bii{
 constructor(o={}){this.H=o.H||70;const N=this.N=W*this.H;let sid=this.seed=o.seed||1+(Math.random()*2e9|0);this.bl=[0,0];this.bk=[T.bik,T.bik];// скільки людей лишається на боках язика
  this.R=()=>{sid=sid*16807%2147483647;return(sid-1)/2147483646};// випадок у кожного бою свій
  
  this.f=new Float32Array(N);this.g=new Float32Array(N);this.A=new Float32Array(N);this.B=new Float32Array(N);this.lab=new Int16Array(N);
  this.t=0;this.ev=[];this.over=0;this.live=false;this.cs=[];this.L=null;this.neck=[null,null];this.hard=o.hard||0;this.easy=!!o.easy;
  // замки: мій унизу (сторона 0), його вгорі (сторона 1)
  this.z=[{x:W/2,y:this.H-T.castle,hp:1,n:o.n&&o.n[0]||T.dim,q:0},{x:W/2,y:T.castle,hp:1,n:o.n&&o.n[1]||T.dim,q:0}];
  this.inp=[{on:false,x:0,y:0,p:0},{on:false,x:0,y:0,p:0}];this.foc=[null,null];
  this.own=[(o.own||[]).slice(),(o.own2||[]).slice()];this.riv=o.riv||[{},{}];this.ot=[{},{}];this.sig=[T.sig,T.sig];this.pryk=[];this.op=o.op||[[-7,0],[7,0],[-7,5.4]];this.op2=o.op2||[[-7.4,-.4],[7.6,-.4],[-7.4,5]];this.rk=[null,null];this.tr=[0,0];this.shb=T.share;this.shots=[];this.ar=[o.ar&&o.ar[0]?[]:null,o.ar&&o.ar[1]?[]:null];this.nk=!!(o.ar&&(o.ar[0]||o.ar[1]));this.nid=0;this.bS=o.bS?1:0;this.gol=[null,null];this.sNk=[null,null];this.sPa=[0,0];this.sZl=[0,0];this.guard=[0,0];this.lost=[0,0];this.lx=[-99,-99];
  this.m=[[],[]];this.gt=[0,0];this.ln=o.ln||[1,1];// ln: у кого густіша лінія на початку (дужчий сусід)
  this.mz=o.mz||[.4,.4];this.hz=o.hz||[1,1];this.ter=o.ter||0;this.tysha=0;for(const z of this.z)z.n0=z.n;// mz: яку частку війська бере один розріз; hz: у скільки разів щедріша хатка на полі; ter: сусід, що не нападає, скільки секунд він терпить твою тишу
  // ватажок сусіда: видно, куди він їде, туди й ударить. Хто відріже його самого, лишить сусіда без голови
  this.gen={x:W/2,y:T.castle+6,tx:W/2,ty:T.castle+6,cap:0,mad:0,go:0};
  this.mis=MIS[o.mis]?o.mis:'zyma';this.mistse();
  this.sela=o.sela||this.place(o);this.mid=this.H/2;
  const a=(this.R()-.5)*3,b=this.R()*6;this.w0=x=>this.H/2+a*Math.sin(x/W*3.1+b)+.8*Math.sin(x/W*7+b*2);
  for(let y=0;y<this.H;y++)for(let x=0;x<W;x++)this.f[y*W+x]=Math.tanh((y+.5-this.w0(x+.5))/1.2);
  this.f0=this.f.slice();this.trace();
  for(const s of[0,1]){const n=Math.round((T.n0+(s?this.hard*2:0))*this.ln[s]);for(let i=0;i<n;i++){const p=this.at(this.L,(i+.5)/n*this.L.len);this.m[s].push({x:p.x,y:p.y,px:p.x,py:p.y,u:0,run:0,id:i,t:0,c:s})}}
  for(const v of this.sela){const d=v.y-this.H/2;if(v.o<0&&!o.sela)v.o=d>3?0:d<-3?1:-1;v.on=true;v.up=1;v.hot=this.easy||this.nk?0:1}this.step(0)}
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
  const near=(b,L)=>{let q=1e9;for(let i=0;i<L.x.length;i++){const d=(L.x[i]-b.px)**2+(L.y[i]-b.py)**2;if(d<q)q=d}return q};
  for(let c=1;c<=n;c++){if(c===h[0]||c===h[1])continue;const s=mine[c]?0:1,e=1-s,to=e?-1:1,rim=cs.filter(q=>q!==main&&(lab[q.a]===c||lab[q.b]===c));
   if(size[c]>=9&&main&&this.live){this.rk[e]=null;const got=[];for(const b of this.m[s]){if(b.run)continue;const dm=near(b,main);for(const q of rim)if(near(b,q)<dm){got.push(b);break}}
    let bd=1e9,cx=0,cy=0;for(const q of rim)for(let i=0;i<q.x.length;i++)for(let j=0;j<main.x.length;j+=2){const d=(q.x[i]-main.x[j])**2+(q.y[i]-main.y[j])**2;if(d<bd){bd=d;cx=(q.x[i]+main.x[j])/2;cy=(q.y[i]+main.y[j])/2}}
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
 near(L,x,y,a=-1e9,b=1e9){let q=1e9,u=0;const X=L.x,Y=L.y,s=L.s;for(let i=0;i<X.length-1;i++){if(s[i+1]<a||s[i]>b)continue;const dx=X[i+1]-X[i],dy=Y[i+1]-Y[i],l=dx*dx+dy*dy||1e-6,k=clamp(((x-X[i])*dx+(y-Y[i])*dy)/l,0,1),d=(X[i]+dx*k-x)**2+(Y[i]+dy*k-y)**2;if(d<q){q=d;u=s[i]+(s[i+1]-s[i])*k}}return{u,d:Math.sqrt(q)}}

 step(dt){const L=this.L,f=this.f,H=this.H,N=this.N;this.t+=dt;
  // 1. куди тисне кожен: точка кордону найближча до пальця
  // X,Y це куди веде рука; сама точка біжить туди не швидше за palV, однаково для пальця, миші й на будь-якому екрані. vid: палець піднято, точка добігає
  for(const q of this.inp){if(!q.on){q.vid=0;continue}if(q.X===undefined)continue;const x=q.X-q.x,y=q.Y-q.y,d=hyp(x,y),m=T.palV*dt;if(d<=m){q.x=q.X;q.y=q.Y}else{q.x+=x/d*m;q.y+=y/d*m}if(q.vid&&(d<=m||(q.vt=(q.vt||0)+dt)>.15)){q.vid=0;q.on=false}}
  for(const s of[0,1]){if(this.ar[s]&&this.stril(s,dt))continue;const q=this.inp[s];this.tr[s]=Math.max(0,this.tr[s]-dt);q.tv=clamp((this.tr[s]-T.tr0)/(T.tr1-T.tr0),0,1);q.p+=((q.on?1:0)-q.p)*Math.min(1,dt*(s?9:16));q.pl=q.on?Math.max(q.pl||0,q.p):(q.pl||0)*(1-Math.min(1,dt*T.lyp));// підняв палець: тиск зникає одразу, а юрба розходиться не вмить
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
  for(const s of[0,1]){const M=this.m[s],F=this.foc[s],q=this.inp[s],G2=s?this.B:this.A,cut=this.rk[s],AR=this.ar[s]&&this.ar[s].length?this.ar[s]:null,tik=AR?this.nazad(s):F?clamp(((F.pull||0)-.25)*3,0,1)*q.p:0,ord=T.zam&&tik<.5?this.rk[1-s]:null;// потягнув палець до себе: «назад!», і всі, хто в язику, тікають додому
   for(const b of M){b.t+=dt;if(b.pr>0)b.pr=Math.max(0,b.pr-dt);if(b.lez&&!b.run)b.lez=0;if(b.run){if(b.pol>0)b.pol=Math.max(0,b.pol-dt);if(b.wait>0){b.wait-=dt;continue}const n=this.near(L,b.x,b.y),p=this.at(L,n.u);const d=hyp(p.x-b.x,p.y-b.y),st=T.run*(b.kd===1?1.9:1.15)*dt;if(d<=st+.4){b.run=0;if(b.kd===1)b.nk=T.nast;b.px=p.x;b.py=p.y;b.u=n.u}else{b.x+=(p.x-b.x)/d*st;b.y+=(p.y-b.y)/d*st;b.px=b.x;b.py=b.y}continue}b.u=this.near(L,b.px,b.py).u}
   // піші стоять по всій лінії й частиною стікаються до пальця; вершники всі мчать до пальця
   for(const kd of[0,1]){const on=M.filter(b=>!b.run&&(b.kd===1)===(kd===1));if(!on.length)continue;on.sort((a,b)=>a.u-b.u);const n=on.length,sp=T.run*(kd?T.horse:1)*(cut?T.osp:1)*(1+tik*T.tik);
    const K=64,c=this.cum||(this.cum=new Float32Array(65)),sh=cut?(kd?.94:T.osh):AR?this.chastka(s)*(1-tik):F?(kd?.94:s?this.shb:T.share)*q.pl*(1-Math.max(.6*(F.pull||0),tik))*(1-q.tv):0,sg=cut?3.4:this.sig[s];let S=0;const w=this.wt||(this.wt=new Float32Array(64));const gd=this.guard[s],gk=gd&&this.neck[s];let g1=0,g2=0;if(gk){g1=this.near(L,gk.ax,gk.ay).u;g2=this.near(L,gk.bx,gk.by).u}
    for(let i=0;i<K;i++){const u=(i+.5)/K*L.len;w[i]=cut?Math.exp(-.5*((u-cut.a)/sg)**2)+Math.exp(-.5*((u-cut.b)/sg)**2):AR?this.vaha(AR,u,sg):F?Math.exp(-.5*((u-F.u)/sg)**2):0;S+=w[i]}
    // решта тримає лінію завширшки з поле: боки довгого язика лишаються майже порожні
    const bs=this.bsw||(this.bsw=new Float32Array(64));let Q=0;{let a=this.at(L,0);for(let i=0;i<K;i++){const b=this.at(L,(i+1)/K*L.len),l=hyp(b.x-a.x,b.y-a.y)||1;bs[i]=this.bk[s]*(1-tik)+(1-this.bk[s]*(1-tik))*Math.abs(b.x-a.x)/l;Q+=bs[i];a=b}}
    c[0]=0;for(let i=0;i<K;i++)c[i+1]=c[i]+(1-sh)*bs[i]/Q+(S?sh*w[i]/S:0);
    // навчений сусід лишає сторожу біля шийки
    if(gk){let Z=0;const w2=this.wg||(this.wg=new Float32Array(64));for(let i=0;i<K;i++){const u=(i+.5)/K*L.len;w2[i]=Math.exp(-.5*((u-g1)/3)**2)+Math.exp(-.5*((u-g2)/3)**2);Z+=w2[i]}let a=0,p=0;for(let i=0;i<K;i++){const o=c[i+1];a+=(o-p)*(1-gd)+gd*w2[i]/Z;p=o;c[i+1]=a}}
    let j=0;const nf=1/3.2;const N0=AR&&tik>.35?this.neck[s]:null,VY=N0&&AR.some(a=>a.nz&&!a.end&&a.u>N0.u0-1.5&&a.u<N0.u1+1.5)?N0:null;
    for(let i=0;i<n;i++){const b=on[i],t=(i+.5)/n*c[K];while(j<K-1&&c[j+1]<t)j++;let u=(j+(t-c[j])/((c[j+1]-c[j])||1))/K*L.len;
     if(ord&&ord.a!==undefined){const l=ord.kr===-1?-1:Math.min(ord.a,ord.b),h=ord.kr===1?L.len+1:ord.kr===-1?ord.a:Math.max(ord.a,ord.b);if(b.lo===ord)u=clamp(u,l+.6,h-.6);else if(u>l&&u<h)u=u-l<h-u&&l>0||h>L.len?l:h}if(VY&&u>VY.u0&&u<VY.u1)u=VY.u1>L.len-.2||VY.u0>.2&&u-VY.u0<VY.u1-u?VY.u0-.5:VY.u1+.5;const sl=(this.mis==='lid'?Math.max(1,this.mob[Math.min(H-1,b.py|0)*W+Math.min(W-1,b.px|0)]*T.lid):1)*(VY?1.8:1),d=clamp(u-b.u,-sp*sl*dt,sp*sl*dt);// на льоду ковзають і люди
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
  for(const v of this.sela){const q=this.val(v.x,v.y),o=q>.35?0:q<-.35?1:v.o<0&&this.nk&&live?this.nichyia(v,dt):v.o;if(o!==v.o){const bulo=v.o;v.o=o;if(this.easy&&bulo===0)v.hz=v.hot;/* перший бій: відібрали хатку, але наповнювати її наново не доведеться */if(this.nk)v.hot=this.easy&&o===0?v.hz||0:0;else if(!(v.bi>0))v.hot=this.easy?v.hz||0:1;this.ev.push({k:'selo',v,s:o,bulo})}// щойно взята готова одразу, якщо не била хвилину тому з іншого боку
   if(live){v.bi=Math.max(0,(v.bi||0)-dt);if(this.easy&&v.o===1)v.hot=0;else if(v.o>=0&&v.hot<1){v.hot=Math.min(1,v.hot+dt/(T[ZAR[v.k]]*(this.easy?.24:1)/this.syla(v.o,v.k)));if(v.hot>=1)this.ev.push({k:'hotova',v,s:v.o})}}}
  if(live)this.zaryad(dt);
  if(this.pryk.length)this.prykoly(dt,live);
  if(live)for(const s of[0,1]){const z=this.z[s];this.gt[s]+=dt;if(z.q>0&&this.gt[s]>=T.fast){this.gt[s]=0;z.q--;this.born(s,z.x+(this.R()-.5)*2,z.y+(s?2:-2),0,0,z)}
   // замок потроху шле своїх на лінію
   this.ot[s].l=(this.ot[s].l===undefined?T.lyud:this.ot[s].l)-dt;if(this.ot[s].l<=0){this.ot[s].l=T.lyud;if(this.m[s].length<T.cap)this.born(s,z.x+(this.R()-.5)*3,z.y+(s?2:-2),0,0,z)}}
  // полонені біжать жити до мого замку
  if(this.dom){for(const b of this.dom){const z=this.z[b.c],d=hyp(z.x-b.x,z.y-b.y),st=T.run*1.5*dt;if(b.wait>0)b.wait-=dt;else if(d<2.5){b.end=1;{const q=this.kl;z.n+=q?Math.min(1,q[1-b.c]/q[b.c]):1}this.ev.push({k:'dim',s:b.c})}else{b.x+=(z.x-b.x)/d*st;b.y+=(z.y-b.y)/d*st;b.px=b.x;b.py=b.y}}this.dom=this.dom.filter(b=>!b.end)}
  // замок відстрілюється: хто стоїть у колі, той падає по одному. Зате кожен під мурами б'є в число сусіда
  if(live){for(const s of[0,1]){const z=this.z[s],e=1-s,M=this.m[e];let c=0,bb=null,bd=1e9;for(const b of M){if(b.run)continue;const d=hyp(b.px-z.x,b.py-z.y);if(d<T.shtR)c++;if(d<T.shR&&!b.cil){const k=d+(b.id%7)*.6;if(k<bd){bd=k;bb=b}}}
    z.c=c;z.sg=c>2;if(c>2)z.n=Math.max(0,z.n-dt*T.sht*c*(z.n<40?2:1)*(s&&this.easy?1.4:1));z.hp=Math.min(1,z.n/T.dim);
    // спершу поодинокі стріли, далі густіше: є час схаменутись
    z.zl=clamp((z.zl||0)+(bb?dt/T.shG:-dt/3),0,1);z.st=(z.st||0)-dt;if(bb&&z.st<=0){z.st=1.25+(T.shT-1.25)*z.zl;bb.cil=1;this.shots.push({s,b:bb,x:z.x+(this.R()-.5)*4,y:z.y-1,t:0})}}
   for(const o of this.shots){o.t+=dt;if(o.t>=.34&&!o.end){o.end=1;const e=1-o.s,i=this.m[e].indexOf(o.b);if(i>=0)this.vpav(e,o.b)}}if(this.shots.length)this.shots=this.shots.filter(o=>!o.end)}
  // січа: б'єш туди, де він стоїть густо, губиш своїх; де рідко, проходиш задарма
  if(live&&T.zt)for(const s of[0,1])for(const F of this.ar[s]&&this.ar[s].length?this.ar[s]:[this.foc[s]]){const q=F&&F.P?F:this.inp[s];if(!F||q.p<.5||F.go*F.ht<.35||this.rk[s])continue;const near=M=>{let c=0,k=null;for(const b of M){if(b.run)continue;const d=(b.px-F.x)**2+(b.py-F.y)**2;if(d<22){c++;if(!k||this.R()<1/c)k=b}}return[c,k]},a=near(this.m[s]),d=near(this.m[1-s]);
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
 nichyia(v,dt){let m=0;for(const s of[0,1])for(const b of this.m[s])if(!b.run&&hyp(b.px-v.x,b.py-v.y)<5)m+=s?-1:1;const l=m>=2?1:m<=-2?-1:0;v.nc=l&&(v.nc||0)*l>=0?(v.nc||0)+l*dt:0;return v.nc>=1?0:v.nc<=-1?1:-1}
 syla(s,k){return(1+.12*(Math.min(4,this.riv[s][k]||1)-1))*this.hz[s]}
 // хто справді тисне на лінію, у того б'є найближча готова споруда. Дотик, розріз чи відступ її не чіпають
 zaryad(dt){for(const s of[0,1]){if(this.nk)continue;const q=this.inp[s],F=this.foc[s];q.zp=Math.max(0,(q.zp||0)-dt);const ok=q.on&&F&&F.go>.3&&F.pull<.1&&q.p>.6&&!this.rk[s]&&!q.cut;q.zt=ok?(q.zt||0)+dt:0;if(q.zt<T.zarP||q.zp>0)continue;
   let v=null,m=1e9;for(const h of this.sela)if(h.o===s&&h.hot>=1){const d=hyp(h.x-F.x,h.y-F.y);if(d<m){m=d;v=h}}if(!v)continue;q.zp=T.zarM;v.hot=0;v.bi=5;const P=this.syla(s,v.k),o={k:v.k,s,v,x:v.x,y:v.y,t:0,n:0};
   if(v.k==='koni')Object.assign(o,{st:0,d:0,dx:0,dy:s?1:-1,D:T.klD*P,r:T.klR});else if(v.k==='hata')Object.assign(o,{z:0,r:T.strR,L:[]});else Object.assign(o,{a:0,b:0,T:0,r:T.harR*Math.sqrt(P)});this.pryk.push(o);this.ev.push({k:'pryk',s,kd:v.k,v})}}
 // точка на лінії під пальцем і куди він тисне
 cil(s,o){if(o.fix)return o.fix;const F=this.foc[s];if(F&&(this.inp[s].on||!o.c)){const k=s?1:-1,l=hyp(F.ax-F.x,F.ay-F.y);let x=l>.1?(F.ax-F.x)/l:0,y=l>.1?(F.ay-F.y)/l:k;y+=k*.7;const m=hyp(x,y)||1;return o.c=[F.x,F.y,x/m,y/m,clamp(l*.55,2.4,4.4)]}return o.c||[o.x,o.y,0,s?1:-1,2.6]}
 // людину підкинуло: летить і гепається, далі біжить назад на лінію
 kyd(b,x,y,T0){b.x0=b.px;b.y0=b.py;b.x=b.px=clamp(x,1,W-1);b.y=b.py=clamp(y,1.5,this.H-1.5);b.run=1;b.wait=b.pol=b.polT=T0;b.nk=0}
 // земля в крузі одразу стає моєю
 vyrv(s,x,y,r){const f=this.f,k=s?-1:1;for(let j=Math.max(0,y-r-2|0);j<=Math.min(this.H-1,y+r+2|0);j++)for(let i=Math.max(0,x-r-2|0);i<=Math.min(W-1,x+r+2|0);i++){const v=clamp((r-hyp(i+.5-x,j+.5-y))/1.3,-1,1)*.96,q=j*W+i;if(v>f[q]*k)f[q]=v*k}}
 prykoly(dt,live){for(const c of this.pryk){if(c.zm>0){c.zm=live?c.zm-dt:0;if(!live)c.end=1;continue}c.t+=dt;const s=c.s,e=1-s,z=this.z[e];if(!live&&c.k!=='koni'){c.end=1;continue}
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
 born(s,x,y,w,kd=0,v=null){this.m[s].push({from:v,kd,x,y,px:x,py:y,u:0,run:1,wait:w,id:this.m[s].length+(this.t*10|0),t:0,c:s,nw:1})}
 tasama(k){if(!k)return null;const L=this.L,a=this.near(L,k.ax,k.ay),b=this.near(L,k.bx,k.by),p=this.at(L,a.u),q=this.at(L,b.u),d=hyp(p.x-q.x,p.y-q.y);if(a.d>3||b.d>3||d>10||Math.abs(a.u-b.u)<d*1.5)return null;return{...k,ax:p.x,ay:p.y,bx:q.x,by:q.y,d,u0:Math.min(a.u,b.u),u1:Math.max(a.u,b.u)}}
 // провів пальцем упоперек шийки, хай і одним помахом: це наказ. Люди біжать на обидва береги й доріжуть самі
 riz(s,k){if(!k||this.rk[s])return false;this.rk[s]={ax:k.ax,ay:k.ay,bx:k.bx,by:k.by,t:0,f:T.ord,ea:k.ax<.1||k.ax>W-.1,eb:k.bx<.1||k.bx>W-.1};const o=this.rk[s];if(o.ea||o.eb)o.kr=k.u0<.1?-1:1;if(T.zam)for(const b of this.m[1-s])if(!b.run)b.lo=b.u>k.u0&&b.u<k.u1?o:0;return true}
 // --- стрілки ---
 // наказ одним списком чисел: ним ходить і своя гра, і гра з другом. Каже true, коли прийнято
 // ['m',№,стара|0,x,y,x,y..] веде риску (стара: яку повертає) ['v',№] відпустив ['x',№] передумав ['n',№,x,y,x,y] назад ['t',№] товща ['b',споруда,x,y] удар ['r'] розріз
 static okS(c){return Array.isArray(c)&&c.length<=27&&/^[mvxntbrck]$/.test(c[0])&&c.every((v,i)=>!i||Number.isFinite(v)&&v>=0&&v<1e6&&(i>1&&(i>2||c[0]!=='m')||Number.isInteger(v)))&&(c[0]!=='m'||c.length>=7&&c.length%2===1)&&(c[0]!=='n'||c.length===6)&&(c[0]!=='b'||c.length===4)&&(c[0]!=='k'||c.length===3)}
 nakS(s,c){const A=this.ar[s];if(!A||this.over||!Bii.okS(c))return false;const R=v=>Math.round(v*50)/50,id=c[1],a=A.find(q=>q.id===id&&!q.end),P=i=>{const Q=[];for(;i<c.length;i+=2)Q.push([clamp(R(c[i]),.4,W-.4),clamp(R(c[i+1]),.8,this.H-.8)]);return Q};
  if(c[0]==='r'){const k=this.neck[1-s],o=this.sNk[s];for(const n of[k,o&&this.t-o.t<.9?this.tasama(o.k):null])if(n&&n.d<10.1&&n.n>2){for(const q of A.slice())if(q.drag)this.skasuj(s,q);return this.riz(s,n)}return false}
  if(c[0]==='b'){const v=this.sela[id];return!!v&&this.bij(s,v,clamp(c[2],0,W),clamp(c[3],0,this.H))}
  if(c[0]==='t')return!!a&&!a.drag&&this.tovshche(s,a);
  if(c[0]==='x'){if(a&&a.drag)this.skasuj(s,a);return true}
  // перерізав свою стрілку: люди лишаються, де стоять. Підтягнув вістря до себе: стрілка коротша
  if(c[0]==='c'){if(!a||a.drag)return false;this.kinec(a,'nozh');return true}
  if(c[0]==='k'){if(!a||a.drag||a.nz)return false;const d=Math.max(a.k+.8,R(c[2]));if(d>=a.len)return false;const p=this.mitka(a,d);let i=a.S.length-1;while(i>0&&a.S[i]>=d){a.S.pop();a.P.pop();i--}a.P.push(p);a.S.push(d);a.len=d;a.st=0;a.zt=this.t;return true}
  if(c[0]==='m'){if(a){if(!a.drag)return false;this.shliah(s,a,P(3));this.osnova(a);this.prymir(s,a);return true}for(const q of A.slice())if(q.drag)this.skasuj(s,q);const o=c[2]?A.find(q=>q.id===c[2]&&!q.end&&!q.hid):null,b=this.nova(s,P(3),{drag:1,id});if(!b)return false;if(o&&!b.zam){for(const k of['p','pl','ht','go','w'])b[k]=o[k];b.zam=o;o.hid=1;b.zf=1}return true}
  if(c[0]==='v'){if(!a||!a.drag)return false;if(this.t<this.sPa[s]||a.nz||a.len-a.k<1.3&&!a.zam){this.skasuj(s,a);return false}this.sPa[s]=this.t+T.sPA;this.pryjniav(s,a);return true}
  // назад: стрілки, що звідти вийшли, зникають, а люди біжать додому
  if(a)this.skasuj(s,a);const Q=P(2),l=hyp(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1]);if(l<1)return false;for(const z of this.zhyvi(s)){let m=hyp(z.x-Q[0][0],z.y-Q[0][1])/1.6;for(let d=z.k;d<=z.len;d+=.8){const p=this.mitka(z,d);m=Math.min(m,hyp(p[0]-Q[0][0],p[1]-Q[0][1]))}if(m<4.2)this.kinec(z,'nazad')}
  const n=this.near(this.L,Q[0][0],Q[0][1]),p=this.at(this.L,n.u);A.push({id,s,w:1,p:.6,pl:0,t:0,st:0,u:n.u,d:0,x:p.x,y:p.y,ht:T.ht0,go:0,ax:p.x,ay:p.y,pull:.7,df:0,end:0,drag:false,x0:Q[0][0],y0:Q[0][1],P:Q,S:[0,l],len:l,k:0,mk:0,ch:0,nz:true});return true}
 // стрілка: P шлях [[x,y]..], S довжини, k де зараз фронт, w товщина 1..3, p тиск, pl юрба, st скільки стоїть на місці
 bot1(s){return s===1&&this.bS===1}
 mitka(a,d){const S=a.S,P=a.P;d=clamp(d,0,a.len);let i=1;while(i<S.length-1&&S[i]<d)i++;const k=(d-S[i-1])/((S[i]-S[i-1])||1),A=P[i-1],B=P[i]||A;return[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k]}
 // шлях: перша точка на своїй землі, далі куди веде рука. Довше за sLEN від лінії не буває
 shliah(s,a,P){const g=s?-1:1,Q=[P[0].slice(0,2)];for(let i=1;i<P.length;i++){const p=Q[Q.length-1],d=hyp(P[i][0]-p[0],P[i][1]-p[1]);if(d<.05)continue;const n=Math.max(1,Math.ceil(d/1.2));for(let j=1;j<=n;j++)Q.push([p[0]+(P[i][0]-p[0])*j/n,p[1]+(P[i][1]-p[1])*j/n])}
  if(this.val(Q[0][0],Q[0][1])*g<0){const n=this.near(this.L,Q[0][0],Q[0][1]),p=this.at(this.L,n.u),e=this.grad(p.x,p.y);if(n.d>.4)Q.unshift([p.x+e[0]*g*.3,p.y+e[1]*g*.3])}
  a.P=Q;const S=a.S=[0];for(let i=1;i<Q.length;i++)S.push(S[i-1]+hyp(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));a.len=S[S.length-1];
  // де шлях уперше виходить на чуже; скільки чужої землі попереду
  let k=-1,ch=0;for(let d=0;d<=a.len;d+=.4){const p=this.mitka(a,d);if(this.val(p[0],p[1])*g<0){if(k<0)k=Math.max(0,d-.4);ch+=.4}}a.ch=ch;a.nz=ch<.8;
  if(a.nz)a.k=0;else{a.k=k;const m=k+T.sLEN;if(a.len>m){const p=this.mitka(a,m);let i=S.length-1;while(i>0&&S[i]>m){S.pop();Q.pop();i--}Q.push(p);S.push(m);a.len=m}}a.mk=a.k;return a}
 nova(s,P,o={}){const L=this.ar[s];if(!L||P.length<2)return null;const a={id:o.id||++this.nid,s,w:o.w||1,p:0,pl:0,t:0,st:0,u:0,d:0,x:0,y:0,ht:T.ht0,go:0,ax:0,ay:0,pull:0,df:0,end:0,drag:!!o.drag,x0:P[0][0],y0:P[0][1]};this.shliah(s,a,P);if(a.len<1)return null;
  this.osnova(a);
  this.prymir(s,a);if(!a.drag)this.pryjniav(s,a);
  L.push(a);return a}
 // палець відпущено: стрілка лишається. Зайва четверта змінює найстарішу
 pryjniav(s,a){a.drag=false;const L=this.ar[s];if(a.zam){// туди ж удруге: стрілка товща, людей туди більше. Найтовща просто живе далі
   const z=a.zam,p=a.P[a.P.length-1],q=z.P[z.P.length-1];if(!a.nz&&(hyp(p[0]-q[0],p[1]-q[1])<4.6||this.razom(a,z,.5))){a.w=Math.min(3,a.w+1);a.dv=(a.dv||0)+1;this.ev.push({k:'tovshcha',s,a})}
   L.splice(L.indexOf(z),1);a.zam=null}if(!a.nz)for(const b of L.slice())if(b!==a&&!b.end&&!b.nz&&!b.hid&&!b.drag&&this.razom(a,b,.5))this.zlyt(s,a,b,0);const Q=L.filter(b=>b!==a&&!b.end&&!b.nz);if(!a.nz)while(Q.length>=T.sMAX){let m=Q[0];for(const b of Q)if(b.st-b.t*.01>m.st-m.t*.01)m=b;this.kinec(m,'zmina');Q.splice(Q.indexOf(m),1)}a.st=0;a.mk=a.k}
 osnova(a){const p=this.mitka(a,a.k),n=this.near(this.L,p[0],p[1]);a.u=n.u;const q=this.at(this.L,n.u);a.x=q.x;a.y=q.y}
 // чи йдуть дві стрілки одним шляхом: яка частка коротшої (від людей до вістря) лежить на другій і в той самий бік. Навхрест і врозтіч не рахується
 razom(a,b,m){let A=a,B=b;if(A.len-A.k>B.len-B.k){A=b;B=a}const l=A.len-A.k,n=Math.max(3,Math.ceil(l/.8));let c=0,o0=null,o1=0,d0=0,d1=0;for(let i=0;i<=n;i++){const d=A.k+l*i/n,p=this.mitka(A,d),q=this.mitka(A,Math.max(0,d-.6)),r=this.mitka(A,Math.min(A.len,d+.6));let e=3,f=0,g=0;for(let k=Math.max(0,B.k-1);k<B.len;k+=.8){const u=this.mitka(B,k),v=this.mitka(B,Math.min(B.len,k+.8)),x=v[0]-u[0],y=v[1]-u[1],w=hyp(x,y);if(w<.05)continue;const t=clamp(((p[0]-u[0])*x+(p[1]-u[1])*y)/w/w,0,1),X=p[0]-u[0]-x*t,Y=p[1]-u[1]-y*t,z=hyp(X,Y);if(z<e){e=z;f=X*y-Y*x>0?z:-z;g=((r[0]-q[0])*x+(r[1]-q[1])*y)/(w*(hyp(r[0]-q[0],r[1]-q[1])||1))}}if(e<3&&g>.64){c++;if(o0===null){o0=f;d0=d}o1=f;d1=d}}return c/(n+1)>=m&&Math.abs(o1-o0)<=Math.max(1.6,.42*(d1-d0))}
 // котру зі своїх стрілок ця риска продовжує: ту, що йде тим самим шляхом, або ту, що виходить з того самого місця майже туди ж
 prymir(s,a){const L=this.ar[s];if(a.zf)return;let R=null,m=1e9;if(!a.nz)for(const b of L){if(b===a||b.end||b.nz||b.drag||b.hid&&b!==a.zam)continue;const u=hyp(b.x-a.x,b.y-a.y),A=a.P[a.P.length-1],B=b.P[b.P.length-1],x=A[0]-a.x,y=A[1]-a.y,X=B[0]-b.x,Y=B[1]-b.y,v=b===a.zam?-3:0;if(this.razom(a,b,b===a.zam?.35:.5)||Math.abs(b.u-a.u)<4.5&&u<5&&(x*X+y*Y)/((hyp(x,y)*hyp(X,Y))||1)>.64)if(u+v<m){m=u+v;R=b}}
  if(R===a.zam||!R&&!a.zam)return;if(a.zam){a.zam.hid=0;a.zam=null;a.w=a.w0||1}if(R){for(const k of['p','pl','ht','go'])a[k]=R[k];a.w0=a.w;a.w=Math.max(a.w,R.w);a.zam=R;R.hid=1}}
 // дві живі зійшлись: лишається новіша, і вона товща
 zlyt(s,a,b,j){const L=this.ar[s],i=L.indexOf(b);if(i<0)return;const w=a.w;a.w=Math.min(3,Math.max(a.w,b.w)+j);a.pl=Math.max(a.pl,b.pl);a.st=0;L.splice(i,1);if(a.w>w){a.dv=(a.dv||0)+1;this.ev.push({k:'tovshcha',s,a})}}
 skasuj(s,a){const L=this.ar[s],i=L.indexOf(a);if(a.zam){a.zam.hid=0;a.zam=null}if(i>=0)L.splice(i,1)}
 kinec(a,why){if(a.end)return;a.end=1;a.why=why;this.ev.push({k:'strkin',s:a.s,why,a})}
 tovshche(s,a){if(a.end||a.nz)return false;a.st=0;a.tz=a.t;if(a.w>=3)return false;a.w++;return true}
 zhyvi(s){return(this.ar[s]||[]).filter(a=>!a.end&&!a.hid)}
 nazad(s){let m=0;for(const a of this.ar[s])if(!a.hid)m=Math.max(m,clamp(((a.pull||0)-.25)*3,0,1)*a.p);return m}
 chastka(s){let v=0;for(const a of this.ar[s])if(!a.hid&&!a.nz)v+=a.w*a.pl;const i=Math.min(4,v|0),A=T.sSH;return A[i]+(A[i+1]-A[i])*Math.min(1,v-i)}
 vaha(A,u,sg){let v=0;for(const a of A)if(!a.hid&&!a.nz)v+=a.w*a.pl*Math.exp(-.5*((u-a.u)/sg)**2);return v}
 // крок усіх стрілок одного боку. Каже true, поки вони є: тоді палець цього боку не рахується
 stril(s,dt){const A=this.ar[s],L=this.L,g=s?-1:1,q=this.inp[s];{const n=this.neck[1-s];if(n&&n.d<10.1&&n.n>2){const o=this.sNk[s]||(this.sNk[s]={});o.k=n;o.t=this.t}}if(!A.length){if(this.bot1(s)){if(q.ar){q.ar=0;this.foc[s]=null}return false}q.on=false;q.p=q.pl=0;this.foc[s]=null;return true}
  // двічі на десяту секунди: чи не зійшлись дві живі докупи
  if((this.sZl[s]=(this.sZl[s]||0)-dt)<=0){this.sZl[s]=.2;const V=A.filter(a=>!a.end&&!a.nz&&!a.hid&&!a.drag&&!A.some(b=>b.zam===a));for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){const n=V[i].t<=V[j].t?V[i]:V[j],o=n===V[i]?V[j]:V[i];if(A.includes(n)&&A.includes(o)&&this.razom(n,o,.6))this.zlyt(s,n,o,1)}}
  for(let i=A.length-1;i>=0;i--){const a=A[i];if(a.hid)continue;a.t+=dt;const on=!a.end;a.p+=((on?1:0)-a.p)*Math.min(1,dt*(this.bot1(s)?9:16));a.pl=on?Math.max(a.pl,a.p):a.pl*(1-Math.min(1,dt*(a.why==='dijshla'?T.lyp:T.lyp*2.2)));
   if(a.end){a.te=(a.te||0)+dt;if(a.pl<.05){A.splice(i,1);continue}const n=this.near(L,a.x,a.y),p=this.at(L,n.u);a.u=n.u;a.x=p.x;a.y=p.y;a.go=0;a.pull=0;a.df=0;continue}
   if(a.nz&&a.drag){a.p=a.pl=0;a.go=0;continue}
   if(a.nz){// назад: люди біжать додому, лінія йде за ними
    const e=a.P[a.P.length-1],c=this.near(L,a.x,a.y).u,n=this.near(L,e[0],e[1],c-7,c+7),p=this.at(L,n.u);a.u=n.u;a.x=a.ax=p.x;a.y=a.ay=p.y;a.go=0;a.pull+=(1-a.pull)*Math.min(1,dt*14);if(!a.drag&&(a.t>T.sNZ||a.t>1.3&&n.d<1.5))this.kinec(a,'dijshla');continue}
   // фронт іде по шляху, доки під ним своя земля; відтиснули, і він сходить назад
   let j=0;while(a.k<a.len&&j++<6){const p=this.mitka(a,Math.min(a.len,a.k+.35));if(this.val(p[0],p[1])*g<=0)break;a.k=Math.min(a.len,a.k+.35)}j=0;while(a.k>0&&j++<6){const p=this.mitka(a,a.k);if(this.val(p[0],p[1])*g>-.05)break;a.k=Math.max(0,a.k-.35)}
   const f=this.mitka(a,a.k),c=this.near(L,a.x,a.y).u;let n=this.near(L,f[0],f[1],c-7,c+7);if(n.d>4)n=this.near(L,f[0],f[1]);a.u=n.u;const p=this.at(L,n.u),e=this.mitka(a,Math.min(a.len,a.k+3)),gg=this.grad(p.x,p.y),al=dt?Math.abs(-(p.x-a.x)*gg[1]+(p.y-a.y)*gg[0])/dt:0;
   a.ht=clamp(a.ht+(al>9?-dt*3.2:dt*T.htr),.22,1);a.x=p.x;a.y=p.y;const l=hyp(e[0]-p.x,e[1]-p.y)||1,dx=(e[0]-p.x)/l,dy=(e[1]-p.y)/l;a.dx=dx;a.dy=dy;
   let v=1;for(const z of[.9,1.8])v=Math.min(v,this.val(p.x+dx*Math.min(z,l),p.y+dy*Math.min(z,l))*g);a.go=clamp((.25-v)/.6,0,1);const m=Math.min(l,2.2);a.ax=p.x+dx*m*a.go;a.ay=p.y+dy*m*a.go;
   if(a.drag)continue;
   if(a.len-a.k<T.sPO){this.kinec(a,'dijshla');continue}
   // стоїть на місці: втомлюється й розсипається. Пройшла вперед, відпочила
   if(a.k>a.mk+.3){a.st=Math.max(0,a.st-(a.k-a.mk)*1.2);a.mk=a.k}else if(this.live)a.st+=dt;if(a.st>T.sVT||a.t-(a.tz||0)>T.sLT)this.kinec(a,'vtoma')}
  if(!A.length)return this.stril(s,0);
  // для решти гри (сусід дивиться, куди тиснеш; вигляд тягне лінію) одна головна стрілка
  let F=null;for(const a of A)if(!a.hid&&!a.nz&&(!F||a.p*(a.w+a.go+(a===this.gol[s]?.5:0))>F.p*(F.w+F.go+(F===this.gol[s]?.5:0))))F=a;if(!F)F=A[0];this.gol[s]=F;this.foc[s]=F;q.ar=1;q.p=F.p;q.pl=F.pl;q.tv=0;
  if(!this.bot1(s)){q.on=A.some(a=>!a.end&&!a.hid);q.x=clamp(F.x+(F.dx||0)*3,0,W);q.y=clamp(F.y+(F.dy||0)*3,0,this.H);q.X=undefined;q.vid=0;q.was=false}return true}
 // потягнув із готової споруди: б'є в кінець риски
 bij(s,v,x,y){if(!this.live||this.over||v.o!==s||!(v.hot>=1))return false;const P=this.syla(s,v.k),d=hyp(x-v.x,y-v.y)||1,L=this.L,g=s?-1:1;let dx=(x-v.x)/d,dy=(y-v.y)/d;v.hot=0;v.bi=5;const o={k:v.k,s,v,x:v.x,y:v.y,t:0,n:0,zm:T.sZA,zT:T.sZA};
  if(v.k==='koni'){let a=v.x,b=v.y;for(let e=0;e<Math.max(d,1);e+=.5){a=v.x+dx*e;b=v.y+dy*e;if(e>1&&this.val(a,b)*g<0)break}o.fix=[a,b,dx,dy,2.6];Object.assign(o,{st:0,d:0,dx:0,dy:s?1:-1,D:T.klD*P,r:T.klR})}
  else{o.fix=[x,y,dx,dy,0];if(v.k==='hata')Object.assign(o,{z:0,r:T.strR,L:[]});else Object.assign(o,{a:0,b:0,T:0,r:T.harR*Math.sqrt(P)})}
  this.pryk.push(o);this.ev.push({k:'pryk',s,kd:v.k,v});return true}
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
 flow(dt){const mb=this.mob,f=this.f,g=this.g,H=this.H,N=this.N,A=this.A,B=this.B,q0=this.foc[0],q1=this.foc[1],A0=this.ar[0]&&this.ar[0].length?this.ar[0].filter(a=>!a.hid):null,A1=this.ar[1]&&this.ar[1].length?this.ar[1].filter(a=>!a.hid):null,p0=this.inp[0].p,p1=this.inp[1].p,z=this.z,c0=this.rk[0],c1=this.rk[1];
  // розріз наказано: тиснуть обидва береги шийки
  const bank=(k,X,Y)=>Math.max(Math.exp(-((X-k.ax)**2+(Y-k.ay)**2)/14),Math.exp(-((X-k.bx)**2+(Y-k.by)**2)/14))*k.f;
  const gz=T.gar*clamp(1-(this.t-60)/60,.25,1),rr=2*4.6*4.6,gr=2*T.garR*T.garR;
  // береги майже зійшлись: клац, далі само
  const sn=(k,q)=>k&&q&&k.d<4.2&&Math.min(hyp(q.x-k.ax,q.y-k.ay),hyp(q.x-k.bx,q.y-k.by))<4.5?1+1.6*clamp((4.2-k.d)/1.8,0,1):1,n0=sn(this.neck[1],q0),n1=sn(this.neck[0],q1),pu0=q0&&p0>.02?q0.pull*p0:0;const NZ=[];for(const A of[A0,A1])if(A)for(const a of A){a.sn=sn(this.neck[1-a.s],a);if(a.nz&&!a.end&&a.pull*a.p>.01&&a!==(a.s?q1:q0))NZ.push(a)}const T0=A0?A0.filter(a=>a.p>.02&&a.go>0):NZ,T1=A1?A1.filter(a=>a.p>.02&&a.go>0):NZ;
  for(let y=0;y<H;y++){const u=y?-W:0,d=y<H-1?W:0;for(let x=0,i=y*W;x<W;x++,i++){const c=f[i],l=f[x?i-1:i],r=f[x<W-1?i+1:i],a=f[i+u],b=f[i+d];
    if(c>.995&&l>.995&&r>.995&&a>.995&&b>.995){g[i]=1;continue}if(c<-.995&&l<-.995&&r<-.995&&a<-.995&&b<-.995){g[i]=-1;continue}
    const lap=l+r+a+b-4*c,gx=(r-l)*.5,gy=(b-a)*.5,g2=gx*gx+gy*gy;let v=T.D*lap+T.r*c*(1-c*c);
    if(g2>.002){// забираємо зайвий натяг, щоб язики не втягувались самі
     const lu=f[i+u-(x?1:0)],ru=f[i+u+(x<W-1?1:0)],ld=f[i+d-(x?1:0)],rd=f[i+d+(x<W-1?1:0)],xy=(rd-ld-ru+lu)*.25,k=((r+l-2*c)*gy*gy-2*gx*gy*xy+(a+b-2*c)*gx*gx)/(g2+.004);v-=(T.D-T.ten)*k}
    const e=1-c*c;if(e>.01){const X=x+.5,Y=y+.5;let ka=0,kb=0;
     if(A0){for(const a of T0){const D=(X-a.ax)**2+(Y-a.ay)**2;if(D>210)continue;const v=a.go*a.ht*a.sn*a.p*Math.exp(-D/rr);if(v>ka)ka=v}}else if(q0&&p0>.02)ka=Math.max(q0.go*q0.ht*n0,q0.df||0)*p0*Math.exp(-((X-q0.ax)**2+(Y-q0.ay)**2)/rr);if(A1){for(const a of T1){const D=(X-a.ax)**2+(Y-a.ay)**2;if(D>210)continue;const v=a.go*a.ht*a.sn*a.p*Math.exp(-D/rr);if(v>kb)kb=v}}else if(q1&&p1>.02)kb=Math.max(q1.go*q1.ht*n1,q1.df||0)*p1*Math.exp(-((X-q1.ax)**2+(Y-q1.ay)**2)/rr);
     if(c0)ka=Math.max(ka,bank(c0,X,Y));if(c1)kb=Math.max(kb,bank(c1,X,Y));
     const ga=gz*Math.exp(-((X-z[0].x)**2+(Y-z[0].y)**2)/gr),gb=gz*Math.exp(-((X-z[1].x)**2+(Y-z[1].y)**2)/gr);
     let va=A[i]*(T.p0+T.p1*ka)-T.h*(B[i]+gb),vb=B[i]*(T.p0+T.p1*kb)-T.h*(A[i]+ga);va=va>0?va:0;vb=vb>0?vb:0;
     const mx=T.vm+clamp((Math.max(va,vb)-3)*.8,0,3.5);let F=clamp(T.k*(va-vb),-mx,mx)*mb[i];if(pu0>.01)F-=T.tiah*pu0*Math.exp(-((X-q0.x)**2+(Y-q0.y)**2)/rr);for(const a of NZ)F+=(a.s?1:-1)*T.tiah*a.pull*a.p*Math.exp(-((X-a.x)**2+(Y-a.y)**2)/rr);v+=F*e*.83}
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
G.MIS=MIS;G.HVYL=hvyl;G.Bii=Bii;G.BT=T;G.BW=W;G.CR=CR})(typeof globalThis!=='undefined'?globalThis:window);

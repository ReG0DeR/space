// Бій: поле, жива лінія, військо, котли. Жодного малювання: те саме рахує і сторінка, і перевірка в Node.
// Поле f: +1 моя земля, -1 чужа, кордон там, де 0. Лінія рухається, бо по обидва боки стоїть військо і тисне.
(function(G){
'use strict';
const W=40,clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const T={D:2.4,r:3.2,ten:.42,sieg:7,base:24,over:1.2,           // в'язкість тіста й натяг
 p0:.28,p1:1.05,h:.62,k:1.7,vm:6,       // тиск спокою, тиск удару, стійкість, хід лінії
 share:.6,sig:4.4,run:15,              // яка частка війська стікається, як купчиться, як швидко біжить
 n0:30,cap:30,per:7,gain:4,grow:1.5,    // військо: старт, межа, межа за село, прибуток, секунд на одного
 gar:9,garR:5,castle:8};
// три ремесла: зуби (кузня), коні (стайня), трясовина (болото)
const CR=['zuby','koni','boloto'];
let sid=1;const R=()=>{sid=sid*16807%2147483647;return(sid-1)/2147483646};

class Bii{
 constructor(o={}){this.H=o.H||70;const N=this.N=W*this.H;sid=o.seed||1+(Math.random()*2e9|0);this.seed=sid;
  this.f=new Float32Array(N);this.g=new Float32Array(N);this.A=new Float32Array(N);this.B=new Float32Array(N);this.mire=new Float32Array(N);this.lab=new Int16Array(N);
  this.t=0;this.ev=[];this.over=0;this.live=false;this.cs=[];this.L=null;this.neck=[null,null];this.hard=o.hard||0;this.easy=!!o.easy;
  // замки: мій унизу (сторона 0), його вгорі (сторона 1)
  this.z=[{x:W/2,y:this.H-T.castle,hp:1},{x:W/2,y:T.castle,hp:1}];
  this.inp=[{on:false,x:0,y:0,p:0},{on:false,x:0,y:0,p:0}];this.foc=[null,null];this.rk=[null,null];
  this.has=[{zuby:0,koni:0,boloto:0},{zuby:0,koni:0,boloto:0}];this.own=[(o.own||[]).slice(),[]];
  this.m=[[],[]];this.gt=[0,0];
  this.sela=o.sela||this.place(o);this.mid=this.H/2;
  const a=(R()-.5)*3,b=R()*6;this.w0=x=>this.H/2+a*Math.sin(x/W*3.1+b)+.8*Math.sin(x/W*7+b*2);
  for(let y=0;y<this.H;y++)for(let x=0;x<W;x++)this.f[y*W+x]=Math.tanh((y+.5-this.w0(x+.5))/1.2);
  this.f0=this.f.slice();this.trace();
  for(const s of[0,1]){const n=T.n0+(s?this.hard*2:0);for(let i=0;i<n;i++){const p=this.at(this.L,(i+.5)/n*this.L.len);this.m[s].push({x:p.x,y:p.y,px:p.x,py:p.y,u:0,run:0,id:i,t:0,c:s})}}
  this.crafts();this.step(0)}
 // розклад щоразу інший: одне на лінії, одне трохи в мене, одне трохи в нього
 place(o){const H=this.H,m=H/2,k=CR.slice();for(let i=2;i>0;i--){const j=R()*(i+1)|0;[k[i],k[j]]=[k[j],k[i]]}
  const fl=R()<.5,xs=[8+R()*4,20+(R()-.5)*7,28+R()*4],d=H*(.115+R()*.03),mm=(R()*3)|0,ys=[0,0,0];
  // хто стоїть на самій лінії: лівий, середній чи правий
  const rest=[0,1,2].filter(i=>i!==mm);ys[mm]=(R()-.5)*3;ys[rest[0]]=fl?d:-d;ys[rest[1]]=fl?-d:d;
  return xs.map((x,i)=>({x,y:m+ys[i],k:k[i],o:-1,up:0,on:false}))}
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
   const k=e0<N?[e0,e0+1]:[e0-N,e0-N+W];cs.push({x:xs,y:ys,op,a:f[k[0]]>0?k[0]:k[1],b:f[k[0]]>0?k[1]:k[0]})};
  for(const e of E)if(st[e]===s&&nb[e*2+1]<0)go(e,true);for(const e of E)if(st[e]===s)go(e,false);
  // відкриті кінці дотягуємо до краю поля
  for(const c of cs){if(c.op){for(const j of[0,1]){const n=c.x.length,i=j?n-1:0,x=c.x[i],y=c.y[i];let X=x,Y=y;if(x<.6)X=0;else if(x>W-.6)X=W;else if(y<.6)Y=0;else if(y>H-.6)Y=H;if(X!==x||Y!==y){if(j){c.x.push(X);c.y.push(Y)}else{c.x.unshift(X);c.y.unshift(Y)}}}}
   else{c.x.push(c.x[0]);c.y.push(c.y[0])}
   // моя земля завжди праворуч по ходу: зліва направо, коли я внизу
   const n=c.x.length,q=Math.min(n-2,n>>1);if(q>=0){const dx=c.x[q+1]-c.x[q],dy=c.y[q+1]-c.y[q],mx=(c.x[q]+c.x[q+1])/2,my=(c.y[q]+c.y[q+1])/2,g=this.grad(mx,my);if(-dy*g[0]+dx*g[1]<0){c.x.reverse();c.y.reverse()}}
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
    // де саме перетиснуло
    let bd=1e9,cx=0,cy=0;for(const q of rim)for(let i=0;i<q.x.length;i++)for(let j=0;j<main.x.length;j+=2){const d=(q.x[i]-main.x[j])**2+(q.y[i]-main.y[j])**2;if(d<bd){bd=d;cx=(q.x[i]+main.x[j])/2;cy=(q.y[i]+main.y[j])/2}}
    this.m[s]=this.m[s].filter(b=>!got.includes(b));for(const b of got){b.c=e;b.run=1;b.wait=.18+hyp(b.x-cx,b.y-cy)*.045;b.flip=b.wait;this.m[e].push(b)}
    this.ev.push({k:'kotel',s,n:got.length,size:size[c],x:cx,y:cy,rim:rim.map(q=>({x:q.x.slice(),y:q.y.slice(),op:q.op}))})}
   for(let i=0;i<N;i++)if(lab[i]===c){f[i]=to*.96;const x=i%W;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,j=i+dy*W+dx;if(X<0||X>=W||j<0||j>=N||lab[j]!==h[e])continue;let ok=true;for(const[u,v]of[[2,0],[-2,0],[0,2],[0,-2]]){const k=j+v*W+u;if(k>=0&&k<N&&X+u>=0&&X+u<W&&lab[k]===h[s])ok=false}if(ok&&f[j]*to<.9)f[j]=to*.9}}}
  this.cs=main?[main]:cs}
 at(L,u){const s=L.s,n=s.length;u=clamp(u,0,L.len);let a=0,b=n-1;while(b-a>1){const m=a+b>>1;if(s[m]<=u)a=m;else b=m}const k=(u-s[a])/((s[b]-s[a])||1);return{x:L.x[a]+(L.x[b]-L.x[a])*k,y:L.y[a]+(L.y[b]-L.y[a])*k}}
 near(L,x,y,a=-1e9,b=1e9){let q=1e9,u=0;const X=L.x,Y=L.y,s=L.s;for(let i=0;i<X.length-1;i++){if(s[i+1]<a||s[i]>b)continue;const dx=X[i+1]-X[i],dy=Y[i+1]-Y[i],l=dx*dx+dy*dy||1e-6,k=clamp(((x-X[i])*dx+(y-Y[i])*dy)/l,0,1),d=(X[i]+dx*k-x)**2+(Y[i]+dy*k-y)**2;if(d<q){q=d;u=s[i]+(s[i+1]-s[i])*k}}return{u,d:Math.sqrt(q)}}
 crafts(){for(const s of[0,1]){for(const k of CR)this.has[s][k]=this.own[s].includes(k)?1:0;for(const v of this.sela)if(v.on&&v.o===s)this.has[s][v.k]=1}}
 capOf(s){return T.cap+(s?this.hard*2:0)+T.per*this.sela.filter(v=>v.on&&v.o===s).length}

 step(dt){const L=this.L,f=this.f,H=this.H,N=this.N;this.t+=dt;
  // 1. куди тисне кожен: точка кордону найближча до пальця
  for(const s of[0,1]){const q=this.inp[s];q.p+=((q.on?1:0)-q.p)*Math.min(1,dt*9);let F=this.foc[s];
   if(q.on){// новий дотик шукає найближче місце; далі тримаємось того самого берега, навіть коли палець уже перейшов чужий язик
    if(!F||q.nw){const n=this.near(L,q.x,q.y);F=this.foc[s]={u:n.u,d:n.d,x:0,y:0};q.nw=0}
    else{const c=this.near(L,F.x,F.y).u,n=this.near(L,q.x,q.y,c-7,c+7);if(n.d>12){const a=this.near(L,q.x,q.y);if(a.d<4){n.u=a.u;n.d=a.d}}F.u=n.u;F.d=n.d}
    const p=this.at(L,F.u);F.x=p.x;F.y=p.y;const l=hyp(q.x-p.x,q.y-p.y)||1,dx=(q.x-p.x)/l,dy=(q.y-p.y)/l,k=s?-1:1;
    // тиснемо, лише коли між лінією й пальцем чужа земля
    let v=1;for(const e of[.9,1.8])v=Math.min(v,this.val(p.x+dx*Math.min(e,l),p.y+dy*Math.min(e,l))*k);F.go=clamp((.25-v)/.6,0,1);const a=Math.min(l,2.2);F.ax=p.x+dx*a*F.go;F.ay=p.y+dy*a*F.go}
   else if(F){if(q.p<.05)this.foc[s]=null;else{const n=this.near(L,F.x,F.y);F.u=n.u;F.go=0}}}
  this.nakaz(dt);
  // 2. військо стоїть уздовж лінії й стікається до пальця, як намистини по нитці
  this.A.fill(0);this.B.fill(0);
  for(const s of[0,1]){const M=this.m[s],F=this.foc[s],on=[],q=this.inp[s],sp=T.run*(this.has[s].koni?2.3:1),foe=1-s;
   for(const b of M){b.t+=dt;if(b.run){if(b.wait>0){b.wait-=dt;continue}const n=this.near(L,b.x,b.y),p=this.at(L,n.u);const d=hyp(p.x-b.x,p.y-b.y),st=sp*1.25*dt;if(d<=st+.4){b.run=0;b.px=p.x;b.py=p.y;b.u=n.u;on.push(b)}else{b.x+=(p.x-b.x)/d*st;b.y+=(p.y-b.y)/d*st;b.px=b.x;b.py=b.y}continue}
    b.u=this.near(L,b.px,b.py).u;on.push(b)}
   on.sort((a,b)=>a.u-b.u);const n=on.length;if(!n)continue;
   // сходи густини: рівно вздовж лінії плюс купа біля пальця
   const K=64,c=this.cum||(this.cum=new Float32Array(65)),O=this.rk[s],sh=O?.72:F?T.share*q.p:0,sg=O?3.4:T.sig;let S=0,Z=0;const w=this.wt||(this.wt=new Float32Array(64));
   for(let i=0;i<K;i++){const u=(i+.5)/K*L.len;w[i]=O?Math.exp(-.5*((u-O.a)/sg)**2)+Math.exp(-.5*((u-O.b)/sg)**2):F?Math.exp(-.5*((u-F.u)/sg)**2):0;S+=w[i]}
   c[0]=0;for(let i=0;i<K;i++){Z=(1-sh)/K+(S?sh*w[i]/S:0);c[i+1]=c[i]+Z}
   const G2=s?this.B:this.A;let j=0;const nf=1/3.2;
   for(let i=0;i<n;i++){const b=on[i],t=(i+.5)/n*c[K];while(j<K-1&&c[j+1]<t)j++;const u=(j+(t-c[j])/((c[j+1]-c[j])||1))/K*L.len;
    let v=O?sp*1.5:sp;if(this.has[foe].boloto&&this.mireAt(b.px,b.py)*(foe?-1:1)>.15)v*=.3;
    const d=clamp(u-b.u,-v*dt,v*dt);b.v=dt?d/dt:0;b.u+=d;const p=this.at(L,b.u);b.px=b.x=p.x;b.py=b.y=p.y;
    // тиск намистини на клітинки довкола
    const X=p.x-.5,Y=p.y-.5,x0=Math.max(0,Math.ceil(X-3.6)),x1=Math.min(W-1,Math.floor(X+3.6)),y0=Math.max(0,Math.ceil(Y-3.6)),y1=Math.min(H-1,Math.floor(Y+3.6));
    for(let y=y0;y<=y1;y++){const e=(y-Y)*(y-Y);for(let x=x0;x<=x1;x++){const r=e+(x-X)*(x-X);if(r<13)G2[y*W+x]+=nf*(1-r/13)*(1-r/13)*1.35}}}}
  // 3. лінія повзе туди, де сильніше
  if(dt)this.flow(dt);
  // 4. села, поповнення, кінець
  this.crafts();
  for(const v of this.sela){if(!v.on)continue;v.up=Math.min(1,v.up+dt*1.6);const q=this.val(v.x,v.y),o=q>.35?0:q<-.35?1:v.o;if(o!==v.o){const was=v.o;v.o=o;if(was>=0){this.ev.push({k:'selo',v,s:o});for(let i=0;i<T.gain;i++)this.born(o,v.x+(R()-.5)*2,v.y+(R()-.5)*2,i*.09)}else this.ev.push({k:'je',v,s:o})}}
  if(this.live&&!this.over)for(const s of[0,1]){this.gt[s]+=dt;if(this.gt[s]>=T.grow*(this.m[s].length<T.base?.13:clamp(this.m[s].length/this.capOf(s),.3,1))){this.gt[s]=0;if(this.m[s].length<this.capOf(s))this.born(s,this.z[s].x,this.z[s].y+(s?2.5:-2.5),0)}}
  // зайві люди йдуть жити в замок: він росте, а бій лишається боєм
  if(this.live)for(const s of[0,1]){const M=this.m[s],mx=Math.round(this.capOf(s)*T.over);if(M.length>mx){this.hm=(this.hm||0)+dt;if(this.hm>.12){this.hm=0;const z=this.z[s];let j=-1,q=1e9;for(let i=0;i<M.length;i++){const b=M[i];if(b.run||b.home)continue;const d=hyp(b.px-z.x,b.py-z.y);if(d<q){q=d;j=i}}if(j>=0){const b=M.splice(j,1)[0];(this.dom||(this.dom=[])).push(b)}}}}
  if(this.dom){for(const b of this.dom){const z=this.z[b.c],d=hyp(z.x-b.x,z.y-b.y),st=T.run*1.2*dt;if(b.wait>0)b.wait-=dt;else if(d<1.5){b.end=1;z.liud=(z.liud||0)+1;this.ev.push({k:'dim',s:b.c})}else{b.x+=(z.x-b.x)/d*st;b.y+=(z.y-b.y)/d*st;b.px=b.x;b.py=b.y}}this.dom=this.dom.filter(b=>!b.end)}
  // облога: поки чужа лінія тисне під мурами, залога тане
  if(this.live&&!this.over)for(const s of[0,1]){const z=this.z[s],n=this.near(this.L,z.x,z.y),p=this.at(this.L,n.u),F=this.foc[1-s],i=(clamp(p.y|0,0,H-1))*W+clamp(p.x|0,0,W-1),a=(s?this.A:this.B)[i],q=this.inp[1-s];
   z.sg=n.d<T.garR+3&&F&&q.p>.3&&hyp(F.x-z.x,F.y-z.y)<T.garR+5;if(z.sg)z.hp=Math.max(0,z.hp-dt/T.sieg*(s&&this.easy?1.7:1)*clamp(a/3.5,.25,1));else z.hp=Math.min(1,z.hp+dt/9)}
  if(dt)this.trace();
  if(!this.over&&this.live)for(const s of[0,1])if(this.val(this.z[s].x,this.z[s].y)*(s?-1:1)<-.1){this.over=s?1:-1;this.ev.push({k:s?'win':'lose'})}
 }
 born(s,x,y,w){this.m[s].push({x,y,px:x,py:y,u:0,run:1,wait:w,id:this.m[s].length+(this.t*10|0),t:0,c:s,nw:1})}
 mireAt(x,y){return this.mire[clamp(y|0,0,this.H-1)*W+clamp(x|0,0,W-1)]}
 // провів пальцем упоперек шийки, хай і одним помахом: це наказ. Люди біжать на обидва береги й доріжуть самі
 nakaz(dt){const L=this.L;for(const s of[0,1]){const q=this.inp[s],k=this.neck[1-s];
   if(q.on){if(!q.was){q.sx=q.x;q.sy=q.y;q.cut=0}
     if(k&&!this.rk[s]&&!q.cut&&k.d<9.5&&k.n>2){const l=k.d||1,ux=(k.bx-k.ax)/l,uy=(k.by-k.ay)/l,al=(x,y)=>(x-k.ax)*ux+(y-k.ay)*uy,of=(x,y)=>Math.abs((y-k.ay)*ux-(x-k.ax)*uy),a=al(q.sx,q.sy),b=al(q.x,q.y);
       if(Math.min(hyp(q.sx-k.ax,q.sy-k.ay),hyp(q.sx-k.bx,q.sy-k.by))<6&&of(q.sx,q.sy)<4.5&&of(q.x,q.y)<4.5&&Math.abs(b-a)>l*.6&&Math.max(a,b)>l*.6&&Math.min(a,b)<l*.4){q.cut=1;this.rk[s]={ax:k.ax,ay:k.ay,bx:k.bx,by:k.by,t:0,f:1.2,ea:k.ax<.1||k.ax>W-.1,eb:k.bx<.1||k.bx>W-.1}}}}
   q.was=q.on;
   const o=this.rk[s];if(o){o.t+=dt;const st=(x,y)=>{const n=this.near(L,x,y),p=this.at(L,n.u);return[p.x,p.y,n.u]};
     if(!o.ea){const p=st(o.ax,o.ay);o.ax=p[0];o.ay=p[1];o.a=p[2]}if(!o.eb){const p=st(o.bx,o.by);o.bx=p[0];o.by=p[1];o.b=p[2]}if(o.ea){o.ay=o.by;o.a=o.b}if(o.eb){o.by=o.ay;o.b=o.a}
     const d=hyp(o.ax-o.bx,o.ay-o.by);o.f=1.2+clamp((4.4-d)/1.8,0,1)*1.4;if(o.t>2.6||d>12)this.rk[s]=null}}}
 flow(dt){const f=this.f,g=this.g,H=this.H,N=this.N,A=this.A,B=this.B,q0=this.foc[0],q1=this.foc[1],p0=this.inp[0].p,p1=this.inp[1].p,z=this.z,mi=this.mire,b0=this.has[0].boloto,b1=this.has[1].boloto,z0=this.has[0].zuby?1.55:1,z1=this.has[1].zuby?1.55:1;
  const gz=T.gar*clamp(1-(this.t-70)/80,.3,1),c0=this.rk[0],c1=this.rk[1],bank=(k,X,Y)=>Math.max(Math.exp(-((X-k.ax)**2+(Y-k.ay)**2)/16),Math.exp(-((X-k.bx)**2+(Y-k.by)**2)/16))*k.f,rr=2*4.6*4.6,gr=2*T.garR*T.garR;
  for(let y=0;y<H;y++){const u=y?-W:0,d=y<H-1?W:0;for(let x=0,i=y*W;x<W;x++,i++){const c=f[i],l=f[x?i-1:i],r=f[x<W-1?i+1:i],a=f[i+u],b=f[i+d];
    if(c>.995&&l>.995&&r>.995&&a>.995&&b>.995){g[i]=1;continue}if(c<-.995&&l<-.995&&r<-.995&&a<-.995&&b<-.995){g[i]=-1;continue}
    const lap=l+r+a+b-4*c,gx=(r-l)*.5,gy=(b-a)*.5,g2=gx*gx+gy*gy;let v=T.D*lap+T.r*c*(1-c*c);
    if(g2>.002){// забираємо зайвий натяг, щоб язики не втягувались самі
     const lu=f[i+u-(x?1:0)],ru=f[i+u+(x<W-1?1:0)],ld=f[i+d-(x?1:0)],rd=f[i+d+(x<W-1?1:0)],xy=(rd-ld-ru+lu)*.25,k=((r+l-2*c)*gy*gy-2*gx*gy*xy+(a+b-2*c)*gx*gx)/(g2+.004);v-=(T.D-T.ten)*k}
    const e=1-c*c;if(e>.01){const X=x+.5,Y=y+.5;let ka=0,kb=0;
     if(q0&&p0>.02)ka=q0.go*p0*Math.exp(-((X-q0.ax)**2+(Y-q0.ay)**2)/rr);if(q1&&p1>.02)kb=q1.go*p1*Math.exp(-((X-q1.ax)**2+(Y-q1.ay)**2)/rr);
     if(c0)ka=Math.max(ka,bank(c0,X,Y));if(c1)kb=Math.max(kb,bank(c1,X,Y));
     const ga=gz*z[0].hp*Math.exp(-((X-z[0].x)**2+(Y-z[0].y)**2)/gr),gb=gz*z[1].hp*Math.exp(-((X-z[1].x)**2+(Y-z[1].y)**2)/gr);
     let va=A[i]*(T.p0+T.p1*z0*ka)-T.h*(B[i]+gb),vb=B[i]*(T.p0+T.p1*z1*kb)-T.h*(A[i]+ga);va=va>0?va:0;vb=vb>0?vb:0;
     // трясовина: чужому в моїй землі важко (і навпаки)
     if(b0&&mi[i]>.1)vb*=.42;if(b1&&mi[i]<-.1)va*=.42;
     const F=clamp(T.k*(va-vb),-T.vm,T.vm);v+=F*e*.83}
    let n=c+v*dt;n=n>1?1:n<-1?-1:n;
    if(c>0&&n<=0&&b0)mi[i]=1;else if(c<=0&&n>0&&b1)mi[i]=-1;g[i]=n}}
  this.f=g;this.g=f;const dk=dt/9;for(let i=0;i<N;i++)if(mi[i])mi[i]=mi[i]>0?Math.max(0,mi[i]-dk):Math.min(0,mi[i]+dk)}

 // шийка: найвужче місце чужого язика, де його можна перетиснути. s: чий язик
 necks(){const L=this.L,n=Math.min(110,Math.ceil(L.len/1.1)),P=[];for(let i=0;i<=n;i++){const p=this.at(L,L.len*i/n);p.s=L.len*i/n;P.push(p)}
  const ar=new Float32Array(n+1);for(let i=1;i<=n;i++)ar[i]=ar[i-1]+(P[i-1].x*P[i].y-P[i].x*P[i-1].y)*.5;
  const best=[null,null],try1=(a,b,i,j,area,arc)=>{const d=hyp(a.x-b.x,a.y-b.y);if(d>10||d<.8||arc<13)return;const s=area>0?1:0,q=Math.abs(area);if(q<26)return;
    for(const k of[.25,.5,.75])if(this.val(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k)*(s?-1:1)<.0)return;
    const sc=q/(d+2.2)/(d+2.2);if(!best[s]||sc>best[s].sc)best[s]={s,ax:a.x,ay:a.y,bx:b.x,by:b.y,d,area:q,sc,u0:P[i].s,u1:P[j].s}};
  for(let i=0;i<=n;i++){for(let j=i+8;j<=n;j++){const a=P[i],b=P[j];if(Math.abs(a.x-b.x)>10||Math.abs(a.y-b.y)>10)continue;try1(a,b,i,j,-(ar[j]-ar[i]+(b.x*a.y-a.x*b.y)*.5),P[j].s-P[i].s)}}
  // язик попід самим краєм поля: шийка між лінією і краєм
  if(L.op)for(let i=6;i<=n-6;i++){const a=P[i];if(P[0].x<.1&&a.x<9){const b={x:0,y:a.y};try1(b,a,0,i,-(ar[i]+(a.x*b.y-b.x*a.y)*.5+(b.x*P[0].y-P[0].x*b.y)*.5),P[i].s+3)}if(P[n].x>W-.1&&a.x>W-9){const b={x:W,y:a.y};try1(a,b,i,n,-(ar[n]-ar[i]+(P[n].x*b.y-b.x*P[n].y)*.5+(b.x*a.y-a.x*b.y)*.5),L.len-P[i].s+3)}}
  for(const s of[0,1]){const k=best[s];if(k)k.n=this.m[s].filter(b=>!b.run&&b.u>k.u0&&b.u<k.u1).length}
  return this.neck=best}
}
G.Bii=Bii;G.BT=T;G.BW=W;G.CR=CR})(typeof globalThis!=='undefined'?globalThis:window);

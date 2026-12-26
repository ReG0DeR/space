// Палець у режимі стрілок. Один палець, чотири рухи, і всі різняться тим, де рух кінчився:
//  провів на чужу землю: стрілка, люди йдуть самі; провів крізь чужу шийку: розріз; провів до себе: люди вертаються; торкнувся стрілки: вона товща.
//  Потягнув із готової споруди: вона б'є туди, де відпустив.
// Вістря біжить попереду пальця (VAR 3), тож його видно завжди. VAR 1: вістря під пальцем, VAR 2: завжди на 72 точки вище
(function(G){
'use strict';
const hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,W=G.BW;
let k='',R=[],a=null,v=null,k0=null,t0=0,sx=0,sy=0,mx=0,fx=0,fy=0,base=null,cel=null;
const V=()=>G.Vyd.V,back=(x,y)=>G.Vyd.back(x,y),X=(p,q)=>G.Vyd.X(p,q),Y=(p,q)=>G.Vyd.Y(p,q),zar=()=>G.performance?performance.now():Date.now();
const cliP=(p,B)=>[cl(p[0],.4,W-.4),cl(p[1],.8,B.H-.8)];
// куди показує вістря, коли палець у точці p
function ves(p,s,B){const c=V().c,dx=p[0]-s[0],dy=p[1]-s[1],l=hyp(dx,dy);if(G.RUCH_VAR===1)return cliP(p,B);if(G.RUCH_VAR===2)return cliP(back(X(p[0],p[1]),Y(p[0],p[1])-72*Math.min(1,l*c/36)),B);const u=Math.min(1,l*c/30),q=l?(G.RUCH_VP||56)/c*u*(2-u)/l:0;return cliP([p[0]+dx*(.18+q),p[1]+dy*(.18+q)],B)}
// шлях: сліди пальця, розтягнуті так, щоб кінець став у вістря
function path(B){const s=R[0],e=R[R.length-1],t=ves(e,s,B),A=[];const L=hyp(e[0]-s[0],e[1]-s[1])||1,z=hyp(t[0]-s[0],t[1]-s[1])/L,n=R.length,o=base||s;
 for(let i=0;i<n-1;i+=1){const p=R[i],q=i/(n-1);A.push([p[0]*(1-q)+(s[0]+(p[0]-s[0])*z)*q,p[1]*(1-q)+(s[1]+(p[1]-s[1])*z)*q])}A.push(t);if(base)A[0]=o;
 for(let j=0;j<2;j++)for(let i=1;i<A.length-1;i++){A[i][0]=(A[i-1][0]+2*A[i][0]+A[i+1][0])/4;A[i][1]=(A[i-1][1]+2*A[i][1]+A[i+1][1])/4}return A.map(p=>cliP(p,B))}
// чи перейшов палець чужу шийку від краю до краю; починати рух можна з будь-якого боку від неї
function perek(B){if(B.rk[0]||!R.length)return null;const q=R[R.length-1];for(const k of[B.neck[1],k0&&zar()-t0<900?B.tasama(k0):null]){if(!k||k.d>=10.1||k.n<=2)continue;const l=k.d||1,ux=(k.bx-k.ax)/l,uy=(k.by-k.ay)/l,al=p=>(p[0]-k.ax)*ux+(p[1]-k.ay)*uy,of=p=>Math.abs((p[1]-k.ay)*ux-(p[0]-k.ax)*uy),b=al(q);if(of(q)>=4.6)continue;for(let i=R.length-2;i>=0;i--){const S=R[i],a=al(S);if(of(S)>5.4)break;if(Math.min(a,b)<l*.3&&Math.max(a,b)>l*.68)return k}}return null}
// до стрілки: відстань у точках екрана від пальця до видимої частини
function dist(B,a,x,y){let m=1e9;for(let d=a.k;d<=a.len+.01;d+=.8){const p=B.mitka(a,d);m=Math.min(m,hyp(X(p[0],p[1])-x,Y(p[0],p[1])-y))}const e=B.mitka(a,a.len);return Math.min(m,hyp(X(e[0],e[1])-x,Y(e[0],e[1])-y))}
const chuzha=(B,p)=>B.val(p[0],p[1])<0;
function zirv(B){if(a){B.skasuj(0,a);a=null}}
G.Ruch={
 get k(){return k},get v(){return v},get cel(){return cel},get p(){return k?[fx,fy]:null},get a(){return a},
 down(e,B){const c=V().c;fx=sx=e.clientX;fy=sy=e.clientY;mx=0;t0=zar();R=[back(fx,fy)];a=null;v=null;base=null;cel=null;const n=B.neck[1];k0=n?{...n}:null;k='nova';
  // споруда
  let q=Math.max(33,c*3.4);for(const h of B.sela)if(h.o===0){const d=hyp(X(h.x,h.y)-fx,Y(h.x,h.y)-c*2-fy);if(d<(h.hot>=1?q:23)){q=d;v=h;k=h.hot>=1?'dim':'rano'}}if(v){v.k0=k==='rano'?.55:1;return}
  // вістря: повертаємо ту саму стрілку
  let m=30;for(const b of B.zhyvi(0)){if(b.nz)continue;const p=B.mitka(b,b.len),d=hyp(X(p[0],p[1])-fx,Y(p[0],p[1])-fy);if(d<m){m=d;v=b;k='kinch'}}},
 move(e,B){if(!k||B.over)return'';fx=e.clientX;fy=e.clientY;mx=Math.max(mx,hyp(fx-sx,fy-sy));const p=back(fx,fy),l=R[R.length-1];if(mx<10)return'';if(hyp(p[0]-l[0],p[1]-l[1])>.25)R.push(p);
  if(k==='dim'){cel=ves(p,R[0],B);return''}
  if(k==='nova'||k==='kinch'){const n=perek(B);if(n){zirv(B);k='riz';return B.riz(0,n)?'riz':''}}
  if(k==='nova'){const P=path(B);if(!a)a=B.nova(0,P,{drag:1});else{B.shliah(0,a,P)}return''}
  if(k==='kinch'){const o=v,t=B.mitka(o,o.len);if(!cel)cel=t;const q=cliP([cel[0]+(p[0]-R[0][0])*1.15,cel[1]+(p[1]-R[0][1])*1.15],B),d=hyp(q[0]-o.x,q[1]-o.y)||1,b=[o.x-(q[0]-o.x)/d*.6,o.y-(q[1]-o.y)/d*.6];if(d>1.5){const m=B.mitka(o,Math.min(o.len,o.k+(o.len-o.k)*.5)),P=[b,[(m[0]*.35+(b[0]+q[0])*.325),(m[1]*.35+(b[1]+q[1])*.325)],q];if(!a){a=B.nova(0,P,{drag:1});if(a&&!a.zam&&!o.end){a.w=o.w;a.p=o.p;a.pl=o.pl;a.ht=o.ht;a.zam=o;o.hid=1}}else B.shliah(0,a,P)}return''}
  return''},
 // каже, що вийшло: strilka, nazad, tovshche, udar, riz, ''
 up(e,B){const w=k,dt=zar()-t0,tap=mx<10&&dt<420;k='';if(B.over){zirv(B);return''}
  if(w==='riz')return'';if(w==='rano'){v.k0=1;v.rano=1.1;return'dosyt'}
  if(w==='dim'){const h=v;if(tap||!cel){const F=B.zhyvi(0).filter(a=>!a.nz).sort((a,b)=>hyp(a.x-h.x,a.y-h.y)-hyp(b.x-h.x,b.y-h.y))[0];let t=F?[F.x+F.dx*3,F.y+F.dy*3]:null;if(!t){const n=B.near(B.L,h.x,h.y),q=B.at(B.L,n.u),g=B.grad(q.x,q.y);t=[q.x-g[0]*3,q.y-g[1]*3]}return B.bij(0,h,t[0],t[1])?'udart':''}
   if(hyp(cel[0]-h.x,cel[1]-h.y)<3.5)return'';return B.bij(0,h,cel[0],cel[1])?'udar':''}
  if(tap){let m=24,q=null;for(const b of B.zhyvi(0)){if(b.nz)continue;const d=dist(B,b,fx,fy);if(d<m){m=d;q=b}}if(q)return B.tovshche(0,q)?'tovshche':'dosyt';
   // торкнувся чужої землі: стрілка туди від найближчого місця лінії
   const p=R[0];if(chuzha(B,p)){const n=B.near(B.L,p[0],p[1]);if(n.d>1&&n.d<G.BT.sLEN+3){const s=B.at(B.L,n.u),g=B.grad(s.x,s.y),b=B.nova(0,[[s.x+g[0]*.6,s.y+g[1]*.6],cliP(p,B)]);if(b)return'strilka'}}return''}
  if(!a)return'';const b=a;a=null;
  {const s=R[0],e=R[R.length-1],z=B.z[0],D=p=>hyp(p[0]-z.x,p[1]-z.y);if(!b.nz&&(!chuzha(B,s)||B.near(B.L,s[0],s[1]).d<2.8)&&!chuzha(B,e)&&(D(s)-D(e))>.72*hyp(e[0]-s[0],e[1]-s[1])&&D(e)<D(s)-3){b.P=[s,e];b.nz=true;b.len=hyp(e[0]-s[0],e[1]-s[1]);b.S=[0,b.len];b.k=0}}// повів додому, хай навіть через чуже: це «назад»
  if(b.nz){// усе на своїй землі: або не дотягнув до лінії, або кличе назад
   const s=R[0],e2=b.P[b.P.length-1],d0=B.near(B.L,s[0],s[1]).d,d1=B.near(B.L,e2[0],e2[1]).d;
   if(d1>d0+1.6){for(const z of B.zhyvi(0))if(z!==b&&(hyp(z.x-s[0],z.y-s[1])<6.5||dist(B,z,sx,sy)<34))B.kinec(z,'nazad');b.x=s[0];b.y=s[1];b.t=0;B.pryjniav(0,b);return'nazad'}
   if(d1<d0-.6&&b.len>1.5){const dx=e2[0]-s[0],dy=e2[1]-s[1],l=hyp(dx,dy)||1,P=b.P.slice();P.push(cliP([e2[0]+dx/l*(d1+5.5),e2[1]+dy/l*(d1+5.5)],B));B.shliah(0,b,P);if(!b.nz){B.pryjniav(0,b);return'strilka'}}
   B.skasuj(0,b);return''}
  if(b.len-b.k<1.3&&!b.zam){B.skasuj(0,b);return''}
  B.pryjniav(0,b);return'strilka'},
 skyn(B){if(B)zirv(B);k='';a=null;cel=null}};
if(!G.RUCH_VAR)G.RUCH_VAR=3})(typeof globalThis!=='undefined'?globalThis:window);

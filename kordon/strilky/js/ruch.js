// Палець у режимі стрілок. Один палець, чотири рухи, і всі різняться тим, де рух кінчився:
//  провів на чужу землю: стрілка, люди йдуть самі; провів крізь чужу шийку: розріз; узяв вістря й потяг додому: стрілка коротшає, далі люди вертаються; чиркнув упоперек своєї стрілки: її нема; торкнувся стрілки: вона товща.
//  Потягнув із готової споруди: вона б'є туди, де відпустив. Лише торкнувся: рука показує, як тягнути.
// Вістря біжить попереду пальця (VAR 3), тож його видно завжди. VAR 1: вістря під пальцем, VAR 2: завжди на 72 точки вище
(function(G){
'use strict';
const hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,W=G.BW;
let k='',R=[],a=null,v=null,k0=null,t0=0,sx=0,sy=0,mx=0,fx=0,fy=0,base=null,cel=null,id=0,md='',or=null,N=0,nema=false;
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
const yaz=(B,s)=>{const n=B.neck[0];if(!n||n.n<5)return false;const u=B.near(B.L,s[0],s[1]).u;return u>n.u0&&u<n.u1};
// як глибоко точка на чужій землі, у клітинах; на своїй менше нуля
const hlyb=(B,p)=>{const v=B.val(p[0],p[1]),d=B.near(B.L,p[0],p[1]).d;return v<0?d:-d};
// почав на чужій землі: стрілка лише тоді, коли палець іде ще глибше (почав далеко від лінії, то вирішуємо, коли відпустить). Повернув до своєї, і її вже не буде до кінця дотику (розріз може бути)
function kudy(B,p,kin){const s=R[0],g=hlyb(B,s);if(g<.3){const z=B.z[0],D=q=>hyp(q[0]-z.x,q[1]-z.y),w=hyp(p[0]-s[0],p[1]-s[1]);return!(B.val(p[0],p[1])>.2&&D(s)-D(p)>.72*w&&w>1.2)}/* зі своєї додому теж не стрілка, навіть коли дорогою чужа кишеня: це «назад» */if(nema)return false;const e=hlyb(B,p)-g,l=hyp(p[0]-s[0],p[1]-s[1]);if(e<-.8)nema=true;return(g<2.5||kin)&&l*V().c>14&&e>(g<2.5?kin?.1:.25:.65)*l}
const chuzha=(B,p)=>B.val(p[0],p[1])<0;
// наказ: у своїй грі одразу в правила, у грі з другом ще й у мережу (G.Ruch.shly=(c,B)=>true|false)
let nid=0;const nak=(B,c)=>G.Ruch.shly?G.Ruch.shly(c,B):B.nakS(0,c);
const R2=v=>Math.round(v*50)/50;
// риска до дванадцяти точок, цього досить для будь-якої руки
const stysni=P=>{const n=P.length,m=Math.min(12,n),o=[];for(let i=0;i<m;i++){const p=P[m<2?0:Math.round(i*(n-1)/(m-1))];o.push(R2(p[0]),R2(p[1]))}return o};
const moia=B=>id&&B.ar[0].find(q=>q.id===id&&q.drag)||null;
// вістря в пальці йде додому. Поки воно попереду людей, стрілка лише коротшає; далі вертаються й самі люди
function tiahny(B,p,kin){const o=or,q=[o.t[0]+p[0]-R[0][0],o.t[1]+p[1]-R[0][1]];let m=1e9,d=o.len;for(let i=0;i<=o.len+.01;i+=.5){const e=B.mitka(o,i),l=hyp(e[0]-q[0],e[1]-q[1]);if(l<m){m=l;d=i}}d=Math.max(0,Math.min(d,o.len-hyp(q[0]-o.t[0],q[1]-o.t[1])));if(!kin&&zar()-t0<150)return'';const j=!o.a.end&&!o.a.hid;if(j&&!N)o.k=o.a.k;
 if(!N&&j&&!o.h&&hyp(q[0]-o.t[0],q[1]-o.t[1])<o.len-o.k+1.8&&B.val(q[0],q[1])<.8){d=Math.max(d,o.k+.8);if(o.d-d>(kin?.05:.4)){o.d=d;nak(B,['k',o.a.id,R2(d)])}return'korot'}
 const f=o.f||(o.f=B.mitka(o,o.k)),z=B.z[0];let e;if(o.h)e=cliP(q,B);else if(d>2)e=B.mitka(o,Math.min(d,Math.max(0,o.k-3.2)));else{const s=B.mitka(o,0),l=hyp(z.x-s[0],z.y-s[1])||1,u=Math.min(6,l);e=[s[0]+(z.x-s[0])/l*u,s[1]+(z.y-s[1])/l*u]}
 if(o.d-d>0)o.d=d;
 if(hyp(e[0]-f[0],e[1]-f[1])<2){if(!kin||N)return N?'nazad':'';if(j)nak(B,['c',o.a.id]);return'nazad'}
 if(!N||hyp(e[0]-o.e[0],e[1]-o.e[1])>(kin?.3:1.5)){if(!N){N=++nid;if(j)nak(B,['c',o.a.id])}o.e=e;nak(B,['n',N,R2(f[0]),R2(f[1]),R2(e[0]),R2(e[1])])}return'nazad'}
// коротко чиркнув упоперек своєї стрілки. Рух від своєї землі вперед це нова стрілка, а коло чужої шийки це розріз
function svoi(B,D){const L=hyp(fx-sx,fy-sy),O=[];if(L<20||L>125||R.length<2)return O;let w=0;for(const p of R)w=Math.max(w,Math.abs((X(p[0],p[1])-sx)*(fy-sy)-(Y(p[0],p[1])-sy)*(fx-sx))/L);if(w>L*.3)return O;const s=R[0],e=R[R.length-1],n=B.neck[1],c=V().c;{const v0=B.val(s[0],s[1]),v1=B.val(e[0],e[1]);if(v1<.2&&v0>-.6){const q=B.at(B.L,B.near(B.L,s[0],s[1]).u),g=B.grad(q.x,q.y);const u=-((e[0]-s[0])*g[0]+(e[1]-s[1])*g[1])/hyp(e[0]-s[0],e[1]-s[1]);if(v0>.1?u>.3||L>90||zar()-t0>270:u>.6)return O}}if(n&&n.n>2&&n.d<10.1&&hyp((s[0]+e[0]-n.ax-n.bx)/2,(s[1]+e[1]-n.ay-n.by)/2)<4&&Math.abs((e[0]-s[0])*(n.bx-n.ax)+(e[1]-s[1])*(n.by-n.ay))>.75*(hyp(e[0]-s[0],e[1]-s[1])*n.d))return O;
 const ux=(fx-sx)/L,uy=(fy-sy)/L,x0=sx-ux*9,y0=sy-uy*9,M=L+18;for(const b of D?[D]:B.ar[0]){if(!D&&(b.end||b.nz||b.drag))continue;let p=null;for(let d=Math.max(0,b.k-.7);d<=b.len+.4;d+=.7){const m=B.mitka(b,Math.min(d,b.len)),q=[X(m[0],m[1]),Y(m[0],m[1])];if(p){const ax=q[0]-p[0],ay=q[1]-p[1],l=hyp(ax,ay),D=ux*ay-uy*ax;if(l>.5&&Math.abs(D)>l*.56){const t=((p[0]-x0)*ay-(p[1]-y0)*ax)/D,r=((p[0]-x0)*uy-(p[1]-y0)*ux)/D;if(t>12&&t<M-12&&r>=-.05&&r<=1.05){O.push([b,d]);break}}}p=q}}return O}
function zirv(B){if(id){nak(B,['x',id]);id=0}a=null}
function vedy(B,P,old){if(!id)id=++nid;const ok=nak(B,['m',id,old||0,...stysni(P)]);a=moia(B);if(!ok&&!a)id=0}
G.Ruch={
 get k(){return k},get v(){return v},get cel(){return cel},get p(){return k?[fx,fy]:null},get a(){return a},
 down(e,B){const c=V().c;fx=sx=e.clientX;fy=sy=e.clientY;mx=0;t0=zar();R=[back(fx,fy)];nema=false;a=null;id=0;v=null;base=null;cel=null;const n=B.neck[1];k0=n?{...n}:null;k='nova';
  // споруда
  // натиснув на саму намальовану споруду: це завжди вона, хоч би де йшла лінія. Поруч із нею ширше коло лише там, де лінія далеко
  let q=1e9;for(const h of B.sela)if(h.o===0){const x=fx-X(h.x,h.y),y=fy-Y(h.x,h.y),d=hyp(x,y+c*2),na=Math.abs(x)<c*3.2+7&&y>-c*5.4-10&&y<c*1.7+6,g=h.hot>=1;if((g?na||d<Math.max(33,c*3.4)&&B.near(B.L,h.x,h.y).d>=4:d<23)&&d<q){q=d;v=h;k=g?'dim':'rano'}}if(v){v.k0=k==='rano'?.55:1;return}
  // вістря: повертаємо ту саму стрілку
  md='';or=null;N=0;let m=chuzha(B,R[0])?44:26;for(const b of B.zhyvi(0)){if(b.nz)continue;const p=B.mitka(b,b.len),d=hyp(X(p[0],p[1])-fx,Y(p[0],p[1])-fy);if(d<m){m=d;v=b;k='kinch'}}},
 move(e,B){if(!k||B.over)return'';fx=e.clientX;fy=e.clientY;mx=Math.max(mx,hyp(fx-sx,fy-sy));const p=back(fx,fy),l=R[R.length-1];if(mx<10)return'';if(hyp(p[0]-l[0],p[1]-l[1])>.25)R.push(p);
  if(k==='rano'&&mx>16){k='nova';v=null}
  if(k==='dim'){const s=R[0],dx=p[0]-s[0],dy=p[1]-s[1],l=hyp(dx,dy)||1,u=18/V().c*Math.min(1,l/3);cel=cliP([p[0]+dx/l*u,p[1]+dy/l*u],B);return''}// коло удару широке, його й так видно: б'є майже туди, де палець
  if(k==='kinch'&&!md){if(mx<13)return'';const L=v.len,t=B.mitka(v,L),q=B.mitka(v,Math.max(0,L-2.5)),ax=t[0]-q[0],ay=t[1]-q[1],dx=p[0]-R[0][0],dy=p[1]-R[0][1],co=(ax*dx+ay*dy)/((hyp(ax,ay)*hyp(dx,dy))||1),o=hyp(X(t[0],t[1])-sx,Y(t[0],t[1])-sy);const z=B.z[0],hx=z.x-t[0],hy=z.y-t[1],H=hyp(hx,hy)||1,ho=(hx*dx+hy*dy)/(H*(hyp(dx,dy)||1)),ah=(hx*ax+hy*ay)/(H*(hyp(ax,ay)||1));if(co<(o<24?-.62:-.8)||ho>.8&&ah<.6&&o<32){md='dodomu';or={h:co>=-.62,a:v,P:v.P.map(p=>[p[0],p[1]]),S:v.S.slice(),len:L,d:L,k:v.k,t,e:null}}else if(o<(Math.abs(co)<.7?20:30))md='ves';else{k='nova';v=null}}
  if(md==='dodomu'){tiahny(B,p,0);return''}
  if(k==='nova'||k==='kinch'){const n=perek(B);if(n){zirv(B);k='riz';return nak(B,['r'])?'riz':''}}
  if(k==='nova'&&!kudy(B,p)){zirv(B);return''}
  if(k==='nova'&&!id&&zar()-t0<260&&B.val(R[0][0],R[0][1])<-.2&&B.zhyvi(0).some(q=>!q.nz&&dist(B,q,sx,sy)<75))return'';// може, це лезо: нову стрілку поки не малюємо
  if(k==='nova'){const P=path(B);vedy(B,P,0);return''}
  if(k==='kinch'&&hlyb(B,R[0])>.3){const l=hyp(p[0]-R[0][0],p[1]-R[0][1]);if(l*V().c<16||hlyb(B,p)<hlyb(B,R[0])-.4*l){zirv(B);return''}}// вістря не повертають на свою землю
  if(k==='kinch'){const o=v,t=B.mitka(o,o.len);if(!cel)cel=t;const q=cliP([cel[0]+(p[0]-R[0][0])*1.15,cel[1]+(p[1]-R[0][1])*1.15],B),d=hyp(q[0]-o.x,q[1]-o.y)||1,b=[o.x-(q[0]-o.x)/d*.6,o.y-(q[1]-o.y)/d*.6];if(d>1.5){const m=B.mitka(o,Math.min(o.len,o.k+(o.len-o.k)*.5)),P=[b,[(m[0]*.35+(b[0]+q[0])*.325),(m[1]*.35+(b[1]+q[1])*.325)],q];vedy(B,P,o.id)}return''}
  return''},
 // каже, що вийшло: strilka, nazad, tovshche, udar, riz, ''
 up(_,B){if(k==='kinch'&&md==='dodomu'&&!B.over){k='';if(zar()-t0<300){const C=svoi(B,or);if(C.length){v=null;or.a.rz=C[0][1];if(!or.a.end)nak(B,['c',or.a.id]);if(N){const q=B.ar[0].find(q=>q.id===N);if(q)nak(B,['c',N])}return'svoia'}}const r=tiahny(B,back(fx,fy),1);v=null;return r}const w=k,dt=zar()-t0,tap=mx<10&&dt<420;k='';if(B.over){zirv(B);return''}
  if(w==='riz')return'';if(w==='rano'){v.k0=1;v.rano=1.1;return'dosyt'}
  if(w==='dim'){const h=v;if(tap||!cel){v=h;return'pidkaz'}// дотик не б'є: рука покаже, як потягнути
   if(hyp(fx-sx,fy-sy)<14)return'';// вернув палець туди, звідки тягнув: передумав. Інакше б'є хоч би й поруч
return nak(B,['b',B.sela.indexOf(h),R2(cel[0]),R2(cel[1])])?'udar':''}
  if(tap){let m=24,q=null;for(const b of B.zhyvi(0)){if(b.nz)continue;const d=dist(B,b,fx,fy);if(d<m){m=d;q=b}}if(q)return nak(B,['t',q.id])?'tovshche':'dosyt';
   // торкнувся чужої землі: стрілка туди від найближчого місця лінії
   const p=R[0];if(chuzha(B,p)){const n=B.near(B.L,p[0],p[1]);if(n.d>1&&n.d<G.BT.sLEN+3){const s=B.at(B.L,n.u),g=B.grad(s.x,s.y),b=++nid;nak(B,['m',b,0,...stysni([[s.x+g[0]*.6,s.y+g[1]*.6],cliP(p,B)])]);if(nak(B,['v',b]))return'strilka'}}return''}
  if(w==='nova'&&dt<600){const C=svoi(B);if(C.length){zirv(B);let r='';for(const[b,d]of C){b.rz=d;if(nak(B,['c',b.id]))r='svoia'}if(r)return r}}
  if(w==='nova'&&!id&&!tap&&R.length>1&&hlyb(B,R[0])>=.2&&kudy(B,R[R.length-1],1))vedy(B,path(B),0);// швидкий рух коло своєї стрілки: не лезо, то стрілка
  const b=moia(B),I=id;a=null;id=0;const s=R[0],e=R[R.length-1],z=B.z[0],D=p=>hyp(p[0]-z.x,p[1]-z.y),nn=(p,q)=>nak(B,['n',I||++nid,R2(p[0]),R2(p[1]),R2(q[0]),R2(q[1])])?'nazad':'';
  // повів додому, хай навіть через чуже: це «назад»
  if(R.length>1&&(!b||!b.nz)&&yaz(B,s)&&(D(s)-D(e))>.72*hyp(e[0]-s[0],e[1]-s[1])&&D(e)<D(s)-3)return nn(s,e);
  if(!b)return'';
  if(b.nz){// усе на своїй землі: або не дотягнув до лінії, або кличе назад
   const e2=b.P[b.P.length-1],d0=B.near(B.L,s[0],s[1]).d,d1=B.near(B.L,e2[0],e2[1]).d;
   if(d1<d0-.6&&b.len>1.5){const dx=e2[0]-s[0],dy=e2[1]-s[1],l=hyp(dx,dy)||1,P=b.P.slice();P.push(cliP([e2[0]+dx/l*(d1+5.5),e2[1]+dy/l*(d1+5.5)],B));nak(B,['m',I,0,...stysni(P)]);return nak(B,['v',I])?'strilka':''}
   nak(B,['x',I]);return''}
  return nak(B,['v',I])?'strilka':''},
 skyn(B){if(B)zirv(B);k='';a=null;id=0;cel=null}};
if(!G.RUCH_VAR)G.RUCH_VAR=3})(typeof globalThis!=='undefined'?globalThis:window);

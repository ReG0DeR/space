/*СТРІЛКИ*/// Що дає хатка і яка вдача в сусіда: показує сама гра, без слів. Від хатки до місця удару тягнеться дуга, над ударом вискакує та сама хатка.
// Перший удар кожної хатки (моєї, а потім сусідської) раз за всю гру йде сповільнено й під світлом. Ватажок робить своє, і над ним знак його вдачі, той самий, що на мапі.
// Правил бою не чіпає. Що вже показано, лежить у збереженні (D.pz). Кличуть: hra.js (podiia, povil), vyd.js (mal).
(function(G){
'use strict';
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,BIT={koni:1,hata:2,zuby:4},INK='#2b1d3a',hn=(k,s)=>(k==='zuby'?'gt':k)+(s?'b':'a');
let L=[],B0=null,vd=null,DD=null,zb=0;
const novyi=B=>{if(B0!==B){B0=B;L=[];vd=null}};
// мене ріжуть: сусід уже тягне розріз, замахнувся, або червоний знак видно. Тоді ніякого показу, він дочекається іншого удару
// я ріжу: наказ уже пішов або палець біля обіцяної шийки. Теж не час для показу
const rizhu=(B,S)=>{if(B.ar&&B.ar[0])return!!(B.rk&&B.rk[0]);const I=B.inp[0],n=S&&S.nk1;if(B.rk&&B.rk[0])return true;if(!n||!(n.al>.05)||!I||!I.on)return false;const u=n.bx-n.ax,v=n.by-n.ay,k=cl(((I.x-n.ax)*u+(I.y-n.ay)*v)/(u*u+v*v||1),0,1);return Math.hypot(n.ax+u*k-I.x,n.ay+v*k-I.y)<6.5};
const bida=(B,S)=>!!(rizhu(B,S)||B.rk&&B.rk[1]||B.zamah&&B.zamah.s===1||S&&S.nk0&&S.nk0.al>.05);
const kin=(o,ok)=>{if(!o.pe||o.zr)return;o.zr=1;if(ok&&DD){DD.pz=(DD.pz|0)|o.b;zb=1}};
// S, D: бій і збереження з hra.js. Каже true, коли збереження змінилось
function podiia(e,B,S,D){novyi(B);DD=D;const z=zb;zb=0;return pod(e,B,S,D)||!!z}
function pod(e,B,S,D){
 if(e.k==='pryk'){const c=B.pryk.find(c=>c.v===e.v&&c.s===e.s&&c.t<.1);if(!c)return;const b=BIT[e.kd]<<(e.s?3:0),pe=!(D.pz&b)&&B.live&&!L.some(o=>o.pe&&!o.zr)&&!bida(B,S);if(!pe&&e.s===0&&B.ar&&B.ar[0])return;L.push({c,v:e.v,s:e.s,k:e.kd,t:0,pe,b,x:0,y:0,hit:null});if(L.length>8)L.shift();return}
 if(e.k==='strily'||e.k==='vybuh'||e.k==='buc'){const k=e.k==='strily'?'hata':e.k==='buc'?'koni':'zuby';if(!(e.n>0)&&k!=='koni')return;for(let i=L.length-1;i>=0;i--){const o=L[i];if(o.s===e.s&&o.k===k){if(!o.hit)o.hit={x:e.x,y:e.y,t:0};break}}return}
 if(e.k==='zhest'&&B.vd)vd={t:0,T:Math.max(1.3,e.t+.4)}}
// перший удар: час тече повільніше, але недовго; палець увесь час слухається
const povil=(B,dt,S)=>{if(B0!==B||B.over)return 1;const z=bida(B,S);for(const o of L)if(o.pe&&!o.zr){if(z){kin(o,o.hit);continue}if(o.hit&&o.hit.t>.35||(o.sp=(o.sp||0)+dt)>=2.1){kin(o,1);continue}return.42}return 1};
function duha(x,g,A,Q,s,al,k,t,col,w){const c=g.c,dx=Q[0]-A[0],dy=Q[1]-A[1],l=Math.hypot(dx,dy);if(l<c*3||al<=.01)return;const h=Math.max(c*4.5,l*.3),mx=(A[0]+Q[0])/2,my=(A[1]+Q[1])/2-h,N=18,m=Math.max(2,Math.round(N*k)),P=[];
 for(let i=0;i<=m;i++){const u=i/N,v=1-u;P.push([v*v*A[0]+2*u*v*mx+u*u*Q[0],v*v*A[1]+2*u*v*my+u*u*Q[1]])}
 let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.min(b,p[1]);e=Math.max(e,p[0]);f=Math.max(f,p[1])}g.mk4(a-c*2,b-c*2,e-a+c*4,f-b+c*4);
 x.save();x.globalAlpha=al;x.lineCap='round';x.lineJoin='round';const put=()=>{x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)x.lineTo(P[i][0],P[i][1])};x.setLineDash([c*1.15,c*1.35]);x.lineDashOffset=-t*c*13;
 x.lineWidth=c*w*1.9;x.strokeStyle=INK;put();x.stroke();x.lineWidth=c*w;x.strokeStyle=col;put();x.stroke();x.setLineDash([]);
 const z=P[P.length-1],y=P[P.length-2],r=Math.atan2(z[1]-y[1],z[0]-y[0]),q=Math.min(l*.2,c*(w>.6?1.55:1.15));x.translate(z[0],z[1]);x.rotate(r);x.beginPath();x.moveTo(q,0);x.lineTo(-q*.7,q*.95);x.lineTo(-q*.7,-q*.95);x.closePath();x.lineWidth=c*.5;x.strokeStyle=INK;x.stroke();x.fillStyle=col;x.fill();x.restore()}
// хатка в кружечку, з тим, чим б'є: списи, лучники, гармата
const znachok=(g,k,s,a,b,z,al)=>{const c=g.c*z,p=(n,u,v)=>g.putk(n,a+u*c,b+v*c,z,z,al);if(k==='koni')for(const u of[-2.1,0,2.1])p('spv'+s,u,-2.4);p(hn(k,s),0,0);if(k==='hata')for(const u of[-1.4,.4])p('luk'+s,u,-3.5);if(k==='zuby')p('gar0',0,.05)};
const pop=q=>q<.16?.3+q/.16*.88:q<.26?1.18-(q-.16)*1.8:1;
function kruh(x,g,a,b,r,al,bg,ob){const c=g.c;g.mk4(a-r-c,b-r-c,r*2+c*2,r*2.5+c*2);x.globalAlpha=al;x.beginPath();x.arc(a,b,r,0,TAU);x.moveTo(a-r*.35,b+r*.85);x.lineTo(a,b+r*1.42);x.lineTo(a+r*.35,b+r*.85);x.lineWidth=c*1.05;x.strokeStyle=INK;x.lineJoin='round';x.stroke();x.fillStyle=ob;x.fill();x.beginPath();x.arc(a,b,r-c*.42,0,TAU);x.fillStyle=bg;x.fill()}
// g: {c,X,Y,W,H,mk4,putk,col,sl} з vyd.js; x у точках екрана
function mal(x,g,B,S,dt,t){novyi(B);const c=g.c,X=g.X,Y=g.Y;
 for(const o of L){o.t+=dt;const p=o.c,l=!p.end&&B.pryk.includes(p);if(l){let q;if(o.k==='zuby'&&p.T)q=[p.a,p.b];else if(o.k==='hata'&&p.z)q=[p.a,p.b];else if(o.k==='koni'&&p.st>=2)q=null;else{const z=B.cil(o.s,{x:p.x,y:p.y,c:p.c,fix:p.fix});q=o.k==='koni'?[z[0]+z[2]*7,z[1]+z[3]*7]:[z[0]+z[2]*z[4],z[1]+z[3]*z[4]]}
   if(q){if(!o.n){o.x=q[0];o.y=q[1];o.n=1}const z=1-Math.exp(-dt*16);o.x+=(q[0]-o.x)*z;o.y+=(q[1]-o.y)*z}}
  if(l&&!(o.hit&&o.k!=='hata'))o.al=Math.min(1,(o.al||0)+dt*9);else o.al=Math.max(0,(o.al||0)-dt*5);if(o.hit)o.hit.t+=dt;o.dead=!l&&o.al<=0&&!(o.hit&&o.hit.t<1.5)||o.t>8}
 L=L.filter(o=>!o.dead);if(B.over){vd=null;return}
 const zl=bida(B,S),pe=L.find(o=>o.pe);if(pe){pe.zg=zl||pe.zg&&pe.zr?Math.min(1,(pe.zg||0)+dt*8):0;const k=(1-pe.zg)*(pe.hit?cl(1-(pe.hit.t-.25)/.35,0,1):cl(pe.t/.18,0,1)*cl((2.9-pe.t)/.4,0,1));if(k>0&&!g.sl){g.mk4(0,0,g.W,g.H);x.globalAlpha=.46*k;x.fillStyle='#1c1230';x.beginPath();x.rect(0,0,g.W,g.H);const bi=pe.k==='koni'&&pe.c.st>=1,vk=bi?1-Math.exp(-dt*9):1;pe.lx=pe.lx===undefined?pe.v.x:pe.lx+((bi?pe.c.x:pe.v.x)-pe.lx)*vk;pe.ly=pe.ly===undefined?pe.v.y:pe.ly+((bi?pe.c.y:pe.v.y)-pe.ly)*vk;const a=X(pe.lx,pe.ly),b=Y(pe.lx,pe.ly)-c*1.4,e=X(pe.x,pe.y),f=Y(pe.x,pe.y),r=c*5.6;
   // дві плями світла: хатка й місце удару. Коли вони близько, це одна
   if(Math.hypot(a-e,b-f)<r*2.05){const u=(a+e)/2,v=(b+f)/2,z=Math.hypot(a-e,b-f)/2+r;x.moveTo(u+z,v);x.arc(u,v,z,0,TAU,true)}else{x.moveTo(a+r,b);x.arc(a,b,r,0,TAU,true);x.moveTo(e+r,f);x.arc(e,f,r,0,TAU,true)}x.fill();x.globalAlpha=1}}
 for(const o of L)duha(x,g,[X(o.v.x,o.v.y),Y(o.v.x,o.v.y)-c*4.2],[X(o.x,o.y),Y(o.x,o.y)-c*.6],o.s,o.al*(o.pe?1:.8),cl(o.t/.2,0,1),t,g.col[o.s].n,o.pe?.85:.55);
 // рука показує, куди тиснути: дуга від готової хатки до її пальця
 const h=S.hand;if(h&&h.dom&&h.al>.05)duha(x,g,[X(h.dom.x,h.dom.y),Y(h.dom.x,h.dom.y)-c*4.2],[X(h.x,h.y),Y(h.x,h.y)-c*1.8],0,h.al*(h.dn?1:.55),1,t,g.col[0].n,.7);
 for(const o of L){const q=o.hit;if(!q||q.t>1.5||Math.hypot(q.x-o.v.x,q.y-o.v.y)<11)continue;const T=o.pe?1.5:.7,k=pop(q.t)*(o.pe?1.25:.74),al=cl((T-q.t)/.25,0,1);if(al<=0)continue;if(zl&&S.nk0&&S.nk0.al>.05&&Math.hypot(X(q.x,q.y)-X(S.nk0.tx,S.nk0.ty),Y(q.x,q.y)-c*6-Y(S.nk0.tx,S.nk0.ty))<c*8)continue;const r=c*2.7*k,a=cl(X(q.x,q.y),r+c,g.W-r-c),b=Math.max(r+c*2,Y(q.x,q.y)-c*(o.pe?6.4+q.t*1.2:8.4));kruh(x,g,a,b,r,al,'#fff6e0',g.col[o.s].c);znachok(g,o.k,o.s,a,b+r*(o.k==='koni'?.62:.66),.62*k,al)}
 if(vd){vd.t+=dt;const e=B.gen;if(vd.t>vd.T||e.cap>0)vd=null;else if(G.ZNAK&&e.rx!==undefined){const k=pop(vd.t),al=cl((vd.T-vd.t)/.2,0,1),r=c*2.15*k,a=cl(X(e.rx,e.ry)+c*2.6,r+c,g.W-r-c),z1=B.z[1],pid=Math.abs(a-X(z1.x,z1.y))<c*8.5&&Math.abs(Y(e.rx,e.ry)-c*6.6-Y(z1.x,z1.y)-c*6.4)<c*4.2,b=pid?Y(z1.x,z1.y)+c*11.6:Math.max(r+c*2,Y(e.rx,e.ry)-c*6.6);kruh(x,g,a,b,r,al,g.col[1].c,'#fff6e0');x.save();x.globalAlpha=al;x.translate(a,b);x.scale(r*.56,r*.56);x.fillStyle=x.strokeStyle='#fff';x.lineCap=x.lineJoin='round';x.beginPath();G.ZNAK(x,B.vd);x.restore()}}
 x.globalAlpha=1}
G.Pokaz={podiia,povil,mal,get L(){return L}}})(typeof globalThis!=='undefined'?globalThis:window);

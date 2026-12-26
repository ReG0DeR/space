// Палець: точка дії стоїть вище пальця, щоб було видно, що під нею. Відступ у справжніх міліметрах (css-пікселі), не в клітинках поля.
// Одна на всіх: своя гра й гра з другом. Дотик нічого не смикає: точка починає там, де торкнувся, або на лінії, якщо палець став трохи нижче неї, і від'їжджає вгору разом із рухом.
(function(G){
'use strict';
const VID=72,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
let fx=0,fy=0,ox=0,oy=0,ax=0,ay=0,t=0,riz=0,full=0,last='';
const V=()=>G.Vyd.V,vidst=y=>VID*cl((V().h-y-10)/120,0,1);// коло самого низу відступ сходить нанівець: дістати можна все
const doshyi=(B,x,y)=>{const n=B&&B.neck[1];if(!n||n.d>=9.5||n.n<=2)return 99;const ux=n.bx-n.ax,uy=n.by-n.ay,l=ux*ux+uy*uy||1,k=cl(((x-n.ax)*ux+(y-n.ay)*uy)/l,0,1);return hyp(n.ax+ux*k-x,n.ay+uy*k-y)};
const vyh=()=>G.Vyd.back(fx+ox,fy-oy);
G.Palets={VID,
 // чи пальцем грають: миша відступу не має
 dotyk:()=>last?last==='touch':!!(G.matchMedia&&G.matchMedia('(pointer:coarse)').matches),
 down(e,B){fx=ax=e.clientX;fy=ay=e.clientY;ox=oy=0;full=0;riz=0;last=e.pointerType||last;t=e.pointerType==='touch'?1:0;if(!t||!B||!B.L)return vyh();const[x,y]=G.Vyd.back(fx,fy);
  if(doshyi(B,x,y)<6.5){riz=1;return vyh()}// різати ведеш просто по шийці
  const n=B.near(B.L,x,y),p=B.at(B.L,n.u),a=G.Vyd.X(p.x,p.y),b=G.Vyd.Y(p.x,p.y),dx=a-fx,dy=fy-b;if(dy>0&&dy<VID*1.3&&Math.abs(dx)<VID*.7&&B.val(x,y)>0){ox=dx;oy=dy}return vyh()},
 move(e,B){const X=e.clientX,Y=e.clientY;if(!t){fx=X;fy=Y;return vyh()}
  if(riz){fx=ax=X;fy=ay=Y;const q=G.Vyd.back(X,Y);if(!(B&&B.rk[0])&&doshyi(B,q[0],q[1])>10)riz=0;return vyh()}
  fx=X;fy=Y;const T=vidst(fy);if(full){oy=T;ox=0;return vyh()}
  const dx=X-ax,dy=Y-ay;if(hyp(dx,dy)<4)return vyh();ax=X;ay=Y;// тремтіння руки не рахується
  const m=.9*Math.max(0,-dy)+.45*Math.max(0,dy)+.6*Math.abs(dx),u=-ox,v=T-oy,l=hyp(u,v);if(l<=m+.5){ox=0;oy=T;full=1}else{ox+=u/l*m;oy+=v/l*m}return vyh()},
 // для вигляду: де сам палець і чи є між ним і точкою риска
 get p(){return t&&hyp(ox,oy)>14?[fx,fy]:null},vidst,get off(){return[ox,oy]},vidst}})(typeof globalThis!=='undefined'?globalThis:window);

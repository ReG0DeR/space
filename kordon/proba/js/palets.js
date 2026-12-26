// Палець: точка дії стоїть на 72 css-пікселі вище пальця від першої миті й завжди однаково, щоб було видно, що під нею.
// Одна на всіх: своя гра й гра з другом. Хто веде самим пальцем просто по пунктиру, тому розріз теж зараховано: riz() каже про це грі.
(function(G){
'use strict';
const VID=72,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
let fx=0,fy=0,t=0,last='',S=null,k0=null,t0=0,rz=0,ch=0;
const V=()=>G.Vyd.V,vidst=y=>VID*cl((V().h-y-10)/120,0,1);// коло самого низу відступ сходить нанівець: дістати можна все
const vyh=()=>G.Vyd.back(fx,fy-(t?vidst(fy):0)),zar=()=>G.performance?performance.now():Date.now();
// палець сам пройшов чужу шийку від краю до краю
function perek(B){if(ch||!S||!B||B.rk[0])return;const q=G.Vyd.back(fx,fy);for(const k of[B.neck[1],k0]){if(!k||k.d>=10.1||k.n<=2)continue;const l=k.d||1,ux=(k.bx-k.ax)/l,uy=(k.by-k.ay)/l,al=p=>(p[0]-k.ax)*ux+(p[1]-k.ay)*uy,of=p=>Math.abs((p[1]-k.ay)*ux-(p[0]-k.ax)*uy),a=al(S),b=al(q);
  if(Math.min(hyp(S[0]-k.ax,S[1]-k.ay),hyp(S[0]-k.bx,S[1]-k.by))<5&&of(S)<3.4&&of(q)<3.4&&Math.min(a,b)<l*.3&&Math.max(a,b)>l*.7){rz=1;ch=1;return}}}
G.Palets={VID,
 // чи пальцем грають: миша відступу не має
 dotyk:()=>last?last==='touch':!!(G.matchMedia&&G.matchMedia('(pointer:coarse)').matches),
 down(e,B){fx=e.clientX;fy=e.clientY;last=e.pointerType||last;t=e.pointerType==='touch'?1:0;ch=rz=0;S=t?G.Vyd.back(fx,fy):null;const n=B&&B.neck&&B.neck[1];k0=n?{...n}:null;t0=zar();return vyh()},
 move(e,B){fx=e.clientX;fy=e.clientY;if(t)perek(B);return vyh()},
 // один раз: палець перейшов пунктир
 riz(){const q=rz;rz=0;return q},
 // для вигляду: де сам палець
 get p(){return t&&vidst(fy)>14?[fx,fy]:null},get f(){return t?[fx,fy]:null},vidst}})(typeof globalThis!=='undefined'?globalThis:window);

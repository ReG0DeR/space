/*СТРІЛКИ*/// Навчання без вікон і слів: прозора рука показує один рух саме тоді, коли він потрібен. Зробив його, і рука більше не приходить.
// Грати можна крізь неї: щойно палець на екрані, руки нема. Що вивчено, лежить у збереженні (D.l).
(function(G){
'use strict';
const H2=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,BIT={riz:1,hatka:2,riat:4,strily:8,vym:16,zar:32,tovst:64,str:128,svoia:256};
// що і коли: кожен повертає точки руки або null
const RK={},PIDP={riat:'Назад, бо відріжуть!',tovst:'Ще раз туди ж, і піде більше',svoia:'Не туди? Чиркни впоперек'};// скільки разів уже показано за цей захід; підписи лише там, де самої руки мало
const U={
 // стрілка веде в нікуди: її можна перерізати
 svoia:(B,S)=>{if(!B.ar||!B.ar[0]||S.bt<7||!(RK.tovst||S.ur&&S.ur.znaje('tovst'))||B.neck[1]&&B.neck[1].n>8||B.neck[0]&&B.neck[0].n>11)return null;const a=B.zhyvi(0).find(a=>!a.nz&&!a.drag&&a.st>1.3&&a.len-a.k>3.5&&(q=>H2(q[0]-B.z[1].x,q[1]-B.z[1].y)>11&&!B.sela.some(h=>h.o!==0&&H2(q[0]-h.x,q[1]-h.y)<4))(B.mitka(a,a.len)));if(!a)return null;const d=a.k+(a.len-a.k)*.5,p=B.mitka(a,d),q=B.mitka(a,d+.8),l=H2(q[0]-p[0],q[1]-p[1])||1,x=-(q[1]-p[1])/l*4.6,y=(q[0]-p[0])/l*4.6;return[[p[0]-x,p[1]-y],[p[0]+x,p[1]+y]]},
 // нічого не робиш: рука ще раз покаже стрілку
 str:(B,S)=>{if(!B.ar||!B.ar[0]||B.ar[0].length||B.neck[1]&&B.neck[1].n>7||S.bt<2)return null;const x=20+8*Math.sin(B.seed+Math.floor(S.bt/7)*2),p=B.at(B.L,B.near(B.L,x,B.mid).u);return[[p.x,p.y+3.5],[p.x+(20-p.x)*.15,p.y-4.5]]},
 // стрілка стоїть на місці: торкнись, і туди піде більше
 tovst:(B,S)=>{if(!B.ar||!B.ar[0]||S.bt<6||B.neck[1]&&B.neck[1].n>8||B.neck[0]&&B.neck[0].n>14)return null;const a=B.zhyvi(0).find(a=>!a.nz&&!a.drag&&a.w<2&&a.st>.8&&a.len-a.k>3.5);if(!a)return null;const q=B.mitka(a,a.k),e=B.mitka(a,a.k+(a.len-a.k)*.6);return[q,e]},
 riz:(B,S)=>{const n=B.neck[1];if(!n||n.n<8||n.d>8.8||n.area<55)return null;const l=n.d||1,x=(n.bx-n.ax)/l,y=(n.by-n.ay)/l;return[[n.ax-x*2,n.ay-y*2],[n.bx+x*2,n.by+y*2]]},
 riat:(B,S)=>{const n=B.neck[0],f=B.foc[1];if(B.ar&&B.ar[0]){if(!n||n.n<7||!(S.nk0&&S.nk0.al>=.2||n.n>=8&&n.d<=9.6&&n.area>45))return null;const m=B.at(B.L,(n.u0+n.u1)/2),z=B.z[0],l=H2(z.x-m.x,z.y-m.y)||1;for(const a of B.zhyvi(0))if(!a.nz&&!a.drag&&a.u>n.u0-2&&a.u<n.u1+2){const t=B.mitka(a,a.len);m.x=t[0];m.y=t[1]}return[[m.x,m.y],[m.x+(z.x-m.x)/l*12,m.y+(z.y-m.y)/l*12]]}if(!n||n.n<9||n.d>7.5||!S.nk0||S.nk0.al<.5||!f)return null;const a=H2(f.x-n.ax,f.y-n.ay)<H2(f.x-n.bx,f.y-n.by),p=a?[n.ax,n.ay]:[n.bx,n.by],q=a?[n.bx,n.by]:[n.ax,n.ay],l=n.d||1;return[p,[p[0]+(p[0]-q[0])/l*4.5,p[1]+(p[1]-q[1])/l*4.5]]},
 strily:(B,S)=>{if(!(S.vbyto>=2)||B.z[1].n<30)return null;const z=B.z[1];let p=null,q=13;for(const m of B.m[0]){const d=H2(m.px-z.x,m.py-z.y);if(!m.run&&d<q){q=d;p=m}}if(!p)return null;return[[p.px,p.py],[p.px+(20-p.px)*.1,p.py+11]]},
 hatka:(B,S)=>{if(S.bt<3||B.z[0].c>0||B.neck[1]&&B.neck[1].n>10||B.neck[0]&&B.neck[0].n>10)return null;let v=null,q=17;for(const h of B.sela)if(h.o!==0){const c=B.near(B.L,h.x,h.y);if(c.d<q){q=c.d;v=[h,c]}}if(!v)return null;const p=B.at(B.L,v[1].u);return[[p.x,p.y],[v[0].x,v[0].y-1.5]]},
 // споруда моя й заряджена: притисни лінію, і вона вдарить туди
 zar:(B,S,fv)=>{if(B.ar&&B.ar[0]&&fv){if(fv.o!==0||!(fv.hot>=1))return null;let q=null,m=2;for(const p of B.m[1]){const l=H2(p.px-fv.x,p.py-fv.y);if(p.run||l>22||l<5)continue;let n=0;for(const o of B.m[1])if(!o.run&&H2(o.px-p.px,o.py-p.py)<5)n++;if(n>m){m=n;q=[p.px,p.py]}}if(!q){const n=B.at(B.L,B.near(B.L,fv.x,fv.y).u),g=B.grad(n.x,n.y);q=[n.x-g[0]*4,n.y-g[1]*4]}return[[fv.x,fv.y-1.5],q,fv]}if(B.ar&&B.ar[0]){if(S.bt<5||B.neck[1]&&B.neck[1].n>10||B.neck[0]&&B.neck[0].n>10||B.pryk.some(c=>c.s===0))return null;let v=null,q=null,m=3;for(const h of B.sela)if(h.o===0&&h.hot>=1)for(const p of B.m[1]){if(p.run||H2(p.px-h.x,p.py-h.y)>20||H2(p.px-h.x,p.py-h.y)<6)continue;let n=0;for(const o of B.m[1])if(!o.run&&H2(o.px-p.px,o.py-p.py)<5)n++;if(n>m){m=n;q=p;v=h}}return v?[[v.x,v.y-1.5],[q.px,q.py],v]:null}if(B.neck[1]&&B.neck[1].n>10||B.neck[0]&&B.neck[0].n>10||B.pryk.some(c=>c.s===0))return null;let v=null,h0=null,q=22;for(const h of B.sela)if(h.o===0&&h.hot>=1){const c=B.near(B.L,h.x,h.y);if(c.d<q){q=c.d;v=c;h0=h}}if(!v)return null;const p=B.at(B.L,v.u),z=B.z[1],l=H2(z.x-p.x,z.y-p.y)||1;return[[p.x,p.y+1],[p.x+(z.x-p.x)/l*8,p.y+(z.y-p.y)/l*8],h0]},
 vym:(B,S)=>{if(S.bt<9||B.neck[1]||B.neck[0]||B.gen.st!=='zhde')return null;const p=B.at(B.L,B.L.len*(.3+.4*((B.seed%7)/7)));if(p.y>B.H*.62)return null;return[[p.x,p.y+.6],[p.x,p.y+11]]}};
// у якому бою що показуємо: по одному новому на бій
const RIVEN=n=>n<1?['riat','riz','tovst','zar','str']:n<2?['riat','riz','svoia','tovst','zar','hatka','str']:['riat','riz','svoia','tovst','zar','hatka'];
class Uroky{constructor(l,n,save){this.l=l;this.n=n;this.save=save;this.k=null;this.t=0;this.cd=0;this.idle=0;this.raz={};this.povil=1;this.hand=null}
 znaje(k){return!!(this.l&BIT[k])}
 vyvchyv(k){if(this.znaje(k)||k==='hatka'&&!this.n)return;this.l|=BIT[k];if(this.k===k){this.k=null;this.hand=null;this.povil=1;this.cd=2.5}this.save(this.l)}
 // торкнувся зарядженої споруди: показати саме на ній, як тягнути
 pokazhy(v){this.fv=v;this.k='zar';this.t=0}
 strilky(w,B){if(w==='riz')this.vyvchyv('riz');else if(w==='udar')this.vyvchyv('zar');else if(w==='tovshche')this.vyvchyv('tovst');else if(w==='svoia')this.vyvchyv('svoia');else if(w==='nazad'){this.vyvchyv('riat');this.vyvchyv('strily');this.vyvchyv('vym')}else if(w==='strilka'){if((this.ns=(this.ns||0)+1)>=6)this.vyvchyv('str');}}
 step(dt,B,S,on){this.povil=1;this.hand=null;
  // чи зробив сам
  if(B.rk[0])this.vyvchyv('riz');for(const c of B.pryk)if(c.s===0&&!c.ur){c.ur=1;this.nz=(this.nz||0)+1;if(this.nz>=3&&!(B.ar&&B.ar[0]))this.vyvchyv('zar')}this.pl=B.foc[0]&&B.foc[0].pull>.6?(this.pl||0)+dt:0;if(this.pl>.7)this.vyvchyv('vym');
  if(on){this.idle=0;if(this.k==='riat'){const n=B.neck[0],I=B.inp[0];if(!(B.ar&&B.ar[0])&&n&&Math.min(H2(I.x-n.ax,I.y-n.ay),H2(I.x-n.bx,I.y-n.by))<5.5)this.vyvchyv('riat')}
   // відвів людей від мурів: рух назад або просто підняв палець
   this.k=null;return}
  if(this.k==='strily'&&!(U.strily(B,S)))this.vyvchyv('strily');
  this.idle+=dt;this.cd-=dt;
  const ST=B.ar&&B.ar[0];if(this.k!=='zar')this.fv=null;/* назад кличемо одразу, навіть посеред іншої підказки: інакше запізно */if(ST&&this.k&&this.rn<=0&&!/^(riat|riz)$/.test(this.k)&&!this.znaje('riat')&&(RK.riat||0)<6&&U.riat(B,S))this.k=null,this.cd=0;this.rn=(this.rn||0)-dt;if(!this.k&&(this.cd<=0||ST&&this.rn<=0&&!this.znaje('riat')&&(RK.riat||0)<6&&U.riat(B,S)))for(const k of RIVEN(this.n)){if(this.znaje(k)||(this.raz[k]||0)>=3||B.ar&&B.ar[0]&&(RK[k]||0)>=(k==='riz'?9:k==='riat'?6:3))continue;if(k!=='riz'&&k!=='riat'&&this.idle<(k==='strily'?.35:k==='zar'?1.1:k==='str'?2.6:k==='tovst'||k==='svoia'?.3:.8))continue;if(U[k](B,S)){this.k=k;this.t=0;this.raz[k]=(this.raz[k]||0)+1;RK[k]=(RK[k]||0)+1;break}}
  if(!this.k)return;let p=U[this.k](B,S,this.fv);if(this.k==='riat'&&ST){this.rn=5;if(p){this.lp=p;this.lt=.7}else if((this.lt-=dt)>0&&B.neck[0])p=this.lp}this.t+=dt;const T=this.k==='riz'?1.25:1.7;if(!p||this.t>T*(this.k==='riz'?5:2)){this.k=null;this.cd=this.k==='riz'?1.5:7;return}
  // лише найперше різання й порятунок трохи сповільнюють час
  if(this.k==='riz')this.povil=.3;else if(this.k==='riat')this.povil=B.ar&&B.ar[0]?.3:.55;else if(this.k==='tovst'||this.k==='svoia')this.povil=.45;
  const u=(this.t/T)%1,k=cl((u-.18)/.6,0,1),e=k*k*(3-2*k);this.hand={x:p[0][0]+(p[1][0]-p[0][0])*e,y:p[0][1]+(p[1][1]-p[0][1])*e,al:cl(Math.min(u/.12,(1-u)/.12),0,1)*.92,dn:u>.13&&u<.86,dom:p[2],a:B.ar&&B.ar[0]&&/^(str|hatka|riat|tovst|zar)$/.test(this.k)?[p[0],e]:null,v:this.k==='zar'&&B.nk?p[2]:null,txt:B.ar&&B.ar[0]&&PIDP[this.k],p0:p[0]}}}
G.Uroky=Uroky;G.UROK=BIT})(typeof globalThis!=='undefined'?globalThis:window);

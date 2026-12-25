// Показ без слів: хто кличе месника, як король береться за лук і хто чому не стріляє.
// Мотузка кольору збитого така сама, як на перших рівнях (js/pochatok.js), там вона своя. Рядки в play.js, draw.js і chomu.js ставить pokaz.py.
(function(G){
'use strict';
const{V,E,R,P,S,Art,fx,clamp}=G,T=G.clock,TAU=Math.PI*2,INK=Art.INK,D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const X=p=>V.X(p[0],p[1]),Y=p=>V.Y(p[0],p[1]),at=u=>[u.x,u.y],calm=()=>!!S.d.set.calm,own=()=>!!(G.Poch&&G.Poch.on());
const Pk={rope:null,blind:null};G.Pokaz=Pk;
// ---- мотузка від збитого до найближчого свого, по ній біжить «!». Хвиляста, щоб не сплутали з пострілом: ті всі прямі ----
const badge=(x,a,b,r,s,col)=>{x.save();x.translate(a,b);x.scale(r,r);x.beginPath();x.arc(0,0,1,0,TAU);x.fillStyle=col;x.strokeStyle=INK;x.lineWidth=.42;x.stroke();x.fill();x.fillStyle=INK;x.font=G.font(20,900);x.scale(.075,.075);x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,1);x.restore()};
function rope(x,p,q,c,g,al){const u=V.c,l=Math.hypot(X(q)-X(p),Y(q)-Y(p))||1,s=u*.4;if(l<s*2.1||al<=0)return;const dx=(X(q)-X(p))/l,dy=(Y(q)-Y(p))/l,e=s+(l-2*s)*clamp(g,0,1),lw=Math.max(1,u/62),H=typeof c==='number'?Art.H(c):[0,1,2,3,4].map(i=>Art.H(i)).find(h=>h.l===c)||{c,l:'#ffd9ea'};x.save();x.globalAlpha*=al;x.lineCap='round';x.lineJoin='round';const N=Math.max(2,Math.round((l-2*s)/(u*.42))),W=(l-2*s)/N,ph=calm()?0:T.now*.004;for(const[z,w]of[[INK,8.5],[H.c,4.8]]){x.strokeStyle=z;x.lineWidth=w*lw;x.beginPath();for(let d=s,k=0;;d=Math.min(e,d+u*.05),k++){const h=Math.sin((d-s)/W*TAU/2-ph)*u*.085*Math.min(1,(d-s)/u*4,(l-s-d)/u*4+.02);x[k?'lineTo':'moveTo'](X(p)+dx*d-dy*h,Y(p)+dy*d+dx*h);if(d>=e)break}x.stroke()}x.restore()}
const cry=(x,p,q,g,al)=>{const c=V.c,k=clamp(g,0,1);x.save();x.globalAlpha*=al;badge(x,X(p)+(X(q)-X(p))*k,Y(p)+(Y(q)-Y(p))*k-c*(.05+.75*E.io(clamp(k*1.6-.6,0,1))),c*.2,'!','#ffe07a');x.restore()};
// play.js: перед тим, як месник розсердиться. Чекаємо, доки поклик долетить; з увімкненими словами пауза й так є
Pk.call=function*(v,u,heart,f){if(own())return;const ms=P.fast?90:clamp(300*f,170,330);Pk.rope={v,u,c:heart?'#ff6b9d':v.c,t:T.now,ms};yield G.Chomu.on()?60:ms};
// ---- король: дістає лук, коли мстить, і ховає, коли все стихло ----
Pk.king=function*(u,goal){u.foe=goal;u.tx=goal.x;u.ty=goal.y;if(!(u.kb>.5)){T.tw(u,{kb:1},P.fast?60:220,E.back);yield P.fast?60:320}};
// ---- ніхто не бачить старого місця: кожному його погляд і те, об що він обривається ----
// st поле після обміну, x той, хто помінявся. Причина: 'z' спить, 'k' король сам не починає, [x,y] місце, де погляд обірвався
const why=(L,st,x,O)=>{const W=R.who(L,st),r=[];W.forEach((u,i)=>{if(i===x||!st.live[i]||!(R.archer(u)||u.k==='K'))return;const p=st.pos[i];let e=null;if(u.k==='K')e='k';else if(st.zz[i])e='z';else{const b=R.block(L,st,p,O,[i,x]);if(!b)return;if(b.w)e=G.wallHit(p,O,b.w);else{const q=st.pos[b.i],d=D(p,O)||1,t=Math.max(0,((q[0]-p[0])*(O[0]-p[0])+(q[1]-p[1])*(O[1]-p[1]))/d/d-.36/d);e=[p[0]+(O[0]-p[0])*t,p[1]+(O[1]-p[1])*t]}}r.push({i,p,e,d:D(p,O)})});return r.sort((a,b)=>a.d-b.d)};
const after=(st,ev)=>{const s={...st,pos:st.pos.map(p=>p.slice()),hero:ev[0].from};s.pos[ev[0].x]=ev[0].to;return s};
Pk.nobody=function*(ev){const h=P.hist[P.hist.length-2],e0=ev[0];if(!h||e0.t!=='swap')return;Pk.blind={L:why(P.L,after(h,ev),e0.x,e0.to),o:e0.to,t:T.now};yield P.fast?300:1150};
// перекреслене око або лук над головою: не бачить, сам не починає
function sign(x,p,e,k){const c=V.c,r=c*(e==='k'?.32:.26)*E.back(clamp(k,0,1)),b=Y(p)-c*(e==='k'?1.38:.98);if(r<=.5)return;let a=X(p);if(P.sel>=0&&P.bub&&!P.busy){const u=P.u[P.sel],m=V.X(u.x,u.y)+P.bub[0]*c,n=V.Y(u.x,u.y)+P.bub[1]*c;if(Math.hypot(m-a,n-b)<c*.8)a=m+(a<m?-1:1)*c*.82}a=clamp(a,r+3,V.w-r-3);x.save();x.translate(a,Math.max(b,V.sa.t+r+3));x.scale(r,r);x.lineCap=x.lineJoin='round';x.fillStyle='#fff8ea';x.strokeStyle=INK;x.lineWidth=.24;x.beginPath();x.arc(0,0,1,0,TAU);x.stroke();x.fill();x.lineWidth=.15;
 if(e==='k'){x.save();x.lineWidth=.1;x.beginPath();x.moveTo(.06,-.6);x.lineTo(.06,.6);x.stroke();for(const[z,w]of[[INK,.34],['#c98e55',.15]]){x.strokeStyle=z;x.lineWidth=w;x.beginPath();x.arc(-.12,0,.63,-1.25,1.25);x.stroke()}x.strokeStyle=INK;x.lineWidth=.13;x.beginPath();x.moveTo(-.62,0);x.lineTo(.76,0);x.moveTo(.55,-.2);x.lineTo(.78,0);x.lineTo(.55,.2);x.stroke();x.restore()}
 else{x.beginPath();x.moveTo(-.68,0);x.quadraticCurveTo(0,-.72,.68,0);x.quadraticCurveTo(0,.72,-.68,0);x.closePath();x.stroke();x.fillStyle=INK;x.beginPath();x.arc(0,0,.22,0,TAU);x.fill()}
 for(const[z,w]of[['#fff8ea',.3],['#e8395c',.17]]){x.strokeStyle=z;x.lineWidth=w;x.beginPath();x.moveTo(-.6,.6);x.lineTo(.6,-.6);x.stroke()}x.restore()}
const cross=(x,p,k)=>{const c=V.c,s=c*.14*E.back(clamp(k,0,1));if(s<=.5)return;x.save();x.translate(X(p),Y(p));x.lineCap='round';for(const[z,w]of[[INK,c*.15],['#ff4f6d',c*.075]]){x.strokeStyle=z;x.lineWidth=w;x.beginPath();x.moveTo(-s,-s);x.lineTo(s,s);x.moveTo(s,-s);x.lineTo(-s,s);x.stroke()}x.restore()};
function looks(x,b,t,al){const c=V.c,lw=Math.max(1,c/62),k=clamp(t/320,0,1);x.save();x.globalAlpha*=al;for(const[r,col]of[[.56,INK],[.52,'#ff4f6d'],[.38,'#fff3dc'],[.24,'#ff4f6d']]){x.fillStyle=col;x.beginPath();x.ellipse(X(b.o),Y(b.o)+c*.3,c*r,c*r*.42,0,0,TAU);x.fill()}x.lineCap='round';
 for(const q of b.L)if(typeof q.e!=='string'){const l=Math.hypot(X(q.e)-X(q.p),Y(q.e)-Y(q.p)),s=Math.min(c*.36,l*.5),ux=(X(q.e)-X(q.p))/(l||1),uy=(Y(q.e)-Y(q.p))/(l||1);if(l-s<4)continue;x.setLineDash([.1,9*lw]);for(const[z,w]of[['rgba(30,18,46,.75)',7.5],['#fff3dc',4]]){x.strokeStyle=z;x.lineWidth=w*lw;x.beginPath();x.moveTo(X(q.p)+ux*s,Y(q.p)+uy*s);x.lineTo(X(q.p)+ux*(s+(l-s)*k),Y(q.p)+uy*(s+(l-s)*k));x.stroke()}x.setLineDash([])}x.restore()}
const crosses=(x,b,t,al)=>{x.save();x.globalAlpha*=al;for(const q of b.L){if(typeof q.e!=='string')cross(x,q.e,(t-300)/160);if(q.e!=='z')sign(x,q.p,q.e,(t-380)/180)}x.restore()};
// ---- поки тримаєш ----
let ek=null,ep=null;
// що показати для цього прев'ю: нікому стріляти; сам іде до тебе; кого з королів збивають і коли
function plan(){const ev=P.prev;if(ek===ev)return ep;ek=ev;ep=null;const e0=ev&&ev[0];if(!e0||e0.t!=='swap')return ep;ep={shots:[],crown:[],goal:[]};let n=-1,g=e0.x;const s=after(P.st,ev),W=R.who(P.L,s);for(const e of ev){if(e.t==='shot'){n++;if(W[e.a].k==='K')ep.shots.push({n,i:e.a,to:e.wall?e.at:s.pos[e.v]})}else if(e.t==='king'||e.t==='fall'&&W[e.i].k==='K')ep.crown.push({n,p:s.pos[e.i]});else if(e.t==='nobody')ep.blind={L:why(P.L,s,e0.x,e0.to),o:e0.to};else if(e.t==='join'&&e.quiet)ep.walk=[e0.to,e0.from]}return ep}
const held=()=>P.sel>=0&&P.prev&&!P.busy&&!(G.School.asking&&G.School.asking())?plan():null;
// draw.js: чи видно вже i-ту стрілу. seen(i) скільки мілісекунд тому вона з'явилась
let seen=()=>-1;Pk.at=f=>{seen=f};
Pk.kingAim=u=>{const h=held();if(h){const q=h.shots.filter(q=>q.i===u.i&&seen(q.n)>=-200).pop();if(!q)return null;const p=P.st.pos[u.i];return{k:clamp((seen(q.n)+200)/200,0,1),a:Math.atan2(Y(q.to)-Y(p),X(q.to)-X(p)),pull:.8}}return u.kb>.02?{k:clamp(u.kb,0,1.1),a:u.aim,pull:u.pull}:null};
// під бійцями
Pk.under=function(x){const c=V.c,h=held();if(h){if(h.blind)looks(x,h.blind,P.held-160,1);
  if(h.walk&&P.held>160){const[p,q]=h.walk,l=Math.hypot(X(q)-X(p),Y(q)-Y(p));if(l>c*1.1)G.drawKit.lane(x,[...Array(25)].map((_,i)=>{const t=c*.4/l+(1-c*.95/l)*i/24;return[X(p)+(X(q)-X(p))*t,Y(p)+(Y(q)-Y(p))*t]}),clamp((P.held-160)/300,0,1),'#ffe07a',4*Math.max(1,c/62))}return}
 if(!P.busy){Pk.rope=null;if(Pk.blind&&T.now-Pk.blind.t>1700)Pk.blind=null}
 const r=Pk.rope;if(r){const z=T.now-r.t,al=clamp((r.ms+620-z)/220,0,1);rope(x,at(r.v),at(r.u),r.c,E.out(clamp(z/r.ms,0,1)),al)}
 const b=Pk.blind;if(b)looks(x,b,T.now-b.t,clamp((1500-(T.now-b.t))/250,0,1))};
// мотузка поки тримаєш: той самий поклик, раз на крок, далі по колу разом із хвилею
Pk.hold=function(x,q,t,u){if(own())return;let g=-1;const Ch=G.Chomu;if(Ch.on()&&Ch.now){const z=Ch.now();if(z&&z.i===q.n)g=calm()?.75:((P.held-z.t0)%1500)/620;else if(!z)return}else if(u>0&&u<1)g=calm()?.75:u*2;if(g<0)return;Pk.fly=[q.a,q.b,g];rope(x,q.a,q.b,q.c,E.out(clamp(g,0,1)),1)};
// поверх бійців
Pk.over=function(x){const c=V.c,h=held();if(h){if(h.blind)crosses(x,h.blind,P.held-160,1);if(Pk.fly){cry(x,...Pk.fly,1);Pk.fly=null}
  for(const q of h.crown){const t=seen(q.n)-130;if(t<0)continue;const k=calm()?.45:(t%1300)/1300,a=k<.75?1:(1-k)*4;x.save();x.globalAlpha=a;x.translate(X(q.p)+c*(.1+.42*k),Y(q.p)-c*(.92+Math.sin(Math.min(1,k*1.25)*Math.PI)*.5-.25*k));x.rotate(k*1.5);x.scale(c*.62,c*.62);Art.blit(x,Art.crown());x.restore()}return}
 Pk.fly=null;const r=Pk.rope;if(r){const z=T.now-r.t,al=clamp((r.ms+90-z)/90,0,1);if(al>0)cry(x,at(r.v),at(r.u),z/r.ms,al)}
 const b=Pk.blind;if(b)crosses(x,b,T.now-b.t,clamp((1500-(T.now-b.t))/250,0,1))};
// «Як так вийшло?» (chomu.js): та сама мотузка й ті самі погляди, нерухомо
Pk.tie=(x,q,M,t)=>{if(!(q.refI>=0)||!q.ref)return;const g=(t-120)/360;if(g<=0)return;rope(x,q.ref,M.pos[q.a],M.U[q.refI].c,E.out(clamp(g,0,1)),1)};
let sk=null,sb=null;Pk.still=(x,t,top)=>{const ev=P.last;if(sk!==ev){sk=ev;const h=P.hist[P.hist.length-2],e0=ev&&ev[0];sb=h&&e0&&e0.t==='swap'&&ev.some(e=>e.t==='nobody')?{L:why(P.L,after(h,ev),e0.x,e0.to),o:e0.to}:null}if(sb)(top?crosses:looks)(x,sb,t-200,1)};
{const st=G.Scr.step;G.Scr.step=function(dt){st(dt);if(!P.busy)for(const u of P.u)if(u.kb)u.kb=Math.max(0,u.kb-dt/220)}}
{const st=P.start;P.start=function(...a){Pk.rope=Pk.blind=Pk.fly=null;ek=null;return st(...a)};const b=P.back;P.back=function(...a){Pk.rope=Pk.blind=null;for(const u of P.u)u.kb=0;return b(...a)}}
})(globalThis.PID=globalThis.PID||{});

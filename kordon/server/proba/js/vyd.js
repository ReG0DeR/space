// Вигляд: одна земля у двох світах (у мене літо, у нього присмерк), між ними жива лінія, на лінії люди.
(function(G){
'use strict';
const W=G.BW,INK='#2b1d3a',TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,mk=(w,h)=>{const c=G.mkCanvas?G.mkCanvas(w,h):document.createElement('canvas');c.width=w;c.height=h;return c};
const COL=[{c:'#ffd23e',d:'#e79a1c',l:'#fff3b0'},{c:'#ff5a3c',d:'#c22a2a',l:'#ffb199'}];
const V={w:0,h:0,d:1,c:10,H:70,land:false,ox:0,oy:0};
let cv,x,img,gr=[null,null],sp=[null,null],deco=[],seed=0;const pts=[],pock=[],nums=[],puf=[];
const X=(a,b)=>V.land?V.ox+(V.H-b)*V.c:V.ox+a*V.c,Y=(a,b)=>V.land?V.oy+a*V.c:V.oy+b*V.c;
// екран у поле
const back=(p,q)=>V.land?[(q-V.oy)/V.c,V.H-(p-V.ox)/V.c]:[(p-V.ox)/V.c,(q-V.oy)/V.c];
// якою завдовжки буде земля на цьому екрані
const lenFor=(w,h)=>{const L=Math.max(w,h),S=Math.min(w,h);return cl(Math.round(W*L/S),58,88)};
function size(w,h,d,H){V.w=w;V.h=h;V.d=d;V.H=H;V.land=w>h;const L=Math.max(w,h),S=Math.min(w,h);V.c=Math.min(S/W,L/H);V.ox=(w-(V.land?H:W)*V.c)/2;V.oy=(h-(V.land?W:H)*V.c)/2;cv.width=Math.round(w*d);cv.height=Math.round(h*d);people();ground()}
const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
const spr=(q,n,a,b,k)=>{const m=G.ATLAS[n];if(!m||!img)return;const s=k/m[6];q.drawImage(img,m[0],m[1],m[2],m[3],a-m[2]*m[4]*s,b-m[3]*m[5]*s,m[2]*s,m[3]*s)};
// земля малюється один раз на бій: ті самі дерева й горбки, лише світло різне
function plan(b){seed=b.seed%2147483646+1;deco=[];const n=Math.round(b.H*1.15);for(let i=0;i<n*4&&deco.length<n;i++){const a=rnd()*W,q=rnd()*b.H,k=rnd();if(b.z.some(z=>hyp(z.x-a,z.y-q)<8.5)||b.sela.some(v=>hyp(v.x-a,v.y-q)<4.6))continue;
  // у гурті біля країв: дерева, посередині: трава й кущі, щоб лінії нічого не заважало
  const e=Math.min(a,W-a),t=e<6?(k<.45?'pine':k<.8?'oak':'bush'):k<.12?'oak':k<.22?'bush':k<.3?'rock':'trav';if(t!=='trav'&&deco.some(o=>o.t!=='trav'&&hyp(o.a-a,(o.q-q)*1.3)<2.6))continue;deco.push({a,q,t,s:.85+rnd()*.35})}}
function ground(){if(!V.w||!G.B)return;const d=V.d;for(const s of[0,1]){const c=gr[s]&&gr[s].width===cv.width&&gr[s].height===cv.height?gr[s]:gr[s]=mk(cv.width,cv.height),q=c.getContext('2d');q.setTransform(d,0,0,d,0,0);q.fillStyle=s?'#574a94':'#8fbf55';q.fillRect(0,0,V.w,V.h);seed=G.B.seed%2147483646+1;
  // м'які плями
  for(let i=0;i<46;i++){const r=(4+rnd()*9)*V.c,a=rnd()*V.w,b=rnd()*V.h,g=q.createRadialGradient(a,b,0,a,b,r),k=rnd()<.5;const C=s?(k?'70,56,130':'104,90,170'):(k?'122,176,74':'170,212,104');g.addColorStop(0,'rgba('+C+',.55)');g.addColorStop(1,'rgba('+C+',0)');q.fillStyle=g;q.fillRect(a-r,b-r,r*2,r*2)}
  for(let i=0;i<150;i++){const a=rnd()*V.w,b=rnd()*V.h;q.fillStyle=s?'rgba(200,190,255,.16)':'rgba(255,255,220,.3)';q.beginPath();q.arc(a,b,V.c*(.06+rnd()*.07),0,TAU);q.fill()}
  mistsia(q,s);
  const D=deco.map(o=>({X:X(o.a,o.q),Y:Y(o.a,o.q),o})).sort((a,b)=>a.Y-b.Y);
  for(const e of D){const k=V.c*1.75*e.o.s;q.fillStyle=s?'rgba(20,10,50,.28)':'rgba(40,70,30,.24)';if(e.o.t!=='trav'){q.beginPath();q.ellipse(e.X+k*.3,e.Y+k*.02,k*.62,k*.17,0,0,TAU);q.fill()}spr(q,e.o.t+(s?'b':'a'),e.X,e.Y,k)}}}
// риса місцевості, поки просто: річка з бродами, піски, лід. Гарно намалює новий вигляд
function mistsia(q,s){const g=G.B.geo||{},c=V.c;q.save();q.lineJoin='round';if(g.brid){const P=[];for(let a=-2;a<=W+2;a+=1)P.push([a,g.y+G.HVYL(a)]);for(const[w,k]of[[g.w*2+.7,INK],[g.w*2,s?'#3b6fb5':'#4aa8d8'],[g.w*.9,s?'#5b8fd0':'#7cc8ea']]){q.lineWidth=w*c;q.strokeStyle=k;q.beginPath();P.forEach(([a,b],i)=>i?q.lineTo(X(a,b),Y(a,b)):q.moveTo(X(a,b),Y(a,b)));q.stroke()}
  for(const b of g.brid){const y=g.y+G.HVYL(b.x);q.fillStyle=s?'#8d7f9c':'#e2cf9a';q.beginPath();q.ellipse(X(b.x,y),Y(b.x,y),(V.land?g.w+1:b.w)*c,(V.land?b.w:g.w+1)*c,0,0,TAU);q.fill();q.fillStyle=s?'#b3a6c0':'#f4e7bd';for(let i=0;i<5;i++){const e=(i-2)*b.w*.4,f=((i*7)%3-1)*.8;q.beginPath();q.ellipse(X(b.x+e,y+f),Y(b.x+e,y+f),c*.75,c*.5,0,0,TAU);q.fill()}}}
 if(g.hai)for(const h of g.hai){q.fillStyle=s?'#7a5f8e':'#e3b966';q.beginPath();q.arc(X(h.x,h.y),Y(h.x,h.y),h.r*c,0,TAU);q.fill();q.strokeStyle=s?'#9a80ac':'#f3d592';q.lineWidth=c*.45;q.lineCap='round';for(let i=-2;i<3;i++){const w=Math.sqrt(Math.max(0,h.r*h.r-(i*2.1)**2))*.75,a=X(h.x,h.y),b=Y(h.x,h.y)+i*2.1*c;q.beginPath();q.moveTo(a-w*c,b);q.quadraticCurveTo(a-w*c*.4,b-c*1.1,a,b);q.quadraticCurveTo(a+w*c*.5,b+c*.7,a+w*c,b);q.stroke()}}
 if(g.oz){const a=X(g.oz.x,g.oz.y),b=Y(g.oz.x,g.oz.y),u=(V.land?g.oz.b:g.oz.a)*c,v=(V.land?g.oz.a:g.oz.b)*c;q.fillStyle=s?'#7f9fe0':'#bfeaf7';q.beginPath();q.ellipse(a,b,u,v,0,0,TAU);q.fill();q.lineWidth=c*.4;q.strokeStyle=s?'#a8c0f0':'#fff';q.stroke();q.lineWidth=c*.25;for(const[p,r,w]of[[-.4,-.3,.3],[.2,.1,.4],[-.1,.5,.25],[.45,-.45,.2]]){q.beginPath();q.moveTo(a+p*u,b+r*v);q.lineTo(a+(p+w)*u,b+(r-w*.4)*v);q.stroke()}}q.restore()}
// люди: простий, вершник, списник і ватажок. Малюємо раз, далі лише копіюємо
function guy(q,C,h){q.lineWidth=.3;q.strokeStyle=INK;q.lineJoin='round';q.fillStyle=C.d;q.beginPath();q.ellipse(0,.55,.72,.6,0,0,TAU);q.stroke();q.fill();q.fillStyle='#ffe0c2';q.beginPath();q.arc(0,-.25,.78,0,TAU);q.stroke();q.fill();
  q.fillStyle=h||C.c;q.beginPath();q.arc(0,-.38,.86,Math.PI*.98,TAU*1.01);q.closePath();q.stroke();q.fill();q.fillStyle=h?'#fff':C.l;q.beginPath();q.ellipse(-.3,-.82,.24,.15,-.5,0,TAU);q.fill();
  q.fillStyle=INK;for(const a of[-.28,.28]){q.beginPath();q.arc(a,-.06,.12,0,TAU);q.fill()}}
function people(){const r=V.c*V.d*1.16;for(const s of[0,1]){sp[s]=[];const C=COL[s];for(const kd of[0,1,2,3]){const z=[1,1.5,1.35,2.1][kd],c=mk(Math.ceil(r*2.4*z),Math.ceil(r*2.6*z)),q=c.getContext('2d');q.translate(r*1.2*z,r*1.55*z);q.scale(r*.62,r*.62);q.lineCap='round';q.lineJoin='round';
   if(kd===0)guy(q,C);
   if(kd===2){// спис і щит
     for(const[w,k]of[[.5,INK],[.22,'#c98a4a']]){q.lineWidth=w;q.strokeStyle=k;q.beginPath();q.moveTo(1.02,1);q.lineTo(1.02,-1.5);q.stroke()}q.lineWidth=.26;q.strokeStyle=INK;q.fillStyle='#fff';q.beginPath();q.moveTo(1.02,-2.35);q.lineTo(1.4,-1.35);q.lineTo(.64,-1.35);q.closePath();q.stroke();q.fill();guy(q,C);q.lineWidth=.26;q.strokeStyle=INK;q.fillStyle=C.c;q.beginPath();q.arc(-.62,.5,.52,0,TAU);q.stroke();q.fill()}
   if(kd===1){// кінь
     const H='#a5602f';q.lineWidth=.3;q.strokeStyle=INK;for(const a of[-.8,-.35,.45,.85]){q.fillStyle='#7a4320';q.beginPath();q.rect(a-.13,.7,.3,.75);q.stroke();q.fill()}q.fillStyle=H;q.beginPath();q.ellipse(0,.45,1.2,.62,0,0,TAU);q.stroke();q.fill();q.beginPath();q.moveTo(.6,.3);q.lineTo(1.05,-.75);q.lineTo(1.35,-.95);q.lineTo(1.95,-.35);q.lineTo(1.75,-.05);q.lineTo(1.35,-.1);q.lineTo(1.15,.6);q.closePath();q.stroke();q.fill();q.fillStyle=INK;q.beginPath();q.arc(1.42,-.52,.1,0,TAU);q.fill();q.lineWidth=.34;q.strokeStyle='#4a2412';q.beginPath();q.moveTo(-1.15,.25);q.quadraticCurveTo(-1.7,.3,-1.6,1);q.stroke();q.save();q.translate(-.1,-.55);q.scale(.86,.86);guy(q,C);q.restore()}
   if(kd===3){// ватажок: корона, вуса й прапор
     for(const[w,k]of[[.5,INK],[.22,'#c98a4a']]){q.lineWidth=w;q.strokeStyle=k;q.beginPath();q.moveTo(1.25,1.2);q.lineTo(1.25,-2.4);q.stroke()}q.lineWidth=.26;q.strokeStyle=INK;q.fillStyle=C.c;q.beginPath();q.moveTo(1.25,-2.4);q.lineTo(2.35,-1.95);q.lineTo(1.25,-1.4);q.closePath();q.stroke();q.fill();q.save();q.scale(1.35,1.35);guy(q,C);q.lineWidth=.22;q.fillStyle='#ffd23e';q.strokeStyle=INK;q.beginPath();q.moveTo(-.62,-.85);q.lineTo(-.72,-1.6);q.lineTo(-.3,-1.2);q.lineTo(0,-1.75);q.lineTo(.3,-1.2);q.lineTo(.72,-1.6);q.lineTo(.62,-.85);q.closePath();q.stroke();q.fill();q.strokeStyle=INK;q.lineWidth=.2;q.beginPath();q.moveTo(-.42,.2);q.quadraticCurveTo(-.15,.02,0,.16);q.quadraticCurveTo(.15,.02,.42,.2);q.stroke();q.lineWidth=.14;q.beginPath();q.moveTo(-.5,-.36);q.lineTo(-.14,-.22);q.moveTo(.5,-.36);q.lineTo(.14,-.22);q.stroke();q.restore()}
   sp[s][kd]=c}}}

// межа чужої землі як фігура: лінія плюс край поля
function edge(q,P,op,B){q.moveTo(P[0].X,P[0].Y);const n=P.length;for(let i=1;i<n-1;i++)q.quadraticCurveTo(P[i].X,P[i].Y,(P[i].X+P[i+1].X)/2,(P[i].Y+P[i+1].Y)/2);q.lineTo(P[n-1].X,P[n-1].Y)}
const M=6;// запас за край поля
function foe(q,P,op,B){q.beginPath();edge(q,P);if(!op){// кільце: хто всередині?
   if(!inside(P,B.z[1]))q.rect(-9,-9,V.w+18,V.h+18);return}
  // від кінця лінії йдемо краєм поля проти годинника до початку: там, ліворуч по ходу, чуже
  const H=B.H,per=p=>p.y<=.01?p.x:p.x>=W-.01?W+p.y:p.y>=H-.01?W+H+(W-p.x):2*W+H+(H-p.y),T=2*(W+H);let a=per(P[P.length-1]),b=per(P[0]);if(b>a)b-=T;const cor=[[0,0,0],[W,W,0],[W+H,W,H],[2*W+H,0,H]];
  const out=(u,v)=>{const A=u<=0?-M*4:u>=W?W+M*4:u,C=v<=0?-M*4:v>=H?H+M*4:v;q.lineTo(X(A,C),Y(A,C))};const e=P[P.length-1],s=P[0];out(e.x,e.y);const L=[];for(let k=-1;k<=1;k++)for(const c of cor){const t=c[0]+k*T;if(t<a&&t>b)L.push([t,c])}L.sort((p,r)=>r[0]-p[0]);for(const[,c]of L)out(c[1],c[2]);out(s.x,s.y);q.closePath()}
function inside(P,z){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a.y>z.y!==b.y>z.y&&z.x<(b.x-a.x)*(z.y-a.y)/(b.y-a.y)+a.x)r=!r}return r}

// пружність: лінія випинається під пальцем, відскакує, коли відпустив, і брижиться від розрізу
const el={k:0,v:0,x:0,y:0,dx:0,dy:0},rip=[];const ripple=(x,y,a)=>{rip.push({x,y,a,t:0});if(rip.length>4)rip.shift()};
function spring(B,dt){const F=B.foc[0],I=B.inp[0];let g=0;if(F&&I.on){g=.75*I.p*(F.go||0)-.7*(F.pull||0);const l=hyp(I.x-F.x,I.y-F.y)||1;const q=el.on?Math.min(1,dt*14):1;el.dx+=((I.x-F.x)/l*(g<0?-1:1)-el.dx)*q;el.dy+=((I.y-F.y)/l*(g<0?-1:1)-el.dy)*q;el.x+=(F.x-el.x)*q;el.y+=(F.y-el.y)*q;el.on=1}else el.on=0;for(let i=0;i<2;i++){const h=dt/2;el.v+=((g-el.k)*420-el.v*13)*h;el.k+=el.v*h}el.k=cl(el.k,-1.6,1.6);for(let i=rip.length-1;i>=0;i--){rip[i].t+=dt;if(rip[i].t>1.1)rip.splice(i,1)}}
function disp(p,nx,ny){let a=0,b=0;if(Math.abs(el.k)>.02){const q=(p.x-el.x)**2+(p.y-el.y)**2;if(q<60){const e=Math.exp(-q/11)*el.k;a+=el.dx*e;b+=el.dy*e}}for(const r of rip){const d=hyp(p.x-r.x,p.y-r.y);if(d<24){const e=r.a*Math.exp(-r.t*3.6-d*.09)*Math.sin(d*.85-r.t*19)*Math.min(1,Math.max(0,(r.t*46-d)/5));a+=nx*e;b+=ny*e}}return[a,b]}
// рівні точки вздовж лінії з густиною війська по обидва боки
function sample(B){const L=B.L;if(!L)return[];const n=Math.max(6,Math.ceil(L.len/.9)),P=[];for(let i=0;i<=n;i++)P.push(B.at(L,L.len*i/n));
  for(let k=0;k<2;k++){let p=P[0];for(let i=1;i<n;i++){const c=P[i],a=p.x+2*c.x+P[i+1].x,b=p.y+2*c.y+P[i+1].y;p=c;P[i]={x:a/4,y:b/4}}}
  const g=(F,p)=>F[cl(p.y|0,0,B.H-1)*W+cl(p.x|0,0,W-1)];for(const p of P){p.a=g(B.A,p);p.b=g(B.B,p)}
  for(let k=0;k<4;k++){let a=P[0].a,b=P[0].b;for(let i=1;i<n;i++){const c=P[i],u=c.a,v=c.b;c.a=(a+2*u+P[i+1].a)/4;c.b=(b+2*v+P[i+1].b)/4;a=u;b=v}}
  for(let i=0;i<=n;i++){const p=P[i],a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],l=hyp(b.x-a.x,b.y-a.y)||1;p.nx=-(b.y-a.y)/l;p.ny=(b.x-a.x)/l;if(i&&i<n){const e=disp(p,p.nx,p.ny);p.ex=e[0];p.ey=e[1]}else p.ex=p.ey=0}for(const p of P){p.x+=p.ex;p.y+=p.ey;p.X=X(p.x,p.y);p.Y=Y(p.x,p.y)}// n: у мій бік
  return P}
const wid=a=>.2+.86*Math.pow(cl(a,0,6),.68);
function band(P,s){const k=s?-1:1,C=COL[s],n=P.length,o=[];x.beginPath();x.moveTo(P[0].X,P[0].Y);for(let i=1;i<n;i++)x.lineTo(P[i].X,P[i].Y);for(let i=n-1;i>=0;i--){const p=P[i],w=wid(s?p.b:p.a);const a=p.x+p.nx*k*w,b=p.y+p.ny*k*w;o.push([X(a,b),Y(a,b)])}
  for(let i=0;i<n;i++){const q=o[i],r=o[Math.min(n-1,i+1)];if(!i)x.lineTo(q[0],q[1]);x.quadraticCurveTo(q[0],q[1],(q[0]+r[0])/2,(q[1]+r[1])/2)}x.closePath();x.lineWidth=V.c*.36;x.strokeStyle=INK;x.stroke();x.fillStyle=C.c;x.fill();
  // світлий край, наче тісто
  x.beginPath();for(let i=0;i<n;i++){const p=P[i],w=wid(s?p.b:p.a)*.72,a=p.x+p.nx*k*w,b=p.y+p.ny*k*w;i?x.lineTo(X(a,b),Y(a,b)):x.moveTo(X(a,b),Y(a,b))}x.lineWidth=V.c*.16;x.strokeStyle=C.l;x.globalAlpha=.8;x.stroke();x.globalAlpha=1}
function people2(B,dt,t){const c=V.c,L=[];for(const s of[0,1]){const D=s?B.B:B.A;for(const b of B.m[s])L.push(b)}if(B.dom)for(const b of B.dom)L.push(b);
 for(const b of L){const s=b.c,k=s?-1:1;let tx=b.px,ty=b.py;
  if(b.hm){const d=hyp(b.hm[0]-b.px,b.hm[1]-b.py),q=Math.min(d,30*dt);if(d>.05&&!(b.wait>0)){b.px+=(b.hm[0]-b.px)/d*q;b.py+=(b.hm[1]-b.py)/d*q}b.far=d;tx=b.px;ty=b.py}else if(!b.run&&!b.end){const g=B.grad(b.px,b.py),D=(s?B.B:B.A)[cl(b.py|0,0,B.H-1)*W+cl(b.px|0,0,W-1)],r=Math.max(1,Math.min(4,Math.round(D*.75))),o=.62+(b.id%r)*.98;tx+=g[0]*k*o;ty+=g[1]*k*o;const e=disp(b,g[0],g[1]);tx+=e[0];ty+=e[1]}
  if(b.rx===undefined){b.rx=tx;b.ry=ty}const q=1-Math.exp(-dt*(b.run?20:13)),vx=(tx-b.rx)*q,vy=(ty-b.ry)*q;b.rx+=vx;b.ry+=vy;b.mv=(b.mv||0)*.85+.15*hyp(vx,vy)/(dt||1);
  if(b.flip!==undefined&&!(b.wait>0)){b.pop=1;delete b.flip;V.onflip&&V.onflip(b);puff(b.rx,b.ry,s,3)}if(b.pop)b.pop=Math.max(0,b.pop-dt*2.6);if(b.nw){b.pop=1;b.nw=0}}
 L.sort((a,b)=>V.land?a.rx-b.rx:a.ry-b.ry);
 const tu=B.mis==='tuman',FI=B.inp[0];for(const b of L){if(b.wait>0&&b.flip===undefined)continue;if(tu&&b.c===1&&!b.hm&&b.flip===undefined&&!B.over&&!(FI.p>.3&&hyp(FI.x-b.rx,FI.y-b.ry)<9))continue;const s=b.flip!==undefined?1-b.c:b.c,i=sp[s][b.hm||b.end?0:b.kd|0],m=cl(b.mv/9,0,1),hop=(b.hm&&b.far<.3?Math.abs(Math.sin(t*7+b.id))*c*1.1:Math.abs(Math.sin(t*15+b.id*1.7))*m*c*.5)+(b.pop?Math.sin((1-b.pop)*Math.PI)*c*1.5:0),k=1+(b.pop?.6*b.pop:0),w=i.width/V.d*k,h=i.height/V.d*k,a=X(b.rx,b.ry),e=Y(b.rx,b.ry);
  if(b.kd===1&&m>.6){x.fillStyle='rgba(255,246,216,.5)';x.beginPath();x.arc(a-(Math.sin(b.id)*.5)*c,e+c*.4,c*(.2+.25*Math.abs(Math.sin(t*9+b.id))),0,TAU);x.fill()}
  x.drawImage(i,a-w/2,e-h*.6-hop,w,h)}}
// куди дістають стріли: коло видно заздалегідь, що ближче лінія, то ясніше
function rings(B,P,t){const c=V.c,R=G.BT.shR;for(const s of[0,1]){const z=B.z[s];let q=99;for(const p of P)q=Math.min(q,hyp(p.x-z.x,p.y-z.y));const k=cl((R+9-q)/8,s?.16:0,1);if(k<.05)continue;const a=X(z.x,z.y),b=Y(z.x,z.y),zl=z.zl||0;if(zl>.02){x.globalAlpha=.16*zl+.05*zl*Math.sin(t*9);x.fillStyle=COL[s].c;x.beginPath();x.arc(a,b,R*c,0,TAU);x.fill()}x.globalAlpha=.75*k;x.lineWidth=c*(.22+.16*zl);x.strokeStyle=s?'#ffc4b4':'#fff3b0';x.setLineDash([c*1.1,c*1.1]);x.lineDashOffset=-t*c*(1+4*zl);x.beginPath();x.arc(a,b,R*c,0,TAU);x.stroke();x.setLineDash([]);x.globalAlpha=1}}
const fall=[];// хто впав від стріли
function arrows(B,dt){const c=V.c;for(const o of B.shots){const k=cl(o.t/.34,0,1),q=o.b,e=o=>{const a=X(o.x,o.y),b=Y(o.x,o.y);return[a,b]};const A=e(o),D=e({x:q.rx===undefined?q.px:q.rx,y:q.ry===undefined?q.py:q.ry}),at=k=>[A[0]+(D[0]-A[0])*k,A[1]+(D[1]-A[1])*k-Math.sin(k*Math.PI)*c*3.4],p=at(k),r=at(Math.max(0,k-.14));x.lineCap='round';for(const[w,q]of[[.52,INK],[.24,COL[o.s].l]]){x.lineWidth=c*w;x.strokeStyle=q;x.beginPath();x.moveTo(r[0],r[1]);x.lineTo(p[0],p[1]);x.stroke()}}
 for(let i=fall.length-1;i>=0;i--){const f=fall[i];f.t+=dt;const k=f.t/.6;if(k>=1){fall.splice(i,1);continue}const m=sp[f.s][f.kd],w=m.width/V.d,h=m.height/V.d;x.save();x.translate(X(f.x,f.y),Y(f.x,f.y)-Math.sin(Math.min(1,k*1.5)*Math.PI)*c*1.6);x.rotate(k*2.4*(f.id%2?1:-1));x.globalAlpha=1-k*k;x.drawImage(m,-w/2,-h*.6,w,h);x.restore();x.globalAlpha=1}}
const down=(e)=>{fall.push({x:e.x,y:e.y,s:e.s,kd:e.kd|0,id:fall.length+(e.x*7|0),t:0});if(fall.length>24)fall.shift()};
// скільки люду в замку: скінчиться, і замок упаде
function count(B,s,t,dt){const c=V.c,z=B.z[s],n=Math.ceil(z.n);if(z.vn===undefined||S0!==B){z.vn=n;z.hot=0}if(n<z.vn-2)z.hot=1;z.vn+=(n-z.vn)*Math.min(1,dt*7);if(Math.abs(n-z.vn)<.6)z.vn=n;z.hot=Math.max(0,(z.hot||0)-dt*1.4);const low=n<=18?.5+.5*Math.sin(t*9):0,k=1+.5*z.hot+.1*(z.sc||0)+.08*low,a=X(z.x,z.y)+(z.hot?Math.sin(t*60)*c*.4*z.hot:0),b=Y(z.x,z.y)+c*4.3,q=String(Math.round(z.vn*(B.kl?B.kl[s]:1))),Z=c*2.5;x.save();x.translate(a,b);x.scale(k,k);x.font='900 '+Z+'px KorInter,Inter,system-ui,sans-serif';const w=Z*.62*q.length,W0=w+Z*1.35,h=Z*1.28,r=h/2;x.beginPath();x.moveTo(-W0/2+r,-h/2);x.arcTo(W0/2,-h/2,W0/2,h/2,r);x.arcTo(W0/2,h/2,-W0/2,h/2,r);x.arcTo(-W0/2,h/2,-W0/2,-h/2,r);x.arcTo(-W0/2,-h/2,W0/2,-h/2,r);x.closePath();x.fillStyle=z.hot>.05||low>.6?'#c22a2a':INK;x.lineWidth=c*.34;x.strokeStyle=COL[s].c;x.stroke();x.fill();const m=sp[s][0],mw=m.width/V.d*1.15,mh=m.height/V.d*1.15;x.drawImage(m,-W0/2+Z*.42-mw/2,-mh*.52,mw,mh);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(q,Z*.36,Z*.05);x.restore()}
let S0=null;const caps=[];
// ватажок сусіда: куди їде, туди й ударить
function guests(B,S,dt,t){const c=V.c,g=B.gen;if(S0!==B){S0=B;g.rx=g.x;g.ry=g.y;caps.length=0;fall.length=0}
 if(!(g.cap>0)&&!B.over){if(g.nw){g.rx=g.x;g.ry=g.y;g.nw=0;g.pop=1}const q=1-Math.exp(-dt*12),vx=(g.x-g.rx)*q,vy=(g.y-g.ry)*q;g.rx+=vx;g.ry+=vy;g.mv=(g.mv||0)*.85+.15*hyp(vx,vy)/(dt||1);g.pop=Math.max(0,(g.pop||0)-dt*2);const m=sp[1][3],hop=Math.abs(Math.sin(t*13))*cl(g.mv/8,0,1)*c*.9+Math.sin(g.pop*Math.PI)*c*2,w=m.width/V.d,h=m.height/V.d,a=X(g.rx,g.ry),b=Y(g.rx,g.ry);x.fillStyle='rgba(20,10,50,.35)';x.beginPath();x.ellipse(a,b+c*.75,c*1.3,c*.42,0,0,TAU);x.fill();x.save();x.translate(a,b-hop);if(g.st==='jide')x.rotate(Math.sin(t*16)*.1);x.drawImage(m,-w/2,-h*.6,w,h);x.restore();
   if(g.st==='jide'&&(g.far||0)<6)txt(x,g.all?'!!':'!',a-c*1.9,b-c*2.6-hop,c*(2.6+.4*Math.sin(t*14)),'#fff')}
 for(let i=caps.length-1;i>=0;i--){const p=caps[i],z=B.z[p.s];p.t+=dt;if(p.t<.25)continue;const d=hyp(z.x-p.x,z.y-p.y),v=Math.min(d,26*dt);if(d<2.5||B.over){caps.splice(i,1);z.sc=1;puff(p.x,p.y,p.s,8,1.3);continue}p.x+=(z.x-p.x)/d*v;p.y+=(z.y-p.y)/d*v;const m=sp[1-p.s][3],w=m.width/V.d,h=m.height/V.d;x.save();x.translate(X(p.x,p.y),Y(p.x,p.y)-Math.abs(Math.sin(t*12))*c*1.5);x.rotate(Math.sin(t*20)*.25);x.drawImage(m,-w/2,-h*.6,w,h);x.restore()}}
function puff(a,b,s,n,z=1){for(let i=0;i<n&&puf.length<120;i++){const q=Math.random()*TAU,v=2+Math.random()*5;puf.push({a,b,u:Math.cos(q)*v*z,v:Math.sin(q)*v*z,t:0,l:.35+Math.random()*.3,s,r:(.16+Math.random()*.22)*z})}}
const num=(a,b,s,n,q)=>nums.push({a,b,s,n,q:q||n,t:0});
// котел: відрізана земля міняє світ хвилею від місця, де перетиснули
function pocket(e){const R=e.rim.map(r=>r.x.map((q,i)=>[q,r.y[i]]));let far=0,sx=0,sy=0,n=0;for(const r of R)for(const[p,q]of r){far=Math.max(far,hyp(p-e.x,q-e.y));sx+=p;sy+=q;n++}if(!n)return;pock.push({R,s:e.s,x:e.x,y:e.y,t:0,far});if(e.n)num(sx/n,sy/n,1-e.s,Math.round(e.n*(G.B&&G.B.kl?G.B.kl[e.s]:1)),e.n);puff(e.x,e.y,1-e.s,14,1.6)}
function txt(q,s,a,b,z,c,w){q.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';q.lineWidth=z*(w||.26);q.strokeStyle=INK;q.strokeText(s,a,b);q.fillStyle=c;q.fillText(s,a,b)}
function hand(a,b,k,s=1){x.save();x.translate(a,b);x.scale(k,k);x.rotate(-.35);x.lineJoin='round';x.lineWidth=.16;x.strokeStyle=INK;x.fillStyle='#fff';x.beginPath();x.moveTo(-.2,.1);x.quadraticCurveTo(0,-.18,.2,.1);x.lineTo(.2,.8);x.quadraticCurveTo(.5,.62,.62,.86);x.quadraticCurveTo(.92,.8,.98,1.06);x.quadraticCurveTo(1.24,1.04,1.24,1.36);x.quadraticCurveTo(1.26,2.1,.7,2.3);x.lineTo(.0,2.3);x.quadraticCurveTo(-.5,1.9,-.74,1.36);x.quadraticCurveTo(-.7,1.02,-.2,1.32);x.closePath();x.stroke();x.fill();x.restore()}
function snip(a,b,r,k,o){x.save();x.translate(a,b);x.rotate(r);x.scale(k,k);x.lineCap='round';for(const s of[-1,1]){for(const[w,c]of[[.42,INK],[.2,'#fff']]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.moveTo(-.9,-s*.42*o-s*.1);x.lineTo(1.1,s*.62*o);x.stroke();x.beginPath();x.arc(-1.2,-s*(.34+.3*o),.32,0,TAU);x.stroke()}}x.restore()}

// один кадр. S: стан сторінки (рука, шийка, кінець бою)
function frame(B,S,dt){const t=S.t,c=V.c,d=V.d;spring(B,dt);let shx=0,shy=0;if(S.shake>0){shx=Math.sin(t*90)*S.shake*c*.5;shy=Math.cos(t*77)*S.shake*c*.5}
 x.setTransform(d,0,0,d,shx*d,shy*d);x.drawImage(gr[0],0,0,V.w,V.h);const P=sample(B),op=B.L&&B.L.op;S.P=P;
 x.save();if(P.length){foe(x,P,op,B);x.clip('evenodd')}x.drawImage(gr[1],0,0,V.w,V.h);x.restore();
 // остання хвиля: увесь край переходить переможцеві
 const wv=S.wave;let wr=0;if(wv){wr=wv.t*70*c;const a=X(wv.x,wv.y),b=Y(wv.x,wv.y);x.save();x.beginPath();x.arc(a,b,wr,0,TAU);x.clip();x.drawImage(gr[S.won?0:1],0,0,V.w,V.h);x.restore()}
 for(let i=pock.length-1;i>=0;i--){const p=pock[i];p.t+=dt;const r=Math.max(0,p.t-.16)/.045;if(r>p.far+3){pock.splice(i,1);continue}x.save();x.beginPath();for(const R of p.R){R.forEach(([a,b],i)=>i?x.lineTo(X(a,b),Y(a,b)):x.moveTo(X(a,b),Y(a,b)));x.closePath()}x.clip();x.save();x.beginPath();x.rect(-9,-9,V.w+18,V.h+18);x.arc(X(p.x,p.y),Y(p.x,p.y),r*c,0,TAU);x.clip('evenodd');x.drawImage(gr[p.s],0,0,V.w,V.h);if(p.t<.22){x.fillStyle='rgba(255,255,255,'+(.75*(1-p.t/.22))+')';x.fillRect(0,0,V.w,V.h)}x.restore();x.beginPath();x.arc(X(p.x,p.y),Y(p.x,p.y),r*c,0,TAU);x.lineWidth=c*1.5;x.strokeStyle=COL[1-p.s].l;x.stroke();x.restore();x.lineWidth=c*.5;x.strokeStyle=INK;x.lineJoin='round';x.globalAlpha=Math.max(0,1-r/(p.far+3));x.beginPath();for(const R of p.R)R.forEach(([a,b],i)=>i?x.lineTo(X(a,b),Y(a,b)):x.moveTo(X(a,b),Y(a,b)));x.stroke();x.globalAlpha=1}
 // сама лінія
 if(P.length&&(!wv||wr<Math.max(V.w,V.h)*1.2)){if(wv){x.save();x.beginPath();x.rect(-9,-9,V.w+18,V.h+18);x.arc(X(wv.x,wv.y),Y(wv.x,wv.y),wr,0,TAU);x.clip('evenodd')}x.lineJoin='round';x.lineCap='butt';band(P,1);band(P,0);x.beginPath();edge(x,P);x.lineWidth=c*.3;x.strokeStyle=INK;x.stroke();if(wv){x.restore();x.beginPath();x.arc(X(wv.x,wv.y),Y(wv.x,wv.y),wr,0,TAU);x.lineWidth=c*1.3;x.strokeStyle=INK;x.stroke();x.lineWidth=c*.75;x.strokeStyle=COL[S.won?0:1].c;x.stroke()}}
 if(!B.over)rings(B,P,t);
 // села й замки
 const H=[];for(const v of B.sela)H.push({b:v.y+1.6,a:v.x,v});for(const s of[0,1])H.push({b:B.z[s].y+2,a:B.z[s].x,z:s});H.sort((a,b)=>Y(a.a,a.b)-Y(b.a,b.b));
 for(const o of H){if(o.v){const v=o.v,a=X(v.x,v.y),b=Y(v.x,v.y),u=v.up,e=u<1?1-Math.pow(1-u,3)*Math.cos(u*9):1,C=v.o<0?{c:'#d9d2e2'}:COL[v.o];v.k0=v.k0===undefined?0:Math.max(0,v.k0-dt*2.2);
    x.fillStyle=C.c;x.strokeStyle=INK;x.lineWidth=c*.24;x.globalAlpha=1;x.beginPath();x.ellipse(a,b+c*.7,c*3.5*e,c*1.65*e,0,0,TAU);x.stroke();x.globalAlpha=.92;x.fill();x.globalAlpha=1;x.save();x.translate(a,b+c*1.25);const j=1+.25*Math.sin(v.k0*9)*v.k0;x.scale(1/j,j*e);spr(x,v.k,0,0,c*(v.k==='hata'?3.1:2.5));x.restore()}
  else{const s=o.z,z=B.z[s];if(B.over&&S.fall&&S.fall.s===s&&S.fall.t>.7)continue;const a=X(z.x,z.y),b=Y(z.x,z.y),sh=z.sg?Math.sin(t*50)*c*.12:0;z.sc=(z.sc||0)*.9;let k=c*(s?3.3:[2.9,3.05,3.2,3.35][S.lvl|0]);if(S.fall&&S.fall.s===s){const f=Math.min(1,S.fall.t/.7);k*=1-f*f*.9;x.globalAlpha=1-f}x.save();x.translate(a+sh,b);x.scale(1+z.sc*.07,1+z.sc*.07);spr(x,s?'zv':'z'+Math.min(3,S.lvl|0),0,0,k);x.restore();x.globalAlpha=1;
    // що замок уже забрав собі
    (s?B.own[1]:S.own||[]).forEach((n,i)=>{const f=!s&&S.neww===n?S.newt:1,e=cl(f/.45,0,1);if(e<=0)return;const p=(s?B.op2:B.op)[i],da=V.land?-p[1]:p[0],db=V.land?p[0]:p[1],yy=-(1-e)*(1-e)*c*16,q=f>.45&&f<.9?1+.22*Math.sin((f-.45)/.45*Math.PI):1;const A=a+da*c,D=b+db*c+c*1.2;x.fillStyle='rgba(40,60,30,.3)';x.beginPath();x.ellipse(A,D,c*2.4,c*.8,0,0,TAU);x.fill();x.save();x.translate(A,D+yy);x.scale(q,2-q);spr(x,n,0,0,c*(n==='hata'?2.4:1.95));x.restore()});
}}
 guests(B,S,dt,t);
 people2(B,dt,t);if(!B.over)arrows(B,dt);if(!B.over)for(const s of[0,1])count(B,s,t,dt);
 for(let i=puf.length-1;i>=0;i--){const p=puf[i];p.t+=dt;if(p.t>p.l){puf.splice(i,1);continue}p.a+=p.u*dt;p.b+=p.v*dt;p.u*=.93;p.v*=.93;const k=1-p.t/p.l;x.fillStyle=COL[p.s].l;x.globalAlpha=k;x.beginPath();x.arc(X(p.a,p.b),Y(p.a,p.b),c*p.r*(1.6-k*.6)*1.6,0,TAU);x.fill()}x.globalAlpha=1;
 // шийка
 const cut=(n,mine)=>{const a=X(n.ax,n.ay),b=Y(n.ax,n.ay),e=X(n.bx,n.by),f=Y(n.bx,n.by),l=hyp(e-a,f-b)||1,u=(e-a)/l,v=(f-b)/l,m=c*1.3;x.lineCap='round';x.globalAlpha=n.al;for(const[w,q]of[[.62,INK],[.32,mine?COL[1].c:'#fff']]){x.lineWidth=c*w;x.strokeStyle=q;x.setLineDash([c*.75,c*.95]);x.lineDashOffset=-t*c*(mine?4:3);x.beginPath();x.moveTo(a-u*m,b-v*m);x.lineTo(e+u*m,f+v*m);x.stroke()}x.setLineDash([]);if(!mine&&S.nozh){const k=(t*.9)%1.25;if(k<1)snip(cl(a-u*m+(l+2*m)*u*k,c*1.6,V.w-c*1.6),b-v*m+(l+2*m)*v*k,Math.atan2(v,u),c*.95,.35+.65*Math.abs(Math.sin(t*9)))}x.globalAlpha=1};
 if(S.nk1&&S.nk1.al>.02)cut(S.nk1,false);if(S.nk0&&S.nk0.al>.02)cut(S.nk0,true);
 for(const[n,mine]of[[S.nk1,0],[S.nk0,1]])if(n&&n.al>.05&&n.n>0){x.globalAlpha=Math.min(1,n.al*1.2);const z=c*(2.1+Math.min(1.7,n.n*.045))*(1+(mine?.09*Math.sin(t*11):.04*Math.sin(t*5))+.35*(n.up||0));n.up=Math.max(0,(n.up||0)-dt*5);txt(x,(mine?'−':'+')+Math.round(n.n*(B.kl?B.kl[mine?0:1]:1)),cl(X(n.tx,n.ty),z*1.25,V.w-z*1.25),cl(Y(n.tx,n.ty),c*3,V.h-c*3),z,mine?'#ff8f7a':COL[0].c);x.globalAlpha=1}
 for(let i=nums.length-1;i>=0;i--){const n=nums[i];n.t+=dt;if(n.t>1.5){nums.splice(i,1);continue}const k=n.t<.18?n.t/.18*1.25:n.t<.3?1.25-(n.t-.18)/.12*.25:1;x.globalAlpha=n.t>1.1?(1.5-n.t)/.4:1;txt(x,(n.s?'−':'+')+n.n,cl(X(n.a,n.b),c*(3.9+Math.min(3.8,n.q*.13)),V.w-c*(3.9+Math.min(3.8,n.q*.13))),cl(Y(n.a,n.b)-n.t*c*2,c*4,V.h-c*4),c*(3+Math.min(3,n.q*.1))*k,COL[n.s].c);x.globalAlpha=1}
 // палець
 const I=B.inp[0],F=B.foc[0];if(S.tap&&F&&I.p>.05&&!B.over){x.globalAlpha=.75*I.p;x.lineWidth=c*.3;x.strokeStyle='#fff';x.beginPath();x.arc(X(I.x,I.y),Y(I.x,I.y),c*(2.3+.25*Math.sin(t*10)),0,TAU);x.stroke();x.globalAlpha=1}
 if(S.hand){const h=S.hand,a=X(h.x,h.y),b=Y(h.x,h.y);x.globalAlpha=h.al;if(h.dn){x.lineWidth=c*.4;x.strokeStyle='#fff';x.beginPath();x.arc(a,b,c*(1.6+.5*Math.sin(t*9)),0,TAU);x.stroke()}hand(a,b,c*(h.dn?1.9:2.15));x.globalAlpha=1}
 if(S.vid>0){x.fillStyle='rgba(255,255,255,'+S.vid+')';x.fillRect(-20,-20,V.w+40,V.h+40)}
 x.setTransform(d,0,0,d,0,0);if(S.word)word(S);if(S.btn)button(S)
 G.Meniu||icon(S)}
function word(S){const k=cl(S.word.t/.35,0,1),e=k<1?1-Math.pow(1-k,3)*Math.cos(k*8):1,z=cl(Math.min(V.w,V.h)*.125,38,92),b=V.land?V.h*.3:V.h*.345;x.save();x.translate(V.w/2,b);x.scale(e,e);x.rotate(-.04);txt(x,S.word.s,0,0,z,S.word.c,.2);x.restore()}
// одна кнопка: ще раз
function button(S){const c=V.c,k=S.btn.k,e=k<1?1-Math.pow(1-k,3)*Math.cos(k*8):1,z=cl(Math.min(V.w,V.h)*.075,26,54),w=z*5.6,h=z*2,a=V.w/2,b=V.land?V.h*.5:V.h*.47,p=S.btn.dn?.95:1+.02*Math.sin(S.t*4);S.btn.r=[a-w*.6,b-h*.75,w*1.2,h*1.5];x.save();x.translate(a,b);x.scale(e*p,e*p);const R=(o,q)=>{x.beginPath();const r=h*.46;x.moveTo(-w/2+r,-h/2+o);x.arcTo(w/2,-h/2+o,w/2,h/2+o,r);x.arcTo(w/2,h/2+o,-w/2,h/2+o,r);x.arcTo(-w/2,h/2+o,-w/2,-h/2+o,r);x.arcTo(-w/2,-h/2+o,w/2,-h/2+o,r);x.closePath();x.fillStyle=q;x.fill()};x.lineWidth=z*.28;x.strokeStyle=INK;x.lineJoin='round';R(z*.16,'#e79a1c');x.stroke();R(z*.16,'#e79a1c');R(-z*.06,'#ffd23e');x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.ellipse(-w*.32,-h*.3,w*.1,h*.07,-.1,0,TAU);x.fill();x.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=INK;x.fillText(S.btn.s||'Ще раз',0,z*.02);x.restore()}
// звук: єдиний значок на екрані
function icon(S){const r=Math.max(17,V.c*1.7),a=V.w-r-10-(S.sr||0),b=r+10+(S.st||0);S.ic=[a,b,r*1.5];x.globalAlpha=.85;x.fillStyle='#2b1d3a';x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.globalAlpha=1;x.save();x.translate(a-r*.08,b);x.scale(r*.5,r*.5);x.fillStyle=x.strokeStyle='#fff3dc';x.lineWidth=.22;x.lineCap='round';x.beginPath();x.moveTo(-.85,-.3);x.lineTo(-.45,-.3);x.lineTo(.05,-.75);x.lineTo(.05,.75);x.lineTo(-.45,.3);x.lineTo(-.85,.3);x.closePath();x.fill();if(S.snd){x.beginPath();x.arc(.15,0,.45,-.8,.8);x.stroke();x.beginPath();x.arc(.15,0,.85,-.8,.8);x.stroke()}else{x.beginPath();x.moveTo(.45,-.35);x.lineTo(1.05,.35);x.moveTo(1.05,-.35);x.lineTo(.45,.35);x.stroke()}x.restore()}
G.Vyd={ripple,down,caps,V,X,Y,back,lenFor,size,ground,plan,frame,pocket,puff,num,init(c,i){cv=c;x=c.getContext('2d',{alpha:false});img=i},clear(){pock.length=nums.length=puf.length=fall.length=caps.length=rip.length=0;el.k=el.v=0},COL}})(typeof globalThis!=='undefined'?globalThis:window);

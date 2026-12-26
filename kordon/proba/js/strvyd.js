// Вигляд стрілок: майорять над людьми, щоб їх було видно завжди, з тієї самої тканини, що стрічка під замком. Правил не чіпає.
// VYD 1 стрічка, 2 протоптана стежка з прапорцем, 3 мотузка кордону. Кличе vyd.js: mal() і zverhu(), обидва поверх людей
(function(G){
'use strict';
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,INK='#33233f';
let Q=new Map,B0=null;const shyr=w=>w<1?.8*w:.8+(w-1)*.42;
const pop=k=>k>=1?1:1-Math.pow(1-k,3)*Math.cos(k*7);
// точки видимої частини на екрані: від лінії до вістря
function tochky(g,B,a,A){const z=B.z[1-a.s];let L=a.len;/* під мурами стрілка спиняється, на дах не лізе */for(let i=0;i<14&&L>a.k+.6;i++){const p=B.mitka(a,L);if(hyp(p[0]-z.x,(p[1]-z.y-.6)*1.25)>=6.6)break;L-=.7}const n=Math.max(3,Math.min(12,Math.ceil((L-a.k)/1.3)+1)),k0=B.ar[1-a.s]&&B.ar[1-a.s].some(b=>!b.end&&!b.nz&&!b.hid&&hyp(b.x-a.x,b.y-a.y)<3.4)?a.k:Math.max(0,a.k-.7);/* чужа виходить із того самого місця: сходяться хвостами на лінії, не лягають одна на одну */A.length=0;const f=B.mitka(a,a.k),ox=a.x-f[0],oy=a.y-f[1];for(let i=0;i<=n;i++){const u=i/n,p=B.mitka(a,k0+(L-k0)*u),q=(1-u)*(1-u);A.push([g.X(p[0]+ox*q,p[1]+oy*q),g.Y(p[0]+ox*q,p[1]+oy*q)])}return A}
function met(g,A,m){if(A.length>7){const n=A.length,k=Math.ceil(n/3);for(let i=0;i<n-1;i+=k)met1(g,A.slice(i,i+k+1),m);return}met1(g,A,m)}
function met1(g,A,m){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of A){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}g.mk4(a-m,b-m,c-a+m*2,d-b+m*2)}
// відріз ламаної від початку завдовжки до L-head, далі вістря
function norm(A){const N=[];for(let i=0;i<A.length;i++){const a=A[Math.max(0,i-1)],b=A[Math.min(A.length-1,i+1)],l=hyp(b[0]-a[0],b[1]-a[1])||1;N.push([-(b[1]-a[1])/l,(b[0]-a[0])/l])}return N}
function dovzh(A){const S=[0];for(let i=1;i<A.length;i++)S.push(S[i-1]+hyp(A[i][0]-A[i-1][0],A[i][1]-A[i-1][1]));return S}
const na=(A,S,d)=>{let i=1;while(i<A.length-1&&S[i]<d)i++;const k=(d-S[i-1])/((S[i]-S[i-1])||1),a=A[i-1],b=A[i];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,(b[0]-a[0])/((S[i]-S[i-1])||1),(b[1]-a[1])/((S[i]-S[i-1])||1)]};
// фігура стрічки: хвіст ластівкою, тіло, вістря. dx,dy зсув (тінь), e наскільки товща (край)
// рахуємо раз (kontur), малюємо тричі: тінь, чорнило, полотно
const FX=new Float32Array(160);let fn=0;
function kontur(A,S,h,hd,hv){const L=S[S.length-1],b=Math.max(L*.22,L-hd),n=Math.max(3,Math.min(9,Math.round(b/(h*1.1+2))));fn=0;const pt=(a,b,u,v)=>{FX[fn++]=a;FX[fn++]=b;FX[fn++]=u;FX[fn++]=v};
 const Q=[];for(let i=0;i<=n;i++){const d=b*i/n,p=na(A,S,d),q=h*(.62+.38*Math.min(1,i/n*1.6)),w=hv?Math.sin(d*hv[1]-hv[0])*hv[2]*Math.min(1,i/2)*(1-i/n*.6):0;Q.push(p,q,w);pt(p[0]+p[3]*(q+w),p[1]-p[2]*(q+w),p[3],-p[2])}
 const t=na(A,S,L),s=na(A,S,b),z=na(A,S,Math.min(b*.5,h*.8)*cl((L-h*2.4)/(h*2),0,1)),H=h*1.95,f=h*.35;
 pt(s[0]+s[3]*H-t[2]*f,s[1]-s[2]*H-t[3]*f,s[3]*1.3-t[2],-s[2]*1.3-t[3]);pt(t[0],t[1],t[2]*1.5,t[3]*1.5);pt(s[0]-s[3]*H-t[2]*f,s[1]+s[2]*H-t[3]*f,-s[3]*1.3-t[2],s[2]*1.3-t[3]);
 for(let i=n;i>=0;i--){const p=Q[i*3],q=Q[i*3+1],w=Q[i*3+2];pt(p[0]-p[3]*(q-w),p[1]+p[2]*(q-w),-p[3],p[2])}pt(z[0],z[1],0,0)}
function figura(x,dx,dy,e){x.beginPath();x.moveTo(FX[0]+FX[2]*e+dx,FX[1]+FX[3]*e+dy);for(let i=4;i<fn;i+=4)x.lineTo(FX[i]+FX[i+2]*e+dx,FX[i+1]+FX[i+3]*e+dy);x.closePath()}
function strichka(x,g,A,s,o,t){const c=g.c,C=g.col[s],S=dovzh(A),L=S[S.length-1];if(L<c*.6)return;const h=c*o.sh,hd=Math.min(L*.75,h*2.5),hv=[t*7+o.id,.9/c,c*.13];x.lineJoin='round';
 x.globalAlpha=o.al;kontur(A,S,h,hd,hv);figura(x,c*.22,c*.36,c*.1);x.fillStyle='rgba(30,28,60,.30)';x.fill();if(G.STR_OBV){figura(x,0,0,c*G.STR_OBV)}if(G.STR_OBV){x.fillStyle=INK;x.fill();figura(x,0,0,0)}x.lineWidth=c*.5;x.strokeStyle=C.d;x.stroke();x.fillStyle=C.c;x.fill();if(o.fl>.03){x.globalAlpha=o.al*.7*o.fl;x.fillStyle='#fff';x.fill();x.globalAlpha=o.al}
 if(o.ch)return void(x.globalAlpha=1);
 // шеврони біжать уперед: туди йдуть люди
 const st=c*2.1,b=L-hd*.72,v=c*(o.go?5.5:2);x.lineCap='round';x.lineWidth=c*.3;x.strokeStyle=C.l;for(let d=(t*v)%st+c*.4;d<b;d+=st){const p=na(A,S,d),q=h*.46*(.62+.38*Math.min(1,d/b*1.6)),f=q*.8;x.globalAlpha=o.al*.95*cl(Math.min(d/(c*1.5),(b-d)/(c*1.2)),0,1);x.beginPath();x.moveTo(p[0]+p[3]*q-p[2]*f,p[1]-p[2]*q-p[3]*f);x.lineTo(p[0]+p[2]*f*.4,p[1]+p[3]*f*.4);x.lineTo(p[0]-p[3]*q-p[2]*f,p[1]+p[2]*q-p[3]*f);x.stroke()}x.globalAlpha=1}
// та сама стрічка, а замість шевронів ідуть брилі: скільки їх поруч, стільки туди й людей
function bryli(x,g,A,s,o,t){strichka(x,g,A,s,{...o,ch:1},t);const c=g.c,S=dovzh(A),L=S[S.length-1];if(L<c*.6)return;const h=c*o.sh,hd=Math.min(L*.75,h*2.5),b=L-hd*.45,n=Math.max(1,Math.round((o.sh-.8)/.42+1)),st=c*2.2,v=c*(o.go?5.5:2);for(let j=0;j<n;j++)for(let d=(t*v+j*st*.5)%st;d<b;d+=st){const p=na(A,S,d),q=n>1?(j/(n-1)-.5)*h*1.15:0,al=cl(Math.min(d/(c*1.2),(b-d)/(c*1.2)),0,1)*o.al;if(al>.02)g.putk('hat'+s,p[0]+p[3]*q,p[1]-p[2]*q+c*.35-Math.abs(Math.sin(t*9+d))*c*.12,.72,.72,al)}}
// шви по краях, складки тканини, сліди
function polot(x,g,A,s,o,t){strichka(x,g,A,s,{...o,ch:2},t);const c=g.c,C=g.col[s],S=dovzh(A),L=S[S.length-1];if(L<c*.6)return;const h=c*o.sh,hd=Math.min(L*.75,h*2.5),b=L-hd*.55,ph=o.ph===undefined?t*(o.go?5.5:2):o.ph,st=c*1.15,n=Math.max(1,Math.round((o.sh-.8)/.42+1));let i=Math.floor(ph*c/st);// усі сліди одним малюнком; з країв вони просто менші
 x.fillStyle=C.d;x.globalAlpha=o.al*.75;const K=[];x.beginPath();for(let d=ph*c-i*st,k=-i;d<b;d+=st,k++){const m=cl(Math.min(d/c,(b-d)/c),0,1),p=na(A,S,d),q=((k%2+2)%2?1:-1)*h*.36*(.62+.38*Math.min(1,d/b*1.6)),u=p[0]+p[3]*q,w=p[1]-p[2]*q,z=Math.atan2(p[3],p[2]);if(m<1){K.push([u,w,z,m]);continue}x.moveTo(u+p[2]*c*.36,w+p[3]*c*.36);x.ellipse(u,w,c*.36,c*.2,z,0,TAU)}x.fill();for(const e of K){x.globalAlpha=o.al*.75*e[3];x.beginPath();x.ellipse(e[0],e[1],c*.36,c*.2,e[2],0,TAU);x.fill()}x.globalAlpha=1}
function stezhka(x,g,A,s,o,t){const c=g.c,C=g.col[s],S=dovzh(A),L=S[S.length-1];if(L<c*.6)return;const h=c*o.sh*1.1;x.lineCap=x.lineJoin='round';const put=()=>{x.beginPath();x.moveTo(A[0][0],A[0][1]);for(let i=1;i<A.length-1;i++)x.quadraticCurveTo(A[i][0],A[i][1],(A[i][0]+A[i+1][0])/2,(A[i][1]+A[i+1][1])/2);x.lineTo(A[A.length-1][0],A[A.length-1][1])};
 x.globalAlpha=o.al*.55;put();x.lineWidth=h*2+c*.35;x.strokeStyle='#8f7350';x.stroke();x.globalAlpha=o.al*.9;put();x.lineWidth=h*2;x.strokeStyle='#cbb08a';x.stroke();
 x.fillStyle=INK;const st=c*1.05;let i=Math.floor(t*4);for(let d=(t*4%1)*st;d<L-c;d+=st,i++){const p=na(A,S,d),q=(i%2?1:-1)*h*.42;x.globalAlpha=o.al*.5*Math.min(1,d/c);x.beginPath();x.ellipse(p[0]+p[3]*q,p[1]-p[2]*q,c*.34,c*.19,Math.atan2(p[3],p[2]),0,TAU);x.fill()}
 x.globalAlpha=o.al;const e=A[A.length-1];g.putk('fl'+s,e[0],e[1],1.25,1.25,o.al);x.globalAlpha=1}
function motuz(x,g,A,s,o,t){const c=g.c,C=g.col[s],E=g.col[1-s],S=dovzh(A),L=S[S.length-1];if(L<c*.6)return;x.lineCap='round';x.lineJoin='round';const w=o.sh/.8,put=()=>{x.beginPath();x.moveTo(A[0][0],A[0][1]);for(let i=1;i<A.length-1;i++)x.quadraticCurveTo(A[i][0],A[i][1],(A[i][0]+A[i+1][0])/2,(A[i][1]+A[i+1][1])/2);x.lineTo(A[A.length-1][0],A[A.length-1][1])};
 x.globalAlpha=o.al;put();x.lineWidth=c*1.0*w;x.strokeStyle=INK;x.stroke();x.lineWidth=c*.68*w;x.strokeStyle=C.n;x.stroke();x.lineCap='butt';x.setLineDash([c*.9,c*1.5]);x.lineDashOffset=-t*c*5;x.strokeStyle=C.d;x.stroke();x.setLineDash([]);
 const p=na(A,S,L),q=c*1.25*Math.sqrt(w);x.beginPath();x.moveTo(p[0]+p[2]*q*1.1,p[1]+p[3]*q*1.1);x.lineTo(p[0]-p[2]*q+p[3]*q*1.1,p[1]-p[3]*q-p[2]*q*1.1);x.lineTo(p[0]-p[2]*q-p[3]*q*1.1,p[1]-p[3]*q+p[2]*q*1.1);x.closePath();x.lineWidth=c*.45;x.strokeStyle=INK;x.stroke();x.fillStyle=C.c;x.fill();x.globalAlpha=1}
// розрізана: половинки розходяться від леза, краї закручуються, і обидві тануть
const c4=(g,o)=>g.c*(4+o.sh*1.6);
function rozpor(x,g,o,a,t){const c=g.c,C=g.col[o.s],A=o.A,S=dovzh(A),L=S[S.length-1],u=o.rt,e=1-(1-u)*(1-u),f=cl(((a.rz===undefined?(a.k+a.len)/2:a.rz)-a.k+.7)/(a.len-a.k+.7),.15,.85)*L,h=c*o.sh,al=1-u*u;if(L<c)return;
 const pol=(a0,b0,kr,zn)=>{const P=[];for(let i=0;i<=8;i++){const d=a0+(b0-a0)*i/8,p=na(A,S,d),r=Math.max(0,1-Math.abs(d-kr)/(c*3.4)),z=r*r*e*c*2.7*zn;P.push([p[0]+p[3]*z,p[1]-p[2]*z-r*e*c*1.1])}return P};
 const g1=f-e*(c*1.3+f*.3),g2=f+e*(c*1.3+(L-f)*.3);if(g1>c*.4){const P=pol(e*f*.35,g1,g1,1);x.globalAlpha=al;x.lineCap='butt';x.lineJoin='round';for(const[w,k]of[[h*1.7+c*.5,C.d],[h*1.7,C.c]]){x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)x.lineTo(P[i][0],P[i][1]);x.lineWidth=w;x.strokeStyle=k;x.stroke()}}
 if(L-g2>c*.6)strichka(x,g,pol(g2,L,g2,-1),o.s,{id:o.id,al,sh:o.sh*(1-.3*u),ch:1},t);x.globalAlpha=1}
const VY=[0,strichka,stezhka,motuz,bryli,polot];
function mal(x,g,B,S,dt,t){if(B0!==B){B0=B;Q=new Map}for(const o of Q.values())o.zh=0;const T=G.BT;
 for(const s of[0,1])for(const a of B.ar[s]||[]){if(a.hid||a.end)continue;let o=Q.get(s+'_'+a.id);if(a.nz&&a.drag)continue;if(!o){const z=a.zam&&Q.get(s+'_'+a.zam.id);o=z?{...z,id:a.id,A:[],kt:1}:{id:a.id,s,al:0,sh:.3,A:[],kt:0,t:0};if(z)Q.delete(s+'_'+a.zam.id);Q.set(s+'_'+a.id,o)}
  o.zh=1;o.a=a;o.nz=a.nz;o.go=a.go>.3||a.drag;const zv=a.zt!==undefined&&B.t-a.zt<.25;o.ph=(o.ph===undefined?t*(o.go?5.5:2):o.ph)+dt*(zv?-9:o.go?5.5:2);if(a.nz){const A=o.A,e=a.P[a.P.length-1];A.length=0;for(let i=0;i<=8;i++){const p=B.mitka(a,a.len*i/8);A.push([g.X(p[0],p[1]),g.Y(p[0],p[1])])}}else tochky(g,B,a,o.A)}
 for(const[id,o]of Q){const a=o.a;o.t+=dt;if(o.zh){const vt=a.nz?0:cl((a.st-T.sVT*.55)/(T.sVT*.45),0,1);o.al+=((1-.5*vt)-o.al)*Math.min(1,dt*14);o.ty=vt;const w=shyr(a.nz?1:a.w)*(1-.25*vt);if((a.dv||0)!==(o.dv||0)){o.dv=a.dv;o.fl=1;o.vs=(o.vs||0)+7}o.fl=(o.fl||0)*(1-Math.min(1,dt*6));o.vs=(o.vs||0)+((w-o.sh)*260-(o.vs||0)*17)*dt;o.sh+=o.vs*dt}
  else if(a&&a.why==='nozh'){o.rt=(o.rt||0)+dt/.45;if(o.rt>=1||o.A.length<2){Q.delete(id);continue}met(g,o.A,c4(g,o));x.save();rozpor(x,g,o,a,t);x.restore();continue}
  else{o.al-=dt*(!a||a.why==='vtoma'?4:9);o.sh*=1-Math.min(1,dt*4);if(o.al<=0){Q.delete(id);continue}}
  if(o.A.length<2||o.al<.02)continue;met(g,o.A,g.c*(1.6+o.sh*1.6));const tr=o.ty>0?o.ty*g.c*.16:0;let A=o.A;if(tr)A=A.map((p,i)=>[p[0]+Math.sin(t*38+i*2)*tr,p[1]+Math.cos(t*33+i*3)*tr]);
  x.save();(VY[G.STR_VYD||5])(x,o.nz?{...g,col:g.col.map(q=>({...q,c:'#fffaf0'}))}:g,A,o.s,{...o,al:cl(o.al,0,1)*(o.nz?.8:1)},t);x.restore()}
 // намір сусіда: стрілка сходить із його лінії ще до удару
 const U=G.Hra&&G.Hra.U,p=U&&U.pl;if(p&&B.ar[1]&&B.live&&!B.over&&p.a&&p.a[1]&&p.a[1].length>1){const k=cl(1-p.t/p.m,0,1),P=p.a[1].map(q=>[q[0],B.H-q[1]]),A=[],e=k*k*(3-2*k);if(!p._a){p._a=B.shliah(1,{},P)}const a=p._a,k0=a.k,L=k0+(a.len-k0)*(.18+.5*e);for(let i=0;i<=8;i++){const q=B.mitka(a,k0+(L-k0)*i/8);A.push([g.X(q[0],q[1]),g.Y(q[0],q[1])])}met(g,A,g.c*3);x.save();VY[G.STR_VYD||5](x,g,A,1,{id:3,al:.62*cl(k*4,0,1),sh:.62,go:0},t);x.restore()}
 const h=S.hand;if(h&&h.a&&h.dn&&h.al>.05&&!B.over){const[p,e]=h.a,dx=h.x-p[0],dy=h.y-p[1],l=hyp(dx,dy)||1,L=l+3.4*e,A=[];for(let i=0;i<=6;i++)A.push([g.X(p[0]+dx/l*L*i/6,p[1]+dy/l*L*i/6),g.Y(p[0]+dx/l*L*i/6,p[1]+dy/l*L*i/6)]);if(l>1&&h.v)pryc(x,g,B,h.v,[p[0]+dx/l*Math.min(L,h.L||L),p[1]+dy/l*Math.min(L,h.L||L)],t);else if(l>1){met(g,A,g.c*3);x.save();VY[G.STR_VYD||5](x,g,A,0,{id:5,al:.8*h.al,sh:.8,go:1},t);x.restore()}}
 x.globalAlpha=1}
// місце удару: коло для лучників і гармати, смуга для казарми. p від 0 до 1 наповнює знак, коли удар уже летить
function misce(x,g,s,k,a,b,u,w,r,t,p){const c=g.c,C=g.col[s];x.lineCap='round';x.fillStyle=C.c;const dx=u-a,dy=w-b,l=hyp(dx,dy)||1,X=dx/l,Y=dy/l,sm=(q,e)=>{const m=a+dx*q,n=b+dy*q;x.beginPath();x.moveTo(a-Y*r*e,b+X*r*e);x.lineTo(m-Y*r,n+X*r);x.lineTo(m+X*r*.9,n+Y*r*.9);x.lineTo(m+Y*r,n-X*r);x.lineTo(a+Y*r*e,b-X*r*e);x.closePath()},ko=q=>{x.beginPath();x.arc(u,w,r*q,0,TAU)},f=k==='koni'?q=>sm(q,p===undefined?.35:.8):ko;
 x.globalAlpha=.2;f(1);x.fill();if(p>0){x.globalAlpha=.34;f(Math.max(.06,p));x.fill()}
 x.globalAlpha=.95;x.setLineDash([c*1.1,c*.8]);x.lineDashOffset=-t*c*9;f(1);x.lineWidth=c*.62;x.strokeStyle=INK;x.stroke();x.lineWidth=c*.36;x.strokeStyle=C.n;x.stroke();x.setLineDash([]);x.globalAlpha=1}
const rad=(k,T)=>k==='hata'?T.strR:k==='zuby'?T.harR:T.klR;
const mk2=(g,a,b,u,w,r)=>g.mk4(Math.min(a,u)-r,Math.min(b,w)-r,Math.abs(u-a)+r*2,Math.abs(w-b)+r*2);
function duha(x,g,a,b,u,w){const c=g.c,h=Math.max(c*3,hyp(u-a,w-b)*.26);x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+u)/2,(b+w)/2-h,u,w);x.lineWidth=c*.8;x.strokeStyle=INK;x.stroke();x.lineWidth=c*.46;x.strokeStyle=g.col[0].n;x.stroke()}
// приціл від споруди до місця: і під пальцем, і в руки з підказки
function pryc(x,g,B,v,e,t,al){const c=g.c,T=G.BT,a=g.X(v.x,v.y),b=g.Y(v.x,v.y)-c*3.4,u=g.X(e[0],e[1]),w=g.Y(e[0],e[1]),l=hyp(u-a,w-b);if(l<c*3)return;const r=rad(v.k,T)*c;mk2(g,a,b,u,w,r+c*2);g.mk4(Math.min(a,u),Math.min(b,w)-Math.max(c*3,l*.26)*.6-c,Math.abs(u-a)+c,c*6+l*.2);x.save();misce(x,g,0,v.k,a,b,u,w,r,t);x.lineCap='round';duha(x,g,a,b,u,w-(v.k==='koni'?0:c*.5));x.restore()}
// скільки набралось: підкова під спорудою. Повна світиться, а моя ще й кличе палець угору
function zapas(x,g,B,S,dt,t){if(B.over||!B.nk)return;const c=g.c;for(const v of B.sela){if(v.o<0||v.o>1||v.hot===undefined)continue;const C=g.col[v.o],h=cl(v.hot||0,0,1),ok=h>=.999,r=c*3.5,a=g.X(v.x,v.y),b=g.Y(v.x,v.y)-c*.5,A=.24*Math.PI,E=.76*Math.PI,ra=v.rano>0?(v.rano-=dt,1+.16*Math.abs(Math.sin(t*16))):1,my=v.o===0;v.zo=ok?Math.min(1,(v.zo||0)+dt*3):0;
  g.mk4(a-r*1.3,b+r*.25,r*2.6,r*1.1);x.save();x.lineCap='round';const d=(q,w,k)=>{x.beginPath();x.ellipse(a,b,r*ra,r*.92*ra,0,E-(E-A)*q,E,false);x.lineWidth=c*w;x.strokeStyle=k;x.stroke()};d(1,1.25,INK);d(1,.8,'#fffaf0');if(h>.02)d(h,.8,ok?my?C.l:C.c:C.d);
  if(ok){const z=.5+.5*Math.sin(t*5);x.globalAlpha=.55*z;d(1,.45,'#fff');x.globalAlpha=1}
  if(ok&&my){const k=(t*1.1)%1,q=pop(v.zo);g.mk4(a-c*2.4,b-c*13.5,c*4.8,c*6.5);for(let i=0;i<2;i++){const y=b-c*(8+i*1.5+k*1.5),z=c*1.15*q,m=cl(i?1-k:k*3,0,1);x.globalAlpha=m;x.beginPath();x.moveTo(a-z,y+z*.75);x.lineTo(a,y);x.lineTo(a+z,y+z*.75);x.lineJoin='round';x.lineWidth=c*1.05;x.strokeStyle=INK;x.stroke();x.lineWidth=c*.6;x.strokeStyle=C.c;x.stroke()}}
  x.restore()}}
// поверх людей: запас споруд, намічені удари обох сторін і куди цілить палець
function zverhu(x,g,B,S,dt,t){zapas(x,g,B,S,dt,t);const T=G.BT,c=g.c;
 for(const o of B.pryk){if(B.over||!(o.zm>0)||!o.fix)continue;const k=1-o.zm/(o.zT||1),f=o.fix,r=(o.r||rad(o.k,T))*c;let a=g.X(o.v.x,o.v.y),b=g.Y(o.v.x,o.v.y)-c*2,u=g.X(f[0],f[1]),w=g.Y(f[0],f[1]);if(o.k==='koni'){a=g.X(f[0]-f[2]*2.5,f[1]-f[3]*2.5);b=g.Y(f[0]-f[2]*2.5,f[1]-f[3]*2.5);u=g.X(f[0]+f[2]*(o.D-2.5),f[1]+f[3]*(o.D-2.5));w=g.Y(f[0]+f[2]*(o.D-2.5),f[1]+f[3]*(o.D-2.5))}mk2(g,o.k==='koni'?a:u,o.k==='koni'?b:w,u,w,r+c*1.5);x.save();misce(x,g,o.s,o.k,a,b,u,w,r,t,k);x.restore()}
 const R=G.Ruch,v=R&&R.k==='dim'?R.v:null,e=v&&R.cel;if(e&&!B.over)pryc(x,g,B,v,e,t)}
// підпис до руки: лише там, де самої руки мало. Стоїть на своїй землі, над замком, поверх усього
let PT={s:'',al:0};function pidpys(x,g,B,S,dt){const h=S.hand,on=h&&h.txt&&!B.over;if(on)PT.s=h.txt;PT.al=cl(PT.al+(on?dt*7:-dt*4),0,1);if(PT.al<.03||!PT.s)return;const z=cl(Math.min(g.W,g.H)*.05,17,28);x.save();x.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';const w=x.measureText(PT.s).width+z*1.7,H=z*2.1,t=B.z[0],a=cl(g.X(t.x,t.y),w/2+6,g.W-w/2-6),b=g.Y(t.x,t.y)-g.c*13.5;g.mk4(a-w/2-3,b-H/2-3,w+6,H+9);x.globalAlpha=PT.al;const r=(dy,c)=>{x.beginPath();x.roundRect(a-w/2,b-H/2+dy,w,H,H*.42);x.fillStyle=c;x.fill()};r(z*.18,'#d8c39b');r(0,'#fffaf0');x.fillStyle=INK;x.textAlign='center';x.textBaseline='middle';x.fillText(PT.s,a,b+z*.05);x.restore()}
G.StrVyd={mal,zverhu,pidpys,get Q(){return Q}}})(typeof globalThis!=='undefined'?globalThis:window);

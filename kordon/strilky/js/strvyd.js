// Вигляд стрілок: лежать на землі під людьми, з тієї самої тканини, що стрічка під замком. Правил не чіпає.
// VYD 1 стрічка, 2 протоптана стежка з прапорцем, 3 мотузка кордону. Кличе vyd.js: mal() під людьми, zverhu() поверх них
(function(G){
'use strict';
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,INK='#33233f';
let Q=new Map,B0=null;const shyr=w=>w<1?.8*w:.8+(w-1)*.42;
const pop=k=>k>=1?1:1-Math.pow(1-k,3)*Math.cos(k*7);
// точки видимої частини на екрані: від лінії до вістря
function tochky(g,B,a,A){const z=B.z[1-a.s];let L=a.len;/* під мурами стрілка спиняється, на дах не лізе */for(let i=0;i<14&&L>a.k+.6;i++){const p=B.mitka(a,L);if(hyp(p[0]-z.x,(p[1]-z.y-.6)*1.25)>=6.6)break;L-=.7}const n=Math.max(3,Math.min(16,Math.ceil((L-a.k)/.95)+1)),k0=Math.max(0,a.k-.7);A.length=0;const f=B.mitka(a,a.k),ox=a.x-f[0],oy=a.y-f[1];for(let i=0;i<=n;i++){const u=i/n,p=B.mitka(a,k0+(L-k0)*u),q=(1-u)*(1-u);A.push([g.X(p[0]+ox*q,p[1]+oy*q),g.Y(p[0]+ox*q,p[1]+oy*q)])}return A}
function met(g,A,m){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of A){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}g.mk4(a-m,b-m,c-a+m*2,d-b+m*2)}
// відріз ламаної від початку завдовжки до L-head, далі вістря
function norm(A){const N=[];for(let i=0;i<A.length;i++){const a=A[Math.max(0,i-1)],b=A[Math.min(A.length-1,i+1)],l=hyp(b[0]-a[0],b[1]-a[1])||1;N.push([-(b[1]-a[1])/l,(b[0]-a[0])/l])}return N}
function dovzh(A){const S=[0];for(let i=1;i<A.length;i++)S.push(S[i-1]+hyp(A[i][0]-A[i-1][0],A[i][1]-A[i-1][1]));return S}
const na=(A,S,d)=>{let i=1;while(i<A.length-1&&S[i]<d)i++;const k=(d-S[i-1])/((S[i]-S[i-1])||1),a=A[i-1],b=A[i];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,(b[0]-a[0])/((S[i]-S[i-1])||1),(b[1]-a[1])/((S[i]-S[i-1])||1)]};
// фігура стрічки: хвіст ластівкою, тіло, вістря. dx,dy зсув (тінь), e наскільки товща (край)
function figura(x,A,S,h,hd,dx,dy,e,hv){const L=S[S.length-1],b=Math.max(L*.22,L-hd),n=Math.max(3,Math.min(12,Math.round(b/(h*.9+2)))),U=[],D=[];for(let i=0;i<=n;i++){const d=b*i/n,p=na(A,S,d),q=h*(.62+.38*Math.min(1,i/n*1.6))+e,w=hv?Math.sin(d*hv[1]-hv[0])*hv[2]*Math.min(1,i/2)*(1-i/n*.6):0;U.push([p[0]+p[3]*(q)+p[3]*w+dx,p[1]-p[2]*(q)-p[2]*w+dy]);D.push([p[0]-p[3]*q+p[3]*w+dx,p[1]+p[2]*q-p[2]*w+dy])}
 const t=na(A,S,L),s=na(A,S,b),z=na(A,S,Math.min(b*.5,h*.8)),H=h*1.95+e*1.3,f=e*1.5;x.beginPath();x.moveTo(U[0][0]-0,U[0][1]);for(let i=1;i<=n;i++)x.lineTo(U[i][0],U[i][1]);x.lineTo(s[0]+s[3]*H-t[2]*h*.35-t[2]*e+dx,s[1]-s[2]*H-t[3]*h*.35-t[3]*e+dy);x.lineTo(t[0]+t[2]*f+dx,t[1]+t[3]*f+dy);x.lineTo(s[0]-s[3]*H-t[2]*h*.35-t[2]*e+dx,s[1]+s[2]*H-t[3]*h*.35-t[3]*e+dy);for(let i=n;i>=0;i--)x.lineTo(D[i][0],D[i][1]);x.lineTo(z[0]+dx,z[1]+dy);x.closePath()}
function strichka(x,g,A,s,o,t){const c=g.c,C=g.col[s],S=dovzh(A),L=S[S.length-1];if(L<c*.6)return;const h=c*o.sh,hd=Math.min(L*.75,h*2.5),hv=[t*7+o.id,.9/c,c*.13];x.lineJoin='round';
 x.globalAlpha=o.al;figura(x,A,S,h,hd,c*.22,c*.36,c*.1,hv);x.fillStyle='rgba(30,28,60,.30)';x.fill();
 figura(x,A,S,h,hd,0,0,0,hv);x.lineWidth=c*.5;x.strokeStyle=C.d;x.stroke();x.fillStyle=C.c;x.fill();
 if(o.ch)return void(x.globalAlpha=1);
 // шеврони біжать уперед: туди йдуть люди
 const st=c*2.1,b=L-hd*.72,v=c*(o.go?5.5:2);x.lineCap='round';x.lineWidth=c*.3;x.strokeStyle=C.l;for(let d=(t*v)%st+c*.4;d<b;d+=st){const p=na(A,S,d),q=h*.46*(.62+.38*Math.min(1,d/b*1.6)),f=q*.8;x.globalAlpha=o.al*.95*cl(Math.min(d/(c*1.5),(b-d)/(c*1.2)),0,1);x.beginPath();x.moveTo(p[0]+p[3]*q-p[2]*f,p[1]-p[2]*q-p[3]*f);x.lineTo(p[0]+p[2]*f*.4,p[1]+p[3]*f*.4);x.lineTo(p[0]-p[3]*q-p[2]*f,p[1]+p[2]*q-p[3]*f);x.stroke()}x.globalAlpha=1}
// та сама стрічка, а замість шевронів ідуть брилі: скільки їх поруч, стільки туди й людей
function bryli(x,g,A,s,o,t){strichka(x,g,A,s,{...o,ch:1},t);const c=g.c,S=dovzh(A),L=S[S.length-1];if(L<c*.6)return;const h=c*o.sh,hd=Math.min(L*.75,h*2.5),b=L-hd*.45,n=Math.max(1,Math.round((o.sh-.8)/.42+1)),st=c*2.2,v=c*(o.go?5.5:2);for(let j=0;j<n;j++)for(let d=(t*v+j*st*.5)%st;d<b;d+=st){const p=na(A,S,d),q=n>1?(j/(n-1)-.5)*h*1.15:0,al=cl(Math.min(d/(c*1.2),(b-d)/(c*1.2)),0,1)*o.al;if(al>.02)g.putk('hat'+s,p[0]+p[3]*q,p[1]-p[2]*q+c*.35-Math.abs(Math.sin(t*9+d))*c*.12,.72,.72,al)}}
// шви по краях, складки тканини, сліди
function polot(x,g,A,s,o,t){strichka(x,g,A,s,{...o,ch:2},t);const c=g.c,C=g.col[s],S=dovzh(A),L=S[S.length-1];if(L<c*.6)return;const h=c*o.sh,hd=Math.min(L*.75,h*2.5),b=L-hd*.55,v=c*(o.go?5.5:2),st=c*1.15,n=Math.max(1,Math.round((o.sh-.8)/.42+1));let i=Math.floor(t*v/st);x.fillStyle=C.d;for(let d=b-((b-t*v)%st+st)%st;d>0;d-=st){}
 for(let d=(t*v)%st,k=-i;d<b;d+=st,k++){const p=na(A,S,d),q=((k%2+2)%2?1:-1)*h*.36*(.62+.38*Math.min(1,d/b*1.6));x.globalAlpha=o.al*.75*cl(Math.min(d/c,(b-d)/c),0,1);x.beginPath();x.ellipse(p[0]+p[3]*q,p[1]-p[2]*q,c*.36,c*.2,Math.atan2(p[3],p[2]),0,TAU);x.fill()}x.globalAlpha=1}
function stezhka(x,g,A,s,o,t){const c=g.c,C=g.col[s],S=dovzh(A),L=S[S.length-1];if(L<c*.6)return;const h=c*o.sh*1.1;x.lineCap=x.lineJoin='round';const put=()=>{x.beginPath();x.moveTo(A[0][0],A[0][1]);for(let i=1;i<A.length-1;i++)x.quadraticCurveTo(A[i][0],A[i][1],(A[i][0]+A[i+1][0])/2,(A[i][1]+A[i+1][1])/2);x.lineTo(A[A.length-1][0],A[A.length-1][1])};
 x.globalAlpha=o.al*.55;put();x.lineWidth=h*2+c*.35;x.strokeStyle='#8f7350';x.stroke();x.globalAlpha=o.al*.9;put();x.lineWidth=h*2;x.strokeStyle='#cbb08a';x.stroke();
 x.fillStyle=INK;const st=c*1.05;let i=Math.floor(t*4);for(let d=(t*4%1)*st;d<L-c;d+=st,i++){const p=na(A,S,d),q=(i%2?1:-1)*h*.42;x.globalAlpha=o.al*.5*Math.min(1,d/c);x.beginPath();x.ellipse(p[0]+p[3]*q,p[1]-p[2]*q,c*.34,c*.19,Math.atan2(p[3],p[2]),0,TAU);x.fill()}
 x.globalAlpha=o.al;const e=A[A.length-1];g.putk('fl'+s,e[0],e[1],1.25,1.25,o.al);x.globalAlpha=1}
function motuz(x,g,A,s,o,t){const c=g.c,C=g.col[s],E=g.col[1-s],S=dovzh(A),L=S[S.length-1];if(L<c*.6)return;x.lineCap='round';x.lineJoin='round';const w=o.sh/.8,put=()=>{x.beginPath();x.moveTo(A[0][0],A[0][1]);for(let i=1;i<A.length-1;i++)x.quadraticCurveTo(A[i][0],A[i][1],(A[i][0]+A[i+1][0])/2,(A[i][1]+A[i+1][1])/2);x.lineTo(A[A.length-1][0],A[A.length-1][1])};
 x.globalAlpha=o.al;put();x.lineWidth=c*1.0*w;x.strokeStyle=INK;x.stroke();x.lineWidth=c*.68*w;x.strokeStyle=C.n;x.stroke();x.lineCap='butt';x.setLineDash([c*.9,c*1.5]);x.lineDashOffset=-t*c*5;x.strokeStyle=C.d;x.stroke();x.setLineDash([]);
 const p=na(A,S,L),q=c*1.25*Math.sqrt(w);x.beginPath();x.moveTo(p[0]+p[2]*q*1.1,p[1]+p[3]*q*1.1);x.lineTo(p[0]-p[2]*q+p[3]*q*1.1,p[1]-p[3]*q-p[2]*q*1.1);x.lineTo(p[0]-p[2]*q-p[3]*q*1.1,p[1]-p[3]*q+p[2]*q*1.1);x.closePath();x.lineWidth=c*.45;x.strokeStyle=INK;x.stroke();x.fillStyle=C.c;x.fill();x.globalAlpha=1}
const VY=[0,strichka,stezhka,motuz,bryli,polot];
function mal(x,g,B,S,dt,t){if(B0!==B){B0=B;Q=new Map}for(const o of Q.values())o.zh=0;const T=G.BT;
 for(const s of[0,1])for(const a of B.ar[s]||[]){if(a.hid||a.end)continue;let o=Q.get(a.id);if(a.nz&&a.drag)continue;if(!o){const z=a.zam&&Q.get(a.zam.id);o=z?{...z,id:a.id,A:[],kt:1}:{id:a.id,s,al:0,sh:.3,A:[],kt:0,t:0};if(z)Q.delete(a.zam.id);Q.set(a.id,o)}
  o.zh=1;o.a=a;o.nz=a.nz;o.go=a.go>.3||a.drag;if(a.nz){const A=o.A,e=a.P[a.P.length-1];A.length=0;for(let i=0;i<=8;i++){const p=B.mitka(a,a.len*i/8);A.push([g.X(p[0],p[1]),g.Y(p[0],p[1])])}}else tochky(g,B,a,o.A)}
 for(const[id,o]of Q){const a=o.a;o.t+=dt;if(o.zh){const vt=a.nz?0:cl((a.st-T.sVT*.55)/(T.sVT*.45),0,1);o.al+=((1-.5*vt)-o.al)*Math.min(1,dt*14);o.ty=vt;const w=shyr(a.nz?1:a.w)*(1-.25*vt);o.vs=(o.vs||0)+((w-o.sh)*260-(o.vs||0)*17)*dt;o.sh+=o.vs*dt}
  else{o.al-=dt*(a&&a.why==='vtoma'?3:5);o.sh*=1-Math.min(1,dt*4);if(o.al<=0){Q.delete(id);continue}}
  if(o.A.length<2||o.al<.02)continue;met(g,o.A,g.c*3.2);const tr=o.ty>0?o.ty*g.c*.16:0;let A=o.A;if(tr)A=A.map((p,i)=>[p[0]+Math.sin(t*38+i*2)*tr,p[1]+Math.cos(t*33+i*3)*tr]);
  x.save();(VY[G.STR_VYD||5])(x,g,A,o.s,{...o,al:cl(o.al,0,1)*(o.nz?.8:1)},t);x.restore()}
 // намір сусіда: стрілка сходить із його лінії ще до удару
 const U=G.Hra&&G.Hra.U,p=U&&U.pl;if(p&&B.ar[1]&&B.live&&!B.over&&p.a&&p.a[1]&&p.a[1].length>1){const k=cl(1-p.t/p.m,0,1),P=p.a[1].map(q=>[q[0],B.H-q[1]]),A=[],e=k*k*(3-2*k);if(!p._a){p._a=B.shliah(1,{},P)}const a=p._a,k0=a.k,L=k0+(a.len-k0)*(.18+.5*e);for(let i=0;i<=8;i++){const q=B.mitka(a,k0+(L-k0)*i/8);A.push([g.X(q[0],q[1]),g.Y(q[0],q[1])])}met(g,A,g.c*3);x.save();VY[G.STR_VYD||5](x,g,A,1,{id:3,al:.62*cl(k*4,0,1),sh:.62,go:0},t);x.restore()}
 x.globalAlpha=1}
// поверх людей: куди цілить споруда
function zverhu(x,g,B,S,dt,t){
 // торкнувся споруди зарано: кільце довкола неї показує, скільки вже набралось
 for(const v of B.sela)if(v.rano>0){v.rano-=dt;const c=g.c,a=g.X(v.x,v.y),b=g.Y(v.x,v.y)-c*1.6,r=c*3.9,al=cl(v.rano*4,0,1),h=v.o===0?v.hot||0:0;g.mk4(a-r-c,b-r-c,r*2+c*2,r*2+c*2);x.save();x.globalAlpha=al;x.lineCap='round';x.beginPath();x.arc(a,b,r,0,TAU);x.lineWidth=c*1.05;x.strokeStyle='rgba(255,250,240,.92)';x.stroke();x.beginPath();x.arc(a,b,r,-Math.PI/2,-Math.PI/2+TAU*Math.max(.03,h));x.lineWidth=c*.66;x.strokeStyle=g.col[0].d;x.stroke();x.restore()}
const R=G.Ruch,v=R&&R.k==='dim'?R.v:null,e=v&&R.cel;if(!e||B.over)return;const c=g.c,C=g.col[0],T=G.BT,a=g.X(v.x,v.y),b=g.Y(v.x,v.y)-c*3.4,u=g.X(e[0],e[1]),w=g.Y(e[0],e[1]),l=hyp(u-a,w-b);if(l<c*3)return;const r=(v.k==='hata'?T.strR:v.k==='zuby'?T.harR:T.klR)*c;
 g.mk4(Math.min(a,u-r)-c*2,Math.min(b,w-r)-c*9,Math.abs(u-a)+r*2+c*4,Math.abs(w-b)+r*2+c*12);x.save();x.lineCap='round';
 if(v.k==='koni'){// клин біжить уздовж: широка смуга від споруди крізь точку
  const dx=(u-a)/l,dy=(w-b)/l;x.globalAlpha=.24;x.fillStyle=C.c;x.beginPath();x.moveTo(a-dy*r*.35,b+dx*r*.35);x.lineTo(u-dy*r,w+dx*r);x.lineTo(u+dx*r*.9,w+dy*r*.9);x.lineTo(u+dy*r,w-dx*r);x.lineTo(a+dy*r*.35,b-dx*r*.35);x.closePath();x.fill();x.globalAlpha=.95;x.setLineDash([c*1.1,c*.8]);x.lineDashOffset=-t*c*9;x.beginPath();x.moveTo(u-dy*r,w+dx*r);x.lineTo(u+dx*r*.9,w+dy*r*.9);x.lineTo(u+dy*r,w-dx*r)}
 else{x.globalAlpha=.2;x.fillStyle=C.c;x.beginPath();x.arc(u,w,r,0,TAU);x.fill();x.globalAlpha=.95;x.setLineDash([c*1.1,c*.8]);x.lineDashOffset=-t*c*9;x.beginPath();x.arc(u,w,r,0,TAU)}
 x.lineWidth=c*.62;x.strokeStyle=INK;x.stroke();x.lineWidth=c*.36;x.strokeStyle=C.n;x.stroke();
 const h=Math.max(c*3,l*.26);x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+u)/2,(b+w)/2-h,u,w-(v.k==='koni'?0:c*.5));x.lineWidth=c*.8;x.strokeStyle=INK;x.stroke();x.lineWidth=c*.46;x.strokeStyle=C.n;x.stroke();x.restore()}
G.StrVyd={mal,zverhu,get Q(){return Q}}})(typeof globalThis!=='undefined'?globalThis:window);

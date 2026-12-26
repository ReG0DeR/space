// Мапа «Кордону», вигляд і палець. Твоє літо розтікається по їхній зимі; по краю та сама жива лінія, що в бою.
// Світ, сила й збереження в mapa-dani.js (G.MD). Кнопки, літери й перехід колом бере в меню (Meniu.kit). Опис стику: ZVIAZOK.md
(function(G){
'use strict';
const D=G.MD,V=G.Vyd,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,hyp=Math.hypot,ez=k=>k*k*(3-2*k);
const mk=(w,h)=>{const c=G.mkCanvas?G.mkCanvas(w,h):document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};

// ---- кольори й картинки: усе, що міняє візуал, лежить тут ----
const C={INK:'#33233f',me:'#f7c52d',mel:'#fff0ae',he:'#d8402c',shs:'rgba(46,60,52,.24)'};
const LITO={g:'g_lito',b:'#97b950',wat:['#5fb3d9','#8fd0ea','#d9c08e'],dirt:'217,185,138',tr:['jas','dus','dvs','jbs'],ku:'kus',ka:'kas',h:'horas',odd:['op','hay'],z:'s'};
// край: земля, вода, дерева, колір ребра, де він торкається мого літа
const KR={zyma:{g:'g_zyma',b:'#e6ecf7',wat:['#b4d3ec','#dcebf8','#c3d0e8'],dirt:'196,205,226',tr:['jaw','duw','dvw','jbw'],ku:'kuw',ka:'kaw',h:'horaw',odd:['sn','jaw'],z:'w',e:['#ffffff','#a9bce0','#8197c9']},
 osin:{g:'g_osin',b:'#ab7352',wat:['#5a9fbd','#86c1d2','#8a5f45'],dirt:'150,100,70',tr:['jas','do','dp','dq'],ku:'kas',ka:'kas',h:'horas',odd:['hay','hay'],z:'n',e:['#e8c39a','#8a4f38','#5f3529']},
 speka:{g:'g_speka',b:'#e2bd78',wat:['#4fb5bd','#8adad3','#f1d9a4'],dirt:'184,132,78',tr:['kt','pa','kas','pa'],ku:'kas',ka:'kas',h:'horao',odd:['kt','kas'],z:'n',e:['#fbe7b8','#c98f54','#9a6638']},
 tuman:{g:'g_tuman',b:'#738d72',wat:['#4f7f86','#7ba9a6','#566b50'],dirt:'92,96,74',tr:['jt','vb','vb','jt'],ku:'oc',ka:'kas',h:'horas',odd:['oc','oc'],z:'n',e:['#b9cfae','#55705c','#3c5347']}};
KR.lid=KR.zyma;// замерзле озеро посеред зими
const CU=.60;// клітинок в одиниці малюнка
const ART={me:i=>'m'+i,foe:s=>'v'+(s.kr?4:s.v)+(KR[s.mis]||KR.zyma).z,took:s=>'v'+(s.kr?4:s.v)+'s'};
let cv,x,img,imb=null,K=null,W=0,H=0,u=1,d=1,land=false;const tile={};
const at=n=>(G.MATLAS||{})[n];
// картинка опорою в a,b; e точок на одиницю малюнка
const spr=(q,n,a,b,e)=>{if(n[1]==='_'&&G.Dyva){G.Dyva.stand(q,n,a,b,e);return}const m=at(n);if(!m||!img)return;const k=e/m[6];q.drawImage(img,m[0],m[1],m[2],m[3],a-m[4]*k,b-m[5]*k,m[2]*k,m[3]*k)};

// ---- камера ----
const cam={x:0,y:0,c:26,vx:0,vy:0,to:null};const X=a=>(a-cam.x)*cam.c+W/2,Y=b=>(b-cam.y)*cam.c+H/2,bx=p=>(p-W/2)/cam.c+cam.x,by=q=>(q-H/2)/cam.c+cam.y;
const cN=()=>land?cl(H/24,26,44):cl(W/15,22,36),cF=()=>cN()*.46,cMin=()=>cN()*.4,cMax=()=>cN()*1.9;
const fly=(a,b,c,t=.6)=>{cam.to={x0:cam.x,y0:cam.y,c0:cam.c,x:a,y:b,c:cl(c||cam.c,cMin(),cMax()),t:0,T:t};cam.vx=cam.vy=0};

// ---- земля числом: сітка довкола мого ----
const GS=.5;let g=null,gst=-1;
function grid(){let x0=0,y0=0,x1=0,y1=0;for(const id of D.S.took){const s=D.get(id);x0=Math.min(x0,s.x);y0=Math.min(y0,s.y);x1=Math.max(x1,s.x);y1=Math.max(y1,s.y)}x0=Math.floor(x0-12);y0=Math.floor(y0-12);const w=Math.ceil((x1+12-x0)/GS)+1,h=Math.ceil((y1+12-y0)/GS)+1,n=w*h;
 const f=new Float32Array(n),L=D.inBox(x0-12,y0-12,x0+w*GS+12,y0+h*GS+12).map(s=>({id:s.id,x:s.x,y:s.y,o:D.own(s),l:D.lord(s).id})),B=8,ids=new Array(n);
 for(let j=0;j<h;j+=B)for(let i=0;i<w;i+=B){const cx=x0+(i+B/2)*GS,cy=y0+(j+B/2)*GS,Q=L.filter(s=>Math.abs(s.x-cx)<14&&Math.abs(s.y-cy)<13);for(let b=j;b<Math.min(h,j+B);b++)for(let a=i;a<Math.min(w,i+B);a++){const r=D.land(x0+a*GS,y0+b*GS,Q);f[b*w+a]=r[0];ids[b*w+a]=r[1]}}
 return{x0,y0,w,h,f,ids}}
const val=(q,F,a,b)=>{a=cl((a-q.x0)/GS,0,q.w-1.001);b=cl((b-q.y0)/GS,0,q.h-1.001);const i=a|0,j=b|0,s=a-i,t=b-j,k=j*q.w+i;return(F[k]*(1-s)+F[k+1]*s)*(1-t)+(F[k+q.w]*(1-s)+F[k+q.w+1]*s)*t};
// обриси рівня нуль, замкнені, моя земля завжди праворуч по ходу
function trace(q,f){const w=q.w,h=q.h,nx=new Map(),P=e=>{const v=e&1,i=e>>1,a=i%w,b=i/w|0,j=v?i+w:i+1,k=f[i]/(f[i]-f[j]);return v?[a,b+k]:[a+k,b]};
 for(let b=0;b<h-1;b++)for(let a=0,i=b*w;a<w-1;a++,i++){const A=f[i]>0,B=f[i+1]>0,E=f[i+w+1]>0,F=f[i+w]>0;if(A===B&&B===E&&E===F)continue;const t=i*2,r=(i+1)*2+1,o=(i+w)*2,l=i*2+1,ed=[[t,A,B],[r,B,E],[o,E,F],[l,F,A]],inn=[],out=[];for(const[e,p,z]of ed)if(p!==z)(p?out:inn).push(e);// обхід за стрілкою: з моєї в чужу і назад
   if(inn.length===1)nx.set(out[0],inn[0]);else{const c=f[i]+f[i+1]+f[i+w]+f[i+w+1]>0;/*сідло*/if(A){c?(nx.set(t,r),nx.set(o,l)):(nx.set(t,l),nx.set(o,r))}else{c?(nx.set(r,o),nx.set(l,t)):(nx.set(r,t),nx.set(l,o))}}}
 const R=[];while(nx.size){const e0=nx.keys().next().value,p=[];let e=e0;while(nx.has(e)){const z=nx.get(e);nx.delete(e);p.push(P(e));e=z}if(p.length>7)R.push(p)}
 return R.map(p=>{let a=p;for(let k=0;k<3;k++)a=a.map((c,i)=>{const l=a[(i+a.length-1)%a.length],r=a[(i+1)%a.length];return[(l[0]+2*c[0]+r[0])/4,(l[1]+2*c[1]+r[1])/4]});
  // рівні кроки, щоб люди стояли однаково
  let len=0;const s=[0];for(let i=0;i<a.length;i++){const b=a[(i+1)%a.length];len+=hyp(b[0]-a[i][0],b[1]-a[i][1])*GS;s.push(len)}const n=Math.max(12,Math.round(len/.42)),o={n,len,x:new Float32Array(n),y:new Float32Array(n),nx:new Float32Array(n),ny:new Float32Array(n)};let j=0;for(let i=0;i<n;i++){const t=i/n*len;while(s[j+1]<t)j++;const k=(t-s[j])/((s[j+1]-s[j])||1),c=a[j],b=a[(j+1)%a.length];o.x[i]=q.x0+lerp(c[0],b[0],k)*GS;o.y[i]=q.y0+lerp(c[1],b[1],k)*GS}
  for(let i=0;i<n;i++){const l=(i+n-1)%n,r=(i+1)%n,dx=o.x[r]-o.x[l],dy=o.y[r]-o.y[l],e=hyp(dx,dy)||1;o.nx[i]=-dy/e;o.ny[i]=dx/e}// n дивиться в мій бік
  const m=n>>2;if(val(q,f,o.x[m]+o.nx[m]*.6,o.y[m]+o.ny[m]*.6)<val(q,f,o.x[m]-o.nx[m]*.6,o.y[m]-o.ny[m]*.6))for(let i=0;i<n;i++){o.nx[i]*=-1;o.ny[i]*=-1}o.k=new Array(n);o.ks=new Set();for(let i=0;i<n;i++){const k=i%4?o.k[i-1]:D.krai(o.x[i]-o.nx[i],o.y[i]-o.ny[i]);o.k[i]=k;o.ks.add(k)}return o})}
const smax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25};
// що зараз ворушить лінію: язик до вибраного, хвиля перемоги, укуси
const mv={sel:null,k:0,kv:0,wave:null,bite:new Map()};let lines=[],dirty=true,Fn=null;
function rebuild(){g=grid();gst=D.stamp;dirty=true;const L=trace(g,g.f),m=new Map();for(const o of L)for(let i=0;i<o.n;i++){const a=o.x[i]-o.nx[i]*.9,b=o.y[i]-o.ny[i]*.9,id=g.ids[cl(Math.round((b-g.y0)/GS),0,g.h-1)*g.w+cl(Math.round((a-g.x0)/GS),0,g.w-1)];if(!id)continue;const s=D.get(id),q=hyp(s.x-o.x[i],s.y-o.y[i]);let e=m.get(id);if(!e)m.set(id,e={n:0,q:1e9});e.n++;if(q<e.q){e.q=q;e.x=o.x[i];e.y=o.y[i]}}
 for(const[id,e]of m)if(e.n<4)m.delete(id);D.setEdge(m);for(const c of ch.values())c.m=null}
function shape(){if(!dirty)return;dirty=false;const f=Fn&&Fn.length===g.f.length?Fn:(Fn=new Float32Array(g.f.length));f.set(g.f);const each=(cx,cy,r,fn)=>{const i0=cl(Math.floor((cx-r-g.x0)/GS),0,g.w-1),i1=cl(Math.ceil((cx+r-g.x0)/GS),0,g.w-1),j0=cl(Math.floor((cy-r-g.y0)/GS),0,g.h-1),j1=cl(Math.ceil((cy+r-g.y0)/GS),0,g.h-1);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*g.w+i;f[k]=fn(f[k],g.x0+i*GS,g.y0+j*GS)}};
 const w=mv.wave;if(w)for(let j=0;j<g.h;j++)for(let i=0;i<g.w;i++){const k=j*g.w+i,a=g.x0+i*GS,b=g.y0+j*GS,o=w.f0(a,b);f[k]=Math.min(f[k],smax(o,w.r-hyp(a-w.x,b-w.y),1.4))}
 for(const[id,k]of mv.bite){const e=D.edge.get(id);if(!e||k<.02)continue;const s=D.get(id),l=hyp(s.x-e.x,s.y-e.y)||1,r=1.35*k,a0=e.x+(s.x-e.x)/l*.5,b0=e.y+(s.y-e.y)/l*.5;each(a0,b0,4,(v,a,b)=>-smax(-v,r-hyp(a-a0,b-b0),1.2))}
 const s=mv.sel&&D.edge.get(mv.sel);if(s&&mv.k>.02){const t=D.get(mv.sel),l=hyp(t.x-s.x,t.y-s.y)||1,L=Math.max(.6,Math.min(l-2.7,2.7))*mv.k,ux=(t.x-s.x)/l,uy=(t.y-s.y)/l;each(s.x+ux*L/2,s.y+uy*L/2,6,(v,a,b)=>{const q=cl((a-s.x)*ux+(b-s.y)*uy,-1,L);return smax(v,1.05*Math.min(1,mv.k*1.4)-hyp(a-s.x-ux*q,b-s.y-uy*q),1.5)})}
 lines=trace(g,f)}

// ---- земля картинкою: шматки 8 на 8 клітинок, кожен у літі й у зимі, малюються раз ----
const CH=6,ch=new Map();let CAP=70;
const river=(a,b)=>{let v=D.vn(a*.052+3,b*.052+9,50)-.5+(D.vn(a*.19,b*.19,51)-.5)*.13;return v};
const nearest=(a,b,L)=>{let s=null,q=1e9,q2=1e9,l=null;for(const o of L){const t=hyp(o.x-a,o.y-b),e=D.lord(o).id;if(t<q){if(l!==e)q2=q;q=t;s=o;l=e}else if(t<q2&&e!==l)q2=t}return[s,q,q2]};
// ріка обтікає замки й гори
const riv=(a,b,L)=>{let v=river(a,b);for(const o of L){const r=o.hole?4.2:3.5,t=hyp((o.x-a)*.92,o.y-b);if(t<r){const c=river(o.x,o.y)>=0?1:-1;v+=c*.16*(1-t/r)*(1-t/r)*2.2}}return v};
const RW=.021;
function objs(ix,iy){// дерева, кущі, каміння: від місця, тож шматки сходяться без швів. t: котре з дерев краю
 const R=[],x0=ix*CH,y0=iy*CH,st=.88,L=D.inBox(x0-12,y0-12,x0+CH+12,y0+CH+12);for(let j=Math.floor((y0-1)/st);j<=Math.ceil((y0+CH+3)/st);j++)for(let i=Math.floor((x0-1.8)/st);i<=Math.ceil((x0+CH+1.5)/st);i++){const a=(i+D.h2(i,j,60)*.9)*st,b=(j+D.h2(i,j,61)*.9)*st,[s,q,q2]=nearest(a,b,L);if(q<(s.hole?3.3:2.75)||q2-q<1.3||G.Dyva&&!G.Dyva.vilno(a,b))continue;const v=Math.abs(riv(a,b,L));if(v<RW*1.6)continue;const e=D.h2(i,j,62),k=D.vn(a*.17+5,b*.17,63),w=D.h2(i,j,64),z=.85+D.h2(i,j,65)*.35;
   if(k>.55&&e<.86){const p=D.vn(a*.09,b*.09,66)>.5;R.push({a,b,k:'t',t:p?w<.8?0:1:w<.45?1:w<.85?2:3,s:z})}else if(e<.05)R.push({a,b,k:'t',t:w*4|0,s:z});else if(e<.09)R.push({a,b,k:'ku',s:z});else if(e<.115)R.push({a,b,k:'ka',s:z*.9});else if(e<.121)R.push({a,b,k:'o',t:w<.5?0:1,s:z})}
 for(const s of L)if(s.hole==='hora')R.push({a:s.x,b:s.y+.7,k:'h',s:1});R.L=L;return R.sort((p,q)=>p.b-q.b)}
const TW=6.2;// скільки клітинок у плитці землі
function fill(q,t,x0,y0,k){const i=tile[t.g];if(!i){q.fillStyle=t.b;q.fillRect(x0-1,y0-1,CH+2,CH+2);return}for(let b=Math.floor((y0-.1)/TW);b*TW<y0+CH+.2;b++)for(let a=Math.floor((x0-.1)/TW);a*TW<x0+CH+.2;a++)q.drawImage(i,a*TW,b*TW,TW+.02,TW+.02)}
function bake(ix,iy,w,c0){const px=Math.ceil(CH*c0*d),c=mk(px+2,px+2),q=c.getContext('2d'),k=px/CH,x0=ix*CH,y0=iy*CH;q.setTransform(k,0,0,k,-x0*k,-y0*k);const O=objs(ix,iy),L=O.L,T=(a,b)=>w?KR[D.krai(a,b)]:LITO;
 // які краї сходяться в цьому шматку; де їх кілька, другий лягає м'якими плямами поверх першого
 const S=new Map(),st=1;if(w)for(let b=-3;b<=CH+3;b+=st)for(let a=-3;a<=CH+3;a+=st){const t=T(x0+a,y0+b);let l=S.get(t);if(!l)S.set(t,l=[]);l.push([x0+a,y0+b])}else S.set(LITO,[]);
 const ord=[LITO,...D.KRAI.map(k=>KR[k])],A=[...S].sort((a,b)=>ord.indexOf(a[0])-ord.indexOf(b[0]));/*завжди той самий порядок, інакше на стику шматків шов*/fill(q,A[0][0],x0,y0,k);water(q,x0,y0,L,A[0][0]);for(let i=1;i<A.length;i++){const m=mk(px+2,px+2),z=m.getContext('2d');z.setTransform(k,0,0,k,-x0*k,-y0*k);for(const[u,v]of A[i][1]){const a=u+(D.h2(Math.round(u),Math.round(v),74)-.5)*.5,b=v+(D.h2(Math.round(u),Math.round(v),75)-.5)*.5,r=1.7+D.h2(Math.round(u),Math.round(v),76)*.5,g=z.createRadialGradient(a,b,r*.35,a,b,r);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');z.fillStyle=g;z.fillRect(a-r,b-r,r*2,r*2)}z.globalCompositeOperation='source-atop';fill(z,A[i][0],x0,y0,k);water(z,x0,y0,L,A[i][0]);q.save();q.setTransform(1,0,0,1,0,0);q.drawImage(m,0,0);q.restore();m.width=1}
 // великі м'які світла й тіні, щоб плитка не повторювалась на око
 for(let j=Math.floor((y0-4)/4.2);j<=(y0+CH+4)/4.2;j++)for(let i=Math.floor((x0-4)/4.2);i<=(x0+CH+4)/4.2;i++){const a=(i+D.h2(i,j,70))*4.2,b=(j+D.h2(i,j,71))*4.2,r=2+D.h2(i,j,72)*2.6,t=D.h2(i,j,73)<.5,g=q.createRadialGradient(a,b,0,a,b,r),z=t?'255,250,225':w?'70,86,140':'60,96,30';g.addColorStop(0,'rgba('+z+',.13)');g.addColorStop(1,'rgba('+z+',0)');q.fillStyle=g;q.fillRect(a-r,b-r,r*2,r*2)}
 for(const s of L){if(s.hole==='ozero')lake(q,s,T(s.x,s.y));if(s.hole)continue;if(s.mis==='lid'&&w)stav(q,s);const r=s.me?2.7:s.kr?2.9:2.25,z=T(s.x,s.y).dirt,G2=q.createRadialGradient(0,0,r*.6,0,0,r);G2.addColorStop(0,'rgba('+z+',.95)');G2.addColorStop(1,'rgba('+z+',0)');q.save();q.translate(s.x,s.y+.15);q.scale(1,.66);q.fillStyle=G2;q.beginPath();q.arc(0,0,r,0,TAU);q.fill();q.restore()}
 // намальоване під об'єм: дерева крупніші за хати, щоб читались на телефоні
 for(const o of O){if(w&&L.some(s=>s.mis==='lid'&&!s.hole&&hyp((o.a-s.x-(D.h2(s.i,s.j,43)<.5?-2.5:2.5))/1.8,(o.b-s.y+.1)/1.25)<1))continue;const t=T(o.a,o.b);if(o.k==='h')spr(q,t.h,o.a,o.b,.86);else spr(q,o.k==='t'?t.tr[o.t]:o.k==='o'?t.odd[o.t]:t[o.k],o.a,o.b,(o.k==='t'?.94:.8)*o.s)}
 return c}
// ріка: смуга там, де повільний шум переходить через нуль
function water(q,x0,y0,L,t0){const s=.4,n=Math.ceil((CH+2.4)/s)+1,F=new Float32Array(n*n);let any=false;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=riv(x0-1.2+i*s,y0-1.2+j*s,L);F[j*n+i]=v;if(Math.abs(v)<RW*2.4)any=true}if(!any)return;const M=t0.wat;
 const band=(t,c)=>{q.fillStyle=c;q.beginPath();for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const P=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>[x0-1.2+(i+a)*s,y0-1.2+(j+b)*s,F[(j+b)*n+i+a]]),o=[];// многокутник клітинки, обрізаний двома рівнями
    let p=P;for(const g of[1,-1]){const r=[];for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length],u=t-g*a[2],v=t-g*b[2];if(u>=0)r.push(a);if(u>=0!==v>=0){const z=u/(u-v);r.push([a[0]+(b[0]-a[0])*z,a[1]+(b[1]-a[1])*z,a[2]+(b[2]-a[2])*z])}}p=r;if(!p.length)break}if(p.length<3)continue;p.forEach((a,k)=>k?q.lineTo(a[0],a[1]):q.moveTo(a[0],a[1]));q.closePath()}q.fill();q.strokeStyle=c;q.lineWidth=.03;q.stroke()};
 band(RW*1.42,M[2]);band(RW,M[0]);band(RW*.42,M[1])}
function lake(q,s,t0){const M=t0.wat,p=k=>{q.beginPath();for(let i=0;i<=28;i++){const a=i/28*TAU,r=(2.1+D.vn(Math.cos(a)*1.4+s.x,Math.sin(a)*1.4+s.y,80)*1.1)*k;q.lineTo(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r*.7)}q.closePath()};q.lineJoin='round';p(1.09);q.fillStyle=M[2];q.fill();p(1);q.fillStyle=M[0];q.fill();p(.72);q.fillStyle=M[1];q.globalAlpha=.6;q.fill();q.globalAlpha=1}
// ставок під кригою біля замку: видно, де бій буде на льоду
function stav(q,s){const a=s.x+(D.h2(s.i,s.j,43)<.5?-2.5:2.5),b=s.y-.35;for(const[r,c]of[[1,'#b7c9e6'],[.9,'#a9cbe6'],[.62,'#cfe4f4']]){q.fillStyle=c;q.beginPath();q.ellipse(a,b,1.45*r,.86*r,0,0,TAU);q.fill()}q.strokeStyle='rgba(255,255,255,.8)';q.lineWidth=.05;q.beginPath();q.moveTo(a-.7,b-.1);q.lineTo(a-.1,b+.12);q.lineTo(a+.25,b-.2);q.moveTo(a-.1,b+.12);q.lineTo(a+.1,b+.4);q.stroke()}
// чия земля в шматку: 1 лише моя, -1 лише чужа, 0 межа
const side=(ix,iy)=>{const a0=ix*CH,b0=iy*CH;if(a0>g.x0+g.w*GS||b0>g.y0+g.h*GS||a0+CH<g.x0||b0+CH<g.y0)return-1;let mn=9,mx=-9;for(let b=0;b<=CH;b+=1)for(let a=0;a<=CH;a+=1){const v=a0+a<g.x0||b0+b<g.y0||a0+a>g.x0+g.w*GS||b0+b>g.y0+g.h*GS?-9:val(g,g.f,a0+a,b0+b);if(v<mn)mn=v;if(v>mx)mx=v}return mn>3.4?1:mx<-4.4?-1:0};
let bc=0,tick0=0,lastZ=0,thr=0;
function chunks(budget){const z=cam.c;if(Math.abs(z-lastZ)>.01){lastZ=z;tick0=0}else tick0++;if(!bc||tick0>7&&(z/bc>1.06||z/bc<.72)||z/bc>1.6||z/bc<.55)bc=z;const x0=Math.floor(bx(0)/CH),x1=Math.floor(bx(W)/CH),y0=Math.floor(by(0)/CH),y1=Math.floor((by(H)+1.5)/CH),R=[],T=[],m=mv.wave?1:0;
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const id=i+'_'+j;let o=ch.get(id);if(!o)ch.set(id,o={i,j,s:null,w:null,sc:0,wc:0,m:null});if(o.m===null)o.m=side(i,j);o.u=M.t;let q=o.m;if(m&&q>0){const w=mv.wave;for(let e=0;e<9&&q;e++)if(w.f0((i+e%3/2)*CH,(j+(e/3|0)/2)*CH)<3)q=0}R.push([o,q]);for(const[k,ne]of[['s',q>=0],['w',q<=0]])if(ne&&(!o[k]||o[k+'c']!==bc))T.push([o,k,(o[k]?100:0)+hyp((i+.5)*CH-cam.x,(j+.5)*CH-cam.y)])}
 T.sort((a,b)=>a[2]-b[2]);const pusto=T.some(([o,k])=>!o[k]);if(pusto)budget=M.persh?(M.persh=0,900):Math.max(budget,G.Meniu.temno&&G.Meniu.temno()?160:16);else if(T.length===0)M.persh=0;const t0=performance.now();if(!pusto&&P.size&&budget<20&&T.length&&(++thr%2)){more=1;return R}for(const[o,k]of T){o[k]=bake(o.i,o.j,k==='w',bc);o[k+'c']=bc;if(performance.now()-t0>budget)break}more=T.some(([o,k])=>o[k+'c']!==bc)||tick0<9?1:0;if(!more&&!P.size&&!cam.to&&!sc&&cam.c>cN()*.7&&!T.length)more=ahead(x0-1,y0-1,x1+1,y1+1)?1:0;
 if(ch.size>CAP){const Z=[...ch].filter(e=>e[1].u!==M.t).sort((a,b)=>(a[1].u||0)-(b[1].u||0));for(const[id]of Z.slice(0,ch.size-CAP))ch.delete(id)}return R}
const ahead=(x0,y0,x1,y1)=>{for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){if(i>x0&&i<x1&&j>y0&&j<y1)continue;const id=i+'_'+j;let o=ch.get(id);if(!o)ch.set(id,o={i,j,s:null,w:null,sc:0,wc:0,m:null});if(o.m===null)o.m=side(i,j);o.u=M.t;for(const[k,ne]of[['s',o.m>=0],['w',o.m<=0]])if(ne&&(!o[k]||o[k+'c']!==bc)){o[k]=bake(i,j,k==='w',bc);o[k+'c']=bc;return true}}return false};
const put=(o,k)=>{const a=Math.round(X(o.i*CH)*d)/d,b=Math.round(Y(o.j*CH)*d)/d,z=CH*cam.c,c=o[k];if(a>W||b>H||a+z<0||b+z<0)return;if(!c){x.fillStyle=k==='w'?KR[D.krai((o.i+.5)*CH,(o.j+.5)*CH)].b:LITO.b;x.fillRect(a,b,z+1,z+1);return}const e=z/(c.width-2);x.drawImage(c,a,b,c.width*e,c.height*e)};

// ---- люди: з аркуша бою, 8 боків. Нема його, малюємо прості ----
const men={r:0,c:[]};const has=()=>imb&&G.ATLAS&&G.ATLAS.m00p0;
function man(r,s){const c=mk(r*2.9,r*3.3),q=c.getContext('2d'),e=(a,b,w,h,f)=>{q.fillStyle=f;q.beginPath();q.ellipse(a,b,w,h,0,0,TAU);q.fill()};q.translate(r*1.4,r*2.5);q.scale(r,r);e(0,-.55,.58,.62,s?'#7d4038':'#f6ead2');e(0,-1.18,.5,.48,'#f2c49a');for(const a of[-.17,.17])e(a,-1.12,.07,.09,C.INK);if(s)e(0,-1.6,.62,.46,C.he);else{e(0,-1.45,1.04,.4,C.me);e(0,-1.68,.5,.36,C.me)}return c}
const manR=()=>cl(cam.c*.25,3.8,10.5);// пів ширини чоловічка на екрані
function crew(){const r=Math.round(manR()*d*2)/2;if(men.r!==r){men.r=r;men.c=[man(r,0),man(r,1)];men.f=new Map()}return men}
// готовий чоловічок потрібного розміру: зменшуємо раз, далі лише копіюємо
function face(s,p,a){const m=crew();if(!has())return[m.c[s],.483,.77];const D8=((Math.round(a/(TAU/8))%8)+8)%8,n='m'+s+'0'+p+D8;let o=m.f.get(n);if(o)return o;const z=G.ATLAS[n]||G.ATLAS['m'+s+'0p'+D8],k=m.r*2.05/z[6]/1.06,w=z[2]*k,h=z[3]*k,c=mk(w+1,h+1),q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(imb,z[0],z[1],z[2],z[3],0,0,w,h);o=[c,z[4]*k/c.width,z[5]*k/c.height];m.f.set(n,o);return o}
// чоловічок будь-якої величини, чіткий: x, y угорі ліворуч, h висота
const fig=(n,s,a,b,h)=>{const z=G.ATLAS&&G.ATLAS[n];if(!imb||!z){const m=face(s,'l',0)[0];x.drawImage(m,a,b,h*m.width/m.height,h);return h*m.width/m.height}const w=h*z[2]/z[3];x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(imb,z[0],z[1],z[2],z[3],a,b,w,h);x.restore();return w};
const turn=(dx,dy)=>Math.atan2(-dx,dy);

// ---- лінія ----
const ZR=()=>cl(cam.c*.2,3,8);// товщина снігу
function pathOf(o,q,dy,sw){const n=o.n;const p=o.p;for(let i=0;i<n;i++){const a=p[i*2],b=p[i*2+1]+dy,j=(i+1)%n,c=p[j*2],e=p[j*2+1]+dy;if(!i)q.moveTo((p[(n-1)*2]+a)/2,(p[(n-1)*2+1]+dy+b)/2);q.quadraticCurveTo(a,b,(a+c)/2,(b+e)/2)}q.closePath()}
function lineScreen(){const t=M.t,A=calm()?0:.1;for(const o of lines){const n=o.n,p=o.p&&o.p.length===n*2?o.p:(o.p=new Float32Array(n*2)),k=TAU/n,m1=Math.max(2,Math.round(o.len/5.3)),m2=Math.max(3,Math.round(o.len/3.1));let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let i=0;i<n;i++){const s=A*(Math.sin(i*k*m1+t*1.15)+.6*Math.sin(i*k*m2-t*.85));const a=X(o.x[i]+o.nx[i]*s),b=Y(o.y[i]+o.ny[i]*s);p[i*2]=a;p[i*2+1]=b;if(a<a0)a0=a;if(a>a1)a1=a;if(b<b0)b0=b;if(b>b1)b1=b}o.vis=a1>-40&&a0<W+40&&b1>-40&&b0<H+40}}
const run=(o,dy,k)=>{let on=0;const n=o.n,p=o.p;for(let i=0;i<=n;i++){const a=i%n,X0=p[a*2],Y0=p[a*2+1]+dy;if(o.k[a]===k||o.k[(a+n-1)%n]===k){on?x.lineTo(X0,Y0):x.moveTo(X0,Y0);on=1}else on=0}};
function ground(R){const h=ZR();for(const[o,m]of R)if(m>=0)put(o,'s');const L=lines.filter(o=>o.vis);x.lineJoin='round';x.lineCap='round';
 // тінь від краю чужої землі на мою траву, потім бік того краю
 x.beginPath();for(const o of L)pathOf(o,x,h*1.3);x.lineWidth=h*2;x.strokeStyle='rgba(38,60,34,.24)';x.stroke();
 const ks=new Set();for(const o of L)for(const k of o.ks)ks.add(k);const each=(dy,w,c)=>{for(const k of ks){x.beginPath();for(const o of L)if(o.ks.has(k))run(o,dy,k);x.lineWidth=w;x.strokeStyle=KR[k].e[c];x.stroke()}};
 each(h*.62,h*.95,2);each(h*.34,h*.95,1);
 x.save();x.beginPath();x.rect(-9,-9,W+18,H+18);for(const o of lines)pathOf(o,x,0);x.clip('evenodd');for(const[o,m]of R)if(m<=0)put(o,'w');
 x.restore();rope(L,h)}
// та сама смугаста мотузка, що в бою
const rope=(L,h)=>{const w=Math.max(2,h*.62);x.beginPath();for(const o of L)pathOf(o,x,0);x.lineCap='butt';x.lineWidth=w*1.65;x.strokeStyle=C.INK;x.stroke();x.lineWidth=w;x.strokeStyle='#ffcb30';x.stroke();x.setLineDash([w*1.9,w*1.9]);x.strokeStyle='#e0432f';x.stroke();x.setLineDash([]);x.lineCap='round'};
function lineMen(Z){const m=crew(),r=m.r/d,sp=Math.max(1.2,r*2.55/(.42*cam.c)),t=M.t,q=calm();for(const o of lines){if(!o.vis)continue;const st=o.n/Math.max(6,Math.round(o.n/sp));for(let f=0,k=0;f<o.n-st*.4;f+=st,k++){const i=f|0,a=o.p[i*2],b=o.p[i*2+1];if(a<-20||b<-30||a>W+20||b>H+30)continue;
   const hot=mv.hot?Math.exp(-((o.x[i]-mv.hot[0])**2+(o.y[i]-mv.hot[1])**2)/7)*mv.hot[2]:0;for(const s of[0,1]){if(s&&k%3===2&&hot<.2)continue;const z=s?-1:1,hp=q?0:Math.max(0,Math.sin(t*(2.1+hot*9)+k*1.9+s*2.4))*r*(.12+hot*.7),A=a+o.nx[i]*z*r*1.2+((k*37%7)/7-.5)*r*.3,B=b+o.ny[i]*z*r*1.05+(s?0:ZR()*.6)+r*.5,F=face(s,'p',turn(-o.nx[i]*z,-o.ny[i]*z)),w=F[0].width/d,h=F[0].height/d;Z.push({b:B,i:F[0],a:A-w*F[1],y:B-h*F[2]-hp,w,h})}}}}

// ---- числа ----
const nf=n=>{n=Math.round(n);return n<10000?String(n):(n/1000).toFixed(n<1e5?1:0).replace('.',',')+' т'};
const ZN={hariachyj(q){q.moveTo(0,-1);q.bezierCurveTo(.15,-.45,.8,-.2,.68,.42);q.bezierCurveTo(.6,.85,.3,1,0,1);q.bezierCurveTo(-.4,1,-.72,.75,-.68,.3);q.bezierCurveTo(-.64,0,-.4,-.1,-.36,-.42);q.bezierCurveTo(-.1,-.3,0,-.6,0,-1);q.fill()},
 hospodar(q){q.moveTo(-.95,.05);q.lineTo(0,-.85);q.lineTo(.95,.05);q.lineTo(.6,.05);q.lineTo(.6,.85);q.lineTo(-.6,.85);q.lineTo(-.6,.05);q.closePath();q.fill()},
 hytrun(q){q.lineWidth=.34;q.moveTo(-.75,-.4);q.lineTo(.7,-.4);q.moveTo(.3,-.8);q.lineTo(.75,-.4);q.lineTo(.3,0);q.moveTo(.75,.45);q.lineTo(-.7,.45);q.moveTo(-.3,.05);q.lineTo(-.75,.45);q.lineTo(-.3,.85);q.stroke()},
 rybalka(q){q.lineWidth=.32;q.moveTo(.3,-.9);q.lineTo(.3,.25);q.arc(-.15,.25,.45,0,Math.PI*.98);q.moveTo(-.95,.42);q.lineTo(-.6,.02);q.lineTo(-.25,.38);q.stroke()},
 lavyna(q){q.lineWidth=.32;for(const a of[-.68,0,.68]){q.moveTo(a,-.8);q.lineTo(a,.55);q.moveTo(a-.28,.3);q.lineTo(a,.65);q.lineTo(a+.28,.3)}q.stroke()},
 mur(q){for(const[a,b,w]of[[-.9,-.75,.8],[.02,-.75,.88],[-.9,-.18,.42],[-.36,-.18,.8],[.56,-.18,.34],[-.9,.39,.8],[.02,.39,.88]])q.rect(a,b,w,.45);q.fill()}};
const znak=(k,a,b,r,bg)=>{x.save();x.translate(a,b);if(bg){x.fillStyle=bg;x.beginPath();x.arc(0,0,r,0,TAU);x.fill()}x.scale(r*.58,r*.58);x.fillStyle=x.strokeStyle='#fff';x.lineCap=x.lineJoin='round';x.beginPath();ZN[k]&&ZN[k](x);x.restore()};
function pill(a,b,n,s,k=1,o={}){const z=cl(cam.c*.5,11.5,18)*k,str=nf(n);x.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';const tw=x.measureText(str).width,ic=z*1.05,w=tw+ic+z*1.15,h=z*1.62,q=x;q.beginPath();q.roundRect?q.roundRect(a-w/2,b-h/2,w,h,h/2):q.rect(a-w/2,b-h/2,w,h);q.fillStyle=o.bg||C.INK;q.globalAlpha=o.al||1;q.fill();q.lineWidth=z*.15;q.strokeStyle=s?C.he:C.me;if(o.rim!==0)q.stroke();if(o.vd)znak(o.vd,a-w/2+z*.9,b,z*.72,o.bg===C.he?'#a62a26':C.he);else{const mh=z*1.75;fig('m'+s+'0l0',s,a-w/2+z*.95-mh*.4,b-mh*.6,mh)}q.fillStyle=o.c||'#fff';q.textAlign='left';q.textBaseline='middle';q.fillText(str,a-w/2+z*.62+ic,b+z*.06);q.globalAlpha=1;return[w,h]}
const swords=(a,b,r,c)=>{x.save();x.translate(a,b);x.lineCap='round';for(const s of[-1,1]){x.save();x.rotate(s*.78);x.strokeStyle=c;x.lineWidth=r*.24;x.beginPath();x.moveTo(0,r*.62);x.lineTo(0,-r*.86);x.stroke();x.lineWidth=r*.2;x.beginPath();x.moveTo(-r*.32,r*.32);x.lineTo(r*.32,r*.32);x.stroke();x.restore()}x.restore()};

// ---- замки: живий шар ----
const an=new Map();const pop=(id,k=1)=>an.set(id,{t:0,k});// стрибок картинки
const stage=p=>p>=2600?5:p>=1400?4:p>=800?3:p>=430?2:p>=220?1:0;
const shown={p:0};// скільки людей показуємо зараз: наздоганяє справжнє
function castles(Z,dt){const L=D.inBox(bx(-60),by(-40),bx(W+60),by(H+90)),nxt=M.nxt;for(const[k,a]of an){a.t+=dt;if(a.t>.6)an.delete(k)}
 for(const s of L){if(s.hole)continue;const mine=D.own(s)&&!(mv.wave&&mv.wave.id===s.id&&!mv.wave.hit)&&!(G.Dyva&&G.Dyva.hid(s.id)),a=X(s.x),b=Y(s.y),A=an.get(s.id),k=A?1+Math.sin(A.t*16)*.16*A.k*(1-A.t/.6):1,n=s.me?ART.me(stage(shown.p)):mine?ART.took(s):ART.foe(s),E=CU*cam.c,can=D.edge.has(s.id)&&!mine;let y=0;
  if(can&&s.id===nxt&&!M.sel&&!mv.wave&&!calm())y=Math.max(0,Math.sin(M.t*4.2))*cam.c*.12;
  Z.push({b:b+cam.c*.75,f(){x.save();x.translate(a,b-y);x.scale(1/k,k);spr(x,n,0,0,E);if(s.me)for(let i=0;i<Math.min(3,D.S.kr);i++)korona(cam.c*(i-(Math.min(3,D.S.kr)-1)/2)*.95,-cam.c*[2.6,2.6,2.7,2.75,2.8,2.9][stage(shown.p)],cam.c*.42);x.restore()}});
  if(s.me)Z.push({b:b+cam.c*.7,f(){houses(s,a,b)}},{b:1e7,f(){pill(a,b+cam.c*[1.45,1.6,1.95,2.05,2.15,2.55][stage(shown.p)],shown.p,0,1.12)}});
  else if(!mine&&(can||cam.c>cN()*.62)){const f=D.force(s),q=f/D.me(),v=M.cnt&&M.cnt.id===s.id?M.cnt.v:f;Z.push({b:1e6+b,f(){const B=b+cam.c*(s.kr?1.95:1.5);if(can){const hv=q>1.25,nx=s.id===nxt||s.id===M.sel,fr=cam.c<cN()*.7;pill(a,B,v,1,nx?1.2:fr?.8:1.02,{vd:s.vd,bg:hv?C.he:C.INK,c:'#fff',al:fr&&!nx?.82:1,rim:fr&&!nx?0:1});if(nx&&!sc&&!M.sel&&D.S.took.length>2)mark(a,b-cam.c*(s.kr?2.9:2.35)-(calm()?0:Math.abs(Math.sin(M.t*2.6))*cam.c*.2),Math.max(9,cam.c*.36))}else pill(a,B,v,1,.8,{vd:s.vd,al:.62,rim:0,bg:'#6d7ba6'})}})}}}
// жовта стрілка над тим, на кого йти тепер
const mark=(a,b,r)=>{x.save();x.translate(a,b);x.scale(r,r);x.beginPath();x.moveTo(-.9,-.75);x.lineTo(.9,-.75);x.lineTo(0,.75);x.closePath();x.lineJoin='round';x.lineWidth=.75;x.strokeStyle=C.INK;x.stroke();x.lineWidth=.32;x.strokeStyle=x.fillStyle=C.me;x.stroke();x.fill();x.restore()};
// мої споруди стоять при замку: рівно ті, що вийдуть зі мною в бій
function houses(s,a,b){const o=D.KD.filter(k=>D.S.own[k]&&!(M.walk&&M.walk.new.includes(k)));const c=cam.c,g=[1,1.06,1.3,1.36,1.4,1.62][stage(shown.p)];o.forEach(k=>{const p=[[-2.35,.95],[2.35,.95],[-2.0,-1.0]][D.KD.indexOf(k)],A=an.get(k),e=A?1+Math.sin(A.t*16)*.22*(1-A.t/.6):1;x.save();x.translate(a+p[0]*c*g,b+p[1]*c*g);x.scale(1/e,e);spr(x,k,0,0,c*CU*1.02);x.restore()})}
function hand(a,b,k){x.save();x.translate(a,b);x.scale(k,k);x.rotate(-.35);const p=()=>{x.beginPath();x.moveTo(-.2,.1);x.quadraticCurveTo(0,-.18,.2,.1);x.lineTo(.2,.8);x.quadraticCurveTo(.5,.62,.62,.86);x.quadraticCurveTo(.92,.8,.98,1.06);x.quadraticCurveTo(1.24,1.04,1.24,1.36);x.quadraticCurveTo(1.26,2.1,.7,2.3);x.lineTo(0,2.3);x.quadraticCurveTo(-.5,1.9,-.74,1.36);x.quadraticCurveTo(-.7,1.02,-.2,1.32);x.closePath()};x.save();x.translate(.16,.14);p();x.fillStyle='rgba(40,40,70,.3)';x.fill();x.restore();p();x.lineJoin='round';x.lineWidth=.16;x.strokeStyle=C.INK;x.stroke();x.fillStyle='#fff';x.fill();x.restore()}
// караван біля замку: торкнув, і той, хто його поставив, вирішує, що далі (реклама за бажанням)
const VZ=[2.5,2.75];let kv=null;
function vizok(Z,dt){if(!kv)return;kv.t+=dt;const k=ez(cl(kv.t/1.6,0,1)),c=cam.c,g=[1,1,1.15,1.2,1.25,1.5][stage(shown.p)],vp=G.Dyva?G.Dyva.viz(VZ[0]*g,VZ[1]*g):[VZ[0]*g,VZ[1]*g],px=vp[0]+(1-k)*9,py=vp[1],a=X(px),b=Y(py),h=k<1&&!calm()?Math.abs(Math.sin(M.t*9))*c*.08:0;kv.x=px;kv.y=py;Z.push({b,f(){spr(x,'viz',a,b-h,c*CU*.95)}});if(k>=1&&!sc)Z.push({b:1e7,f(){const z=cl(c*.5,11.5,18),s='+'+nf(kv.n)+' людей';x.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';const w=x.measureText(s).width+z*2.3,B0=b-c*1.75,pn=Y(0)+c*[1.45,1.6,1.95,2.05,2.15,2.55][stage(shown.p)],nz=Math.abs(a-X(0))<w/2+z*3.4&&Math.abs(B0-pn)<z*2.1?-1:1,B=nz<0?b+z*1.7:B0;x.beginPath();x.roundRect?x.roundRect(a-w/2,B-z*.85,w,z*1.7,z*.85):x.rect(a-w/2,B-z*.85,w,z*1.7);x.moveTo(a-z*.3,B+nz*z*.8);x.lineTo(a,B+nz*z*1.25);x.lineTo(a+z*.3,B+nz*z*.8);x.fillStyle='#fffaf0';x.fill();x.fillStyle=C.INK;x.beginPath();x.moveTo(a-w/2+z*.65,B-z*.45);x.lineTo(a-w/2+z*1.4,B);x.lineTo(a-w/2+z*.65,B+z*.45);x.closePath();x.fill();x.textAlign='left';x.textBaseline='middle';x.fillText(s,a-w/2+z*1.65,B+z*.06)}})}
function korona(a,b,r){x.save();x.translate(a,b);x.scale(r,r);x.fillStyle='#b97f12';x.beginPath();x.moveTo(-.8,.5);x.lineTo(-.95,-.45);x.lineTo(-.4,0);x.lineTo(0,-.8);x.lineTo(.4,0);x.lineTo(.95,-.45);x.lineTo(.8,.5);x.closePath();x.fill();x.translate(0,-.12);x.fillStyle=C.me;x.fill();x.fillStyle=C.he;x.beginPath();x.arc(0,.18,.15,0,TAU);x.fill();x.restore()}
// сніжинки чи пил, коли щось гупнуло
const puf=[];const puff=(a,b,n,c,z=1)=>{for(let i=0;i<n&&puf.length<90;i++){const q=Math.random()*TAU,v=(1+Math.random()*3)*z;puf.push({a,b,u:Math.cos(q)*v,v:Math.sin(q)*v*.6-1,t:0,l:.4+Math.random()*.35,c,r:(.09+Math.random()*.13)*z})}};
const fl=[];// число, що злітає

// ---- що сталося в бою: перемога відсуває кордон, поразка трохи відкушує ----
let sc=null;const snd=(...a)=>{try{G.PID.A.ins(...a)}catch(e){}},call=(k,...a)=>{try{G.PID.A[k](...a)}catch(e){}};const calm=()=>{try{return!!G.PID.S.d.set.calm}catch(e){return false}};
const SC=[62,65,67,69,72,74,77,79,81,84,86,89];
function play(){const e=D.S.pod;if(!e)return false;const s=D.get(e.id);M.sel=null;mv.sel=null;mv.k=0;
 if(e.k==='won'){// межа, якою вона була до перемоги
  const F=e.f&&e.f.length?1:0,L=D.inBox(s.x-22-F*12,s.y-22-F*12,s.x+22+F*12,s.y+22+F*12).map(o=>({id:o.id,x:o.x,y:o.y,l:D.lord(o).id,o:D.own(o)&&D.lord(o).id!==s.id&&!(e.f&&e.f.includes(D.lord(o).id))})),old=new Float32Array(g.f.length);for(let j=0;j<g.h;j++)for(let i=0;i<g.w;i++){const a=g.x0+i*GS,b=g.y0+j*GS,k=j*g.w+i;old[k]=g.f[k]>-8.9&&hyp(a-s.x,b-s.y)<14+F*12?D.land(a,b,L)[0]:g.f[k]}
  let P=null,q=1e9;for(const o of trace(g,old))for(let i=0;i<o.n;i++){const t=hyp(o.x[i]-s.x,o.y[i]-s.y);if(t<q){q=t;P=[o.x[i],o.y[i]]}}if(!P)P=[0,0];
  mv.wave={id:s.id,x:P[0],y:P[1],r:-1.5,f0:(a,b)=>val(g,old,a,b),dc:q};shown.p=e.p0;sc={k:'won',e,s,P,t:0,q,R:G.Dyva?G.Dyva.start(e,P):11.5,D:F?Math.min(1.9,1.2+e.f.length*.12):1.1};cam.x=F?s.x:(P[0]+s.x)/2;cam.y=F?s.y+1:(P[1]+s.y)/2+1;cam.c=cl(cN()*(F?.74:1.12),cMin(),cMax());M.walk={new:s.own.slice(),L:[]};const dv=G.Dyva&&G.Dyva.of(s.id);if(dv)M.walk.new.push(dv.k);if(G.Dyva)for(const f of e.f||[]){const q=G.Dyva.of(f);if(q)M.walk.new.push(q.k)}}
 else{const E=D.edge.get(s.id);shown.p=D.me();sc={k:'lost',e,s,t:0};mv.bite.set(s.id,0);M.cnt={id:s.id,v:e.a};if(E){cam.x=(E.x+s.x)/2;cam.y=(E.y+s.y)/2+3;cam.c=cN()}}
 cam.to=null;dirty=true;return true}
function endPod(){D.S.pod=null;D.save();mv.wave=null;M.walk=null;M.cnt=null;shown.p=D.me();mv.hot=null;const won=sc&&sc.k==='won';sc=null;dirty=true;M.nxt=D.next();M.new=M.t;if(won&&M.pislia)M.pislia()}
// показ і політ обриваються на місці: нагороду вже записано, лишилось показати кінець
function stop(){if(!sc)return;const k=sc.k,e=sc.e;if(G.Dyva)G.Dyva.stop();if(k==='tur')sc=null;else{endPod();if(k==='won')fl.push({x:0,y:-2.2,s:'+'+e.g,t:0})}cam.to=null;cam.vx=cam.vy=0;M.new=M.t-1;M.tyho=1}
const nextR=()=>{const q=42*u,w=Math.min(W-2*(q+24*u),270*u),h=52*u;return[land?W/2:W/2-(q-26*u)/2,H-12-(K.sa.b||0)-h/2,w,h]};
function scene(dt){if(!sc)return;const w=sc.fast?dt*3.5:dt,o=sc.t;sc.t+=w;const t=sc.t,s=sc.s;if(sc.k==='tur'){if(G.Dyva.tur(sc,w)){sc=null;M.new=M.t}return}
 if(sc.k==='won'){const v=mv.wave,R=sc.R;if(v){const k=cl((t-.3)/sc.D,0,1);v.r=-1.5+(R+1.5)*k*k*(1.6-.6*k);mv.hot=[v.x+(s.x-v.x)*Math.min(1,v.r/(v.dc||1)),v.y+(s.y-v.y)*Math.min(1,v.r/(v.dc||1)),1];dirty=true;if(G.Dyva)G.Dyva.hits2(v.r,(z,i)=>{pop(z.id,1.3);puff(z.x,z.y,12,C.mel,1.3);snd('bu',46+i*2,.5);snd('cy',SC[Math.min(11,3+i)],.3,.03)});if(t>.3&&(t*11|0)!==(o*11|0))snd('lu',SC[Math.min(11,k*12|0)],.22);
   if(!v.hit&&v.r>v.dc-.4){v.hit=1;pop(s.id,1.4);puff(s.x,s.y,22,C.mel,1.5);snd('bu',46,.6);snd('cy',81,.25,.05);try{G.navigator.vibrate&&G.PID.S.d.set.vib&&navigator.vibrate(30)}catch(e){}}
   if(k>=1&&t>.3+sc.D+(sc.e.f&&sc.e.f.length?.35:0)){mv.wave=null;mv.hot=null;const n=8;sc.t1=t;for(let i=0;i<n;i++)M.walk.L.push({d:i*.06,x:(i%3-1)*.5,k:''});s.own.forEach((k,i)=>M.walk.L.push({d:.1+i*.18,x:0,k}));/**/{const v=G.Dyva&&G.Dyva.of(s.id);if(v)M.walk.L.push({d:.15+s.own.length*.18,x:0,k:v.k,to:G.Dyva.place(v),z:v.z,big:!!v.cil})}const f=hyp(s.x,s.y);fly(0,.8,cl(cN(),cMin(),cMax()),Math.min(1.2,.7+f*.015))}}
  else if(sc.t1){const T=1.05,q=t-sc.t1;let all=true;for(const m of M.walk.L){const k=(q-m.d)/T;if(k<1)all=false;else if(!m.end){m.end=1;if(m.k){M.walk.new=M.walk.new.filter(z=>z!==m.k);pop(m.k);snd('bu',48,.6);puff(m.to?m.to[0]:0,m.to?m.to[1]:1,m.big?40:m.to?16:10,C.mel,m.big?2.2:1.2);if(m.big)call('win');else if(m.to)[76,79,84].forEach((n,i)=>snd('lu',n,.26,i*.07))}else{shown.p=Math.min(D.S.p,shown.p+Math.ceil(sc.e.g/8));snd('lu',SC[Math.min(11,2+(sc.i=(sc.i||0)+1))],.16);pop('0_0',.35)}}}
   if(all&&!sc.t2){sc.t2=t;const a=stage(sc.e.p0),b=stage(D.S.p);shown.p=D.S.p;pop('0_0',b>a?1.6:.8);if(b>a){puff(0,.4,26,C.mel,1.7);call('win')}fl.push({x:0,y:-2.2,s:'+'+sc.e.g,t:0})}
   if(sc.t2&&sc.e.pl&&!sc.t3&&t>sc.t2+.75){sc.t3=t;fl.push({x:0,y:-2.2,s:'+'+sc.e.pl+' полонених',t:0,z:.62});snd('lu',SC[9],.2);snd('lu',SC[11],.2,.09);pop('0_0',.6)}
   if(sc.t2&&t>sc.t2+(sc.e.pl?1.7:.45)){const n=D.next();endPod();const z=n&&D.get(n);if(z)fly(z.x*.5,z.y*.5+.6,cN(),.7)}}}
 else{const k=cl((t-.3)/.4,0,1);mv.bite.set(s.id,k*(1+.25*Math.sin(k*Math.PI)));dirty=true;if(o<.3&&t>=.3){snd('bu',44,.6);snd('lu',57,.4,.05)}const q=cl((t-.7)/.6,0,1);M.cnt.v=lerp(sc.e.a,sc.e.b,ez(q));if(q>0&&q<1&&(t*9|0)!==(o*9|0)){pop(s.id,.3);snd('kl',60-q*8,.2)}if(t>1.5){const id=s.id;endPod();if(D.near(s))pick(id)}}}
function walkers(Z){if(!M.walk||!sc||!sc.t1)return;const s=sc.s,q=sc.t-sc.t1;for(const o of M.walk.L){const k=(q-o.d)/1.05;if(k<0||k>=1)continue;const e=ez(k),l=hyp(s.x,s.y)||1,a=X(lerp(s.x,o.to?o.to[0]:0,e)-s.y/l*o.x),b=Y(lerp(s.y+.8,o.to?o.to[1]:1,e)+s.x/l*o.x),t=M.t*15+o.d*40,c=cam.c;if(o.k){const h=Math.abs(Math.sin(t*.7))*c*.35;Z.push({b:b+c,f(){x.strokeStyle='#5a3a2c';x.lineWidth=c*.13;x.lineCap='round';for(const z of[-1,1]){const L=Math.max(0,Math.sin(t*.7*2+z*1.57))*c*.22;x.beginPath();x.moveTo(a+z*c*.35,b-c*.5-h);x.lineTo(a+z*c*.38,b-L);x.stroke()}x.save();x.translate(a,b-c*.42-h);x.rotate(Math.sin(t*.7)*.07);spr(x,o.k,0,0,c*(o.z||CU*1.02));x.restore()}})}
   else{const h=Math.abs(Math.sin(t))*c*.2,F=face(0,Math.sin(t)>0?'r':'s',turn(-s.x,-s.y)),w=F[0].width/d,H2=F[0].height/d;Z.push({b,i:F[0],a:a-w*F[1],y:b-H2*F[2]-h,w,h:H2})}}}

// ---- картка сусіда: хто, чия сила більша, що візьмеш, напасти ----
const KN={zuby:['Кузня','дає списників','кузню','списники частіше','ще одну кузню'],koni:['Стайня','дає вершників','стайню','вершники частіше','ще одну стайню'],hata:['Хати','виходять по двоє','хати','люди частіше','ще хати']};
let sheet=0,cardY=1e9;
// норов і місце: словом, по чому впізнати, без повчань
const NV={hariachyj:['Гарячий','лізе далеко й не вертає'],hospodar:['Господар','іде по хатки'],hytrun:['Хитрун','тикає тут, б\'є там'],rybalka:['Рибалка','відступає й заманює'],lavyna:['Лавина','тисне по всій лінії'],mur:['Мур','стоїть посередині й переманює']},
 MS={lid:['На льоду','лінія летить удвічі швидше'],osin:['Через річку','перейти можна лише бродами'],speka:['У пісках','там лінія в\'язне'],tuman:['У тумані','його людей видно лише біля пальця']};
const cardH=s=>(s.me?G.Dyva?246:150:D.own(s)?96:(D.near(s)?236:230)+(MS[s.mis]?24:0))*u;
function card(dt){const id=M.sel;sheet+=((id?1:0)-sheet)*Math.min(1,dt*(calm()?60:13));if(id)M.last=id;if(sheet<.01){cardY=1e9;return}const s=D.get(M.last),{box,text,btn,hit}=K,w=Math.min(W-16,land?400*u:430*u),h=cardH(s),bot=H-(land?16:10)-(K.sa.b||0),cx=land?(livo(s)?w/2+18+(K.sa.l||0):W-w/2-18-(K.sa.r||0)):W/2,y=bot-h+(1-sheet)*(h+40),l=cx-w/2,p=16*u;cardY=y;box('rgba(30,24,48,.28)',l,y+5,w,h,22*u);box('#fffaf0',l,y,w,h,22*u);hit('pan',l,y,w,h,null,{exact:1,quiet:1});
 const T=(t,a,b,z,o)=>text(t,a,b,z,{c:C.INK,al:'left',...o});
 if(s.me){T('Твій замок',l+p,y+25*u,20,{w:900});coord(s,l+w-p,y+25*u);if(G.Dyva)G.Dyva.row(x,l+p,y+170*u,w-2*p,u);const o=D.KD.filter(k=>D.S.own[k]);if(!o.length)T('Візьми сусіда, і його споруда переїде сюди.',l+p,y+78*u,15,{max:w-2*p});o.forEach((k,i)=>{const q=(w-2*p)/3,a=l+p+q*(i+.5);spr(x,k,a,y+88*u,19*u);text(KN[k][0],a,y+112*u,14,{c:C.INK,w:900});text(k==='hata'?'по двоє людей':KN[k][1].replace('дає ',''),a,y+130*u,12.5,{c:'#7a6a86'})});return}
 T(s.n,l+p,y+25*u,20,{w:900,max:w-p*2-70*u});coord(s,l+w-p,y+25*u);
 if(D.own(s)){T('Уже твій.',l+p,y+62*u,15);return}
 const hd=MS[s.mis]?48*u:24*u;{const row=(b,ic,q)=>{ic(l+p+9*u,b);const a=l+p+25*u;T(q[0],a,b+1,14.5,{w:900});const z=K.wide(q[0],14.5,900)+7*u;T(q[1],a+z,b+1,14,{c:'#7a6a86',max:l+w-p-a-z})};row(y+50*u,(a,b)=>znak(s.vd,a,b,9.5*u,C.he),NV[s.vd]||NV.hariachyj);if(MS[s.mis])row(y+74*u,(a,b)=>{const t=KR[s.mis],i=tile[t.g];x.save();x.beginPath();x.arc(a,b,9.5*u,0,TAU);x.clip();x.fillStyle=t.b;x.fillRect(a-10*u,b-10*u,20*u,20*u);if(i)x.drawImage(i,30,30,70,70,a-10*u,b-10*u,20*u,20*u);if(s.mis==='lid'||s.mis==='osin'){x.fillStyle=t.wat[0];if(s.mis==='lid'){x.beginPath();x.ellipse(a,b,7*u,4.5*u,0,0,TAU);x.fill()}else x.fillRect(a-10*u,b-3*u,20*u,6*u)}x.restore()},MS[s.mis])}
 // та сама лінія: у кого більше людей, той далі її відсунув
 const f=D.force(s),me=D.me(),by0=y+44*u+hd,bh=34*u,q=cl(me/(me+f),.33,.67),L=l+p,wW=w-2*p,mx=L+wW*q,wob=z=>Math.sin(z*5+M.t*2.4)*2.2*u;x.save();x.beginPath();K.rr(x,L,by0,wW,bh,11*u);x.clip();{const t=KR[s.mis]||KR.zyma,i=tile[t.g];x.fillStyle=t.b;x.fillRect(L,by0,wW,bh);if(i)x.drawImage(i,0,40,280,30,L,by0,wW,bh)}x.beginPath();x.moveTo(L,by0);for(let z=0;z<=1.001;z+=.2)x.lineTo(mx+wob(z),by0+bh*z);x.lineTo(L,by0+bh);x.closePath();x.fillStyle=LITO.b;x.fill();x.lineWidth=3*u;x.strokeStyle='#fff';x.stroke();x.restore();
 const mh=31*u;for(const z of[0,1])for(let k=2;k>=0;k--)fig(z?'m10p2':'m00p6',z,mx+(z?1:-1)*(10+k*10)*u-mh*.40+(z?3:0)*u,by0+(1+(k%2)*3)*u,mh);
 T(nf(me),L+11*u,by0+bh/2+1,19,{w:900});text(nf(f),L+wW-11*u,by0+bh/2+1,19,{w:900,al:'right',c:s.mis==='tuman'||s.mis==='osin'?'#fff':'#a32318'});if(D.S.hurt[s.id]){const t=nf(s.p),b=L+wW-11*u-K.wide(nf(f),19,900)-8*u,tw=K.wide(t,13,700);if(b-tw>mx+48*u){text(t,b,by0+bh/2+1,13,{al:'right',c:s.mis==='tuman'||s.mis==='osin'?'#e6ddd6':'#8d5f63'});x.strokeStyle='#d8402c';x.lineWidth=1.6*u;x.beginPath();x.moveTo(b-tw-2*u,by0+bh/2+3*u);x.lineTo(b+2*u,by0+bh/2-2*u);x.stroke()}}
 // що візьмеш
 const gy=y+108*u+hd,riv=!!(G.BT&&G.BT.riv),nw=s.own.filter(k=>riv||!D.S.own[k]).slice(0,s.kr?3:2),n=nw.length,vg=G['Dyva']&&G['Dyva'].of(s.id),T0=T;{const T=(q,...o)=>vg&&q==='Візьмеш'?0:T0(q,...o);const dv=G.Dyva&&G.Dyva.of(s.id),dw=dv?62*u:0;if(dv)G.Dyva.icon(x,dv.k,l+w-p-28*u,gy-4*u,62*u);let a=L;T('Візьмеш',a,gy,14,{c:'#7a6a86'});a+=vg?4*u:K.wide('Візьмеш',14,700)+12*u;{const mw=fig('m00c0',0,a-4*u,gy-18*u,34*u);a+=mw}{const t='+'+nf(G.Dyva?G.Dyva.zysk(s.id):D.gain(s));T(t,a,gy-8*u,17,{w:900});T('людей',a,gy+9*u,12.5,{c:'#7a6a86'});a+=Math.max(K.wide(t,17,900),K.wide('людей',12.5,700))+14*u}for(const k of nw){spr(x,k,a+22*u,gy+8*u,14*u);a+=(dv&&n>2?31:48)*u;if(n===1){const o=D.S.own[k]|0;T(o?KN[k][4]:KN[k][2],a,gy-8*u,15,{w:900,max:l+w-p-a-dw});T(o?KN[k][3]:KN[k][1],a,gy+9*u,12.5,{c:'#7a6a86',max:l+w-p-a-dw})}}}
 const near=D.near(s),yb=y+h-14*u-28*u;if(near)btn('go',cx,yb-2*u,w-2*p,56*u,{kind:'gold',label:M.again===s.id?'Ще раз':'Напасти',sub:G.Dyva&&G.Dyva.fall(s.id).length?G.Dyva.skilky(G.Dyva.fall(s.id).length):'',big:22,icon:'swords',f:()=>attack(s.id)});else{const t=D.toward(s),z=t&&D.get(t);if(z)btn('go',cx,yb,w-2*p,48*u,{label:'Спершу '+z.n,icon:'swords',f:()=>pick(t)})}}
const coord=(s,a,b)=>K.text('('+Math.round(s.x)+' | '+Math.round(-s.y)+')',a,b,13.5,{c:'#9a8fa8',al:'right'});
// мій замок праворуч від сусіда: картка йде ліворуч
const livo=s=>!s.me&&s.x<-1&&s.x>-15&&Math.abs(s.y)<12;
function pick(id){const s=D.get(id);M.sel=id;mv.sel=D.edge.has(id)&&!D.own(s)?id:null;mv.k=0;mv.kv=0;pop(id,.7);snd('lu',D.own(s)?69:62,.3);snd('lu',D.own(s)?74:65,.22,.06);const e=mv.sel&&D.edge.get(id),h=cardH(s)+20,fy=land?H/2:(H-h)*.52+20,fx=land?(W-420*u)/2+(livo(s)?420*u:0):W/2,c=G.Dyva&&D.near(s)&&G.Dyva.fall(id).length?cl(cN()*(land?.9:.8),cMin(),cMax()):Math.max(cam.c,cN()*.9);let tx=e?lerp(e.x,s.x,.6):s.x,ty=e?lerp(e.y,s.y,.6):s.y;{const aw=(land?W-460*u:W)/c-3.4,ah=(land?H:H-h-60)/c-4.6;if(!s.me&&Math.abs(s.x)<aw&&Math.abs(s.y)<ah){tx=s.x/2;ty=s.y/2+.5}}fly(tx-(fx-W/2)/c,ty-(fy-H/2)/c,c,.45)}
const drop=()=>{M.sel=null;mv.sel=null;mv.out=1};

// ---- палець: тягнути, щипати, торкнути ----
const P=new Map();let pin=null,moved=0,vt=0;
const M_down=(e)=>{const a=e.clientX,b=e.clientY;M.obr=0;M.tyho=1;if(sc){stop();M.obr=1}P.set(e.pointerId,[a,b]);cam.to=null;cam.vx=cam.vy=0;if(P.size===1){moved=0;M.dn=[a,b]}else if(P.size===2){moved=99;const[p,q]=[...P.values()];pin={l:hyp(p[0]-q[0],p[1]-q[1])||1,c:cam.c,x:bx((p[0]+q[0])/2),y:by((p[1]+q[1])/2)}}return true},
M_move=(e)=>{const o=P.get(e.pointerId);if(!o)return true;const a=e.clientX,b=e.clientY;if(P.size===1){moved=Math.max(moved,hyp(a-M.dn[0],b-M.dn[1]));if(moved>9){const n=performance.now(),dt=Math.max(.008,(n-vt)/1000);vt=n;if(!M.pan){M.pan=1;M.dn2=[a,b]}cam.x-=(a-o[0])/cam.c;cam.y-=(b-o[1])/cam.c;const k=Math.min(1,dt*18);cam.vx+=(-(a-o[0])/cam.c/dt-cam.vx)*k;cam.vy+=(-(b-o[1])/cam.c/dt-cam.vy)*k}}P.set(e.pointerId,[a,b]);
 if(P.size===2&&pin){const[p,q]=[...P.values()],l=hyp(p[0]-q[0],p[1]-q[1])||1;cam.c=cl(pin.c*l/pin.l,cMin(),cMax());cam.x=pin.x-((p[0]+q[0])/2-W/2)/cam.c;cam.y=pin.y-((p[1]+q[1])/2-H/2)/cam.c}return true},
M_up=(e)=>{if(!P.delete(e.pointerId))return true;if(P.size)return true;pin=null;M.pan=0;if(performance.now()-vt>90)cam.vx=cam.vy=0;if(moved<=9&&e.type!=='pointercancel')tap(e.clientX,e.clientY);return true};
function tap(a,b){if(M.obr){M.obr=0;const r=nextR(),z=54*u;if(M.nxt&&Math.abs(a-r[0])<r[2]/2&&Math.abs(b-r[1])<r[3]/2+4*u){pick(M.nxt);return}if(a<K.sa.l+z&&b<K.sa.t+z){G.Meniu.home();return}}if(kv&&kv.t>1.6&&hyp(X(kv.x)-a,Y(kv.y)-cam.c*.7-b)<Math.max(30,cam.c*1.35)){pop('viz');snd('lu',72,.3);snd('lu',76,.25,.07);const f=kv.f;f&&f();return}if(G.Dyva&&G.Dyva.tap(a,b,pick))return;let t=null,q=1e9;for(const s of D.inBox(bx(a)-5,by(b)-5,bx(a)+5,by(b)+5)){if(s.hole)continue;const dx=X(s.x)-a,dy=Y(s.y+.35)-b,r=Math.max(34,cam.c*(s.me||s.kr?2.5:2.05)),z=hyp(dx,dy*.95)/r;if(z<1&&z<q){q=z;t=s}}if(!t){if(M.sel){drop();snd('lu',57,.2)}return}if(t.id===M.sel){pop(t.id,.6);snd('lu',67,.25);return}pick(t.id)}
function wheel(e){wake();if(M.at()!=='map')return;stop();e.preventDefault&&e.preventDefault();cam.to=null;const a=bx(e.clientX),b=by(e.clientY);cam.c=cl(cam.c*Math.exp(-cl(e.deltaY,-120,120)*.0022),cMin(),cMax());cam.x=a-(e.clientX-W/2)/cam.c;cam.y=b-(e.clientY-H/2)/cam.c}
function camera(dt){const t=cam.to;if(t){t.t+=dt/(calm()?t.T*.3:t.T);const k=ez(cl(t.t,0,1));cam.c=t.c0*Math.pow(t.c/t.c0,k);cam.x=lerp(t.x0,t.x,k);cam.y=lerp(t.y0,t.y,k);if(t.t>=1)cam.to=null}else if(!P.size){cam.x+=cam.vx*dt;cam.y+=cam.vy*dt;const f=Math.exp(-dt*5.5);cam.vx*=f;cam.vy*=f}
 // далі, ніж є куди йти, не відпускаємо
 const m=20;const x0=g.x0+12-m,x1=g.x0+g.w*GS-12+m,y0=g.y0+12-m,y1=g.y0+g.h*GS-12+m;cam.x=cl(cam.x,x0,x1);cam.y=cl(cam.y,y0,y1)}

// ---- кадр ----
function fit(){const v=V.V,a=v.w,b=v.h;if(a===W&&b===H&&d===Math.min(v.d,2))return;const c0=cam.c/(W?cN():1);W=a;H=b;d=Math.min(v.d,2);land=W>H;u=K.u();cam.c=c0>0&&c0<3?c0*cN():cN();ch.clear();men.r=0;CAP=W*H>9e5?140:90}
// ---- щоб телефон не грівся: повний хід лише коли щось діється; далі 12 кадрів на секунду, потім лінія завмирає зовсім ----
const REST={ambient:10,after:8};let quiet=0,acc=0,frames=0;const wake=()=>{quiet=0};
const busy=()=>!!(sc||cam.to||P.size||Math.abs(cam.vx)+Math.abs(cam.vy)>.02||dirty||G.Dyva&&G.Dyva.busy()||kv&&kv.t<1.7||puf.length||fl.length||an.size||more||gst!==D.stamp||V.V.w!==W||V.V.h!==H||Math.abs((M.sel?1:0)-sheet)>.004);
function skip(dt,act){if(act||busy()){quiet=0;acc=0;return false}quiet+=dt;acc+=dt;if(quiet>.5&&(quiet>REST.after||calm()))return true;if(quiet<.5)return acc=0,false;if(acc<1/REST.ambient-.004)return true;M.t+=acc-dt;acc=0;return false}
let more=0,slk='',slv='';const slab=n=>{const k=n.id+'_'+D.stamp;if(k!==slk){slk=k;slv=D.front().some(s=>D.force(s)<D.force(n)-1)?'Слабший за тебе':'Найслабший поруч'}return slv};
function tick(dt,wv){frames++;K=G.Meniu.kit;fit();u=K.u();M.t+=dt;if(gst!==D.stamp){rebuild();if(!sc)M.nxt=D.next()}if(!M.nxt)M.nxt=D.next();if(!sc){if(D.S.pod)play();else{shown.p=D.me();const z=G.Dyva&&!M.tyho&&!M.sel&&!P.size&&!cam.to&&M.t-(M.new||0)>.7&&G.Dyva.want();if(z)sc={k:'tur',s:z.s,t:0}}}
 scene(dt);camera(dt);
 {const z=mv.sel?1:0;if(mv.sel||mv.k>.01){if(calm())mv.k=z;else{for(let i=0;i<2;i++){mv.kv+=((z-mv.k)*150-mv.kv*13)*dt/2;mv.k+=mv.kv*dt/2}}if(Math.abs(z-mv.k)+Math.abs(mv.kv)*.1>.004)dirty=true;const e=mv.sel&&D.edge.get(mv.sel);if(e){const s=D.get(mv.sel);mv.hot=[lerp(e.x,s.x,.4),lerp(e.y,s.y,.4),.6]}else if(!sc)mv.hot=null}}
 if(!sc)for(const id in D.S.bite)if(!mv.bite.has(id)){mv.bite.set(id,1);dirty=true}for(const id of mv.bite.keys())if(!D.S.bite[id]){mv.bite.delete(id);dirty=true}
 shape();lineScreen();const R=chunks(wv?70:cam.to||P.size?5:9);x.save();ground(R);if(G.Dyva)G.Dyva.trail(sc,M.sel,M.t,calm());const Z=[];lineMen(Z);walkers(Z);castles(Z,dt);if(G.Dyva){G.Dyva.sprites(Z,dt,M.nxt,sc);G.Dyva.padut(Z,M.sel,sc,dt)}vizok(Z,dt);Z.sort((a,b)=>a.b-b.b);for(const z of Z)z.f?z.f():x.drawImage(z.i,z.a,z.y,z.w,z.h);
 for(let i=puf.length-1;i>=0;i--){const p=puf[i];p.t+=dt;if(p.t>p.l){puf.splice(i,1);continue}p.x=0;p.a+=p.u*dt;p.b+=p.v*dt;p.v+=dt*3;const k=1-p.t/p.l;x.globalAlpha=k;x.fillStyle=p.c;x.beginPath();x.arc(X(p.a),Y(p.b),p.r*cam.c*(1.5-k*.5),0,TAU);x.fill()}x.globalAlpha=1;
 for(let i=fl.length-1;i>=0;i--){const p=fl[i];p.t+=dt;if(p.t>1.5){fl.splice(i,1);continue}const k=Math.min(1,p.t/.2),z=cam.c*1.5*k*(p.z||1);x.globalAlpha=p.t>1.1?(1.5-p.t)/.4:1;x.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=z*.22;x.strokeStyle=C.INK;const a=X(p.x),b=Y(p.y)-p.t*cam.c*.8;x.strokeText(p.s,a,b);x.fillStyle=C.me;x.fillText(p.s,a,b);x.globalAlpha=1}
 // перша мапа: рука показує, кого торкнути
 const n=M.nxt&&D.get(M.nxt);if(n&&!sc&&!M.sel&&D.S.took.length<3&&M.t-(M.new||0)>.5&&!cam.to){const k=calm()?0:Math.abs(Math.sin(M.t*3.1));hand(X(n.x)+cam.c*(1.1+.25*k),Y(n.y)+cam.c*(-.1+.3*k),cam.c*.6)}
 x.restore();if(!sc){const q=42*u,r=q/2;let y=Math.min(H-12-(K.sa.b||0),land?1e9:cardY)-10-r;const a=W-10-r-(K.sa.r||0);if(!(land&&M.sel)){if(!M.sel&&n&&sheet<.02&&M.t-(M.new||0)>.35){const w=Math.min(W-2*(q+24*u),270*u),h=52*u;K.btn('next',land?W/2:W/2-(q-26*u)/2,H-12-(K.sa.b||0)-h/2,w,h,{kind:'gold',icon:'swords',label:n.n,sub:G.Dyva&&G.Dyva.sub(n.id)?G.Dyva.sub(n.id):D.S.hurt[n.id]?'Ще слабий, добий':D.force(n)>D.me()*.72?'Майже рівний тобі':slab(n),big:18,f:()=>pick(n.id)})}const far=cam.c<cN()*.75;K.btn('zoom',a,y,q,q,{icon:far?'plus':'minus',kind:'ghost',round:1,f:()=>fly(cam.x,cam.y,far?cN():cF(),.45)});y-=q+10*u;const hx=X(0),hy=Y(0);if(hx<-10||hy<20||hx>W+10||hy>H-20)K.btn('dim',a,y,q,q,{icon:'castle',kind:'ghost',round:1,f:()=>{drop();fly(0,.8,cN(),.6)}})}
  if(G.Dyva&&!M.sel&&sheet<.02)G.Dyva.badge(K,u,land,M.nxt,id=>pick(id));const z=42*u;K.btn('home',K.sa.l+9+z/2,K.sa.t+9+z/2,z,z,{icon:'home',kind:'ghost',round:1,f:()=>G.Meniu.home()})}
 card(sc?dt*2:dt)}

// ---- бій і назад ----
function attack(id){const s=D.get(id);if(!s||s.me||D.own(s)||!D.near(s))return;D.cur=id;M.again=null;const e=D.edge.get(id);G.Meniu.go(()=>fight(id),e?[cl(X(e.x),0,W),cl(Y(e.y),0,H)]:null)}
function fight(id){D.cur=id;const b=D.bii(id),h=G.Hra,first=!h.D.n;M.rec=null;M.dim=b.dim[1];M.sel=null;mv.sel=null;mv.k=0;h.start({id,lv:first?-1:b.lv,seed:b.seed,...(first?{}:{vd:b.vd}),sk:b.sk,mis:b.mis,rivni:b.rivni,ln:b.ln,liudy:b.dim,kl:b.kl,my:b.own,jogo:b.foe,zamok:Math.min(3,stage(D.S.p)),imja:b.n,done:r=>{note();if(r&&r.won||!D.cur)G.Meniu.map();else G.Meniu.go(()=>fight(id))}});G.Meniu.fought();free()}
// бій скінчився: записуємо одразу, не чекаючи кнопки, щоб перезавантаження нічого не з'їло
function note(){const b=G.Hra.B,s=G.Hra.S;if(!D.cur||!b||!b.over||M.rec===b)return;M.rec=b;const id=D.cur;const won=b.over>0;if(won)D.take(id,false,s.pol);else D.lose(id,b.z[1].n/(M.dim||130));M.again=won?null:id}
const free=()=>{ch.clear();M.persh=1;Fn=null;g&&(dirty=true)};// поки бій, пам'ять мапи вільна
const M=G.Mapa={t:0,persh:1,sel:null,nxt:null,pislia:null,at:()=>G.Meniu&&G.Meniu.at,down:e=>M_down(e),move:e=>M_move(e),up:e=>M_up(e),wheel,tick,skip,wake,note,fight,
 // «Грати»: перший бій одразу, далі через мапу
 ready(){if(!M.rd){M.rd=1;D.load(G.Hra&&G.Hra.D)}},
 play(){M.ready();const h=G.Hra;if(!h.D.n&&!D.S.took.length){fight(D.next());return'play'}M.open();return'map'},
 open(){M.ready();M.tyho=0;P.clear();pin=null;M.sel=null;mv.sel=null;mv.k=0;sc=null;mv.wave=null;gst=-1;puf.length=fl.length=0;cam.to=null;cam.vx=cam.vy=0;if(W){cam.x=0;cam.y=.8;cam.c=cN()}M.new=M.t},
 back(){if(sc){stop();return true}if(M.sel){drop();return true}return false},
 key(k){if(k==='Enter'||k===' '){stop();if(M.sel&&!D.own(D.get(M.sel))){D.near(D.get(M.sel))?attack(M.sel):pick(D.toward(D.get(M.sel)))}else if(M.nxt)pick(M.nxt)}},
 // по програшу поруч із «Ще раз» є й дорога на мапу
 karavan(n,f){kv=n?{n:n|0,f,t:0}:null;dirty=true;M.wake()},
 dar(n){D.dar(n);kv=null;shown.p=D.me();pop('0_0',1.2);puff(0,.6,16,C.mel,1.4);fl.push({x:0,y:-2.2,s:'+'+nf(n),t:0});for(let i=0;i<4;i++)snd('lu',SC[3+i*2],.25,i*.08);M.wake()},
 over(){note();const s=G.Hra.S;if(D.cur&&s.lost&&s.btn&&s.btn.k>.5&&s.btn.r){K=G.Meniu.kit;const k=K.u(),r=s.btn.r;const L=K.W()>K.H();K.btn('mapa',L?r[0]+r[2]+88*k:K.W()/2,L?r[1]+r[3]/2:r[1]+r[3]+34*k,150*k,46*k,{label:'Мапа',icon:'map',f:()=>G.Meniu.map()})}},
 icons:{swords(q){q.lineWidth=.24;for(const s of[-1,1]){q.moveTo(-s*.62,.62);q.lineTo(s*.72,-.72);q.moveTo(-s*.72,.12);q.lineTo(-s*.12,.72)}q.stroke()},plus(q){q.moveTo(-.6,0);q.lineTo(.6,0);q.moveTo(0,-.6);q.lineTo(0,.6);q.stroke()},minus(q){q.moveTo(-.6,0);q.lineTo(.6,0);q.stroke()},castle(q){q.moveTo(-.8,.75);q.lineTo(-.8,-.7);for(const a of[-.8,-.18,.44]){q.lineTo(a,-.75);q.lineTo(a+.32,-.75);q.lineTo(a+.32,-.4);if(a<.4)q.lineTo(a+.62,-.4)}q.lineTo(.8,.75);q.lineTo(.24,.75);q.lineTo(.24,.3);q.arc(0,.3,.24,0,Math.PI,true);q.lineTo(-.24,.75);q.closePath();q.fill()},map(q){q.lineWidth=.2;q.moveTo(-.85,-.55);q.lineTo(-.28,-.8);q.lineTo(.28,-.55);q.lineTo(.85,-.8);q.lineTo(.85,.55);q.lineTo(.28,.8);q.lineTo(-.28,.55);q.lineTo(-.85,.8);q.closePath();q.moveTo(-.28,-.8);q.lineTo(-.28,.55);q.moveTo(.28,-.55);q.lineTo(.28,.8);q.stroke()}},
 // картинку мапи тягнемо окремо й не чекаємо на неї: без неї видно землю й числа
 init(c,i,b){cv=c;x=c.getContext('2d');if(G.Dyva){G.Dyva.env({v:()=>({X,Y,cam,W,H,d,land,cN:cN()}),x:()=>x,an,t:()=>M.t,say:s=>fl.push({x:0,y:-2.6,s,t:0,z:.62}),walk:()=>M.walk,stage,fly,snd,calm});G.Dyva.load(G.MAPA_V||1,()=>M.wake())}img=i||null;imb=b||null;M.tiles=t=>{Object.assign(tile,t);ch.clear();M.wake()};if(!i&&G.Image){const v='.webp?v='+(G.MAPA_V||1),get=(n,f)=>{const q=new Image();q.onload=()=>{f(q);ch.clear();M.wake()};q.src='img/'+n+v};get('mapa',q=>img=q);for(const n of['g_lito','g_zyma','g_osin','g_speka','g_tuman'])get(n,q=>tile[n]=q)}if(c.addEventListener&&typeof WheelEvent!=='undefined')c.addEventListener('wheel',wheel,{passive:false})},
 dbg:{get frames(){return frames},REST,KR,busy,cam,X,Y,get sc(){return sc},get lines(){return lines},get g(){return g},pick,attack,ch,mv,stage}};
})(typeof globalThis!=='undefined'?globalThis:window);

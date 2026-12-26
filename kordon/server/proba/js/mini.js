// Мінімапа: де я, що моє, де межа, кого ще можна взяти й де ціль. Картинка малюється раз і чекає, доки щось зміниться (перемога, нова ціль, інший екран); у кадрі лише одна копія й рамка.
// Торкнув малу, відкривається велика; там торкнув замок, видно, хто це, ще раз або «Сюди», і летиш. G.Mini.napad(...) показує, що хтось іде на тебе.
// Так радить документація Squadfall: ETAP-4 (мінікарта на власному малому полотні, не щокадру), ETAP-8 (рухоме окремо від намальованого), ETAP-17 (не малювати того, чого не видно).
(function(G){
'use strict';
const D=G.MD,TAU=Math.PI*2,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
const FROM=8;// зі скількох замків з'являється: до того межу видно й так
let E=null,L=[],pic=null,key='',at=null,sc=null,hold=null,k0=0,tlo=null,tk='';
const mk=(w,h)=>{const c=G.mkCanvas?G.mkCanvas(w,h):document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
const on=()=>D.S.took.length>=FROM;
// місце: вгорі праворуч, навпроти хатинки
const box=()=>{const{W,H,u,land,sa}=E.v(),s=Math.round(land?Math.min(H*.25,132*u):cl(W*.25,84,132));return{x:W-sa.r-10-s,y:sa.t+10,s}};
// що показати: уся моя земля, ціль і той, кого радимо
function kadr(s){let x0=-12,x1=12,y0=-12,y1=12;const add=(x,y,m=0)=>{x0=Math.min(x0,x-m);x1=Math.max(x1,x+m);y0=Math.min(y0,y-m);y1=Math.max(y1,y+m)};for(const o of L)for(let i=0;i<o.n;i+=6)add(o.x[i],o.y[i]);const g=G.Dyva&&G.Dyva.goal();if(g)add(g.s.x,g.s.y,2);const n=D.get(E.nxt()||'0_0');add(n.x,n.y,2);const e=Math.max(x1-x0,y1-y0)*1.14;return{cx:(x0+x1)/2,cy:(y0+y1)/2,k:s/e,g:g&&g.s.id}}
function bake(s,d){const u=E.v().u,q=kadr(s);sc=q;const X=a=>(a-q.cx)*q.k+s/2,Y=b=>(b-q.cy)*q.k+s/2;if(pic)pic.width=1;pic=mk(s*d,s*d);const x=pic.getContext('2d');x.scale(d,d);
 // чужа земля: барви країв великими плямами
 const N=Math.min(44,Math.round(s/2.4)),kk=[q.cx,q.cy,q.k,s,d].join();if(kk!==tk){tk=kk;tlo=mk(s*d,s*d);const z=tlo.getContext('2d'),e=s/N;z.scale(d,d);const P=new Map();for(let j=0;j<N;j++)for(let i=0;i<N;i++){const f=E.kr(D.krai(q.cx+((i+.5)/N-.5)*s/q.k,q.cy+((j+.5)/N-.5)*s/q.k));let p=P.get(f);if(!p)P.set(f,p=[]);p.push([(i+.5)*e,(j+.5)*e])}
  let n=0;for(const[f,p]of P){z.fillStyle=f;if(!n++)z.fillRect(0,0,s,s);z.beginPath();for(const[a,b]of p){z.moveTo(a+e*.95,b);z.arc(a,b,e*.95,0,TAU)}z.fill()}}x.drawImage(tlo,0,0,s,s);
 // моя: обрис той самий, що на мапі, лише рідшими кроками
 x.beginPath();for(const o of L){let a=1e9,b=1e9,f=0;for(let i=0;i<o.n;i++){const p=X(o.x[i]),r=Y(o.y[i]);if(hyp(p-a,r-b)<1.1)continue;a=p;b=r;f++?x.lineTo(p,r):x.moveTo(p,r)}x.closePath()}
 x.fillStyle=E.zem();x.fill('evenodd');x.lineJoin='round';x.lineWidth=2.6;x.strokeStyle='#33233f';x.stroke();x.lineWidth=1.3;x.strokeStyle=E.kol();x.stroke();
 // мої замки, коли їм є місце
 const dot=(a,b,r,f,w)=>{x.beginPath();x.arc(a,b,r,0,TAU);if(w){x.lineWidth=w*2;x.strokeStyle='#33233f';x.stroke()}x.fillStyle=f;x.fill()};
 const t=q.k*8;if(t>2.6)for(const id of D.S.took){const o=D.get(id);dot(X(o.x),Y(o.y),Math.min(1.6*u,t*.16),'#fff0ae')}
 // сусіди за межею: яскраві ті, з ким буде бій на рівних; дрібні бляклі ще засильні або вже заслабкі
 const me=D.me(),A=[],nx=E.nxt();for(const id of D.edge.keys())if(id!==nx&&id!==q.g){const o=D.get(id);const f=D.force(o)/me;A.push([o,f<=.95&&f>.45])}const r=cl(t*.24,1.7*u,2.7*u);A.sort((a,b)=>a[1]-b[1]);for(const[o,m]of A)dot(X(o.x),Y(o.y),m?r:r*.5,m?'#e8402c':'#a5525a',m?.8:0);
 // мій замок, ціль, порада
 const hut=(a,b,r)=>{x.beginPath();x.moveTo(a-r,b+r*.8);x.lineTo(a-r,b-r*.15);x.lineTo(a,b-r);x.lineTo(a+r,b-r*.15);x.lineTo(a+r,b+r*.8);x.closePath();x.lineJoin='round';x.lineWidth=3;x.strokeStyle='#33233f';x.stroke();x.fillStyle=E.kol();x.fill()};hut(X(0),Y(0),3.6*u);
 if(nx){const o=D.get(nx),a=X(o.x),b=Y(o.y),R=4.6*u;if(nx!==q.g){dot(a,b,R,'#ffcb30',1.5);x.lineCap='round';x.lineWidth=1.3*u;x.strokeStyle='#33233f';x.beginPath();for(const e of[-1,1]){x.moveTo(a-e*R*.45,b+R*.45);x.lineTo(a+e*R*.45,b-R*.45)}x.stroke()}}
 if(q.g){const o=D.get(q.g),it=G.Dyva.of(q.g),a=cl(X(o.x),9*u,s-9*u),b=cl(Y(o.y),9*u,s-9*u);dot(a,b,8*u,'#fffaf0',1.4);G.Dyva.icon(x,it.k,a,b,14*u)}
 return pic}
function draw(dt){if(!on()&&!A.length){at=null;return}const{X,Y,cam,W,H,d,u}=E.v(),x=E.x(),b=box(),s=b.s,q=[D.stamp,E.nxt(),s,d,L.length,D.edge.size,D.me(),E.kol(),E.zem()].join();if(q!==key||!pic){key=q;bake(s,d)}
 k0=E.calm()?1:Math.min(1,k0+dt*4);at=b;const e=k0<1?1-Math.pow(1-k0,3):1;x.save();if(e<1){x.translate(b.x+s,b.y);x.scale(e,e);x.translate(-b.x-s,-b.y)}
 const R=11*u,p=3.5*u,rr=(a,c,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,c,w,h,r):x.rect(a,c,w,h)};rr(b.x-p,b.y-p+3*u,s+2*p,s+2*p,R+p);x.fillStyle='#d9c39a';x.fill();rr(b.x-p,b.y-p,s+2*p,s+2*p,R+p);x.fillStyle='#fff4dc';x.fill();
 rr(b.x,b.y,s,s,R);x.clip();x.drawImage(pic,b.x,b.y,s,s);
 napady(x,a=>(a-sc.cx)*sc.k+s/2+b.x,a=>(a-sc.cy)*sc.k+s/2+b.y,u*.8);
 // де я зараз дивлюсь
 ramka(x,sc,b.x,b.y,s,cam.x,cam.y,W/cam.c,H/cam.c,u);x.restore();
 // хтось іде на мене: рамка блимає
 if(A.length){const q=E.calm()?1:.5+.5*Math.sin(chas()*7);x.save();x.globalAlpha=.25+.75*q;rr(b.x-p*.5,b.y-p*.5,s+p,s+p,R+p*.5);x.lineWidth=p*1.5;x.strokeStyle='#e8402c';x.stroke();x.restore()}}
const ramka=(x,q,bx,by,s,cx,cy,w0,h0,u)=>{const w=Math.max(7*u,w0*q.k),h=Math.max(7*u,h0*q.k),a=cl((cx-q.cx)*q.k+s/2-w/2,2-w*.5,s-2-w*.5)+bx,c=cl((cy-q.cy)*q.k+s/2-h/2,2-h*.5,s-2-h*.5)+by;x.beginPath();x.roundRect?x.roundRect(a,c,w,h,3*u):x.rect(a,c,w,h);x.lineWidth=3.6*u;x.strokeStyle='rgba(51,35,63,.75)';x.stroke();x.lineWidth=1.8*u;x.strokeStyle='#fff';x.stroke()};

// ---- напад: хто звідки йде й скільки ще. G.Mini.napad(звідки, куди, секунд, {nik}); звідки й куди це id замку або [x,y]. Повертає функцію, що прибирає стрілу ----
let A=[];const chas=()=>G.MINI_T?G.MINI_T():Date.now()/1000,tochka=p=>{if(Array.isArray(p))return p;const o=D.get(p);return[o.x,o.y]};
function napad(z,k,T,o={}){const n={a:tochka(z),b:tochka(k),id:Array.isArray(k)?null:k,z:Array.isArray(z)?null:z,T:Math.max(1,+T||1),t:chas(),nik:o.nik||(Array.isArray(z)?'':D.get(z).n)};A.push(n);if(E&&E.wake)E.wake();if(E&&A.length===1){E.snd('bu',40,.55);E.snd('bu',40,.55,.2)}return()=>{A=A.filter(e=>e!==n)}}
const zhyvi=()=>{const t=chas();if(A.some(n=>t-n.t>=n.T))A=A.filter(n=>t-n.t<n.T);return A};
function napady(x,X,Y,u){for(const n of zhyvi()){const t=chas(),p=cl((t-n.t)/n.T,0,1),a=X(n.a[0]),b=Y(n.a[1]),c=X(n.b[0]),e=Y(n.b[1]),l=hyp(c-a,e-b)||1,dx=(c-a)/l,dy=(e-b)/l,g=Math.min(l*.16,26*u),mx=(a+c)/2+dy*g,my=(b+e)/2-dx*g,at=k=>[(1-k)*(1-k)*a+2*k*(1-k)*mx+k*k*c,(1-k)*(1-k)*b+2*k*(1-k)*my+k*k*e],lin=(f,z)=>{x.beginPath();for(let i=0;i<=14;i++){const q=at(f+(z-f)*i/14);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])}x.stroke()};
  x.save();x.lineCap='round';x.lineJoin='round';const w=3*u;x.setLineDash([w*1.1,w*2]);x.lineWidth=w*.9;x.strokeStyle='rgba(120,20,30,.75)';lin(p,1);x.setLineDash([]);x.lineWidth=w*2.1;x.strokeStyle='#33233f';lin(0,Math.max(.02,p));x.lineWidth=w*1.15;x.strokeStyle='#ff4a34';lin(0,Math.max(.02,p));
  const q=at(p),v=at(Math.max(0,p-.03)),f=p>.01?Math.atan2(q[1]-v[1],q[0]-v[0]):Math.atan2(my-b,mx-a),R=6.5*u;x.save();x.translate(q[0],q[1]);x.rotate(f);x.beginPath();x.moveTo(R*1.15,0);x.lineTo(-R*.75,-R*.95);x.lineTo(-R*.3,0);x.lineTo(-R*.75,R*.95);x.closePath();x.lineWidth=2.6*u;x.strokeStyle='#33233f';x.stroke();x.fillStyle='#ff4a34';x.fill();x.restore();
  const m=E.calm()?.5:(t*1.1)%1;x.globalAlpha=1-m*.8;x.lineWidth=2.2*u;x.strokeStyle='#ff4a34';x.beginPath();x.arc(c,e,(5+m*9)*u,0,TAU);x.stroke();x.restore()}}

// ---- палець на малій: відкриває велику; коли хтось нападає, то одразу до того замку ----
const inn=(a,b)=>!!at&&a>at.x-7&&a<at.x+at.s+9&&b>at.y-9&&b<at.y+at.s+8;
function down(id,a,b){if(V)return vdown(id,a,b);if(!inn(a,b))return false;hold={id};return true}
function move(id,a,b){if(V)return vmove(id,a,b);return!!hold&&hold.id===id}
function up(id,a,b,no){if(V)return vup(id,a,b,no);if(!hold||hold.id!==id)return false;hold=null;if(no||!at)return true;const n=zhyvi()[0];if(n){politaty(n.b[0],n.b[1]);return true}vidkryty();return true}
const politaty=(x,y)=>{const{cam,cN}=E.v(),c=Math.max(cam.c,cN*.9),n=nudge(x,y+.6,c);E.snd('lu',72,.26);E.snd('lu',79,.2,.06);E.fly(n[0],n[1],c,.45)};

// ================= велика: квадрат на ширину екрана (лежачи на висоту) =================
// Поки відкрита, мапа під нею не малюється: лежить знімок останнього кадру, притемнений. Сама картинка малюється раз зі своїх даних у свій розмір і зникає, коли закрили.
let V=null,VP=new Map(),shch=null;
function vidkryty(){const{cam,W,H}=E.v();V={k:0,W,H,x:cam.x,y:cam.y,id:null,v:null,q:null,pic:null,tl:null,bg:null,t:0,st:0};VP.clear();shch=null;V.id=blyz(cam.x,cam.y,9)||'0_0';E.snd('lu',69,.26);E.snd('lu',76,.2,.06);E.wake()}
function zakryty(){if(!V)return;for(const k of['pic','bg'])if(V[k])V[k].width=1;V=null;VP.clear();shch=null;hold=null;k0=1;E.snd('lu',64,.2);E.wake()}
// замок (або гора чи озеро) коло місця
function blyz(x,y,r){let b=null,q=r;for(const s of D.inBox(x-r,y-r,x+r,y+r)){const l=hyp(s.x-x,s.y-y)*(s.hole?1.5:s.me?.75:1);if(l<q){q=l;b=s.id}}return b}
function rozmir(){const{W,H,u,land,sa}=E.v(),p=8*u;if(land){const s=Math.round(Math.min(H-sa.t-sa.b-16-2*p,(W-sa.l-sa.r-40)*.62)),w=Math.round(Math.min(300*u,W-sa.l-sa.r-s-3*p-20)),l=sa.l+(W-sa.l-sa.r-s-w-3*p)/2,t=sa.t+(H-sa.t-sa.b-s-2*p)/2;return{x:l+p,y:t+p,s,p,X:l,Y:t,W:s+w+3*p,H:s+2*p,ix:l+s+2*p,iy:t+p,iw:w,ih:s}}
 const ih=76*u,s=Math.round(Math.min(W-8-2*p,H-sa.t-sa.b-ih-3*p-16)),l=(W-s-2*p)/2,h=s+ih+3*p,t=sa.t+(H-sa.t-sa.b-h)/2;return{x:l+p,y:t+p,s,p,X:l,Y:t,W:s+2*p,H:h,ix:l+p,iy:t+s+2*p,iw:s,ih}}
function pekty(s,d){const u=E.v().u,q={...V.v},X=a=>(a-q.cx)*q.k+s/2,Y=b=>(b-q.cy)*q.k+s/2,h=s/2/q.k,t=q.k*8;if(V.pic)V.pic.width=1;const c=V.pic=mk(s*d,s*d),x=c.getContext('2d');V.q=q;x.scale(d,d);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 // чужа земля: одна точка на пляму й розтягнуто, тож краї сходяться м'яко
 {const N=cl(Math.round(s/2.8),90,150),z=mk(N,N),y=z.getContext('2d'),e=s/N;const I=y.createImageData(N,N),C={};for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k+=4){const n=D.krai(q.cx+((i+.5)/N-.5)*s/q.k,q.cy+((j+.5)/N-.5)*s/q.k),c=C[n]||(C[n]=[1,3,5].map(e=>parseInt(E.kr(n).slice(e,e+2),16)));I.data[k]=c[0];I.data[k+1]=c[1];I.data[k+2]=c[2];I.data[k+3]=255}y.putImageData(I,0,0);x.imageSmoothingQuality='medium';x.drawImage(z,0,0,N,N,0,0,s,s);x.imageSmoothingQuality='high';z.width=1}
 x.beginPath();for(const o of L){let a=1e9,b=1e9,f=0;for(let i=0;i<o.n;i++){const p=X(o.x[i]),r=Y(o.y[i]);if(hyp(p-a,r-b)<1.4)continue;a=p;b=r;f++?x.lineTo(p,r):x.moveTo(p,r)}x.closePath()}x.fillStyle=E.zem();x.fill('evenodd');x.lineJoin='round';x.lineWidth=4*u;x.strokeStyle='#33233f';x.stroke();x.lineWidth=2.2*u;x.strokeStyle=E.kol();x.stroke();
 // замки тими самими малюнками: свої й ті, з ким межую, на повну, далекі бліді
 const S=D.inBox(q.cx-h-4,q.cy-h-4,q.cx+h+4,q.cy+h+4).sort((a,b)=>a.y-b.y),e=q.k*(t<34?1.75:t<60?1.45:1.15),me=D.me();
 for(const o of S){const a=X(o.x),b=Y(o.y),my=D.own(o);if(o.hole){if(t<15*u&&o.hole==='hora')continue;if(o.hole==='ozero'){x.beginPath();x.ellipse(a,b,q.k*2.5,q.k*1.8,0,0,TAU);x.fillStyle=E.wat(my?'':D.krai(o.x,o.y));x.fill()}else E.hora(x,a,b+q.k*.7,q.k*1.1,my?'':D.krai(o.x,o.y));continue}
  const m=my||D.edge.has(o.id);
  // дрібно: замість замків крапки, далеких не видно зовсім
  if(t<15*u&&!o.me){if(!m&&!o.kr)continue;const f=D.force(o)/me,z=my?1.5*u:f<=.95&&f>.45?3*u:2*u;x.beginPath();x.arc(a,b,z,0,TAU);if(!my){x.lineWidth=2*u;x.strokeStyle='#33233f';x.stroke()}x.fillStyle=my?'#fff0ae':m?'#e8402c':'#a5525a';x.fill()}
  else{x.globalAlpha=m||o.me?1:.5;E.zamok(x,o,a,b,o.me?(t<15*u?Math.max(e*2.4,3.4*u):e*1.25):o.kr?e*1.1:e);x.globalAlpha=1}
  const dv=G.Dyva&&G.Dyva.of(o.id);if(dv&&!my){const z=cl(t*.5,13*u,30*u);G.Dyva.icon(x,dv.k,a+t*.27,b-t*.1,z)}
  // число тому, з ким можна битись, коли йому є місце
  if(m&&!my&&t>44*u){const f=D.force(o),z=cl(t*.17,9.5*u,13*u),n=E.nf(f);x.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';const w=x.measureText(n).width+z*1.1;x.beginPath();const B=b+t*.27;x.roundRect?x.roundRect(a-w/2,B-z*.75,w,z*1.5,z*.75):x.rect(a-w/2,B-z*.75,w,z*1.5);x.fillStyle=f>me*1.25?'#d8402c':'#33233f';x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(n,a,B+z*.06)}}
 // кого радимо й куди йдемо
 const nx=E.nxt(),g=G.Dyva&&G.Dyva.goal();if(nx){const o=D.get(nx),R=cl(t*.17,7*u,12*u),a=X(o.x),b=Y(o.y)-t*.42-R*.4;x.beginPath();x.moveTo(a-R,b-R*.85);x.lineTo(a+R,b-R*.85);x.lineTo(a,b+R*.85);x.closePath();x.lineWidth=5*u;x.strokeStyle='#33233f';x.stroke();x.fillStyle='#ffcb30';x.fill()}
 if(g){const it=g.it,R=13*u,a=cl(X(g.s.x),R+3,s-R-3),b=cl(Y(g.s.y)-t*.36,R+3,s-R-3);x.beginPath();x.arc(a,b,R,0,TAU);x.lineWidth=4*u;x.strokeStyle='#33233f';x.stroke();x.fillStyle='#fffaf0';x.fill();G.Dyva.icon(x,it.k,a,b,R*1.65)}}
function velyka(dt,K){const{W,H,d,u,land,cam}=E.v(),x=E.x();if(W!==V.W||H!==V.H){zakryty();return false}const R=rozmir(),s=R.s;
 if(!V.bg){const c=V.bg=mk(W/2,H/2),q=c.getContext('2d');q.imageSmoothingEnabled=true;q.drawImage(E.cv(),0,0,W/2,H/2);q.fillStyle='rgba(30,24,48,.62)';q.fillRect(0,0,W,H);const z=kadr(s);V.b={cx:z.cx,cy:z.cy,k:z.k};V.v={...V.b};V.z=1}
 if(!V.q||!VP.size&&(V.st+=dt)>.12&&(V.v.k!==V.q.k||V.v.cx!==V.q.cx||V.v.cy!==V.q.cy))pekty(s,d);
 V.t+=dt;V.k=E.calm()?1:Math.min(1,V.k+Math.min(dt,.034)*5);const e=1-Math.pow(1-V.k,3),v=V.v,q=V.q,X=a=>(a-v.cx)*v.k+s/2+R.x,Y=b=>(b-v.cy)*v.k+s/2+R.y;
 x.save();x.imageSmoothingEnabled=true;x.drawImage(V.bg,0,0,W,H);if(e<1){const b=box(),k=b.s/s+(1-b.s/s)*e;x.translate(b.x*(1-e)+R.x*e,b.y*(1-e)+R.y*e);x.scale(k,k);x.translate(-R.x,-R.y)}
 const rr=(a,c,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,c,w,h,r):x.rect(a,c,w,h)};rr(R.X,R.Y+4*u,R.W,R.H,20*u);x.fillStyle='#d9c39a';x.fill();rr(R.X,R.Y,R.W,R.H,20*u);x.fillStyle='#fff4dc';x.fill();
 x.save();rr(R.x,R.y,s,s,13*u);x.clip();{const k=v.k/q.k,z=s*k;x.fillStyle='#d9c39a';x.fillRect(R.x,R.y,s,s);x.drawImage(V.pic,X(q.cx)-z/2,Y(q.cy)-z/2,z,z)}
 const S=V.id&&D.get(V.id);if(S&&!S.hole){const r=cl(v.k*3.1,13*u,40*u)*(S.me?1.55:1),m=E.calm()?0:Math.sin(V.t*5)*1.5*u;x.beginPath();x.ellipse(X(S.x),Y(S.y+.3),r+m,(r+m)*.8,0,0,TAU);x.lineWidth=5*u;x.strokeStyle='#33233f';x.stroke();x.lineWidth=2.6*u;x.strokeStyle='#fff';x.stroke()}
 napady(x,X,Y,u*1.35);ramka(x,v,R.x,R.y,s,V.x,V.y,W/Math.max(cam.c,1),H/Math.max(cam.c,1),u*1.2);x.restore();
 // хто це
 const T=(t,a,b,z,o)=>K.text(t,a,b,z,{c:'#33233f',al:'left',...o}),n=zhyvi()[0],l=R.ix+6*u,w=R.iw-12*u,my=S&&D.own(S);let nm='',o1='',ic=0;
 if(n&&S&&n.id===S.id){nm='На тебе йде '+(n.nik||'сусід');o1='Буде тут за '+Math.max(1,Math.ceil(n.T-(chas()-n.t)))+' с'}
 else if(!S||S.hole){nm=S&&S.hole==='ozero'?'Озеро':S?'Гора':'';o1=S?my?'На твоїй землі':'Ніхто не живе':''}
 else if(S.me){nm=G.Nik&&G.Nik.v||'Твій замок';o1=E.nf(D.me())+' людей'}
 else{nm=S.n;const f=D.force(S);o1=my?'Уже твій':E.nf(f)+' людей, '+(f>D.me()*1.25?'дужчий за тебе':f>D.me()*.72?'майже рівний':'слабший');ic=my?0:1}
 const zl=cl(R.ih*.3,72*u,190*u),bw=land?w:112*u,bh=52*u,kw=land?w:w-bw-10*u,y0=land?R.iy+58*u:R.iy+R.ih/2-13*u;let a=l;const vis=e>.98;
 if(S&&!S.hole){const z=land?zl:50*u;x.save();x.beginPath();x.rect(l-4*u,land?R.iy:R.iy-2*u,z+8*u,R.ih);x.clip();E.zamok(x,S,l+z/2,(land?R.iy+zl*.62:R.iy+R.ih/2+6*u),z/(S.me?5.4:S.kr?3.9:3.1));x.restore();if(land){}else a=l+z+10*u}
 const ty=land?R.iy+zl+34*u:y0,tw=land?w:l+kw-a;let hx=a;if(S&&S.druh){sertse(x,a+8*u,ty,8*u);hx+=22*u}T(nm,hx,ty,18,{w:900,max:tw-(hx-a)});let ox=a;const oy=ty+25*u;if(ic&&S.vd&&!S.nik){E.znak(S.vd,a+8*u,oy,8.5*u,'#d8402c');ox+=22*u}T(o1,ox,oy,13.5,{c:'#7a6a86',max:tw-(ox-a)});
 if(land&&G.Dyva&&S&&!my){const dv=G.Dyva.of(S.id);if(dv)G.Dyva.icon(x,dv.k,l+w-36*u,R.iy+zl*.72,64*u)}
 x.restore();if(vis){K.btn('mtudy',land?l+w/2:l+w-bw/2,land?R.iy+R.ih-bh/2-6*u:R.iy+R.ih/2-2*u,bw,bh,{kind:'gold',label:'Сюди',big:19,f:tudy});const q=40*u;K.btn('mx',R.X+R.W-q*.5-6*u,R.Y+q*.5+6*u,q,q,{icon:'x',kind:'ghost',round:1,f:zakryty})}
 return true}
const sertse=(x,a,b,r)=>{x.save();x.translate(a,b);x.scale(r,r);x.beginPath();x.moveTo(0,.95);x.bezierCurveTo(-1.5,-.1,-.85,-1.15,0,-.4);x.bezierCurveTo(.85,-1.15,1.5,-.1,0,.95);x.closePath();x.fillStyle='#e0432f';x.fill();x.restore()};
// летимо: до чужого замку, з яким є межа, одразу з його карткою
function tudy(){const s=V.id&&D.get(V.id),x=V.x,y=V.y;zakryty();if(s&&!s.hole&&!s.me&&!D.own(s)&&hyp(s.x-x,s.y-y)<4&&!A.some(n=>n.id===s.id))E.pick(s.id);else politaty(x,y)}
const naS=(a,b)=>{const R=rozmir(),v=V.v;return[(a-R.x-R.s/2)/v.k+v.cx,(b-R.y-R.s/2)/v.k+v.cy]},vsered=(a,b)=>{const R=rozmir();return a>=R.x&&b>=R.y&&a<=R.x+R.s&&b<=R.y+R.s},mezhi=()=>{const R=rozmir(),v=V.v,b=V.b,h=R.s/2;v.k=cl(v.k,b.k,b.k*5);const m=h/b.k-h/v.k;v.cx=cl(v.cx,b.cx-m,b.cx+m);v.cy=cl(v.cy,b.cy-m,b.cy+m)};
function vdown(id,a,b){V.st=0;VP.set(id,[a,b]);if(VP.size===1)V.d={a,b,go:0,in:vsered(a,b)};else if(VP.size===2){const[p,q]=[...VP.values()],m=naS((p[0]+q[0])/2,(p[1]+q[1])/2);shch={l:hyp(p[0]-q[0],p[1]-q[1])||1,k:V.v.k,m};V.d.go=2}return true}
function vmove(id,a,b){if(!VP.has(id))return true;VP.set(id,[a,b]);V.st=0;const g=V.d;if(VP.size===2&&shch){const[p,q]=[...VP.values()],R=rozmir();V.v.k=shch.k*hyp(p[0]-q[0],p[1]-q[1])/shch.l;V.v.k=cl(V.v.k,V.b.k,V.b.k*5);V.v.cx=shch.m[0]-((p[0]+q[0])/2-R.x-R.s/2)/V.v.k;V.v.cy=shch.m[1]-((p[1]+q[1])/2-R.y-R.s/2)/V.v.k;mezhi();return true}
 if(g&&g.in&&g.go<2&&(g.go||hyp(a-g.a,b-g.b)>7)){g.go=1;const R=rozmir(),p=naS(cl(a,R.x,R.x+R.s),cl(b,R.y,R.y+R.s));V.x=p[0];V.y=p[1];V.id=blyz(p[0],p[1],5);
  // біля краю збільшеної картинка сама посувається
  const m=26*E.v().u,w=x=>x/V.v.k*.12;if(a<R.x+m)V.v.cx-=w(R.x+m-a);if(a>R.x+R.s-m)V.v.cx+=w(a-R.x-R.s+m);if(b<R.y+m)V.v.cy-=w(R.y+m-b);if(b>R.y+R.s-m)V.v.cy+=w(b-R.y-R.s+m);mezhi()}return true}
function vup(id,a,b,no){if(!VP.delete(id))return true;V.st=0;if(VP.size){shch=null;return true}shch=null;const g=V.d;V.d=null;if(!g||g.go||no)return true;if(!g.in){const R=rozmir();if(a<R.X||b<R.Y||a>R.X+R.W||b>R.Y+R.H)zakryty();return true}
 const p=naS(a,b),t=blyz(p[0],p[1],Math.max(5,20*E.v().u/V.v.k));if(t&&t===V.id&&V.tk){tudy();return true}V.id=t;V.tk=!!t;const s=t&&D.get(t);V.x=s?s.x:p[0];V.y=s?s.y:p[1];E.snd('lu',s?74:62,.24);return true}
function wheel(a,b,dy){if(!V||!V.v)return;const p=naS(a,b),R=rozmir();V.st=0;V.v.k=cl(V.v.k*Math.exp(-cl(dy,-120,120)*.0025),V.b.k,V.b.k*5);V.v.cx=p[0]-(a-R.x-R.s/2)/V.v.k;V.v.cy=p[1]-(b-R.y-R.s/2)/V.v.k;mezhi()}

// камера зупиняється так, щоб мінімапа не лягла на замок із числом чи на дивину: зсув до чотирьох клітинок, на широкому екрані до шести
function nudge(x,y,c){if(!E||!on())return[x,y];const{W,H}=E.v();if(!W)return[x,y];const b=box(),p=6,l=(b.x-p-W/2)/c,r=(b.x+b.s+p-W/2)/c,t=(b.y-p-H/2)/c,m=(b.y+b.s+p-H/2)/c,N=[];for(const s of D.inBox(x+l-9,y+t-9,x+r+9,y+m+9)){if(s.hole)continue;const nx=s.id===E.nxt(),w=s.me?4.2:s.kr||nx?2.6:1.6;N.push([s.x-w,s.y-(s.me?4:2),s.x+w,s.y+(s.me?3:s.kr||nx?2.8:2),nx?16:3]);const o=G.Dyva&&G.Dyva.of(s.id);if(o&&!G.Dyva.has(o)){const q=G.Dyva.away(o);N.push([q[0]-1,q[1]-2.4,q[0]+1,q[1]+.4,2])}}
 if(G.Dyva)for(const o of G.Dyva.ALL)if(G.Dyva.has(o)){const q=G.Dyva.place(o),z=o.cil?1.4:.9;N.push([q[0]-z,q[1]-z*2.2,q[0]+z,q[1]+.4,2])}
 let best=[x,y],bq=1e9;const Z=W>H?14:9;for(let i=-Z;i<=Z;i++)for(let j=-Z;j<=Z;j++){const a=x+i*.4,e=y+j*.4;let v=hyp(i,j)*.05;if(v>=bq)continue;for(const n of N){const w=Math.min(a+r,n[2])-Math.max(a+l,n[0]),h=Math.min(e+m,n[3])-Math.max(e+t,n[1]);if(w>0&&h>0)v+=n[4]*(.4+w*h/8)}if(v<bq){bq=v;best=[a,e]}}return best}

G.Mini={env:e=>E=e,land:l=>{L=l},draw,down,move,up,nudge,box:()=>E&&on()?box():null,get at(){return at},hide(){at=null},open(){if(V)zakryty();k0=1;hold=null;at=null},napad,napady:()=>zhyvi(),vidkryty,zakryty,velyka,wheel,get vidkr(){return!!V},get V(){return V},rozmir,busy:()=>!!V&&(V.k<1||VP.size>0||V.st<.2),get sc(){return sc},get pic(){return pic},get key(){return key},FROM};
})(typeof globalThis!=='undefined'?globalThis:window);

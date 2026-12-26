// Вигляд: одна земля у двох погодах. Під моїм кольором літо, під його зима; кордон це край снігової ковдри.
// Правила тут не живуть. Земля печеться раз, підмальовується лише там, де зрушила лінія; люди, дерева й хатки це готові картинки 1:1.
(function(G){
'use strict';
const W=G.BW,INK='#33233f',TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,mk=(w,h)=>{const c=G.mkCanvas?G.mkCanvas(w,h):document.createElement('canvas');c.width=w;c.height=h;return c};
const COL=[{c:'#ffcb30',d:'#d98e17',l:'#fff1b8'},{c:'#e0432f',d:'#a62a26',l:'#ffc0ae'}];
const FONT='KorInter,Inter,system-ui,sans-serif';
// Місцевості. Мій бік завжди літо, його бік своя погода. lip: бік і верх ковдри, sh: тінь, road/mud/pole/vo: [моє, його], kv: що росте чи лежить дрібне на його землі
const LITO={tr:'#8fb447',road:['#b98f5c','#d9b584'],mud:'#b08a58',vo:['#4f9dbd','#8fd0e0','#d9c08c','#38809f'],pole:[['#e8c04a','#c99a2c'],['#b98556','#96673f'],['#7fa83c','#5f8a2f']],kv:['#ffffff','#ffd64f','#ef5a45','#ff9fb6'],sv:['rgba(255,226,130,.26)','rgba(24,70,70,.22)']};
const LOC={
 zyma:{tr:'#f4f6fb',lip:'#a6bbe2',lip2:'#7f98cb',hi:'#ffffff',sh:'rgba(40,52,92,.30)',road:['#b9c8e6','#dde6f5'],mud:'#c3cfe8',pole:['#e3eaf7','#c4d1ea'],vo:['#a9cbe6','#e6f2fb','#cfdcf0','#8fb2d8'],kv:0,sv:['rgba(255,214,170,.30)','rgba(70,92,170,.22)']},
 osin:{tr:'#b17957',lip:'#8a4f38',lip2:'#5f3529',hi:'#d8c4ac',sh:'rgba(48,36,40,.34)',road:['#7c5340','#d6b186'],mud:'#855a43',pole:['#a9772f','#8a5d24'],vo:['#5b8a9c','#a9c6c4','#a87c58','#456f82'],kv:['#d9512b','#e98a2f','#f0c04a','#b93a26'],sv:['rgba(255,214,160,.16)','rgba(92,48,44,.18)']},
 speka:{tr:'#efd292',lip:'#c08a45',lip2:'#96642f',hi:'#fbe7b4',sh:'rgba(74,48,34,.30)',road:['#c79a5a','#f2dcaa'],mud:'#c39550',pole:['#cda25a','#b0854a'],vo:['#4fa3ab','#9bd6d2','#c99a52','#3a858f'],kv:['#a78a4a','#c9a35f','#8f7a42','#f6e3b0'],sv:['rgba(255,236,170,.30)','rgba(150,70,40,.20)']},
 tuman:{tr:'#83a592',lip:'#4c7465',lip2:'#365a50',hi:'#b9d6c6',sh:'rgba(24,42,46,.34)',road:['#6f7f70','#93a290'],mud:'#5f7766',pole:['#668b74','#527561'],vo:['#4d7580','#8fb3b2','#5d7a66','#3d6069'],kv:['#d6e8dc','#a9c9b8','#c9d8a2','#e6f0e4'],sv:['rgba(220,240,235,.20)','rgba(30,50,80,.28)']}};LOC.lid=LOC.zyma;
const GAI=['pin','pin','pinc','oak','oakc'],ODN=['oak','oakc','pinc'];
const V={w:0,h:0,d:1,c:10,H:70,land:false,ox:0,oy:0,loc:LOC.zyma,mis:'zyma',lvl:-1};
let cv,x,img,seed=0,D={},da=null,db=null,gr=[null,null],base=null,bx=null,need=true,plan0=null;
const pock=[],nums=[],puf=[],hats=[],fall=[],caps=[];
const X=(a,b)=>V.land?V.ox+(V.H-b)*V.c:V.ox+a*V.c,Y=(a,b)=>V.land?V.oy+a*V.c:V.oy+b*V.c;
const back=(p,q)=>V.land?[(q-V.oy)/V.c,V.H-(p-V.ox)/V.c]:[(p-V.ox)/V.c,(q-V.oy)/V.c];
const lenFor=(w,h)=>{const L=Math.max(w,h),S=Math.min(w,h);return cl(Math.round(W*L/S),58,88)};
const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};

// ---------- картинки під точний розмір екрана: далі лише копіювання без перерахунку ----------
const SZ=n=>n[0]==='z'&&(n[1]==='v'||n[1]==='l'||+n[1]>=0)?[2.95,2.85,2.62,2.42][+n[1]||0]:/^(hata|zuby|koni)/.test(n)?2.42:/^m/.test(n)&&n[2]==='3'?1.9:/^m\d2/.test(n)?1.7:/^(m|hat\d)/.test(n)?1.54:/^(pin|oak)/.test(n)?2.1:/^opud/.test(n)?2.3:/^fl/.test(n)?2.2:1.8;
// місцевість має свій аркушик: що в ньому є, те замінює спільне. Поки вантажиться, стоїть зима
const LI={};function lok(m){V.mis=m=LOC[m]?m:'zyma';V.loc=LOC[m];const A=G.LOCATL&&G.LOCATL[m];if(!A||LI[m])return;const go=i=>{LI[m]=i;if(V.mis===m&&V.w&&G.B){kartky();ground()}};if(G.loadImg){G.loadImg('img/l_'+m+'.webp',go);return}if(typeof Image==='undefined')return;const i=new Image();i.onload=()=>go(i);i.src='img/l_'+m+'.webp'+(G.VER||'')}
const src=n=>{const A=G.LOCATL&&G.LOCATL[V.mis],q=LI[V.mis];return q&&A[n]?[A[n],q,q.width/A._[0]]:[G.ATLAS[n],img,img.width/G.ATLAS._[0]]};
let kk='';function kartky(){const A=G.ATLAS,k=V.c*V.d,L=[];if(!A||!img)return;const key=k+V.mis+!!LI[V.mis]+V.lvl;if(key===kk)return;kk=key;for(const n in A){if(n==='_'||/^(t|g|br)\d|^gs/.test(n)||V.lvl>=0&&/^z\d/.test(n)&&+n[1]!==V.lvl)continue;const[m,i,f]=src(n),s=SZ(n)*k/m[6];L.push({n,m,i,f,s,w:Math.ceil(m[2]*s)+2,h:Math.ceil(m[3]*s)+2})}
  L.sort((a,b)=>b.h-a.h);const Q=Math.min(2048,Math.max(1024,L[0].w));let a=0,b=0,r=0;for(const o of L){if(a+o.w>Q){a=0;b+=r;r=0}o.x=a;o.y=b;a+=o.w;r=Math.max(r,o.h)}
  if(da)da.width=da.height=1;da=mk(Q,b+r);const q=da.getContext('2d');q.imageSmoothingQuality='high';D={};
  for(const{n,m,i,f,s,w,h,x:u,y:v}of L){q.drawImage(i,m[0]*f,m[1]*f,m[2]*f,m[3]*f,u+1,v+1,m[2]*s,m[3]*s);D[n]=[u,v,w,h,m[4]*s+1,m[5]*s+1,0]}
  // що стоїть, те запечене в землю. Коли хтось заходить за нього, кладемо зверху копію без тіні
  const N=L.filter(o=>/^(z|hata|zuby|koni|pin|oak|bush|rock|hay|opud)/.test(o.n));let e=0,g=0,j=0;for(const o of N){if(e+o.w>Q){e=0;g+=j;j=0}o.u=e;o.v=g;e+=o.w;j=Math.max(j,o.h)}
  if(db)db.width=db.height=1;db=mk(Q,g+j);const y=db.getContext('2d',{willReadFrequently:true});for(const o of N)y.drawImage(da,o.x,o.y,o.w,o.h,o.u,o.v,o.w,o.h);try{const i=y.getImageData(0,0,Q,g+j),a=i.data;for(let k=3;k<a.length;k+=4)if(a[k]<150)a[k]=a[k-1]=a[k-2]=a[k-3]=0;y.putImageData(i,0,0);const c=mk(Q,g+j);c.getContext('2d').drawImage(db,0,0);db.width=1;db=c;for(const o of N)D[o.n][6]=[o.u,o.v]}catch(z){}}
// картинка n якорем у точку екрана (точки CSS); q: полотно в справжніх точках
const put=(q,n,a,b,o)=>{const m=D[n];if(!m)return;const u=Math.round(a*V.d-m[4]),v=Math.round(b*V.d-m[5]);if(q===x)mark(u,v,m[2],m[3]);if(o&&m[6])q.drawImage(db,m[6][0],m[6][1],m[2],m[3],u,v,m[2],m[3]);else q.drawImage(da,m[0],m[1],m[2],m[3],u,v,m[2],m[3])};
// що в цьому кадрі намальовано поверх землі: наступний кадр поверне землю лише там
const SN=30,SC=14,gd=new Uint8Array(SN*SC);let sh_=1,sw_=1,all=2;const wipe=()=>gd.fill(0);
function mark(a,b,w,h){const j0=cl((b-2)/sh_|0,0,SN-1),j1=cl((b+h+2)/sh_|0,0,SN-1),i0=cl((a-2)/sw_|0,0,SC-1),i1=cl((a+w+2)/sw_|0,0,SC-1);for(let j=j0;j<=j1;j++)gd.fill(1,j*SC+i0,j*SC+i1+1)}
// вертаємо землю під торішнім кадром: однакові відрізки сусідніх рядків одним прямокутником
function restore(){for(let j=0;j<SN;j++)for(let i=0;i<SC;i++){if(!gd[j*SC+i])continue;let e=i;while(e<SC&&gd[j*SC+e])e++;let k=j+1;for(;k<SN;k++){let ok=!(i>0&&gd[k*SC+i-1])&&!(e<SC&&gd[k*SC+e]);for(let u=i;ok&&u<e;u++)if(!gd[k*SC+u])ok=false;if(!ok)break}for(let v=j;v<k;v++)gd.fill(0,v*SC+i,v*SC+e);const a=Math.floor(i*sw_),b=Math.floor(j*sh_);cop(x,base,a,b,Math.ceil(e*sw_)-a,Math.ceil(k*sh_)-b)}}
const mk4=(a,b,w,h)=>mark(a*V.d,b*V.d,w*V.d,h*V.d);
const putk=(q,n,a,b,kx,ky,r)=>{const m=D[n];if(!m)return;const d=V.d;if(q===x){const e=Math.max(m[2]*Math.abs(kx),m[3]*Math.abs(ky))*(r?1:.5)+m[2]*.5;mark(a*d-e,b*d-m[5]*ky-(r?m[2]:0),e*2,m[3]*ky+(r?m[2]*2:0))}if(!r){q.drawImage(da,m[0],m[1],m[2],m[3],a*d-m[4]*kx,b*d-m[5]*ky,m[2]*kx,m[3]*ky);return}q.translate(a*d,b*d);q.rotate(r);q.drawImage(da,m[0],m[1],m[2],m[3],-m[4]*kx,-m[5]*ky,m[2]*kx,m[3]*ky);q.setTransform(1,0,0,1,shx,shy)};
let shx=0,shy=0;

function size(w,h,d,H){V.w=w;V.h=h;V.d=d;V.H=H;V.land=w>h;const L=Math.max(w,h),S=Math.min(w,h);V.c=Math.min(S/W,L/H);lok(G.B&&G.B.mis||'zyma');V.ox=(w-(V.land?H:W)*V.c)/2;V.oy=(h-(V.land?W:H)*V.c)/2;cv.width=Math.round(w*d);cv.height=Math.round(h*d);kartky();ground()}

// ---------- що росте на полі: гаї при краях, посередині чисто ----------
const geo=(b,a,q,m)=>{const g=b.geo||{};return!(g.brid&&Math.abs(q-g.y-G.HVYL(a))<g.w+m||g.hai&&g.hai.some(h=>hyp(h.x-a,h.y-q)<h.r+m)||g.oz&&hyp((a-g.oz.x)/(g.oz.a+m),(q-g.oz.y)/(g.oz.b+m))<1)};
const free=(b,a,q,m)=>geo(b,a,q,m*.8)&&!b.z.some(z=>hyp(z.x-a,(z.y-q)*1.1)<m+7)&&!b.sela.some(v=>hyp(v.x-a,v.y-q)<m+3.4);
function plan(b){ST.length=0;seed=b.seed%2147483646+1;const H=b.H,g=b.geo||{},tr=[],P=plan0={tr,road:[],pole:[],vo:null,kv:[]};
  // дорога від замку до замку, до кожної хатки стежка
  const s=(rnd()<.5?-1:1)*(3+rnd()*3),R=[];for(let i=0;i<=14;i++){const t=i/14;const y=b.z[1].y+4+(b.z[0].y-b.z[1].y-7)*t;let a=W/2+Math.sin(t*Math.PI*2)*s;if(g.brid)a+=(g.brid[s>0?0:1].x-W/2)*Math.exp(-((y-H/2)**2)/90);else if(g.hai)a=W/2+Math.sin(t*Math.PI*2)*(s>0?1.7:-1.7);R.push([a,y])}P.road.push(R);
  for(const v of b.sela){let m=R[0],e=1e9;for(const r of R){const d=hyp(r[0]-v.x,(r[1]-v.y)*1.2);if(d<e){e=d;m=r}}const k=(v.x-m[0])*.5;P.road.push([m,[m[0]+k*.5,m[1]+(v.y-m[1])*.1],[m[0]+k*1.4,v.y+(m[1]-v.y)*.25],[v.x,v.y+1]])}
  const onR=(a,q,m)=>P.road.some(r=>r.some((p,i)=>{const e=r[i+1];if(!e)return false;const dx=e[0]-p[0],dy=e[1]-p[1],l=dx*dx+dy*dy||1,k=cl(((a-p[0])*dx+(q-p[1])*dy)/l,0,1);return hyp(p[0]+dx*k-a,p[1]+dy*k-q)<m}));
  for(let i=0;i<60&&!P.vo&&!g.brid&&!g.oz;i++){const a=rnd()<.5?5.6+rnd()*2:W-5.6-rnd()*2,q=H*(.2+rnd()*.6);if(free(b,a,q,3.2)&&!onR(a,q,4.6))P.vo=[a,q,3.6+rnd()*1.4,2.1+rnd()*.7]}
  const clr=(a,q,m)=>!(P.vo&&hyp((P.vo[0]-a)/1.5,P.vo[1]-q)<m+2.2)&&!P.pole.some(p=>hyp((p.a-a)/1.4,p.q-q)<m+p.w*.5);
  const gr0=(rnd()-.5)*.3;// усі поля в одному напрямку
  // поля гуртом по два-три: сусідні смуги, як справжня латка
  for(let i=0;i<200&&P.pole.length<7;i++){const a=5+rnd()*(W-10),q=5+rnd()*(H-10),w=7+rnd()*2.5,n=2+(rnd()*2|0),h=2.7+rnd()*.7,r=gr0,k=rnd()*3|0;if(Math.abs(q-H/2)<3||g.brid&&Math.abs(q-g.y-G.HVYL(a))<g.w+3+n*h*.55||b.z.some(z=>Math.abs(z.x-a)<16&&Math.abs(z.y-q)<8.5+n*h*.5)||!free(b,a,q,n*h*.42)||onR(a,q,Math.max(w*.5,n*h*.42))||!clr(a,q,n*h*.6))continue;for(let j=0;j<n;j++){const e=(j-(n-1)/2)*(h+.12);P.pole.push({a,q,ex:-Math.sin(r)*e+(rnd()-.5)*.3,ey:Math.cos(r)*e,w:w*(.94+rnd()*.1),h,r,k:(k+j)%3,j})}}
  const add=(t,a,q,m,dx=0,dy=0)=>{if(!dx&&!dy&&tr.some(o=>hyp(o.a0-a,(o.q-q)*1.25)<m))return;tr.push({t,a0:a,q,dx,dy,o:-1,j:0,st:thing()})};
  for(let i=0;i<90&&tr.length<H*.8;i++){const l=rnd()<.5,a=l?rnd()*2.6:W-rnd()*2.6,q=2+rnd()*(H-2),k=4+(rnd()*5|0),t=GAI[rnd()*GAI.length|0];for(let j=0;j<k;j++){const u=a+(rnd()-.5)*5.2,v=q+(rnd()-.5)*4.4;if(u<-.6||u>W+.6||v<2.5||v>H+1||!free(b,u,v,1.6)||onR(u,v,1.7)||!clr(u,v,.6))continue;add(rnd()<.75?t:GAI[rnd()*GAI.length|0],u,v,1.55)}}
  for(let i=0;i<60&&i<9+tr.length;i++){const a=6+rnd()*(W-12),q=6+rnd()*(H-12);if(rnd()>.16||!free(b,a,q,2.6)||onR(a,q,2)||!clr(a,q,1))continue;add(ODN[rnd()*ODN.length|0],a,q,3)}
  P.pole.forEach((p,i)=>{if(p.k===0){add('hay',p.a,p.q,0,p.ex+p.w*.3,p.ey+.3);if(i%2)add('hay',p.a,p.q,0,p.ex-p.w*.1,p.ey+.7)}else if(!plan0.op){plan0.op=1;add('opud',p.a,p.q,0,p.ex-p.w*.1,p.ey+.7)}});
  for(let i=0;i<26;i++){const a=2+rnd()*(W-4),q=3+rnd()*(H-6);if(free(b,a,q,1.4)&&!onR(a,q,1.6)&&clr(a,q,.8))add(rnd()<.62?'bush':'rock',a,q,1.7)}
  for(let i=0;i<34;i++){const a=rnd()*W,q=rnd()*H;if(free(b,a,q,.6)&&!onR(a,q,1.3)&&clr(a,q,.6))P.kv.push([a,q,rnd()*4|0])}
  }
const line=(q,R)=>{q.beginPath();q.moveTo(X(R[0][0],R[0][1]),Y(R[0][0],R[0][1]));for(let i=1;i<R.length-1;i++){const p=R[i],e=R[i+1];q.quadraticCurveTo(X(p[0],p[1]),Y(p[0],p[1]),X((p[0]+e[0])/2,(p[1]+e[1])/2),Y((p[0]+e[0])/2,(p[1]+e[1])/2))}const e=R[R.length-1];q.lineTo(X(e[0],e[1]),Y(e[0],e[1]))};
// ставок: берег униз, тоді вода нижче за нього, відблиски; під кригою тріщини
function staw(q,a,b,u,v,C,ice,reed){const c=V.c;q.save();q.fillStyle='rgba(40,40,50,.13)';blob(q,a+c*.12,b+c*.1,u*1.13,v*1.15);q.fill();q.fillStyle=C[2];blob(q,a,b,u*1.08,v*1.1);q.fill();blob(q,a,b,u,v);q.clip();q.fillStyle=ice?'#8ea6cc':'#7d6240';q.fillRect(a-u,b-v,u*2,v*2);
 const y=b+c*.42,g=q.createRadialGradient(a+u*.15,y+v*.35,0,a,y,u);g.addColorStop(0,C[1]);g.addColorStop(.45,C[0]);g.addColorStop(1,C[3]);blob(q,a,y,u,v);q.fillStyle=g;q.fill();blob(q,a,y,u,v);q.lineWidth=c*.55;q.strokeStyle='rgba(20,40,70,.20)';q.stroke();
 q.lineCap='round';q.strokeStyle='rgba(255,255,255,'+(ice?.85:.55)+')';q.lineWidth=c*.13;if(ice)for(let i=0;i<3;i++){let e=a+(rnd()-.5)*u*1.1,f=y+(rnd()-.5)*v,k=rnd()*TAU;q.beginPath();q.moveTo(e,f);for(let j=0;j<3;j++){k+=(rnd()-.5)*1.4;e+=Math.cos(k)*c*1.1;f+=Math.sin(k)*c*.7;q.lineTo(e,f)}q.stroke()}
 else for(let i=0;i<5;i++){const e=a+(rnd()-.5)*u*1.2,f=y+(rnd()-.35)*v*1.1,l=c*(.3+rnd()*.5);q.beginPath();q.moveTo(e-l,f);q.quadraticCurveTo(e,f-c*.12,e+l,f);q.stroke()}q.restore();
 q.save();q.lineWidth=c*.16;q.strokeStyle='rgba(255,246,220,.55)';q.beginPath();q.ellipse(a,b+c*.05,u*1.02,v*1.03,0,.25,2.9);q.stroke();q.restore();
 if(reed){for(let i=0;i<3;i++){const e=a+u*(.1+i*.22)*(i%2?-1:1),f=y+v*(.35-i*.3);q.fillStyle='#5d9a45';q.beginPath();q.moveTo(e,f);q.ellipse(e,f,c*.42,c*.25,0,.3,TAU-.25);q.fill();if(!i){q.fillStyle='#ffd3e0';blob(q,e+c*.1,f-c*.08,c*.17,c*.13);q.fill()}}
  for(let i=0;i<9;i++){const g=(i<5?2.5:5.6)+i*.13+rnd()*.1,e=a+Math.cos(g)*u*1.02,f=b+Math.sin(g)*v*1.03+c*.15,h=c*(1.1+rnd()*.8),t=(rnd()-.5)*c*.5;q.strokeStyle=i%2?'#5f8f3a':'#7da645';q.lineWidth=c*.13;q.beginPath();q.moveTo(e,f);q.quadraticCurveTo(e,f-h*.6,e+t,f-h);q.stroke();if(i%2){q.strokeStyle='#7a4a2c';q.lineWidth=c*.24;q.beginPath();q.moveTo(e+t*.8,f-h*.8);q.lineTo(e+t,f-h);q.stroke()}}}}
const blob=(q,a,b,u,v)=>{q.beginPath();q.ellipse(a,b,u,v,0,0,TAU)};
function ground(){if(!V.w||!G.B||!plan0)return;const d=V.d,c=V.c;
 for(const s of[0,1]){const g=gr[s]&&gr[s].width===cv.width&&gr[s].height===cv.height?gr[s]:gr[s]=mk(cv.width,cv.height),q=g.getContext('2d',{alpha:false}),L=s?V.loc:LITO;q.setTransform(1,0,0,1,0,0);seed=G.B.seed%2147483646+1;
  // плитка без шва, розмір від клітинки поля
  const[m,im,f]=src('t'+s),T=Math.round(c*d*15),t=mk(T,T);t.getContext('2d').drawImage(im,m[0]*f,m[1]*f,m[2]*f,m[3]*f,-4*T/(m[2]-8),-4*T/(m[3]-8),T*m[2]/(m[2]-8),T*m[3]/(m[3]-8));for(let a=0;a<g.width;a+=T)for(let b=0;b<g.height;b+=T)q.drawImage(t,a,b);t.width=1;
  q.setTransform(d,0,0,d,0,0);q.lineCap=q.lineJoin='round';
  // поля з борознами
  for(const p of plan0.pole){const n=s?'gs':'g'+p.k,[m,i,f]=src(n),k=p.w*c/4.3/m[6];q.save();q.translate(X(p.a,p.q)+p.ex*c,Y(p.a,p.q)+p.ey*c);q.rotate(p.r*.6);q.imageSmoothingQuality='high';q.drawImage(i,m[0]*f,m[1]*f,m[2]*f,m[3]*f,-m[4]*k,-m[5]*k,m[2]*k,m[3]*k);q.restore()}
  if(plan0.vo){const[a,b,w,h]=plan0.vo;staw(q,X(a,b),Y(a,b),w*c,h*c,L.vo,s&&!L.kv,!s)}
  // дороги: спершу всі узбіччя, тоді полотно, тож на розвилках нема слідів. Колії й порослі краї
  for(const k of[0,1])for(const R of plan0.road){const w=R===plan0.road[0]?1.5:1.05;line(q,R);q.strokeStyle=L.road[k];q.lineWidth=c*(w+(k?0:.26));q.stroke()}
  for(const R of plan0.road){const M=R===plan0.road[0],w=M?1.5:1.05,E=[];for(let i=0;i<R.length;i++){const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],l=hyp(b[0]-a[0],b[1]-a[1])||1;E.push([-(b[1]-a[1])/l,(b[0]-a[0])/l])}
   q.strokeStyle=L.road[0];q.globalAlpha=.34;q.lineWidth=c*.2;for(const z of[-.25,.25]){{const Q=R.map((p,i)=>[p[0]+E[i][0]*w*z,p[1]+E[i][1]*w*z]);if(!M){const l=hyp(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1])||1,k=Math.min(.8,1.5/l);Q[0]=[Q[0][0]+(Q[1][0]-Q[0][0])*k,Q[0][1]+(Q[1][1]-Q[0][1])*k]}line(q,Q);q.stroke()}}q.globalAlpha=1;
   // край рівний; обабіч де-не-де камінець
   for(let i=0;i<R.length*(M?.8:.5);i++){const j=rnd()*(R.length-1)|0,g=rnd()<.5?-1:1,e=w*(.72+rnd()*.3)*g,a=X(R[j][0]+E[j][0]*e,R[j][1]+E[j][1]*e),b=Y(R[j][0]+E[j][0]*e,R[j][1]+E[j][1]*e),z=c*(.13+rnd()*.1);q.fillStyle='rgba(50,40,60,.22)';blob(q,a+c*.06,b+c*.08,z*1.1,z*.75);q.fill();q.fillStyle=s&&!L.kv?'#c3cde2':'#c9bba6';blob(q,a,b,z,z*.7);q.fill()}}
  rysa(q,s,L);
  // квіти, листя, а в снігу сліди
  for(const[a,b,k]of plan0.kv){const u=X(a,b),v=Y(a,b);if(L.kv){q.fillStyle=L.kv[k];for(let i=0;i<5;i++){const e=(rnd()-.5)*c*1.9,n=(rnd()-.5)*c*1.1;q.beginPath();q.arc(u+e,v+n,c*.13,0,TAU);q.fill()}}else if(k<2){q.fillStyle='#bccae6';for(let i=0;i<5;i++){q.beginPath();q.ellipse(u+(i-2)*c*.62,v+(i%2?.18:-.18)*c+i*c*.12,c*.16,c*.1,.2,0,TAU);q.fill()}}}
  // світло: вечірнє тепло згори ліворуч, холодок унизу праворуч
  const l=q.createLinearGradient(0,0,V.w,V.h);l.addColorStop(0,L.sv[0]);l.addColorStop(.5,'rgba(255,255,255,0)');l.addColorStop(1,L.sv[1]);q.fillStyle=l;q.fillRect(0,0,V.w,V.h)}
 mgla();
 if(!base||base.width!==cv.width||base.height!==cv.height){base=mk(cv.width,cv.height);bx=base.getContext('2d',{alpha:false})}need=true}

// риса місцевості: річка з мостами, сипучі піски, крига. Має бути видно здалеку, до того як вона подіє
function rysa(q,s,L){const g=G.B.geo||{},c=V.c;
 if(g.brid){const P=[];for(let a=-2;a<=W+2;a++)P.push([a,g.y+G.HVYL(a)]);const w=g.w*2,C=L.vo;for(const[k,o,col]of[[w+1.5,.1,C[2]],[w+.5,.25,C[3]],[w,.55,C[0]]]){q.save();q.translate(0,o*c);line(q,P);q.lineWidth=k*c;q.strokeStyle=col;q.stroke();q.restore()}
  // брижі й листя за течією
  q.lineWidth=c*.17;q.strokeStyle=C[1];for(let i=0;i<22;i++){const a=rnd()*W,e=(rnd()-.5)*w*.66,l=1+rnd()*1.6;if(g.brid.some(b=>Math.abs(b.x-a)<b.w+1))continue;q.beginPath();for(let j=0;j<=3;j++){const u=a+l*j/3,v=g.y+G.HVYL(u)+e+.45;j?q.lineTo(X(u,v),Y(u,v)):q.moveTo(X(u,v),Y(u,v))}q.stroke()}
  if(s)for(let i=0;i<16;i++){const a=rnd()*W,v=g.y+G.HVYL(a)+(rnd()-.5)*w*.7;q.fillStyle=L.kv?L.kv[i%4]:'#fff';blob(q,X(a,v),Y(a,v),c*.24,c*.15);q.fill()}
  // міст: дошки поперек шляху
  for(const b of g.brid){const y=g.y+G.HVYL(b.x),l=g.w+1.5,A=X(b.x,y),B=Y(b.x,y),vert=!V.land,br=(G.LOCATL||{})[V.mis]&&LI[V.mis]&&G.LOCATL[V.mis]['br'+(+vert)];if(br){const[m,i,f]=src('br'+(+vert)),k=c*2.25/m[6];q.imageSmoothingQuality='high';q.drawImage(i,m[0]*f,m[1]*f,m[2]*f,m[3]*f,A-m[4]*k,B-m[5]*k,m[2]*k,m[3]*k);continue}const hw=(vert?b.w-.5:l)*c,hh=(vert?l:b.w-.5)*c;q.fillStyle='rgba(20,30,50,.30)';q.fillRect(A-hw+c*.5,B-hh+c*.9,hw*2,hh*2);const n=Math.round((vert?hh:hw)*2/(c*.72));for(let i=0;i<n;i++){q.fillStyle=['#b98550','#c7935c','#ab7845'][(i*7)%3];const k=i/n;if(vert){q.fillRect(A-hw-(i%3)*c*.09,B-hh+k*hh*2,hw*2+(i%2)*c*.16,hh*2/n-c*.09)}else q.fillRect(A-hw+k*hw*2,B-hh-(i%3)*c*.09,hw*2/n-c*.09,hh*2+(i%2)*c*.16)}
   q.strokeStyle='#7a4e33';q.lineWidth=c*.42;q.beginPath();if(vert){q.moveTo(A-hw,B-hh-c*.2);q.lineTo(A-hw,B+hh+c*.2);q.moveTo(A+hw,B-hh-c*.2);q.lineTo(A+hw,B+hh+c*.2)}else{q.moveTo(A-hw-c*.2,B-hh);q.lineTo(A+hw+c*.2,B-hh);q.moveTo(A-hw-c*.2,B+hh);q.lineTo(A+hw+c*.2,B+hh)}q.stroke()}}
 if(g.hai)for(const h of g.hai){const a=X(h.x,h.y),b=Y(h.x,h.y),R=h.r*c;// лійка сипучого піску: кола тягнуть досередини
  for(const[k,o,col]of[[1.06,.0,s?'#b98544':'#c9a45e'],[1,.12,s?'#d2a159':'#ddb974'],[.78,.2,s?'#c38f49':'#cfa55c'],[.6,.26,s?'#cf9e56':'#dab46a'],[.42,.32,s?'#a8763a':'#b98a48'],[.24,.36,s?'#8a5c2c':'#96693a']]){q.fillStyle=col;blob(q,a,b+o*c,R*k,R*k*.96);q.fill()}
  q.strokeStyle=s?'#efcf90':'#f2dca6';q.lineWidth=c*.2;for(let i=0;i<7;i++){const e=i*.9+h.x;q.beginPath();for(let j=0;j<=8;j++){const k=.93-j*.075,u=e+j*.13;j?q.lineTo(a+Math.cos(u)*R*k,b+Math.sin(u)*R*k*.96):q.moveTo(a+Math.cos(u)*R*k,b+Math.sin(u)*R*k*.96)}q.stroke()}}
 if(g.oz){const o=g.oz,a=X(o.x,o.y),b=Y(o.x,o.y),u=(V.land?o.b:o.a)*c,v=(V.land?o.a:o.b)*c;for(const[k,e,col]of[[1.05,.05,s?'#cfdcf0':'#d9c08c'],[1.005,.2,'#7fa9d6'],[.985,.5,'#a5d3ee']]){q.fillStyle=col;blob(q,a,b+e*c,u*k,v*k);q.fill()}q.save();blob(q,a,b+.5*c,u*.985,v*.985);q.clip();q.fillStyle='rgba(255,255,255,.30)';for(const[p,w]of[[-.55,.16],[-.25,.07],[.3,.22]]){q.beginPath();q.moveTo(a+(p+.3)*u,b-v);q.lineTo(a+(p+.3+w)*u,b-v);q.lineTo(a+(p-.3+w)*u,b+v);q.lineTo(a+(p-.3)*u,b+v);q.fill()}
  q.strokeStyle='#eaf7ff';q.lineWidth=c*.2;for(let i=0;i<9;i++){let e=a+(rnd()-.5)*u*1.5,f=b+(rnd()-.5)*v*1.5,k=rnd()*TAU;q.beginPath();q.moveTo(e,f);for(let j=0;j<4;j++){k+=(rnd()-.5)*1.3;e+=Math.cos(k)*c*1.5;f+=Math.sin(k)*c*1.1;q.lineTo(e,f)}q.stroke()}q.restore()}}
// мряка лежить на його боці поверх дерев; печеться разом із землею, у кадрі нічого не коштує
let mg=null;function mgla(){if(mg){mg.width=mg.height=1;mg=null}if(V.mis!=='tuman')return;const k=.25,w=Math.ceil(V.w*k),h=Math.ceil(V.h*k),q=(mg=mk(w,h)).getContext('2d'),c=V.c*k;for(let i=0;i<34;i++){const a=rnd()*w,b=rnd()*h,r=c*(5+rnd()*6),g=q.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(226,238,234,'+(.26+rnd()*.24)+')');g.addColorStop(1,'rgba(226,238,234,0)');q.save();q.translate(a,b);q.scale(1.7,.62);q.fillStyle=g;q.fillRect(-r,-r,r*2,r*2);q.restore()}}

// ---------- кордон ----------
const el={k:0,v:0,x:0,y:0,dx:0,dy:0},rip=[];const ripple=(x,y,a)=>{rip.push({x,y,a,t:0});if(rip.length>4)rip.shift()};
function spring(B,dt){const F=B.foc[0],I=B.inp[0];let g=0;if(F&&I.on){g=.75*I.p*(F.go||0)-.7*(F.pull||0);const l=hyp(I.x-F.x,I.y-F.y)||1;const q=el.on?Math.min(1,dt*14):1;el.dx+=((I.x-F.x)/l*(g<0?-1:1)-el.dx)*q;el.dy+=((I.y-F.y)/l*(g<0?-1:1)-el.dy)*q;el.x+=(F.x-el.x)*q;el.y+=(F.y-el.y)*q;el.on=1}else el.on=0;for(let i=0;i<2;i++){const h=dt/2;el.v+=((g-el.k)*420-el.v*13)*h;el.k+=el.v*h}el.k=cl(el.k,-1.6,1.6);for(let i=rip.length-1;i>=0;i--){rip[i].t+=dt;if(rip[i].t>1.1)rip.splice(i,1)}}
const dp=[0,0];function disp(px,py,nx,ny){let a=0,b=0;if(Math.abs(el.k)>.02){const q=(px-el.x)**2+(py-el.y)**2;if(q<60){const e=Math.exp(-q/11)*el.k;a+=el.dx*e;b+=el.dy*e}}for(const r of rip){const d=hyp(px-r.x,py-r.y);if(d<24){const e=r.a*Math.exp(-r.t*3.6-d*.09)*Math.sin(d*.85-r.t*19)*Math.min(1,Math.max(0,(r.t*46-d)/5));a+=nx*e;b+=ny*e}}dp[0]=a;dp[1]=b;return dp}
// рівні точки вздовж лінії з густиною війська по обидва боки. Точки живуть у запасі, щоб не смітити
const pool=[],PT=[];let PN=0;
function sample(B){const L=B.L;PT.length=0;if(!L)return PT;const n=Math.max(6,Math.ceil(L.len/.9)),X0=L.x,Y0=L.y,S0=L.s;let j=0;for(let i=0;i<=n;i++){const u=L.len*i/n;while(j<S0.length-2&&S0[j+1]<=u)j++;const k=cl((u-S0[j])/((S0[j+1]-S0[j])||1),0,1),p=pool[i]||(pool[i]={});p.x=X0[j]+(X0[j+1]-X0[j])*k;p.y=Y0[j]+(Y0[j+1]-Y0[j])*k;PT.push(p)}const P=PT;
  for(let k=0;k<2;k++){let a=P[0].x,b=P[0].y;for(let i=1;i<n;i++){const c=P[i],e=c.x,f=c.y;c.x=(a+2*e+P[i+1].x)/4;c.y=(b+2*f+P[i+1].y)/4;a=e;b=f}}
  for(const p of P){const i=cl(p.y|0,0,B.H-1)*W+cl(p.x|0,0,W-1);p.a=B.A[i];p.b=B.B[i]}
  for(let k=0;k<4;k++){let a=P[0].a,b=P[0].b;for(let i=1;i<n;i++){const c=P[i],u=c.a,v=c.b;c.a=(a+2*u+P[i+1].a)/4;c.b=(b+2*v+P[i+1].b)/4;a=u;b=v}}
  for(let i=0;i<=n;i++){const p=P[i],a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],l=hyp(b.x-a.x,b.y-a.y)||1;p.nx=-(b.y-a.y)/l;p.ny=(b.x-a.x)/l;p.ex=p.ey=0;if(i&&i<n){const e=disp(p.x,p.y,p.nx,p.ny);p.ex=e[0];p.ey=e[1]}}
  for(const p of P){p.x+=p.ex;p.y+=p.ey;p.X=X(p.x,p.y);p.Y=Y(p.x,p.y)}return P}
function edge(q,P,f){const n=P.length;q[f?'lineTo':'moveTo'](P[0].X,P[0].Y);for(let i=1;i<n-1;i++)q.quadraticCurveTo(P[i].X,P[i].Y,(P[i].X+P[i+1].X)/2,(P[i].Y+P[i+1].Y)/2);q.lineTo(P[n-1].X,P[n-1].Y)}
// мотузка тягнеться й за край поля, коли вікно ширше за нього
const zakr=(q,p,B,f)=>{const a=p.x<=.01?-24:p.x>=W-.01?W+24:p.x,b=p.y<=.01?-24:p.y>=B.H-.01?B.H+24:p.y;f?q.moveTo(X(a,b),Y(a,b)):q.lineTo(X(a,b),Y(a,b))};
const inside=(P,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a.y>z.y!==b.y>z.y&&z.x<(b.x-a.x)*(z.y-a.y)/(b.y-a.y)+a.x)r=!r}return r};
// чужа земля як фігура: лінія плюс край поля
const M=6;function foe(q,P,op,B){edge(q,P);if(!op){q.closePath();if(!inside(P,B.z[1]))q.rect(-60,-60,V.w+120,V.h+120);return}
  const H=B.H,per=p=>p.y<=.01?p.x:p.x>=W-.01?W+p.y:p.y>=H-.01?W+H+(W-p.x):2*W+H+(H-p.y),T=2*(W+H);let a=per(P[P.length-1]),b=per(P[0]);if(b>a)b-=T;const cor=[[0,0,0],[W,W,0],[W+H,W,H],[2*W+H,0,H]];
  const out=(u,v)=>{const A=u<=0?-M*4:u>=W?W+M*4:u,C=v<=0?-M*4:v>=H?H+M*4:v;q.lineTo(X(A,C),Y(A,C))};const e=P[P.length-1],s=P[0];out(e.x,e.y);const L=[];for(let k=-1;k<=1;k++)for(const c of cor){const t=c[0]+k*T;if(t<a&&t>b)L.push([t,c])}L.sort((p,r)=>r[0]-p[0]);for(const[,c]of L)out(c[1],c[2]);out(s.x,s.y);q.closePath()}
const wid=a=>.5+.62*Math.pow(cl(a,0,6),.62);
// протоптане: що більше люду, то ширше
function trod(q,P,s){const k=s?-1:1,n=P.length;q.beginPath();q.moveTo(P[0].X,P[0].Y);for(let i=1;i<n;i++)q.lineTo(P[i].X,P[i].Y);for(let i=n-1;i>=0;i--){const p=P[i],w=wid(s?p.b:p.a)+.16*Math.sin(i*1.9);q.lineTo(X(p.x+p.nx*k*w,p.y+p.ny*k*w),Y(p.x+p.nx*k*w,p.y+p.ny*k*w))}q.closePath();q.fill()}
const cop=(q,g,a,b,w,h)=>{a=cl(Math.floor(a),0,cv.width);b=cl(Math.floor(b),0,cv.height);w=Math.min(Math.ceil(w),cv.width-a);h=Math.min(Math.ceil(h),cv.height-b);if(w>0&&h>0)q.drawImage(g,a,b,w,h,a,b,w,h)};
// де лінія була минулого разу: лише там і підмальовуємо
let was=null;const box=(P,m)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of P){if(p.X<a)a=p.X;if(p.X>c)c=p.X;if(p.Y<b)b=p.Y;if(p.Y>d)d=p.Y}return[a-m,b-m,c+m,d+m]};
const dirt=[],ST=[];// ST: усе, що стоїть; dirt: де щось змінилось (у справжніх точках)
const dirty=o=>{const m=D[o.n];if(m&&o.n)dirt.push([Math.round(o.a*V.d-m[4]),Math.round(o.y*V.d-m[5]),m[2],m[3]])};
const lp=new Float32Array(1200);let ln=-1;
// яка частина лінії зрушила від того, що запечено: лише її й перепікаємо
const mr=[0,0,0,0];let mt=0;function moved(P){const n=P.length;if(n>590||ln<2)return 2;const e2=(V.c*.09)**2;let a=1e9,b=1e9,c=-1e9,d=-1e9,hit=0;const k=ln/n;for(let i=0;i<n;i++){const p=P[i],m=Math.round(i*k);let q=1e9,z=0;for(let j=Math.max(0,m-7),J=Math.min(ln-2,m+7);j<=J;j++){const x0=lp[j*2],y0=lp[j*2+1],dx=lp[j*2+2]-x0,dy=lp[j*2+3]-y0,t=cl(((p.X-x0)*dx+(p.Y-y0)*dy)/(dx*dx+dy*dy||1),0,1),u=(x0+dx*t-p.X)**2+(y0+dy*t-p.Y)**2;if(u<q){q=u;z=j}}if(q<e2)continue;hit=1;const x0=lp[z*2],y0=lp[z*2+1];a=Math.min(a,p.X,x0);b=Math.min(b,p.Y,y0);c=Math.max(c,p.X,x0);d=Math.max(d,p.Y,y0);if(q>V.c*V.c*36)return 2}
 mr[0]=a;mr[1]=b;mr[2]=c;mr[3]=d;return hit}
function land(B,P){const c=V.c,d=V.d;
 if(!P.length&&!need){for(const q of dirt)bake(B,P,q[0],q[1],q[2],q[3]);dirt.length=0;return}
 if(need||land.B!==B){land.B=B;need=false;dirt.length=0;bake(B,P,0,0,cv.width,cv.height);all=2;was=P.length?box(P,c*2.6):null;keep(P);return}
 // порівнюємо з останнім повним випіканням; усе, що відтоді хоч раз зрушило, перепікаємо разом
 const mv=moved(P),q=mv===1&&++mt<90;if(q){const m=c*3,n=[mr[0]-m,mr[1]-m,mr[2]+m,mr[3]+m];if(pr){n[0]=Math.min(n[0],pr[0]);n[1]=Math.min(n[1],pr[1]);n[2]=Math.max(n[2],pr[2]);n[3]=Math.max(n[3],pr[3])}pr=n;const a=Math.floor(n[0]*d),b=Math.floor(n[1]*d);bake(B,P,a,b,Math.ceil(n[2]*d)-a,Math.ceil(n[3]*d)-b);if((n[2]-n[0])*(n[3]-n[1])>(was[2]-was[0])*(was[3]-was[1])*.8)mt=89;was=[Math.min(was[0],n[0]),Math.min(was[1],n[1]),Math.max(was[2],n[2]),Math.max(was[3],n[3])]}
 else if(mv||pr){mt=0;pr=null;const n=box(P,c*2.6),r=was?[Math.min(was[0],n[0]),Math.min(was[1],n[1]),Math.max(was[2],n[2]),Math.max(was[3],n[3])]:n;was=n;keep(P);const a=Math.floor(r[0]*d),b=Math.floor(r[1]*d);bake(B,P,a,b,Math.ceil(r[2]*d)-a,Math.ceil(r[3]*d)-b)}
 for(let i=0;i<dirt.length;i++){const q=dirt[i];bake(B,P,q[0],q[1],q[2],q[3])}dirt.length=0}
let pr=null;
const keep=P=>{ln=P.length;if(ln<590)for(let i=0;i<ln;i++){lp[i*2]=P[i].X;lp[i*2+1]=P[i].Y}};
let bk=0;function bake(B,P,a,b,w,h){bk=1;const d=V.d,c=V.c,L=V.loc,q=bx;w+=a;h+=b;if(P.length){const e=V.ox*d,f=V.oy*d,g=c*3*d;if(e>1){if(a<e+g)a=0;if(w>cv.width-e-g)w=cv.width}if(f>1){if(b<f+g)b=0;if(h>cv.height-f-g)h=cv.height}}a=cl(a,0,cv.width);b=cl(b,0,cv.height);w=cl(w,0,cv.width)-a;h=cl(h,0,cv.height)-b;if(w<=0||h<=0)return;mark(a,b,w,h);
 q.setTransform(1,0,0,1,0,0);q.save();q.beginPath();q.rect(a,b,w,h);q.clip();cop(q,gr[P.length?0:endS],a,b,w,h);
 if(P.length){q.setTransform(d,0,0,d,0,0);q.fillStyle=LITO.mud;q.globalAlpha=.62;trod(q,P,0);q.globalAlpha=1;
 const op=B.L&&B.L.op;// тінь від ковдри, її бік, тоді сама ковдра
 q.save();q.translate(c*.5,c*1.35);q.beginPath();foe(q,P,op,B);q.fillStyle=L.sh;q.fill('evenodd');q.translate(-c*.5,-c*.61);q.beginPath();foe(q,P,op,B);q.fillStyle=L.lip2;q.fill('evenodd');q.translate(0,-c*.3);q.beginPath();foe(q,P,op,B);q.fillStyle=L.lip;q.fill('evenodd');q.restore();
 q.save();q.beginPath();foe(q,P,op,B);q.clip('evenodd');q.setTransform(1,0,0,1,0,0);cop(q,gr[1],a,b,w,h);q.setTransform(d,0,0,d,0,0);q.fillStyle=L.mud;q.globalAlpha=.7;trod(q,P,1);q.restore();
 // сам кордон: смугаста мотузка
 q.lineCap='butt';q.lineJoin='round';q.beginPath();if(op)zakr(q,P[0],B,1);edge(q,P,op);if(op)zakr(q,P[P.length-1],B);q.lineWidth=c*.78;q.strokeStyle=INK;q.stroke();q.lineWidth=c*.5;q.strokeStyle=COL[0].c;q.stroke();q.setLineDash([c*.9,c*.9]);q.strokeStyle=COL[1].c;q.stroke();q.setLineDash([]);q.setTransform(1,0,0,1,0,0)}
 for(const o of ST){if(o.dyn||!o.n)continue;const m=D[o.n];if(!m)continue;const u=o.a*d-m[4],v=o.y*d-m[5];if(u<a+w&&u+m[2]>a&&v<b+h&&v+m[3]>b)put(q,o.n,o.a,o.y)}
 if(mg&&P.length){q.setTransform(d,0,0,d,0,0);q.beginPath();foe(q,P,B.L&&B.L.op,B);q.clip('evenodd');q.imageSmoothingEnabled=true;const k=.25;q.drawImage(mg,a/d*k,b/d*k,w/d*k,h/d*k,a/d,b/d,w/d,h/d)}
 if(!P.length&&endS===1){q.setTransform(1,0,0,1,0,0);q.fillStyle='rgba(44,58,122,.19)';q.fillRect(a,b,w,h)}
 q.restore()}
// край переможця печемо раз, хвиля лише відкриває його
const NO=[];let fin=null,endS=0;function wave(S){const w=S.wave;endS=S.won?0:1;if(!w.on){w.on=1;land.wave=1;const B=land.B;if(!fin||fin.width!==cv.width||fin.height!==cv.height)fin=mk(cv.width,cv.height);if(!B)return;for(const o of plan0.tr){o.o=endS;o.j=0;o.st.n=o.t+endS;o.st.dyn=0}const k=[];for(const v of B.sela)if(v._s){k.push([v._s,v._s.n,v._s.dyn],[v._f,v._f.n,v._f.dyn]);v._s.n=v.k+(endS?'b':'a');v._f.n='fl'+endS;v._s.dyn=v._f.dyn=0}for(const z of B.z)if(z._s&&z===B.z[S.won?1:0]){k.push([z._s,z._s.n,1]);z._s.dyn=1}
  const q=bx;bx=fin.getContext('2d',{alpha:false});bake(B,NO,0,0,cv.width,cv.height);bx=q;for(const[o,n,d]of k){o.n=n;o.dyn=d}dirt.length=0}}
// річ стоїть: запечена. Рухається: малюється щокадру, поки не заспокоїться
function sync(o,n,a,y,dyn,kx,ky,r,h,al){if(dyn){if(!o.dyn){dirty(o);o.dyn=1}o.n=n;o.a=a;o.y=y;const z=zput(n,a,y,h);z.f=z;z.kx=kx;z.ky=ky;z.r=r||0;z.al=al;return}
 if(o.dyn||o.n!==n||o.a!==a||o.y!==y){if(!o.dyn)dirty(o);o.dyn=0;o.n=n;o.a=a;o.y=y;dirty(o);ST.sort(by)}}
const thing=()=>{const o={n:'',a:0,y:0,dyn:1};ST.push(o);return o};

// ---------- люди ----------
// хто ще за мурами, того не видно: ніхто не ходить по вежах
const mur=(B,a,b)=>{for(const z of B.z){const r=z===B.z[0]?[4.9,5.5,6,6.3][Math.max(0,V.lvl)]:5.4,u=vx(a-z.x,b-z.y),v=vy(a-z.x,b-z.y)-2.5;if(u*u/(r*r)+v*v/(r*r*.4)<1)return true}return false};
// облога стоїть під мурами, а не на вежах: хто мав би стати всередині, стає на край
const mz=[0,0],zmur=(B,a,b)=>{mz[0]=a;mz[1]=b;for(const z of B.z){const r=(z===B.z[0]?[4.9,5.5,6,6.3][Math.max(0,V.lvl)]:5.4)+.9,u=vx(a-z.x,b-z.y),v=vy(a-z.x,b-z.y)-2.5,e=Math.sqrt(u*u/(r*r)+v*v/(r*r*.42));if(e<1){const k=1/Math.max(.15,e),U=u*k,Q=v*k+2.5;if(V.land){mz[0]=z.x+Q;mz[1]=z.y-U}else{mz[0]=z.x+U;mz[1]=z.y+Q}return}}};
const side=(fx,fy)=>{const a=Math.atan2(-fx,fy)/(Math.PI/4);return((Math.round(a)%8)+8)%8};
const vx=(a,b)=>V.land?-b:a,vy=(a,b)=>V.land?a:b;// напрям поля в напрям екрана
const Z=[];let zn=0,hi=0;const zp=()=>Z[zn]||(Z[zn]={});const by=(a,b)=>a.y-b.y;const list=[];
const PO={p:0,r:1,s:2};
let zah0=null;// чи вже котиться хвиля перефарбування
function men(B,dt,t){const c=V.c,H=B.H,tu=B.mis==='tuman',FI=B.inp[0];
 for(let g=0;g<3;g++){const M=g<2?B.m[g]:B.dom;if(!M)continue;for(const b of M){const s=b.c,k=s?-1:1;let tx=b.px,ty=b.py,fx=0,fy=0,still=false,fear=0;
  if(b.hm){if(!b.hz){b.hz=1;if(b.rx!==undefined){b.px=b.rx;b.py=b.ry}const z=B.z[0],i=b.hi=hi++,n=Math.max(20,M.length),r=Math.sqrt((i+.5)/n),q=i*2.39996,u=Math.cos(q)*r*14,v=Math.sin(q)*r*4.8;b.hm=V.land?[cl(z.x+u,2,W-2),z.y-13+v]:[cl(z.x+u,1.5,W-1.5),z.y-12.5+v]}const d=hyp(b.hm[0]-b.px,b.hm[1]-b.py),q=Math.min(d,30*dt);if(d>.05&&!(b.wait>0)){b.px+=(b.hm[0]-b.px)/d*q;b.py+=(b.hm[1]-b.py)/d*q}b.far=d;tx=b.px;ty=b.py}
  else if(!b.run&&!b.end){const g=B.grad(b.px,b.py),i=cl(b.py|0,0,H-1)*W+cl(b.px|0,0,W-1),me=(s?B.B:B.A)[i],he=(s?B.A:B.B)[i],r=Math.max(1,Math.min(4,Math.round(me*.75))),ny=vy(g[0],g[1])*k,o=.62+1.42*Math.max(0,ny)+.5*Math.abs(vx(g[0],g[1]))+(b.id%r)*(1-.2*Math.abs(ny));tx+=g[0]*k*o;ty+=g[1]*k*o;const e=disp(b.px,b.py,g[0],g[1]);tx+=e[0];ty+=e[1];if(!B.over||!zah0){zmur(B,tx,ty);tx=mz[0];ty=mz[1]}fx=-g[0]*k;fy=-g[1]*k;still=true;
   b.fe=(b.fe||0)+((he>me*1.7+.4?1:0)-(b.fe||0))*Math.min(1,dt*4);fear=b.fe>(b.id%5)*.12+.3;b.me=me}
  if(b.flip!==undefined&&!b.hm){if(b.sx===undefined)zhurba(b);tx+=(b.sx-tx)*b.sk;ty+=(b.sy-ty)*b.sk}else if(b.sx!==undefined)delete b.sx;
  if(b.rx===undefined){b.rx=tx;b.ry=ty}const q=1-Math.exp(-dt*(b.sx!==undefined?7:b.run?20:13)),ux=(tx-b.rx)*q,uy=(ty-b.ry)*q;b.rx+=ux;b.ry+=uy;b.mv=(b.mv||0)*.85+.15*hyp(ux,uy)/(dt||1);
  if(b.flip!==undefined&&!(b.wait>0)){b.pop=1;delete b.flip;V.onflip&&V.onflip(b);hat(b.rx,b.ry,1-s)}if(b.pop)b.pop=Math.max(0,b.pop-dt*2.2);if(b.nw){b.pop=.8;b.nw=0;if(b.kd&&b.from){puff(b.px,b.py,s,5,1);if(b.from.k0!==undefined&&!(b.from.k0>.5))b.from.k0=.8}}
  if(b.wait>0&&b.flip===undefined&&!b.hm)continue;if(b.run&&!B.over&&mur(B,b.rx,b.ry))continue;if(tu&&s===1&&!b.hm&&b.flip===undefined&&!B.over&&!(FI.p>.3&&hyp(FI.x-b.rx,FI.y-b.ry)<9))continue;const s1=b.flip!==undefined?1-s:s,m=cl(b.mv/9,0,1);
  if(b.nk>0&&b.kd===1&&!B.over)chval(b,ux,uy,dt,c);
  if(!still||b.mv>6){if(m>.12){fx=ux;fy=uy}else if(!still){fx=0;fy=V.land?0:1;if(V.land)fx=-1}}
  if(b.fx===undefined){b.fx=fx;b.fy=fy}else{const q=Math.min(1,dt*12);b.fx+=(fx/(hyp(fx,fy)||1)-b.fx)*q;b.fy+=(fy/(hyp(fx,fy)||1)-b.fy)*q}
  const kd=b.end?0:b.kd|0;let p,f=side(vx(b.fx,b.fy),vy(b.fx,b.fy)),hop=0;
  if(b.flip!==undefined){p='l';f=0}else if(b.pop>.25&&!b.nw&&b.c===0&&(b.run||g===2)){p='c';f=0}else if(b.hm&&b.far<.3){p='c';f=0;hop=Math.abs(Math.sin(t*7+b.id))*1.1}
  else if(m>.16&&(!still||m>.5)){p=Math.sin(t*17+b.id*1.7)>0?'r':'s';hop=Math.abs(Math.cos(t*17+b.id*1.7))*.38*m}
  else if(fear&&still){p='l';f=0;hop=Math.max(0,Math.sin(t*19+b.id*2.3))*.13}else{p='p'}
  // гуртом «раз-два»: натиск іде хвилею вздовж лінії, хто тисне сильніше, той і гойдається більше
  let lx=0,ly=0;if(p==='p'&&still){const w=Math.sin(t*7.5+(b.u||0)*.5),h=(.10+.09*Math.min(3,b.me||0)/3)*(w>0?1:.6)*w;lx=b.fx*h;ly=b.fy*h}
  const o=zp();zn++;const a=b.rx+lx,e=b.ry+ly;o.a=X(a,e);o.y=Y(a,e);o.h=((b.pop?Math.sin((1-b.pop)*Math.PI)*1.7:0)+hop)*c;o.n=NM[s1][kd][p==='l'?3:p==='c'?4:PO[p]][f];o.k=b.pop?1+.35*b.pop:0;o.f=null}}}
// вершник із розгону: смуги руху позаду й курява з-під копит
function chval(b,ux,uy,dt,c){const l=hyp(ux,uy);if(l>1e-3){b.nx=(b.nx||0)*.7+ux/l*.3;b.ny=(b.ny||0)*.7+uy/l*.3}const n=hyp(b.nx||0,b.ny||0);if(n<.2)return;const g=cl(b.mv/14,0,1)*Math.min(1,b.nk*2);if(Math.random()<dt*6*g)puff(b.rx-b.nx/n*1.2,b.ry-b.ny/n*1.2+.6,1,1,.8);if(g<.1)return;const u=vx(b.nx,b.ny)/n,v=vy(b.nx,b.ny)/n,a=X(b.rx,b.ry),e=Y(b.rx,b.ry)-c*.7,L=c*(1.8+3*g);mk4(Math.min(a,a-u*L)-c*1.6,Math.min(e,e-v*L)-c*1.6,Math.abs(u*L)+c*3.2,Math.abs(v*L)+c*3.2);x.lineCap='round';for(const[o,k,w]of[[-.6,1,.24],[.6,.7,.24]]){const f=a-v*o*c-u*c*1.1,h=e+u*o*c-v*c*1.1;x.globalAlpha=.75*g;x.lineWidth=c*w;x.strokeStyle=b.c?'#ffd9cf':'#fff6cf';x.beginPath();x.moveTo(f,h);x.lineTo(f-u*L*k,h-v*L*k);x.stroke()}x.globalAlpha=1}
// відрізані збігаються докупи всередині шматка, кожен на своє місце
function zhurba(b){let p=null,q=1e9;for(const o of pock){const d=hyp(o.cx-b.px,o.cy-b.py);if(d<q){q=d;p=o}}b.sk=0;b.sx=b.px;b.sy=b.py;if(!p||q>14){if(b.rx!==undefined){b.sx=b.rx;b.sy=b.ry;b.sk=1}return}const k=.25+.75*((b.id*.618034)%1);b.sx=p.cx+(b.px-p.cx)*k*.8+((b.id*37%11)/11-.5)*1.6;b.sy=p.cy+(b.py-p.cy)*k*.8+((b.id*53%13)/13-.5)*1.4;b.sk=1}
const NM=[0,1].map(s=>[0,1,2,3].map(k=>['p','r','s','l','c'].map(p=>[0,1,2,3,4,5,6,7].map(d=>k===3?'m'+s+'3p'+d:'m'+s+k+p+(p==='l'||p==='c'?0:d)))));
function hat(a,b,s){if(hats.length>40)hats.shift();const q=Math.random()*TAU;hats.push({a,b,u:Math.cos(q)*3.4,v:Math.sin(q)*2.2,h:1.6,w:9+Math.random()*4,t:0,r:0,o:(Math.random()-.5)*14,s})}
function stand(B,dt){for(const o of plan0?plan0.tr:[]){if(!land.wave){const s=B.val(cl(o.a0,.5,W-.5),cl(o.q,.5,B.H-.5))>0?0:1;if(s!==o.o){if(o.o>=0)o.j=1;o.o=s}}if(o.j>0)o.j=Math.max(0,o.j-dt*1.8);const j=o.j>0?Math.sin(o.j*14)*o.j*.12:0;sync(o.st,o.t+o.o,X(o.a0,o.q)+o.dx*V.c,Y(o.a0,o.q)+o.dy*V.c,o.j>0,1+j,1-j)}}

// ---------- хатки, замки, ватажок ----------
let S0=null;
function rings(B,P,t){const c=V.c,R=G.BT.shR;for(const s of[0,1]){const z=B.z[s];let q=99;for(const p of P){const e=hyp(p.x-z.x,p.y-z.y);if(e<q)q=e}const zl=z.zl||0,k=Math.max(cl((R+7-q)/7,0,1),zl);z.blyz=k;if(k<.05)continue;const a=X(z.x,z.y),b=Y(z.x,z.y);mk4(a-R*c-c,b-R*c-c,R*c*2+c*2,R*c*2+c*2);if(zl>.02){x.globalAlpha=(.13+.05*Math.sin(t*9))*zl;x.fillStyle=COL[s].c;x.beginPath();x.arc(a,b,R*c,0,TAU);x.fill()}x.globalAlpha=(s?.6:.75)*k;x.lineWidth=c*(.2+.14*zl);x.strokeStyle=s?COL[1].c:'#fff7dc';x.setLineDash([c*.9,c*1.1]);x.lineDashOffset=-t*c*4*zl;x.beginPath();x.arc(a,b,R*c,0,TAU);x.stroke();x.setLineDash([]);x.globalAlpha=1}}
function arrows(B,dt){const c=V.c;x.lineCap='round';for(const o of B.shots){const k=cl(o.t/.34,0,1),q=o.b,a0=X(o.x,o.y),b0=Y(o.x,o.y)-c*4,rx=q.rx===undefined?q.px:q.rx,ry=q.ry===undefined?q.py:q.ry,a1=X(rx,ry),b1=Y(rx,ry)-c*.8,j=Math.max(0,k-.2),h=Math.sin(k*Math.PI)*c*2.6,g=Math.sin(j*Math.PI)*c*2.6;const p0=a0+(a1-a0)*j,p1=b0+(b1-b0)*j-g,r0=a0+(a1-a0)*k,r1=b0+(b1-b0)*k-h;mk4(Math.min(p0,r0)-c,Math.min(p1,r1)-c,Math.abs(p0-r0)+c*2,Math.abs(p1-r1)+c*2);const l=hyp(r0-p0,r1-p1)||1,u=(r0-p0)/l,v=(r1-p1)/l,e=c*.62;x.lineWidth=c*.46;x.strokeStyle=INK;x.beginPath();x.moveTo(p0,p1);x.lineTo(r0,r1);x.stroke();x.lineWidth=c*.2;x.strokeStyle='#fff6dc';x.stroke();x.fillStyle=COL[o.s].c;x.strokeStyle=INK;x.lineWidth=c*.16;x.lineJoin='round';x.beginPath();x.moveTo(r0+u*e*1.3,r1+v*e*1.3);x.lineTo(r0-v*e*.6,r1+u*e*.6);x.lineTo(r0+v*e*.6,r1-u*e*.6);x.closePath();x.stroke();x.fill()}}
const down=e=>{fall.push({x:e.x,y:e.y,s:e.s,kd:e.kd|0,id:fall.length+(e.x*7|0),t:0});if(fall.length>24)fall.shift()};
// скільки люду в замку: полотнище під брамою. Закінчиться, і замок упаде
function count(B,s,t,dt){let b=Y(B.z[s].x,B.z[s].y)+V.c*6.4;const c=V.c,z=B.z[s],n=Math.ceil(z.n);if(z.vn===undefined){z.vn=n;z.hot=0}if(n<z.vn-2)z.hot=1;z.vn+=(n-z.vn)*Math.min(1,dt*7);if(Math.abs(n-z.vn)<.6)z.vn=n;z.hot=Math.max(0,(z.hot||0)-dt*1.4);const low=n<=18?.5+.5*Math.sin(t*9):0,k=1+.14*z.hot+.06*(z.sc||0)+.05*low,a=X(z.x,z.y)+(z.hot?Math.sin(t*60)*c*.35*z.hot:0),q=String(Math.round(z.vn*(B.kl?B.kl[s]:1))),f=c*2.2;z.obl=(z.obl||0)+((z.zl>.02||z.blyz>.35?1:0)-(z.obl||0))*Math.min(1,dt*5);if(!V.land&&s)b-=z.obl*c*7.6;b=Math.min(b,V.h-f*.68*k);
  {const w=f*(q.length*.6+3.4)*k,h=f*1.9*k;mk4(a-w/2,b-h/2,w,h)}x.save();x.translate(a,b);x.scale(k,k);const w=f*(.6*q.length+1.55),h=f*1.22,e=f*.42,al=z.hot>.05||low>.6;
  const R=(o,j)=>{x.beginPath();x.moveTo(-w/2-e+j,-h/2+o+h*.14);x.lineTo(-w/2-j*.4,-h/2+o+j);x.lineTo(w/2+j*.4,-h/2+o+j);x.lineTo(w/2+e-j,-h/2+o+h*.14);x.lineTo(w/2+e*.3,o+h*.1);x.lineTo(w/2+e-j,h/2+o-h*.02);x.lineTo(w/2,h/2+o-h*.12);x.lineTo(-w/2,h/2+o-h*.12);x.lineTo(-w/2-e+j,h/2+o-h*.02);x.lineTo(-w/2-e*.3,o+h*.1);x.closePath()};
  R(c*.24,0);x.fillStyle='rgba(30,28,60,.32)';x.fill();R(0,0);x.lineJoin='round';x.lineWidth=c*.22;x.strokeStyle=al?'#fff':COL[s].d;x.fillStyle=al?'#b3202a':COL[s].c;x.stroke();x.fill();
  x.font='900 '+f+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillStyle=s||al?'#fff':INK;x.fillText(q,f*.5,f*.02);x.restore();const d=V.d;x.setTransform(1,0,0,1,shx,shy);putk(x,'hat'+s,a-w*k/2+f*.30*k,b+f*.30*k,k*1.3,k*1.3);x.setTransform(d,0,0,d,shx,shy)}
const zput=(n,a,y,h,k)=>{const o=zp();zn++;o.a=a;o.y=y;o.h=h||0;o.n=n;o.k=k||0;o.f=null;return o};
function domy(B,S,dt,t){const c=V.c;for(const v of B.sela){if(!v._s||!ST.includes(v._s)){v._s=thing();v._f=thing()}const s=v.o,u=v.up,e=u<1?1-Math.pow(1-u,3)*Math.cos(u*9):1;v.k0=v.k0===undefined?0:Math.max(0,v.k0-dt*2.2);const j=1+.2*Math.sin(v.k0*9)*v.k0,a=X(v.x,v.y),y=Y(v.x,v.y)+c*1.1,q=v.k0>0||e!==1;sync(v._s,v.k+(s<0?'n':s?'b':'a'),a,y,q,1/j,j*e);
   sync(v._f,s<0?'':'fl'+s,a+c*3.1,y+c*.05,q,1,Math.max(.1,1-v.k0*v.k0)*(1+.25*Math.sin(v.k0*12)*v.k0))}// прапор того, чия хатка: новий вистрибує
  for(const s of[0,1]){const z=B.z[s];if(!z._s||!ST.includes(z._s)){z._s=thing();z._o={}}z.sc=(z.sc||0)*.9;if(z.sc<.02)z.sc=0;const f=S.fall&&S.fall.s===s?Math.min(1,S.fall.t/.7):0,a=X(z.x,z.y),y=Y(z.x,z.y)+c*2.5;
   // узятий замок не зникає: присідає й устає вже під новою погодою
   let n=s?'zv':'z'+Math.min(3,S.lvl|0),k=1+z.sc*.05,ky=k;if(f>0){ky=f<.5?1-f*1.5:1-.75*Math.pow(1-(f-.5)*2,2);k=1+.16*Math.sin(f*Math.PI);if(f>=.5)n=(s?'zl':n+'s')}const sg=z.sg&&!B.over;sync(z._s,D[n]?n:s?'zv':'z0',a+(sg?Math.sin(t*50)*c*.1:0),y,z.sc>0||sg||f>0&&f<1,k,ky);
   (s?B.own[1]:S.own||[]).forEach((n,i)=>{const f=!s&&S.neww===n?S.newt:1,e=cl(f/.45,0,1);if(e<=0)return;const o=z._o[n]||(z._o[n]=thing()),p=(s&&B.op2?B.op2:B.op)[i],da=V.land?-p[1]:p[0],db=V.land?p[0]:p[1],q=f>.45&&f<.9?1+.22*Math.sin((f-.45)/.45*Math.PI):1;sync(o,n+(s&&!S.won||S.lost&&S.fall.t>.35?'b':'a'),X(z.x,z.y)+da*c*1.08,Y(z.x,z.y)+db*c+c*1.9,f<.9,q,2-q,0,(1-e)*(1-e)*c*16)})}}
function guests(B,S,dt,t){const c=V.c,g=B.gen;if(g.rx===undefined||S0!==B){S0=B;g.rx=g.x;g.ry=g.y;caps.length=0;fall.length=0}
 if(!(g.cap>0)&&!B.over){if(g.nw){g.rx=g.x;g.ry=g.y;g.nw=0;g.pop=1}const q=1-Math.exp(-dt*12),ux=(g.x-g.rx)*q,uy=(g.y-g.ry)*q;g.rx+=ux;g.ry+=uy;g.mv=(g.mv||0)*.85+.15*hyp(ux,uy)/(dt||1);g.pop=Math.max(0,(g.pop||0)-dt*2);if(g.mv>1.2){g.fx=(g.fx||0)*.8+ux*.2;g.fy=(g.fy||0)*.8+uy*.2}else{g.fx=vx(0,1)?0:0;g.fy=1;if(V.land)g.fy=0,g.fx=1}
  const hop=(Math.abs(Math.sin(t*13))*cl(g.mv/8,0,1)*.8+Math.sin(g.pop*Math.PI)*2)*c,f=g.mv>1.2?side(vx(g.fx,g.fy),vy(g.fx,g.fy)):0,a=X(g.rx,g.ry),b=Y(g.rx,g.ry),I=B.inp[0],hd=B.mis==='tuman'&&g.st!=='jide'&&!(I.p>.3&&hyp(I.x-g.rx,I.y-g.ry)<9),o=hd?{}:zput('m13p'+f,a,b+c*.4,hop);if(!hd&&g.st==='jide'){o.f=o;o.kx=o.ky=1;o.r=Math.sin(t*16)*.1}
  if(g.st==='jide'&&(g.far||0)<6)V.oj=[g.all?'!!':'!',a-c*2,b-c*3.6-hop];else V.oj=null}else V.oj=null;
 for(let i=caps.length-1;i>=0;i--){const p=caps[i],z=B.z[p.s];p.t+=dt;if(p.t<.25)continue;const d=hyp(z.x-p.x,z.y-p.y),v=Math.min(d,26*dt);if(d<2.5||B.over){caps.splice(i,1);z.sc=1;puff(p.x,p.y,p.s,8,1.3);continue}p.x+=(z.x-p.x)/d*v;p.y+=(z.y-p.y)/d*v;const o=zput('m'+(1-p.s)+'3p0',X(p.x,p.y),Y(p.x,p.y),Math.abs(Math.sin(t*12))*c*1.5);o.f=o;o.kx=o.ky=1;o.r=Math.sin(t*20)*.25}}
function puff(a,b,s,n,z=1){for(let i=0;i<n&&puf.length<70;i++){const q=Math.random()*TAU,v=2+Math.random()*5;puf.push({a,b,u:Math.cos(q)*v*z,v:Math.sin(q)*v*z,t:0,l:.35+Math.random()*.3,s,r:(.16+Math.random()*.22)*z})}}
const num=(a,b,s,n,q)=>nums.push({a,b,s,n,q:q||n,t:0});
// край шматка без зубців
const gladko=R=>{let P=R.length>40?R.filter((_,i)=>i%2===0):R;for(let k=0;k<3;k++)P=P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length];return[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]});return P};
// котел: відрізана земля міняє погоду хвилею від місця, де перетиснули
function pocket(e){const R=e.rim.map(r=>r.x.map((q,i)=>[q,r.y[i]]));let far=0,sx=0,sy=0,n=0,b=[1e9,1e9,-1e9,-1e9];for(const r of R)for(const[p,q]of r){far=Math.max(far,hyp(p-e.x,q-e.y));sx+=p;sy+=q;n++;const u=X(p,q),v=Y(p,q);b=[Math.min(b[0],u),Math.min(b[1],v),Math.max(b[2],u),Math.max(b[3],v)]}if(!n)return;pock.push({R:R.map(gladko),s:e.s,x:e.x,y:e.y,cx:sx/n,cy:sy/n,t:0,far,b});need=true;if(e.n)num(sx/n,sy/n,1-e.s,Math.round(e.n*(G.B&&G.B.kl?G.B.kl[e.s]:1)),e.n);puff(e.x,e.y,1-e.s,10,1.5)}
function pockets(dt){const c=V.c,d=V.d,L=V.loc;for(let i=pock.length-1;i>=0;i--){const p=pock[i];p.t+=dt;const r=Math.max(0,p.t-.2)/.045;if(r>p.far+3){pock.splice(i,1);continue}const b=p.b;mk4(b[0]-c*2,b[1]-c*2,b[2]-b[0]+c*4,b[3]-b[1]+c*4);const ph=()=>{x.beginPath();for(const R of p.R){R.forEach(([a,b],i)=>i?x.lineTo(X(a,b),Y(a,b)):x.moveTo(X(a,b),Y(a,b)));x.closePath()}},cx=X(p.x,p.y),cy=Y(p.x,p.y);
   const hv=()=>{for(let i=0;i<=30;i++){const e=i/30*TAU,g=Math.max(0,r*c*(1+.10*Math.sin(e*5+p.x)+.06*Math.sin(e*9+p.y)));i?x.lineTo(cx+Math.cos(e)*g,cy+Math.sin(e)*g):x.moveTo(cx+g,cy)}x.closePath()},out=()=>{x.beginPath();x.rect(b[0]-c*3,b[1]-c*3,b[2]-b[0]+c*6,b[3]-b[1]+c*6);hv();x.clip('evenodd')};
   x.save();out();if(p.s===1){x.save();x.translate(0,c*.5);ph();x.fillStyle=L.lip2;x.fill();x.translate(0,-c*.28);ph();x.fillStyle=L.lip;x.fill();x.restore()}ph();x.clip();x.setTransform(1,0,0,1,shx,shy);cop(x,gr[p.s],(b[0]-1)*d,(b[1]-1)*d,(b[2]-b[0]+2)*d,(b[3]-b[1]+2)*d);x.setTransform(d,0,0,d,shx,shy);if(p.t<.2){x.fillStyle='rgba(255,255,255,'+(.8*(1-p.t/.2))+')';x.fillRect(b[0],b[1],b[2]-b[0],b[3]-b[1])}x.restore();
   if(r>0){x.save();ph();x.clip();x.beginPath();hv();x.lineJoin='round';x.lineWidth=c*1.3;x.globalAlpha=.35;x.strokeStyle=p.s?'#e2f2b4':'#ffffff';x.stroke();x.lineWidth=c*.45;x.globalAlpha=.9;x.stroke();x.restore()}}}
function txt(q,s,a,b,z,c,w){q.font='900 '+z+'px '+FONT;q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';if(q===x&&!w)mk4(a-z*s.length*.5,b-z,z*s.length,z*2);q.lineWidth=z*(w||.2);q.strokeStyle=INK;q.strokeText(s,a,b+z*.05);q.strokeText(s,a,b);q.fillStyle=c;q.fillText(s,a,b)}
function hand(a,b,k){mk4(a-k*3,b-k*2.6,k*6,k*6);x.save();x.translate(a,b);x.scale(k,k);x.rotate(-.35);x.lineJoin='round';x.lineWidth=.14;x.strokeStyle=INK;x.fillStyle='#fff';x.beginPath();x.moveTo(-.2,.1);x.quadraticCurveTo(0,-.18,.2,.1);x.lineTo(.2,.8);x.quadraticCurveTo(.5,.62,.62,.86);x.quadraticCurveTo(.92,.8,.98,1.06);x.quadraticCurveTo(1.24,1.04,1.24,1.36);x.quadraticCurveTo(1.26,2.1,.7,2.3);x.lineTo(0,2.3);x.quadraticCurveTo(-.5,1.9,-.74,1.36);x.quadraticCurveTo(-.7,1.02,-.2,1.32);x.closePath();x.stroke();x.fill();x.restore()}
function snip(a,b,r,k,o){mk4(a-k*2,b-k*2,k*4,k*4);x.save();x.translate(a,b);x.rotate(r);x.scale(k,k);x.lineCap='round';for(const s of[-1,1]){for(const[w,c]of[[.42,INK],[.2,'#fff']]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.moveTo(-.9,-s*.42*o-s*.1);x.lineTo(1.1,s*.62*o);x.stroke();x.beginPath();x.arc(-1.2,-s*(.34+.3*o),.32,0,TAU);x.stroke()}}x.restore()}

// тихий сніг над програним полем: два десятки цяток, більше нічого
function snizhky(t,k){const c=V.c,h=V.h+c*4;x.fillStyle='#fff';for(let i=0;i<24;i++){const g=i*.618034%1,v=c*(2.2+g*2.4),a=((i*.377+.03*Math.sin(t*.9+i*2))%1)*V.w,b=(i*97.3*c+t*v)%h-c*2,r=c*(.13+g*.17);mk4(a-r-1,b-r-1,r*2+2,r*2+2);x.globalAlpha=(.5+.4*g)*k;x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}x.globalAlpha=1}
// ---------- один кадр ----------
// полотно могло пропасти чи його малював хтось інший: тоді все з початку
const nanovo=()=>{kk='';if(G.B&&V.w){kartky();ground();need=true}all=2};let tl=0;
function frame(B,S,dt){const now=performance.now();if(now-tl>400)all=2;tl=now;const t=S.t,c=V.c,d=V.d;spring(B,dt);shx=shy=0;if(S.shake>0){shx=Math.sin(t*90)*S.shake*c*.5*d;shy=Math.cos(t*77)*S.shake*c*.5*d}
 const lv=Math.min(3,S.lvl|0);if(lv!==V.lvl){V.lvl=lv;kartky();need=true}const P=sample(B);S.P=P;const wv=zah0=S.wave;zn=0;if(wv)wave(S);stand(B,dt);domy(B,S,dt,t);const zst=zn;if(!wv)land(B,P);else{if(!wv.end&&dirt.length){const q=bx;bx=fin.getContext('2d',{alpha:false});for(const e of dirt)bake(B,NO,e[0],e[1],e[2],e[3]);bx=q;dirt.length=0}if(!wv.end&&wv.t*70>B.H*1.25){wv.end=1;const q=base;base=fin;fin=q;bx=base.getContext('2d',{alpha:false});all=2}}if(wv&&wv.end)land(B,NO);
 x.setTransform(1,0,0,1,0,0);sh_=cv.height/SN;sw_=cv.width/SC;const full=all>0||shx||shy||wv&&!wv.end||S.vid>0;if(shx||shy)all=2;else if(all>0)all--;
 if(full){x.drawImage(base,0,0);if(shx||shy){x.setTransform(1,0,0,1,shx,shy);x.drawImage(base,0,0)}}else restore();
 wipe();x.setTransform(d,0,0,d,shx,shy);
 // остання хвиля: увесь край переходить переможцеві
 if(wv&&!wv.end){const r=wv.t*70*c,a=X(wv.x,wv.y),b=Y(wv.x,wv.y);x.save();x.beginPath();x.arc(a,b,r,0,TAU);x.clip();x.setTransform(1,0,0,1,shx,shy);x.drawImage(fin,0,0);x.restore();x.beginPath();x.arc(a,b,r,0,TAU);x.lineWidth=c*1.6;x.strokeStyle=S.won?'#e9f6c4':'#ffffff';x.stroke()}
 pockets(dt);if(!B.over)rings(B,P,t);
 // усе, що стоїть на землі, від дальшого до ближчого
 zn=zst;guests(B,S,dt,t);men(B,dt,t);const zm=zn;for(const o of ST){if(o.dyn)continue;const m=D[o.n];if(!m||!m[6])continue;const e=m[4]/d,h=m[5]/d;for(let i=0;i<zm;i++){const q=Z[i];if(q.y<o.y&&q.y>o.y-h-c*.6&&q.a>o.a-e-c*.9&&q.a<o.a+e+c*.9){const z=zput(o.n,o.a,o.y);z.o=1;break}}}list.length=zn;for(let i=0;i<zn;i++)list[i]=Z[i];list.sort(by);x.setTransform(1,0,0,1,shx,shy);
 for(let i=0;i<zn;i++){const o=list[i],f=o.f;if(f){if(o.al!==undefined&&o.al<1)x.globalAlpha=Math.max(0,o.al);putk(x,o.n,o.a,o.y-o.h,o.kx,o.ky,o.r||0);x.globalAlpha=1;o.r=0;o.al=undefined}else if(o.k)putk(x,o.n,o.a,o.y-o.h,o.k,o.k);else put(x,o.n,o.a,o.y-o.h,o.o);o.o=0}
 // шапки злітають і лежать
 for(let i=hats.length-1;i>=0;i--){const h=hats[i];h.t+=dt;if(h.t>1.5){hats.splice(i,1);continue}if(h.h>0||h.w>0){h.w-=34*dt;h.h+=h.w*dt;h.a+=h.u*dt;h.b+=h.v*dt;h.r+=h.o*dt;if(h.h<=0){h.h=0;h.w=0;h.r=0}}if(h.t>1.2)x.globalAlpha=(1.5-h.t)/.3;putk(x,'hat'+h.s,X(h.a,h.b),Y(h.a,h.b)-h.h*c,1,1,h.r);x.globalAlpha=1}
 for(let i=fall.length-1;i>=0;i--){const f=fall[i];f.t+=dt;const k=f.t/.6;if(k>=1){fall.splice(i,1);continue}x.globalAlpha=1-k*k;putk(x,NM[f.s][f.kd][3][0],X(f.x,f.y),Y(f.x,f.y)-Math.sin(Math.min(1,k*1.5)*Math.PI)*c*1.6,1,1,k*2.4*(f.id%2?1:-1));x.globalAlpha=1}
 x.setTransform(d,0,0,d,shx,shy);
 {const N=S.nk0;if(!B.over&&N&&N.smert&&N.al>.05)smert(B,N,N.al,t)}
 if(B.over&&S.shturm&&!S.shturm.k)for(const s of[0,1])count(B,s,t,dt);
 if(!B.over){arrows(B,dt);for(const s of[0,1])count(B,s,t,dt);if(V.oj)txt(x,V.oj[0],V.oj[1],V.oj[2],c*(2.8+.4*Math.sin(t*14)),'#fff')}
 for(let i=puf.length-1;i>=0;i--){const p=puf[i];p.t+=dt;if(p.t>p.l){puf.splice(i,1);continue}p.a+=p.u*dt;p.b+=p.v*dt;p.u*=.93;p.v*=.93;const k=1-p.t/p.l;x.fillStyle=p.s?'#ffffff':'#f3e2b4';x.globalAlpha=k;x.beginPath();const e=c*p.r*(1.6-k*.6)*1.6,u=X(p.a,p.b),v=Y(p.a,p.b);mk4(u-e,v-e,e*2,e*2);x.arc(u,v,e,0,TAU);x.fill()}x.globalAlpha=1;
 marks(B,S,dt,t);if(wv&&!S.won&&wv.t>.5)snizhky(t,cl((wv.t-.5)*1.5,0,1));
 if(S.vid>0){x.fillStyle='rgba(255,255,255,'+S.vid+')';x.fillRect(-20,-20,V.w+40,V.h+40)}
 x.setTransform(d,0,0,d,0,0);if(S.word)word(S);if(S.btn)button(S);G.Meniu||icon(S)}
// шийка, числа, палець
// Коло під пальцем це лічильник: дуга така, яка частка люду справді тисне тут. Розходяться, і дуга тане разом із ними
let syla=0;function kolo(B,F,I,dt,t){const c=V.c,M=B.m[0];let n=0,all=0;for(const b of M){if(b.run||b.end||b.flip!==undefined)continue;all++;if((b.px-F.x)**2+(b.py-F.y)**2<34)n++}
 let k=cl((n-all*.10)/(all*.34||1),0,1);k*=1-.85*(I.tv||0);syla+=(k-syla)*Math.min(1,dt*(k<syla?3.5:9));
 const a=X(I.x,I.y),b=Y(I.x,I.y),r=c*(1.95+.12*Math.sin(t*10)*syla);mk4(a-r-c,b-r-c,r*2+c*2,r*2+c*2);x.lineCap='round';x.globalAlpha=.32*I.p;x.lineWidth=c*.16;x.strokeStyle='#fff';x.beginPath();x.arc(a,b,r,0,TAU);x.stroke();
 if(syla>.03){x.globalAlpha=(.45+.45*syla)*I.p;x.lineWidth=c*(.42+.12*syla);x.strokeStyle=INK;x.beginPath();x.arc(a,b,r,-Math.PI/2,-Math.PI/2+TAU*syla);x.stroke();x.lineWidth=c*(.2+.1*syla);x.strokeStyle=syla>.35?COL[0].c:COL[1].l;x.stroke()}x.globalAlpha=1}
function cut(n,mine,S,t){const c=V.c,a=X(n.ax,n.ay),b=Y(n.ax,n.ay),e=X(n.bx,n.by),f=Y(n.bx,n.by),l=hyp(e-a,f-b)||1,u=(e-a)/l,v=(f-b)/l,m=c*1.3;mk4(Math.min(a,e)-c*2.4,Math.min(b,f)-c*2.4,Math.abs(e-a)+c*4.8,Math.abs(f-b)+c*4.8);x.lineCap='round';x.globalAlpha=n.al;x.setLineDash([c*.75,c*.95]);x.lineDashOffset=-t*c*(mine?4:3);x.beginPath();x.moveTo(a-u*m,b-v*m);x.lineTo(e+u*m,f+v*m);x.lineWidth=c*.6;x.strokeStyle=INK;x.stroke();if(mine&&n.smert){x.setLineDash([]);x.lineWidth=c*(1+.25*Math.sin(t*9));x.strokeStyle='#fff';x.stroke();x.setLineDash([c*.75,c*.95])}x.lineWidth=c*(mine&&n.smert?.55:.32);x.strokeStyle=mine?COL[1].c:'#fff';x.stroke();x.setLineDash([]);if(!mine&&S.nozh){const k=(t*.9)%1.25;if(k<1)snip(cl(a-u*m+(l+2*m)*u*k,c*1.6,V.w-c*1.6),b-v*m+(l+2*m)*v*k,Math.atan2(v,u),c*.95,.35+.65*Math.abs(Math.sin(t*9)))}x.globalAlpha=1}
// цей розріз забере замок: він уже блимає червоним, до нього біжать стрілки, а число їде на червоній плашці з узятим замком
const zam=()=>'z'+Math.min(3,Math.max(0,V.lvl))+'s';
function smert(B,n,al,t){const c=V.c,z=B.z[0],a=X(z.x,z.y),b=Y(z.x,z.y),g=.5+.5*Math.sin(t*7),d=V.d;x.setTransform(1,0,0,1,shx,shy);x.globalAlpha=al*(.12+.78*g);putk(x,zam(),a,b+c*2.5,1,1);x.setTransform(d,0,0,d,shx,shy);
 const u0=(X(n.ax,n.ay)+X(n.bx,n.by))/2,v0=(Y(n.ax,n.ay)+Y(n.bx,n.by))/2,l=hyp(a-u0,b-v0),u=(a-u0)/l,v=(b-v0)/l,m=c*2.6;x.lineCap=x.lineJoin='round';for(let q=m+(t*c*13)%m;q<l-c*6.5;q+=m){const e=u0+u*q,f=v0+v*q,w=c*.75;mk4(e-c*1.5,f-c*1.5,c*3,c*3);x.globalAlpha=al*Math.min(1,(l-c*6.5-q)/m+.25,(q-m)/m+.35);x.beginPath();x.moveTo(e-u*w-v*w,f-v*w+u*w);x.lineTo(e,f);x.lineTo(e-u*w+v*w,f-v*w-u*w);x.lineWidth=c*.66;x.strokeStyle='#fff';x.stroke();x.lineWidth=c*.4;x.strokeStyle=COL[1].c;x.stroke()}x.globalAlpha=1}
// плашка: мінус, а при останньому розрізі ще й замок під червоними дахами
function plash(s,a,b,z,big,al){const c=V.c,h=z*1.5,ic=big?z*2.2:0;x.font='900 '+z+'px '+FONT;const w=x.measureText(s).width+z*.9+ic;a=cl(a,w/2+c*.6,V.w-w/2-c*.6);b=cl(b,h*.6+c,V.h-h*.6-c);mk4(a-w/2-c,b-h-c,w+c*2,h*2+c*2);x.globalAlpha=al;const R=(e,o)=>{const u=a-w/2-e,v=b-h/2-e+o,W2=w+e*2,H2=h+e*2,r=H2*.34;x.beginPath();x.moveTo(u+r,v);x.arcTo(u+W2,v,u+W2,v+H2,r);x.arcTo(u+W2,v+H2,u,v+H2,r);x.arcTo(u,v+H2,u,v,r);x.arcTo(u,v,u+W2,v,r);x.closePath()};R(z*.12,z*.12);x.fillStyle='rgba(40,10,24,.4)';x.fill();R(z*.12,0);x.fillStyle='#fff';x.fill();R(0,0);x.fillStyle='#c4252b';x.fill();x.textAlign='left';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(s,a-w/2+z*.45+ic,b+z*.05);
 if(big){const m=D[zam()],d=V.d,k=z*2.5*d/m[3];x.setTransform(1,0,0,1,shx,shy);putk(x,zam(),a-w/2+z*1.2,b+z*.55,k,k);x.setTransform(d,0,0,d,shx,shy)}x.globalAlpha=1;return[a,b,w,h]}
// палець далеко від шийки: над ним те саме число й стрілка туди, де ріжуть
function tryvoga(B,S,t){const n=S.nk0,I=B.inp[0];if(!n||!(n.al>.3)||!(I.on&&I.p>.2)||hyp(I.x-n.tx,I.y-n.ty)<=10)return;const c=V.c,al=cl((n.al-.3)*4,0,1),z=c*1.75*(1+.06*Math.sin(t*11)),a=X(I.x,I.y),b=Y(I.x,I.y),up=b-c*6.2>c*2?-1:1,q=plash('−'+Math.round(n.n*(B.kl?B.kl[0]:1)),a,b+up*c*5.6,z,n.smert,al),dx=X(n.tx,n.ty)-q[0],dy=Y(n.tx,n.ty)-q[1],l=hyp(dx,dy)||1,u=dx/l,v=dy/l,e=Math.min((q[2]/2)/(Math.abs(u)||1e-6),(q[3]/2)/(Math.abs(v)||1e-6))+c*(.9+.35*Math.sin(t*11)),f=q[0]+u*e,g=q[1]+v*e,w=c*1.15;mk4(f-c*3,g-c*3,c*6,c*6);x.globalAlpha=al;x.lineJoin='round';x.beginPath();x.moveTo(f+u*w*1.2,g+v*w*1.2);x.lineTo(f-v*w,g+u*w);x.lineTo(f+v*w,g-u*w);x.closePath();x.lineWidth=c*.5;x.strokeStyle='#fff';x.stroke();x.fillStyle='#c4252b';x.fill();x.globalAlpha=1}
function marks(B,S,dt,t){const c=V.c;if(S.nk1&&S.nk1.al>.02)cut(S.nk1,false,S,t);if(S.nk0&&S.nk0.al>.02)cut(S.nk0,true,S,t);
 for(let i=0;i<2;i++){const n=i?S.nk0:S.nk1,mine=i;if(n&&n.al>.05&&n.n>0){x.globalAlpha=Math.min(1,n.al*1.2);if(nums.length&&nums[nums.length-1].t<.9||i&&S.nk1&&S.nk1.al>.3&&S.nk1.n>n.n||!i&&S.nk0&&S.nk0.al>.3&&S.nk0.n>=n.n){const o=i?S.nk1:S.nk0;if(nums.length&&nums[nums.length-1].t<.9||hyp(o.tx-n.tx,o.ty-n.ty)<13){x.globalAlpha=1;continue}}const z=c*(1.9+Math.min(.8,n.n*.016))*(1+(mine?.07*Math.sin(t*11):.03*Math.sin(t*5))+.2*(n.up||0));n.up=Math.max(0,(n.up||0)-dt*5);if(mine&&n.smert)plash('−'+Math.round(n.n*(B.kl?B.kl[0]:1)),X(n.tx,n.ty),Y(n.tx,n.ty),c*2.5*(1+.08*Math.sin(t*9)),1,Math.min(1,n.al*1.2));else txt(x,(mine?'−':'+')+Math.round(n.n*(B.kl?B.kl[mine?0:1]:1)),cl(X(n.tx,n.ty),z*1.25,V.w-z*1.25),cl(Y(n.tx,n.ty),c*3,V.h-c*3),z,mine?'#ff9a86':COL[0].c);x.globalAlpha=1}}
 for(let i=nums.length-1;i>=0;i--){const n=nums[i];n.t+=dt;if(n.t>1.5||nums.length-i>2){nums.splice(i,1);continue}const k=n.t<.18?n.t/.18*1.25:n.t<.3?1.25-(n.t-.18)/.12*.25:1,m=c*(3+Math.min(1.4,n.q*.04));x.globalAlpha=n.t>1.1?(1.5-n.t)/.4:1;txt(x,(n.s?'−':'+')+n.n,cl(X(n.a,n.b),m,V.w-m),cl(Y(n.a,n.b)-n.t*c*2,c*4,V.h-c*4),c*(2.3+Math.min(1.1,n.q*.022))*k,n.s?'#ff9a86':COL[0].c);x.globalAlpha=1}
 if(!B.over)tryvoga(B,S,t);const I=B.inp[0],F=B.foc[0];if(B.mis==='tuman'&&I.p>.3&&!B.over){x.globalAlpha=.5*I.p;x.lineWidth=c*.22;x.strokeStyle='#f4fbf4';mk4(X(I.x,I.y)-c*9.5,Y(I.x,I.y)-c*9.5,c*19,c*19);x.beginPath();x.arc(X(I.x,I.y),Y(I.x,I.y),c*9,0,TAU);x.stroke();x.globalAlpha=1}if(S.tap&&F&&I.p>.05&&!B.over)kolo(B,F,I,dt,t);else syla=0
 if(S.hand){const h=S.hand,a=X(h.x,h.y),b=Y(h.x,h.y);x.globalAlpha=h.al;if(h.dn){x.lineWidth=c*.36;x.strokeStyle='#fff';x.beginPath();x.arc(a,b,c*(1.6+.5*Math.sin(t*9)),0,TAU);x.stroke()}hand(a,b,c*(h.dn?1.9:2.15));x.globalAlpha=1}}
// слово на стрічці, тій самій, що під замком
function word(S){const k=cl(S.word.t/.35,0,1),e=k<1?1-Math.pow(1-k,3)*Math.cos(k*8):1,z=cl(Math.min(V.w,V.h)*.105,34,80),b=V.land?V.h*.3:V.h*.345,s=S.word.c==='#ffd23e'?0:S.word.c==='#ff8f7a'?1:2,fit=Math.min(1,(V.w-z*2.1)/(z*(S.word.s.length*.62+.9))),w=z*(S.word.s.length*.62+.9),h=z*1.5,q=z*.55;if(k<=0)return;mk4(0,b-z*1.7,V.w,z*3.4);x.save();x.translate(V.w/2,b);x.rotate(-.03);x.scale(e*fit,fit);
 const T=(m,o,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(m*(w/2-q*.4),-h*.34+o);x.lineTo(m*(w/2+q*1.25),-h*.34+o);x.lineTo(m*(w/2+q*.7),h*.16+o);x.lineTo(m*(w/2+q*1.25),h*.66+o);x.lineTo(m*(w/2-q*.4),h*.66+o);x.fill()};
 x.save();x.translate(0,z*.16);if(S.word.s.length>2)T(-1,0,'rgba(30,28,60,.26)');T(1,0,'rgba(30,28,60,.26)');x.fillStyle='rgba(30,28,60,.26)';x.fillRect(-w/2,-h/2,w,h);x.restore();const C=s<2?COL[s]:{c:'#fffaf0',d:'#d9c39a'};if(S.word.s.length>2||s<2){T(-1,0,C.d);T(1,0,C.d)}x.fillStyle=C.c;x.fillRect(-w/2,-h/2,w,h);x.fillStyle=s===2?'#e2cfa4':s?'rgba(255,255,255,.25)':'rgba(255,255,255,.55)';x.fillRect(-w/2,-h/2+z*.1,w,z*.055);x.fillRect(-w/2,h/2-z*.155,w,z*.055);x.font='900 '+z+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillStyle=s===1?'#fff':INK;x.fillText(S.word.s,0,z*.04);x.restore()}
function button(S){const k=S.btn.k,e=k<1?1-Math.pow(1-k,3)*Math.cos(k*8):1,z=cl(Math.min(V.w,V.h)*.075,26,54),w=z*5.6,h=z*2,a=V.w/2,b=V.land?V.h*.5:V.h*.47,p=S.btn.dn?.95:1+.02*Math.sin(S.t*4);S.btn.r=[a-w*.6,b-h*.75,w*1.2,h*1.5];mk4(a-w*.8,b-h,w*1.6,h*2.2);x.save();x.translate(a,b);x.scale(e*p,e*p);const R=(o,q)=>{x.beginPath();const r=h*.32;x.moveTo(-w/2+r,-h/2+o);x.arcTo(w/2,-h/2+o,w/2,h/2+o,r);x.arcTo(w/2,h/2+o,-w/2,h/2+o,r);x.arcTo(-w/2,h/2+o,-w/2,-h/2+o,r);x.arcTo(-w/2,-h/2+o,w/2,-h/2+o,r);x.closePath();x.fillStyle=q;x.fill()};R(z*.3,'rgba(30,28,60,.3)');R(z*.16,COL[0].d);R(-z*.04,COL[0].c);x.font='900 '+z+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillStyle=INK;x.fillText(S.btn.s||'Ще раз',0,z*.02);x.restore()}
function icon(S){const r=Math.max(17,V.c*1.7),a=V.w-r-10-(S.sr||0),b=r+10+(S.st||0);S.ic=[a,b,r*1.5];mk4(a-r,b-r,r*2,r*2);x.globalAlpha=.85;x.fillStyle=INK;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.globalAlpha=1;x.save();x.translate(a-r*.08,b);x.scale(r*.5,r*.5);x.fillStyle=x.strokeStyle='#fff3dc';x.lineWidth=.22;x.lineCap='round';x.beginPath();x.moveTo(-.85,-.3);x.lineTo(-.45,-.3);x.lineTo(.05,-.75);x.lineTo(.05,.75);x.lineTo(-.45,.3);x.lineTo(-.85,.3);x.closePath();x.fill();if(S.snd){x.beginPath();x.arc(.15,0,.45,-.8,.8);x.stroke();x.beginPath();x.arc(.15,0,.85,-.8,.8);x.stroke()}else{x.beginPath();x.moveTo(.45,-.35);x.lineTo(1.05,.35);x.moveTo(1.05,-.35);x.lineTo(.45,.35);x.stroke()}x.restore()}
// коли малювати: не частіше 60 разів на секунду навіть на екранах 90-120 Гц; у меню без пальця і на слабкому телефоні 30
let lt=0,slab=0;const due=t=>{const m=G.Meniu&&G.Meniu.at!=='play'&&!(G.Meniu.busy&&G.Meniu.busy()),e=t-lt;if(e<(slab||m?29:12.5)&&e>=0)return false;lt=t;return true};
G.Vyd={due,slow(v){if(v!==undefined)slab=v;return slab},ripple,down,caps,V,X,Y,back,lenFor,size,ground,plan,frame,pocket,puff,num,LOC,init(c,i){if(cv!==c&&c.addEventListener){c.addEventListener('contextrestored',nanovo);if(G.document&&G.document.addEventListener)G.document.addEventListener('visibilitychange',()=>{if(!G.document.hidden)all=2});if(G.addEventListener)G.addEventListener('pageshow',e=>{if(e.persisted)nanovo()})}cv=c;x=c.getContext('2d',{alpha:false});img=i},clear(){pock.length=nums.length=puf.length=fall.length=caps.length=rip.length=hats.length=0;el.k=el.v=0;land.wave=0;endS=0;hi=0;need=true;was=null;dirt.length=0;ln=-1;pr=null;mt=0},COL,vse(){all=2},mitka:(a,b,w,h)=>mk4(a,b,w,h),again(){need=true},lok,base:()=>base,baked:()=>{const b=bk;bk=0;return b},D:()=>D,ST,da:()=>da,put:(q,n,a,b)=>put(q,n,a,b)}})(typeof globalThis!=='undefined'?globalThis:window);

// Кольори твого війська. Одна картинка на всіх лишається жовтою; хто вибрав інший колір, тому перефарбовуємо лише потрібні йому малюнки,
// по одному, раз, у маленьке полотно в пам'яті. У кадрі не коштує нічого, а жовтому не коштує взагалі нічого.
// Стоїть у index.html перед vyd.js. Опис стику: kolory/ZDACHA.md
(function(G){
'use strict';
const D=G.document,cl=(v,a,b)=>v<a?a:v>b?b:v,KEY='kordon-strilky-kolir';
const mk=(w,h)=>{const c=G.mkCanvas?G.mkCanvas(w,h):D.createElement('canvas');c.width=w;c.height=h;return c};
const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
// ---- палітра ----
// c колір, d його тінь, l світле, n той самий колір на темному (мотузка, числа), t літери на ньому, b пасок і стрічка на брилі, y друга барва (дрібні дахи)
// za: '' одразу, 'dyva' за чотири дива, 'kup' платний. Новий колір: ще один рядок
const PAL=[
 {id:'zhovt',nm:'Пшениця',c:'#ffcb30',d:'#d98e17',l:'#fff1b8',za:''},
 {id:'nich',nm:'Місячна ніч',c:'#34479c',d:'#1f2a68',l:'#8ea4f0',n:'#8fa6ff',t:'#fff',b:'#ffe08a',za:'dyva'},
 {id:'biriuza',nm:'Бірюза',c:'#16bdb4',d:'#0a7a80',l:'#a6f5e6',b:'#fff3da',za:'kup'},
 {id:'malva',nm:'Мальва',c:'#ff6fb4',d:'#c23684',l:'#ffd3ea',b:'#fff3da',za:'kup'},
 {id:'buzok',nm:'Бузок',c:'#a678f2',d:'#6d42b8',l:'#e2d0ff',b:'#fff3da',za:'kup'},
 {id:'prapor',nm:'Синє з жовтим',c:'#2f7bf0',d:'#1a4aa8',l:'#a9d0ff',n:'#5b9cff',t:'#fff',b:'#ffd23e',y:'#ffc928',za:'kup'},
 {id:'slyva',nm:'Слива',c:'#7a35b0',d:'#4a1c78',l:'#cf9cf5',n:'#c084f5',t:'#fff',b:'#ffd24a',za:'kup'},
 {id:'sazha',nm:'Сажа',c:'#4a4058',d:'#2b2338',l:'#9d90b5',n:'#d9cdf0',t:'#fff',b:'#ff9ec4',za:'kup'}];
const RED={id:'cherv',c:'#e0432f',d:'#a62a26',l:'#ffc0ae',n:'#e0432f',t:'#fff'};
const BY={};for(const p of PAL){p.n=p.n||p.c;p.t=p.t||'#33233f';BY[p.id]=p}
// пелюстки перемоги
const pel=p=>p.id==='zhovt'?['#ffcb30','#ffdf6e','#f5a81c','#fff3c4']:[p.c,p.l,p.y||p.n,'#fff6e0'];

// ---- перефарбування: лише жовта фарба. Дерево, шкіра, коні, сіно й вікна лишаються ----
const lum=(r,g,b)=>.3*r+.59*g+.11*b,ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const ramp=(K)=>{const o=new Uint8ClampedArray(768);for(let i=0;i<256;i++){let k=0;while(k<K.length-2&&i>K[k+1][0])k++;const a=K[k],b=K[k+1],t=cl((i-a[0])/(b[0]-a[0]),0,1);for(let j=0;j<3;j++)o[i*3+j]=a[1][j]+(b[1][j]-a[1][j])*t}return o};
const mul=(c,k)=>c.map(v=>v*k),mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
// світлість жовтого на аркуші: освітлене 200, жовтогарячий дах 165, тінь 100. s: 0 з жовтого, 1 з червоного
const lut=(p,s)=>{const c=hx(p.c),d=hx(p.d),l=hx(p.l);return ramp(s?[[0,mul(d,.15)],[45,mul(d,.75)],[78,d],[108,c],[150,mix(c,l,.45)],[255,l]]:[[0,mul(d,.15)],[70,mul(d,.62)],[112,mul(d,.95)],[160,mix(d,c,.62)],[196,c],[214,mix(c,l,.22)],[255,l]])};
// що лишити, хоч воно й жовте: сіно біля стайні. Частки прямокутника малюнка
const LYUD=/^(m\d\d|hat|v\d[rsc]|chv|luk)/;const LYSHY={koni:[.66,.6,1,1]};
const svitlo=(r,g,b)=>r>240&&Math.abs(g-208)<15&&Math.abs(b-97)<27;
// у замку вікно впізнаємо за темною рамою з обох боків: освітлений дах того ж кольору, але рами в нього нема
function ramy(a,w,h){const n=w*h,M=new Uint8Array(n),R=new Uint8Array(n),st=new Int32Array(n),L=q=>a[q*4+3]>200&&svitlo(a[q*4],a[q*4+1],a[q*4+2]),T=(x,y)=>{if(x<0||x>=w)return 0;const i=(y*w+x)*4;return a[i+3]>200&&lum(a[i],a[i+1],a[i+2])<125};
 for(let q=0;q<n;q++)if(!M[q]&&L(q)){let k=0,e=1,x0=w,x1=0,y0=h,y1=0;st[0]=q;M[q]=1;while(k<e){const c=st[k++],x=c%w,y=c/w|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(const o of[x>0?c-1:-1,x<w-1?c+1:-1,c-w,c+w])if(o>=0&&o<n&&!M[o]&&L(o)){M[o]=1;st[e++]=o}}
  if(e<6||y1-y0<(x1-x0)*1.5||e<(x1-x0+1)*(y1-y0+1)*.72)continue;let l=0,r=0,z=0;for(let y=y0;y<=y1;y++,z++){for(let j=1;j<6;j++)if(T(x0-j,y)){l++;break}for(let j=1;j<6;j++)if(T(x1+j,y)){r++;break}}if(l<z*.6||r<z*.6)continue;
  for(let y=Math.max(0,y0-3);y<=y1+3&&y<h;y++)for(let x=Math.max(0,x0-3);x<=x1+3&&x<w;x++)R[y*w+x]=1}
 return(x,y)=>R[y*w+x]}
// світло у вікні чи в печі: того ж кольору, що й смужки на освітленому даху, але довкола нього даху нема. 0..1, наскільки це світло
function vikna(a,w,h){const W=w+1,S=new Uint32Array(W*(h+1)),Y=new Uint32Array(W*(h+1));let any=0;for(let y=0;y<h;y++){let z=0,t=0;for(let x=0;x<w;x++){const i=(y*w+x)*4,r=a[i],g=a[i+1],b=a[i+2];if(a[i+3]>200){if(svitlo(r,g,b))z++,any=1;else if(r>150&&r-b>90&&g>r*.62)t++}const k=(y+1)*W+x+1;S[k]=S[k-W]+z;Y[k]=Y[k-W]+t}}
 const c=(T,x,y,R)=>{const x0=x>R?x-R:0,y0=y>R?y-R:0,x1=x+R<w?x+R+1:w,y1=y+R<h?y+R+1:h;return(T[y1*W+x1]-T[y0*W+x1]-T[y1*W+x0]+T[y0*W+x0])/(2*R+1)**2};return any&&((x,y)=>ss(.12,.22,c(S,x,y,3))*(1-ss(.2,.36,c(Y,x,y,5))))}
// вінець ватажка світліший і жовтіший за бриль. Поодинокі точки брешуть, тож питаємо в сусідів
function vinets(a,w,h,p){const n=w*h,H=new Float32Array(n);for(let q=0,i=0;q<n;q++,i+=4){const r=a[i],g=a[i+1],b=a[i+2],m=Math.min(g,b);if(a[i+3]>200&&r-m>60&&r>=g)H[q]=(g-b)/(r-m)*60*(r>205?1:.8)}
 return(x,y)=>{let c=0,z=0;for(let v=Math.max(0,y-2);v<=y+2&&v<h;v++)for(let u=Math.max(0,x-1);u<=x+1&&u<w;u++){const e=H[v*w+u];if(e>25){c++;z+=e}}return c?ss(47+p,48.6+p,z/c):0}}
// стрічка на брилі: руде, над і під яким той самий жовтий бриль. Пасок і обличчя так не затиснуті. 1 там, де вона, разом із м'якими краями
function strichky(a,w,h){const n=w*h,H=new Float32Array(n).fill(-99),M=new Uint8Array(n),R=Math.max(4,Math.round(h*.1));for(let q=0,i=0;q<n;q++,i+=4){const r=a[i],g=a[i+1],b=a[i+2],m=Math.min(g,b),x=Math.max(r,g,b);if(a[i+3]>60&&x>60&&r>=g&&x-m>x*.45)H[q]=(g-b)/(x-m)*60}
 const kudy=(q,d)=>{for(let j=1,c=q+d;j<=R&&c>=0&&c<n;j++,c+=d){const v=H[c];if(v>=37)return j;if(v<-20)return 0}return 0};
 for(let q=0;q<n;q++)if(H[q]>-20&&H[q]<(h<100?34:26)){const u=kudy(q,-w);if(!u)continue;const v=kudy(q,w);if(!v)continue;for(let j=-u-1;j<=v+1;j++){const c=q+j*w;if(c>=0&&c<n){M[c]=1;if(c%w)M[c-1]=M[c-1]||(H[c-1]>-20&&H[c-1]<37?1:0);if(c%w<w-1)M[c+1]=M[c+1]||(H[c+1]>-20&&H[c+1]<37?1:0)}}}return M}
function farba(a,w,h,p,s,n){const T=p['_'+s]||(p['_'+s]=lut(p,s)),B=p.b&&n.slice(-1)!=='~'?hx(p.b):0,Y=!s&&p.y&&!/^(m\d|hat|fl|z|v|chv|luk|sp|str)/.test(n)?p._y||(p._y=lut({c:p.y,d:'#c98212',l:'#fff1b8'},0)):0,L=LYSHY[n.replace(/a$/,'')],man=LYUD.test(n),kor=/^m\d3/.test(n)&&!s&&n.slice(-2)!=='~~'&&vinets(a,w,h,n.slice(-1)==='~'?2.5:0),N=man?0:/^z\d|^m\d$/.test(n)?ramy(a,w,h):vikna(a,w,h),ST=man&&B&&!s?strichky(a,w,h):0;
 for(let i=0,q=0;i<a.length;i+=4,q++){if(!a[i+3])continue;const r=a[i],g=a[i+1],b=a[i+2],x=r>g?(r>b?r:b):g>b?g:b,m=r<g?(r<b?r:b):g<b?g:b,e=x-m;if(e<26||x!==r&&!(g>=r&&g-r<12))continue;const H=(g-b)/e*60,S=e/x;let k,U=T;// H відтінок від червоного: 0..60 жовтий
  if(s){k=(1-ss(12,20,Math.abs(H)))*ss(.5,.62,S)}
  else if(ST&&ST[q]&&S>.4){const t=ss(15,37,H),f=.35+.85*r/215,j=Math.min(255,Math.round(lum(r,g,b)+(1-t)*70))*3;a[i]=Math.min(255,B[0]*f)*(1-t)+U[j]*t;a[i+1]=Math.min(255,B[1]*f)*(1-t)+U[j+1]*t;a[i+2]=Math.min(255,B[2]*f)*(1-t)+U[j+2]*t;continue}
  else{k=ss(28,34,H)*(1-ss(62,70,H))*ss(.48,.6,S);if(k>0&&man&&x<150)k*=ss(31,37,H);
    if(N&&k>0&&H<47)k*=1-N(q%w,q/w|0);// світло у вікні лишається світлом
   if(k>0&&kor)k*=1-kor(q%w,q/w|0);// вінець ватажка лишається золотим
   if(k>0&&L){const u=q%w/w,v=(q/w|0)/h;if(u>L[0]&&v>L[1]&&u<L[2]&&v<L[3])k=0}
   if(k>0&&Y&&H<40)U=Y;}
  if(k<=0)continue;const z=lum(r,g,b)*3|0,j=(z/3|0)*3;a[i]=r+(U[j]-r)*k;a[i+1]=g+(U[j+1]-g)*k;a[i+2]=b+(U[j+2]-b)*k}}

// ---- хто чий: за іменем малюнка. Моє: z0..z3, zl, m0.., hat0, fl0, хатки на «a» (і будь-яка нова: є така сама сіра на «n»); його: на «b», z0s, zv, m1.. ----
const moje=(n,A)=>/^(z\d|zl|luk0|sp[vy]0|str0)$|^(m0\d|v0[rsc]|chv0|hat0|fl0)/.test(n)||n.slice(-1)==='a'&&!!A[n.slice(0,-1)+'n'],joho=(n,A)=>/^(z\ds|zv|luk1|sp[vy]1|str1)$|^(m1\d|v1[rsc]|chv1|hat1|fl1)/.test(n)||n.slice(-1)==='b'&&!!A[n.slice(0,-1)+'n'];
// на мапі: m0..m5 мій замок, v1s.. узяті, хатки без літери
const mapne=n=>/^(m\d|v\ds)$/.test(n)||G.MD&&G.MD.KD.includes(n);

const COL=[{},{}],K={v:0,PAL,BY,COL,RED,id:'zhovt',m:BY.zhovt,f:RED};
let F=[],kash=new Map(),tmp=null;const zhyt=c=>{for(const k in c)delete c[k]};
function stor(){for(const o of F)o.c.width=1;F=[];kash.clear()}
// місце на полотні: полиці, як на аркуші
function misce(w,h){let o=F[F.length-1];if(o&&o.x+w>1024){o.x=0;o.y+=o.r;o.r=0}if(!o||o.y+h>o.c.height){o={c:mk(1024,Math.max(h,F.length?512:640)),x:0,y:0,r:0};o.q=o.c.getContext('2d');F.push(o)}const a=[o,o.x,o.y];o.x+=w;o.r=Math.max(o.r,h);return a}
// перефарбувати шматок картинки i, описаний m, у барви p. nm: ім'я для правил farba, zl: 0 жовте, 1 червоне, do_: яку частку ширини чіпати
function shmat(m,i,p,s,nm,do_){const w=m[2]+2,h=m[3]+2;if(!tmp||tmp.width<w||tmp.height<h)tmp=mk(Math.max(w,tmp?tmp.width:420),Math.max(h,tmp?tmp.height:310));const q=tmp.getContext('2d',{willReadFrequently:true});q.clearRect(0,0,w,h);q.drawImage(i,m[0],m[1],m[2],m[3],1,1,m[2],m[3]);const W=do_?Math.round(w*do_):w,d=q.getImageData(0,0,W,h);farba(d.data,W,h,p,s,nm);return d}
// малюнок n з аркуша A (картинка i): той самий опис, а .sk каже, звідки брати
// ~ у кінці імені: люди в іншому вигляді, пояска на брилі нема; ~~ ще й без жовтого вінця
// вигляд замку й людей (G.Zamok): mo мій аркуш, fo аркуш друга, кожен {id,A,i} або null. У друга те саме намальоване для «мого» боку, лише в його кольорі
const VY=K.VY={mo:null,fo:null},druge=n=>n==='zv'?'z1':n.replace(/^(m|v|chv|hat|fl|luk|spv|spy|str)1/,'$10');
K.a=(n,A,i)=>{if(n[0]==='@')return G.Zemlia?G.Zemlia.dereva(n.slice(1)):null;const m=A[n];if(!m||!i)return m;const mp=A===G.MATLAS;let s=(mp?mapne(n):moje(n,A))?0:!mp&&joho(n,A)?1:-1;if(s<0)return m;
 const zs=s&&/^z\ds$/.test(n),z=zs?VY.mo:n==='zl'?VY.fo:s?VY.fo:VY.mo,p=s?K.f:K.m,q=z&&((mp?'M_':'')+(zs?n.slice(0,2):n==='zl'?'z1':s?druge(n):n)),nm=z&&z.A[q]&&q;
 if(nm){const M=z.A[nm];if(p.id==='zhovt'){if(!M.sk)M.sk=z.i;return M}return cherez('V'+z.id+nm+s,M,z.i,p,0,nm.replace('M_','')+(LYUD.test(nm)?/^(sich|prianyk)/.test(z.id)?'~~':'~':''))}
 if(!s&&p.id==='zhovt'||s&&p===RED)return m;return cherez((mp?'M':A===G.ATLAS?'':nomer(i))+n,m,i,p,s,n)};
let nn=0;const NM=new WeakMap(),nomer=i=>{let k=NM.get(i);if(!k)NM.set(i,k='#'+ ++nn);return k};
// для битви: вона вже вибрала опис і картинку [m,i,частка], ми міняємо на свої
K.src=(n,r)=>{if(!r||!r[0]||!r[1]||r[0].sk===r[1])return r;const A={[n]:r[0]},N=n.slice(-1)==='a'||n.slice(-1)==='b';if(N)A[n.slice(0,-1)+'n']=1;if(r[2]!==1)return r;const m=K.a(n,r[1]===K.im?G.ATLAS:A,r[1]);return m&&m.sk?[m,m.sk,1]:r};
const cherez=(key,m,i,p,s,n)=>{const was=kash.get(key);if(was)return was;try{const d=shmat(m,i,p,s,n),[o,x,y]=misce(d.width,d.height);o.q.putImageData(d,x,y);const e=m.slice();e[0]=x+1;e[1]=y+1;e.sk=o.c;kash.set(key,e);return e}catch(z){kash.set(key,m);return m}};
// той самий малюнок у чужому кольорі: замок друга
K.u=(n,A,i,id)=>{const m=A[n],p=BY[id];return!m||!i||!p||p.id==='zhovt'?m:cherez('U'+id+n,m,i,p,0,n)};
// один великий малюнок в окреме полотно (меню): m опис на картинці i
K.odyn=(m,i,id,nm,do_)=>{const c=mk(m[2],m[3]),q=c.getContext('2d'),p=BY[id];if(!p||p.id==='zhovt'){q.drawImage(i,m[0],m[1],m[2],m[3],0,0,m[2],m[3]);return c}q.drawImage(i,m[0],m[1],m[2],m[3],0,0,m[2],m[3]);try{q.putImageData(shmat(m,i,p,0,nm,do_),-1,-1)}catch(z){}return c};
const kartynka=K.kartynka=(f,cb)=>{if(G.loadImg)return G.loadImg('img/'+f+'.webp',cb);if(typeof Image==='undefined')return;const i=new Image();i.onload=()=>cb(i);i.onerror=()=>cb(null);i.src='img/'+f+'.webp'+(G.VER||'')};
// ---- хто з ким схожий: різниця на око, і так, як бачить той, хто не розрізняє червоне й зелене. Мала різниця, то суперник лишається червоним ----
const MT=[0,[.367322,.860646,-.227968,.280085,.672501,.047413,-.01182,.04294,.968881],[.152286,1.052583,-.204868,.114503,.786281,.099216,-.003882,-.048116,1.051998]];
const lab=(h,t)=>{let c=hx(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});if(t)c=[0,3,6].map(i=>cl(t[i]*c[0]+t[i+1]*c[1]+t[i+2]*c[2],0,1));const f=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,X=f((.4124*c[0]+.3576*c[1]+.1805*c[2])/.95047),Y=f(.2126*c[0]+.7152*c[1]+.0722*c[2]),Z=f((.0193*c[0]+.1192*c[1]+.9505*c[2])/1.08883);return[116*Y-16,500*(X-Y),200*(Y-Z)]};
K.riznytsia=(a,b)=>MT.map(t=>{const p=lab(a.c,t),q=lab(b.c,t);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])});K.skhozhi=(a,b)=>{if(a.id===b.id)return true;const[n,d,p]=K.riznytsia(a,b);return n<38||Math.min(d,p)<21};
// ---- перевдягнути все ----
K.PAL=PAL;K.pel=()=>pel(K.m);
K.farba=(id,fo)=>{K.m=BY[id]||BY.zhovt;K.id=K.m.id;K.f=fo||RED;zhyt(COL[0]);zhyt(COL[1]);Object.assign(COL[0],K.m);Object.assign(COL[1],K.f);K.v++;stor()};
// бій, що завмер, і мапа беруть нові барви
K.onovy=()=>{const v=G.Vyd&&G.Vyd.V;if(v&&v.w&&G.B&&v.bv!==K.v){v.bv=K.v;G.Vyd.size(v.w,v.h,v.d,v.H);G.Vyd.vse&&G.Vyd.vse()}if(G.Mapa&&G.Mapa.kolir)G.Mapa.kolir()};
K.stor=()=>{K.v++;stor()};
K.pusto=()=>stor();// усе потрібне вже на аркуші екрана (vyd.js), полотна відпускаємо
K.farba('zhovt');
G.Kolir=K})(typeof globalThis!=='undefined'?globalThis:window);

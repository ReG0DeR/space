// Замок падає й відбудовується: смуги кадрів із 3D-моделей (img/an_*.webp, js/an-atlas.js), пил, каміння, люди з піднятими руками.
// Бій: hra.js і dvoe.js кличуть pochaty / krok, vyd.js малює через pryhot / bii / pyl. Мапа: mapa.js кличе naper / kadr.
// Кожна смуга вантажиться лише тоді, коли замок от-от упаде, і після бою відпускається.
(function(G){
'use strict';
const cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,TAU=Math.PI*2;
const mk=(w,h)=>{if(G.mkCanvas)return G.mkCanvas(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const A=()=>G.PID&&G.PID.A,ins=(...a)=>{try{A()&&A().ins(...a)}catch(e){}},noi=(...a)=>{try{A()&&A().noise(...a)}catch(e){}};
const nal=k=>{try{return G.PID.S.d.set[k]}catch(e){return 0}},calm=()=>!!nal('calm'),vib=p=>{try{if(nal('vib')&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};

// ---- смуги ----
// картинку розпаковуємо наперед і не в тому ж кадрі, щоб перший кадр падіння не смикнувся
const rozpak=(i,cb)=>{if(!i)return cb(null);if(G.createImageBitmap)try{G.createImageBitmap(i).then(cb,()=>cb(i));return}catch(e){}try{mk(1,1).getContext('2d').drawImage(i,0,0,1,1,0,0,1,1)}catch(e){}cb(i)};
const SM=new Map();// ім'я -> {i картинка, c перефарбовані кадри, q черга, st: 0 вантажиться, 1 є, 2 нема}
function smuha(n){let o=SM.get(n);if(o)return o;const M=(G.ANATL||{})[n];o={n,M,i:null,c:[],st:M?0:2,k:''};SM.set(n,o);if(M&&G.Kolir&&G.Kolir.kartynka)try{G.Kolir.kartynka('an_'+n,i0=>rozpak(i0,i=>{if(SM.get(n)!==o){if(i&&i.close)i.close();return}o.i=i;o.st=i?1:2;if(G.Mapa&&G.Mapa.wake&&G.Meniu&&G.Meniu.at==='map')G.Mapa.wake()}))}catch(e){o.st=2}return o}
const vidpust=f=>{for(const[n,o]of SM)if(!f||f(n)){for(const c of o.c)if(c)c.width=1;if(o.i&&o.i.close)o.i.close();SM.delete(n)}};
const hot=n=>{const o=SM.get(n);return!!(o&&o.st===1)};
// у якому кольорі смуга: null як є, інакше барва (жовте стає нею)
const barva=n=>{const K=G.Kolir;if(!K)return null;if(n.slice(0,2)==='fv')return K.f===K.BY[K.f.id]&&K.f.id&&K.f.id!=='cherv'?{r:1,p:K.f}:null;const p=n.slice(-1)==='~'?K.f:K.m;return p&&p.id!=='zhovt'?{r:0,p}:null};
function kadrI(o,j){const m=j<0?o.M.s:o.M.f[j],b=barva(o.n+(o.fo?'~':'')),key=b?b.p.id+G.Kolir.v:'';if(!b)return[o.i,m];if(o.k!==key){o.k=key;o.c=[]}const q=j<0?o.M.f.length:j;if(!o.c[q]){if(b.r){const A={},nm='fl1'+o.n+q;A[nm]=m.slice(0,4);const e=G.Kolir.a(nm,A,o.i);const c=mk(m[2],m[3]);c.getContext('2d').drawImage(e.sk||o.i,e[0],e[1],e[2],e[3],0,0,m[2],m[3]);o.c[q]=c}else o.c[q]=G.Kolir.odyn(m,o.i,b.p.id,'z0')}return[o.c[q],[0,0,m[2],m[3],m[4],m[5]]]}
// по одному кадру за раз фарбуємо наперед, щоб у мить падіння нічого не смикнулось
function napered(){for(const o of SM.values())if(o.st===1&&barva(o.n+(o.fo?'~':'')))for(let j=0;j<=o.M.f.length;j++){const q=j===o.M.f.length?-1:j;if(q<0&&!o.M.s)break;const b=barva(o.n+(o.fo?'~':'')),key=b.p.id+G.Kolir.v;if(o.k!==key||!o.c[j]){kadrI(o,q);return 1}}return 0}
const nomer=(M,t)=>{const T=M.T;if(t<T[0])return-1;let j=0;while(j<T.length-1&&T[j+1]<=t)j++;return j};

// ---- бій ----
const vyhl=s=>{const V=G.Kolir&&G.Kolir.VY,o=V&&(s?V.fo:V.mo);return o?o.id:'zvych'};
// яка смуга падає: s 0 мій замок, 1 його
function yaka(s,S){const V=G.Vyd.V;if(!s)return vyhl(0)+'_f'+Math.min(3,S.lvl|0);if(G.Kolir&&G.Kolir.VY.fo)return vyhl(1)+'_f1';return(G.LOCATL||{})[V.mis]?'fv':'fvs'}
let BB=null,E=null;// E: що зараз падає
// щокадру під час бою: коли людей у замку лишилось мало, смуга вже вантажиться
function pryhot(B,S){if(BB!==B){if(BB)vidpust(n=>/^fv|_f\d/.test(n));BB=B;E=null}for(const s of[0,1]){const z=B.z[s];if(z.n0===undefined)z.n0=z.n;if(z.n<z.n0*.45||B.over||S.shturm&&S.shturm.s===s){const o=smuha(yaka(s,S));if(s&&G.Kolir.VY.fo)o.fo=1}}if(!S.fall)napered()}
const TS=.38,PR=.62;// спокійний варіант; через скільки після удару встає прапор
// початок: hra.js і dvoe.js. Вертає, наскільки пізніше йде хвиля й напис
function pochaty(s,S,B){const o=smuha(yaka(s,S));if(s&&G.Kolir.VY.fo)o.fo=1;const M=o.M,c=calm();E={s,o,t:0,B,S,c,h:c?TS:(M&&M.h||.97),n:0,D:[],L:[],pr:-1,zv:0,zup:0,ch:0};E.dl=c?TS:E.h;
 if(!c){const w=G.BW,z=B.z[s],sg=s?1:-1,ld=G.Vyd.V.land;for(let i=0;i<6;i++){const a=(i-2.5)*.42+(i%2?.08:-.08);// брама дивиться на глядача; люди вибігають і розбігаються
   E.L.push({d:.14+i*.085,a:Math.PI/2+a*(s?1.05:2.1),R:s?7.5+(i*2.3%2.6):13,f:0,i})}}return E.dl}
// камінь і пил: повітря навколо замку. a,b у клітинках екрана від підошви замку
let KL=null,kc=0;function klub(c,snih){const r=Math.max(8,Math.round(c*1.5)),k=r+'|'+snih;if(kc===k)return KL;kc=k;KL=mk(r*2,r*2);const q=KL.getContext('2d'),g=q.createRadialGradient(r*.72,r*.62,r*.1,r,r,r*.98);const C=snih?['#ffffff','#eef3fb','#c9d5ea']:['#fff6df','#ecdcb8','#c3a97f'];g.addColorStop(0,C[0]);g.addColorStop(.5,C[1]);g.addColorStop(.9,C[2]);g.addColorStop(1,C[2]);q.fillStyle=g;q.beginPath();q.arc(r,r,r*.96,0,TAU);q.fill();return KL}
const pyl=(a,b,n,p,ro=1)=>{for(let i=0;i<n&&E.D.length<60;i++){const g=Math.random()*TAU,v=(1.6+Math.random()*3.6)*p*ro;E.D.push({a:a+Math.cos(g)*.5*p,b:b+Math.sin(g)*.3*p,u:Math.cos(g)*v*1.5,v:Math.sin(g)*v*.42-.5*p,t:0,l:.32+Math.random()*.34+.18*p,r:(.34+Math.random()*.4)*(.5+p*.6)})}};
const skalky=(a,b,n,p)=>{for(let i=0;i<n&&E.K.length<40;i++){const g=Math.random()*TAU;E.K.push({a,b,h:.4,u:Math.cos(g)*(2+Math.random()*7)*p,v:Math.sin(g)*(1+Math.random()*3)*p,w:(6+Math.random()*9)*Math.sqrt(p),t:0,r:.16+Math.random()*.22,g:Math.random()*6,o:(Math.random()-.5)*16})}};
// час падіння: замість S.fall.t+=dt
function krok(S,B,dt){const f=S.fall;if(!f)return;if(!E||E.S!==S){f.t+=dt;return}E.K=E.K||[];
 if(E.o.st===0&&E.ch<.6&&!f.t){E.ch+=dt;S.wave.t-=dt;S.word.t-=dt;S.end-=dt;return}// смуга ще летить мережею: коротко чекаємо
 const od=u1();if(E.zup>0){E.zup-=dt;S.wave.t-=dt;S.word.t-=dt;S.end-=dt;return}const o=f.t;f.t+=dt;const t=f.t,M=E.o.M;
 if(E.c){if(!E.zv){E.zv=1;ins('bu',44,.6);noi(.4,{type:'lowpass',f:300,v:.4});for(let i=0;i<10;i++)pyl(Math.cos(i*.63)*4,Math.sin(i*.63)*2.4,1,1,.35)}}
 else{for(const e of M&&M.e||[])if(e[0]>o&&e[0]<=t){const p=e[3];pyl(e[1]*od,e[2]*od*.62+.3,1+Math.round(p*3.4),.5+p*.6);if(p>.3)skalky(e[1]*od,e[2]*od*.62,2+Math.round(p*3),.6+p*.6);if(t-(E.zt||-1)>.05){E.zt=t;ins('bu',47-Math.round(p*9)+(E.n++%3),.35+p*.45);noi(.07+p*.12,{type:'bandpass',f:900-p*500,q:1.4,v:.18+p*.3})}S.shake=Math.max(S.shake,.12+p*.22)}
  if(o<.02&&t>=.02){noi(.16,{type:'bandpass',f:1500,q:2,v:.4});ins('kl',50,.3);S.shake=Math.max(S.shake,.35)}
  if(o<E.h&&t>=E.h){E.zup=.085;S.shake=1;ins('bu',31,1);noi(.6,{type:'lowpass',f:230,v:.95});noi(.14,{type:'highpass',f:1700,v:.3});vib([60,30,130]);for(let i=0;i<13;i++){const g=(i/12*1.3-.15)*Math.PI;pyl(Math.cos(g)*7.6*od/2.8,Math.sin(g)*4.6*od/2.8+.4,1,1.15,1.5)}skalky(3.4,.4,14,1.2)}}
 const pt=E.h+(E.s?PR:PR+.35);if(o<pt+.2&&t>=pt+.2){ins('bu',E.s?52:46,.6);if(E.s){S.shake=Math.max(S.shake,.25);[69,74].forEach((n,i)=>ins('lu',n,.28,i*.06))}pyl(0,-.6,5,.7)}
 for(let i=E.D.length-1;i>=0;i--){const p=E.D[i];p.t+=dt;if(p.t>p.l){E.D.splice(i,1);continue}const q=Math.pow(.03,dt);p.u*=q;p.v*=q;p.a+=p.u*dt;p.b+=p.v*dt-.35*dt}
 for(let i=E.K.length-1;i>=0;i--){const p=E.K[i];p.t+=dt;p.w-=32*dt;p.h+=p.w*dt;p.a+=p.u*dt;p.b+=p.v*dt;p.g+=p.o*dt;if(p.h<0){p.h=0;p.w*=-.35;p.u*=.5;p.v*=.5;p.o*=.4;if(p.w<1.2)p.t=Math.max(p.t,1.1)}if(p.t>1.5)E.K.splice(i,1)}}
const OD=[2.95,2.85,2.62,2.42],u1=()=>E&&!E.s?OD[Math.min(3,E.S.lvl|0)]:G.Kolir.VY.fo?2.95:2.95;// одиниця моделі у клітинках
// картинка замку в цю мить: [картинка, опис, масштаб]. null: ще стоїть як був; 0: смуги нема
function kadr(t){const o=E.o;if(o.st!==1)return 0;const M=o.M;if(E.c){return t<TS*.55?null:[...kadrI(o,-1),M.s[6]]}const j=nomer(M,t);if(j<0)return null;if(j===M.f.length-1&&t>M.T[j]+.16)return[...kadrI(o,-1),M.s[6]];return[...kadrI(o,j),M.k]}
// у vyd.js: люди, що вибігли, і прапор переможця. put(n,a,y,h,kx,al): звичайний малюнок у списку
function bii(t,put,a,y,c,W){if(!E)return;const s=E.s;for(const p of E.L){const q=t-p.d;if(q<0)continue;const v=s?8.5:10,L=Math.min(p.R,q*v),r=2.2*u1()*.92,x0=Math.cos(p.a)*(L+1),y0=r*.62+Math.sin(p.a)*L*.72,X=a+x0*c,Y=y+(y0-1.2)*c,go=L<p.R;let nm='m'+s+'0c0',al=1,h=go?Math.abs(Math.sin(q*13+p.i))*c*.55:Math.max(0,Math.sin(q*9+p.i*1.7))*c*.35;if(s){if(W&&W.t*70>L+4)nm='m00c0'}else{al=cl((1.35-q)*3,0,1);if(al<=0)continue}put(nm,X,Y,h,1,al)}}
// пил і скалки поверх. x уже в клітинках екрана (css), a y: підошва замку
// прапор переможця: падає згори, встромляється в руїни й майорить. (a,y) низ древка
function prapor(x,a,y,c,mark,C,e){const k=e/.2,h=(k<1?(1-k*k)*9:k<1.7?.7*4*((k-1)/.7)*(1-(k-1)/.7):0)*c,L=c*6.6,w=c*3.7,H=c*2.5,sg=E.s?1:.75,t=E.c?0:e,top=y-h-L;mark(a-c*3,top-c,c*9+h*.6,L+c*2.4+h);x.save();x.lineCap=x.lineJoin='round';
 x.globalAlpha=.2;x.strokeStyle='#2a1f3c';x.lineWidth=c*.5;x.beginPath();x.moveTo(a+h*.5,y-h*.12);x.lineTo(a+c*2.6+h*.5,y-c*1.1-h*.12);x.stroke();x.globalAlpha=1;
 x.translate(a,y-h);x.rotate(k>1&&k<4&&!E.c?Math.sin((k-1)*6)*.07*(4-k)/3:0);const n=9,P=[],Q=[];for(let i=0;i<=n;i++){const u=i/n,q=Math.sin(u*5.2-t*8.5)*c*.34*u*(E.c?.6:1),z=(1-sg)*u*u*c*1.8;P.push([u*w,-L+c*.35+q+z]);Q.push([u*w*.97,-L+c*.35+H+q*.9+z])}
 const poly=()=>{x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=n;i>=0;i--)x.lineTo(Q[i][0],Q[i][1]);x.closePath()};poly();x.lineWidth=c*.42;x.strokeStyle='#33233f';x.stroke();x.fillStyle=C.c;x.fill();
 for(let i=0;i<n;i++){const v=Math.cos((i+.5)/n*5.2-t*8.5)*Math.min(1,(i+1)/3);if(Math.abs(v)<.12)continue;x.globalAlpha=Math.abs(v)*.2;x.fillStyle=v>0?'#2a1440':'#fff';x.beginPath();x.moveTo(P[i][0],P[i][1]);x.lineTo(P[i+1][0],P[i+1][1]);x.lineTo(Q[i+1][0],Q[i+1][1]);x.lineTo(Q[i][0],Q[i][1]);x.fill()}x.globalAlpha=1;
 x.strokeStyle='#33233f';x.lineWidth=c*.82;x.beginPath();x.moveTo(0,0);x.lineTo(0,-L);x.stroke();x.strokeStyle='#a8703c';x.lineWidth=c*.46;x.stroke();x.fillStyle='#33233f';x.beginPath();x.arc(0,-L-c*.1,c*.56,0,TAU);x.fill();x.fillStyle='#ffe7a0';x.beginPath();x.arc(0,-L-c*.1,c*.37,0,TAU);x.fill();x.restore()}
function pylM(x,a,y,c,mark,col){if(!E)return;{const e=E.S.fall.t-E.h-(E.s?PR:PR+.35);if(e>0)prapor(x,a-c*.4,y-c*2.4,c,mark,col[1-E.s],e)}if(!E.D||!(E.D.length||E.K&&E.K.length))return;const V=G.Vyd.V,m=klub(c*V.d,!(G.LOCATL||{})[V.mis]&&E.s||0);for(const p of E.K){const X=a+p.a*c,Y=y+(p.b-p.h)*c,r=p.r*c;mark(X-r*2,Y-r*2,r*4,r*4);x.globalAlpha=cl((1.5-p.t)*4,0,1);x.save();x.translate(X,Y);x.rotate(p.g);x.fillStyle='#4a4150';x.fillRect(-r*1.15,-r*.95,r*2.3,r*2);x.fillStyle=E.s?'#a89fa6':'#dccfb8';x.fillRect(-r*.95,-r*.8,r*1.9,r*1.5);x.restore()}
 for(const p of E.D){const k=p.t/p.l,r=p.r*c*(.55+1.05*Math.sqrt(k))*1.5,X=a+p.a*c,Y=y+p.b*c;mark(X-r-1,Y-r-1,r*2+2,r*2+2);x.globalAlpha=k<.1?k/.1*.85:.85*(1-Math.pow((k-.1)/.9,1.2));x.drawImage(m,X-r,Y-r*.82,r*2,r*1.64)}x.globalAlpha=1}

// ---- мапа ----
// що знадобиться: імена смуг. Решту мапних відпускаємо
const naper=L=>{const N=L.filter(n=>(G.ANATL||{})[n]);vidpust(n=>/_[bm]\d$/.test(n)&&!N.includes(n));N.forEach(smuha)};
const vMo=()=>vyhl(0);
// кадр відбудови: null, коли смуги нема; {i,m,k,kin}. t від початку, <0: стоять руїни
function mapa(n,t){const o=SM.get(n);if(!o||o.st!==1)return null;const M=o.M,j=t<0?0:Math.max(0,nomer(M,t));const[i,m]=kadrI(o,j);return{i,m,k:M.k,kin:t>M.T[M.T.length-1]+.05}}
const dovho=n=>{const M=(G.ANATL||{})[n];return M?M.T[M.T.length-1]+.05:0};
G.Ruiny={pryhot,pochaty,krok,kadr,bii,pyl:pylM,naper,mapa,dovho,vyhl:vMo,hot,napered,vidpust,get E(){return E},st:n=>{const o=SM.get(n);return o?o.st:-1}};
})(typeof globalThis!=='undefined'?globalThis:window);

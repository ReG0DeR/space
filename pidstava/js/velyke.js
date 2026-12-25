// Велике свято: після трону все село сходиться, друзі кажуть по слову, приходить король із тортом, і всі стають на одну картину.
// Далі підсумок і дорога. Усе рахується зі збереження (Na.stats). S.d.nah.sv: свято бачили. Дотик веде далі, з альбому можна дивитись ще раз.
(function(G){
'use strict';
const{V,E,A,U,P,S,Art,fx,clamp,lerp,Scr}=G,Na=G.Nah,C=G.ui,TAU=Math.PI*2,INK=Art.INK,{rr,sh,el,poly,HY}=Art,GOLD='#ffd23e',N=()=>G.LEVELS.length,CR='#ffbfd6';
const calm=()=>!!S.d.set.calm,ez=(t,a,b)=>clamp((t-a)/(b-a),0,1),big=()=>V.land&&V.h>=560;
// ---- слова ----
const SAY=G.T.o({'Марта':'','Гнат':'','Марко':'','Панас':'','Устим':'','Ярина':'','Левко':'','Леся':''},{'Марта':'velyke.say.marta','Гнат':'velyke.say.hnat','Марко':'velyke.say.marko','Панас':'velyke.say.panas','Устим':'velyke.say.ustym','Ярина':'velyke.say.iaryna','Левко':'velyke.say.levko','Леся':'velyke.say.lesia'});
// хто без імені в історії: кажуть, коли тих, хто з іменем, замало
const REST=G.T.list('velyke.rest');
const T_ARR=3300,MIN=5;
// ---- люди ----
function folk(){const s=new Set(),all=S.d.band.filter(q=>!s.has(q.p)&&s.add(q.p)),nm=Object.values(P.NAMED),A=all.filter(q=>nm.includes(q.p)),B=all.filter(q=>!nm.includes(q.p));return{named:A,rest:B}}
const nameOf=p=>Object.keys(P.NAMED).find(k=>P.NAMED[k]===p);
// де хто стоїть. front: перші два ряди з друзями, rows: решта села рядами вгору, кожен далі, то менший
function layout(W,H,o){const s=o.s,F=folk(),land=W>H*1.12,n1=land?8:4,n2=land?9:5,pool=F.named.concat(F.rest),fr=pool.slice(0,n1+n2),rest=pool.slice(n1+n2),y=o.y,front=[];
 fr.forEach((q,i)=>{const a=i<n1,m=a?Math.min(n1,fr.length):Math.min(n2,fr.length-n1),j=a?i:i-n1,st=Math.min(s*1.02,(W-s*.9)/(land?m+1:a?4:4.2)),x=a?W/2+(j%2?1:-1)*((j>>1)+1)*st:W/2+(j-(m-1)/2)*st;front.push({q,x,y:a?y-(j>>1)*.05*s:y-.56*s,k:a?s:s*.93,b:a?0:1})});
 const top=o.top,y0=y-.56*s-.42*s,h=Math.max(20,y0-top),rows=[];let best=null;if(rest.length)for(let r=1;r>=.8;r-=.02)for(let k0=s*.86;k0>8;k0*=.94){let k=k0,n=0,hh=0,R=[];while(n<rest.length&&R.length<40){const m=Math.min(rest.length-n,Math.floor((W+k*.5)/(k*.8)));R.push([m,k,hh]);n+=m;hh+=k*.5;k*=r}if(hh>h)continue;const z=R[R.length-1][1]*1.6+k0;if(!best||z>best.z)best={z,R};break}
 if(best){while(best.R.length>1&&best.R[best.R.length-1][0]<best.R[best.R.length-2][0]*.4){const z=best.R.pop()[0];for(let j=0;j<z;j++)best.R[best.R.length-1-j%best.R.length][0]++}let i=0;const sp=Math.min(1.5,h/Math.max(1,best.R[best.R.length-1][2]+best.R[0][1]*.5));best.R.forEach(([m,k,hh],j)=>{const st=Math.min(k*1.05,(W+k*.3)/m);rows.push({y:y0-hh*sp,k,L:rest.slice(i,i+m).map((q,e)=>({q,x:W/2+(e-(m-1)/2)*st+(j%2?k*.12:-k*.12),i:i+e}))});i+=m})}
 return{W,H,s,y,front,rows,land,top:rows.length?rows[rows.length-1].y-rows[rows.length-1].k*.7:y0-s*.5}}
// ряд малюємо раз на окреме полотно: спокійні й веселі
function rowPic(R,W,D,joy){const k=R.k,cv=Art.make(Math.ceil(W*D),Math.ceil(k*1.75*D)),x=cv.getContext('2d');x.scale(D,D);for(const o of R.L){const r=G.rng(o.i*17+3),a=r();Na.shadow(x,[o.x,k*1.18,k]);x.save();x.translate(o.x,k*1.18-(r()*.06)*k);x.scale(k,k);G.Oblychchya.person(x,o.q.c,o.q.p,{mood:joy?a<.8?'joy':'wide':a<.14?'shut':'ok',arms:joy&&r()<.4?1:0});x.restore()}return cv}
// ---- краєвид: захід сонця, хутори на пагорбі, прапорці ----
function rope(x,a,b,sag,n,k,sh0,t){const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+sag*4*t*(1-t)];x.strokeStyle=INK;x.lineWidth=Math.max(1.4,k*.16);x.lineCap='round';x.beginPath();for(let i=0;i<=24;i++){const q=p(i/24);x.lineTo(q[0],q[1])}x.stroke();for(let i=0;i<n;i++){const v=(i+.5)/n,[X,Y]=p(v),[X1,Y1]=p(v+.01);x.save();x.translate(X,Y);x.rotate(Math.atan2(Y1-Y,X1-X)+(t?Math.sin(t*.0016+i*.9)*.08:0));x.fillStyle=['#ffd23e','#ff4f93','#4c9bff','#2fc79a','#f2692a'][(i+sh0)%5];x.strokeStyle=INK;x.lineWidth=k*.14;x.lineJoin='round';x.beginPath();x.moveTo(-k*.42,0);x.lineTo(k*.42,0);x.lineTo(0,k);x.closePath();x.fill();x.stroke();x.restore()}}
function scene(x,W,H,L){const hz=L.top+L.s*.1,s=L.s;Na.ground(x,W,H,hz,s,G.Field.LOOK[0],G.rng(31));const B=G.SeloArt&&G.SeloArt.B,cnt=G.Selo?G.Selo.count():0;if(B){const MB=G.Misto&&G.Misto.B||{},st=G.Selo.stage?G.Selo.stage():0,k0=clamp((hz-(L.sky||0))*.24,s*.55,s*1.25),k=st>1?Math.min(k0*.86,(hz-(L.land?44*V.u:0))/4.6):k0;if(st>2&&G.Misto.W.ratusha){x.save();x.translate(W*.5,hz+k*.02);x.scale(k*.9,k*.9);x.lineJoin='round';G.Misto.W.ratusha.f(x);x.restore()}const T=L.land?[['kopy',.07],['mlyn',.2],['dzvin',.31],['farb',.69],['vezha',.81],['svat',.93]]:[['kopy',.13],['mlyn',.36],['dzvin',.64],['svat',.87]],nd=[20,8,40,60,90,60];T.forEach(([id,a],i)=>{if(!B[id]||cnt<nd[i%6])return;x.save();x.translate(W*a,hz+k*(.06+(i%2)*.1));x.scale(k,k);x.lineJoin='round';(st>1&&MB[id]?MB[id][Math.min(st-2,MB[id].length-1)]:B[id]).f(x);x.restore()})}
 x.fillStyle='rgba(255,170,90,.10)';x.fillRect(0,0,W,H)}
function burst(x,X,Y,R,q,c,n){const e=1-(1-q)*(1-q);x.save();x.globalAlpha=clamp((1-q)*2.2,0,1);x.strokeStyle=c;x.lineCap='round';x.lineWidth=2.4*V.u*(1-q*.6);for(let i=0;i<n;i++){const t=i/n*TAU+.3,r1=R*e,r0=R*Math.max(0,e-.28),g=R*.28*q*q,cx=Math.cos(t),sy=Math.sin(t);x.beginPath();x.moveTo(X+cx*r0,Y+sy*r0+g);x.lineTo(X+cx*r1,Y+sy*r1+g);x.stroke()}x.restore()}
function salute(x,W,y0,y1,s){const P=2100;for(let j=0;j<3;j++){const T=C.now+j*P*.4,i=Math.floor(T/P),r=G.rng(i*7+j*131+5),a=W*(.1+r()*.8),b=lerp(y0,y1,.15+r()*.6),R=s*(.5+r()*.45);r();burst(x,a,b,R,(T%P)/P,['#ffd23e','#ff4f93','#7fb4ff','#2fc79a','#ff9a6a'][Math.floor(r()*5)],12)}}
// ---- король, торт і крем ті самі, що у вступі (istoria.js) ----
function cake(x){sh(x,'#f1bd7f',x=>rr(x,-.33,-.1,.66,.31,.05),.04);x.fillStyle='#fff6e6';x.fillRect(-.31,.045,.62,.05);x.fillStyle='#d99a5a';x.fillRect(-.31,.145,.62,.045);
 sh(x,CR,x=>{x.moveTo(-.36,-.06);x.quadraticCurveTo(-.37,-.2,-.24,-.2);x.lineTo(.24,-.2);x.quadraticCurveTo(.37,-.2,.36,-.06);x.quadraticCurveTo(.35,.03,.27,.02);x.quadraticCurveTo(.22,0,.2,-.04);x.quadraticCurveTo(.17,.12,.09,.1);x.quadraticCurveTo(.04,.08,.02,-.03);x.quadraticCurveTo(-.03,.05,-.09,.03);x.quadraticCurveTo(-.13,.01,-.14,-.04);x.quadraticCurveTo(-.18,.09,-.26,.07);x.quadraticCurveTo(-.35,.05,-.36,-.06);x.closePath()},.04);
 for(const q of[-.2,.2])sh(x,'#fff',el(q,-.21,.075,.055),.03);sh(x,'#fff',el(0,-.23,.1,.065),.03);sh(x,'#ff3f6d',el(0,-.32,.075),.03);x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.arc(-.02,-.34,.02,0,TAU);x.fill()}
function cream(x,k){if(k<=0)return;x.save();x.translate(0,HY+(1-k)*.14);x.globalAlpha*=Math.min(1,k*3);sh(x,CR,x=>{x.moveTo(-.24,-.1);x.quadraticCurveTo(-.38,-.17,-.3,-.24);x.quadraticCurveTo(-.2,-.27,-.13,-.19);x.quadraticCurveTo(-.09,-.36,.02,-.31);x.quadraticCurveTo(.08,-.27,.09,-.19);x.quadraticCurveTo(.25,-.31,.32,-.2);x.quadraticCurveTo(.34,-.13,.24,-.09);x.quadraticCurveTo(.38,-.02,.31,.05);x.quadraticCurveTo(.25,.09,.19,.06);x.quadraticCurveTo(.19,.2,.12,.19);x.quadraticCurveTo(.07,.17,.07,.08);x.quadraticCurveTo(0,.13,-.08,.08);x.quadraticCurveTo(-.17,.15,-.23,.07);x.quadraticCurveTo(-.38,.1,-.35,-.01);x.quadraticCurveTo(-.32,-.07,-.24,-.1);x.closePath()},.04);x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(-.17,-.13,.06,.03,-.4,0,TAU);x.ellipse(.125,.13,.018,.035,0,0,TAU);x.fill();x.restore()}
const hand=(x,a,b,c,d,col,sk)=>{x.lineCap='round';for(const[q,w]of[[INK,.175],[col,.1]]){x.strokeStyle=q;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}sh(x,sk||Art.SKIN[1],el(c,d,.085),.035)};
function king(x,c,o){const H=Art.H(c);for(const h of o.back||[])hand(x,h[0]*.2,.05,h[0],h[1],H.d);Art.blit(x,Art.unit('K',c));cream(x,o.cr||0);const y=HY-.01;
 if(o.m==='laugh'){x.strokeStyle=INK;x.lineWidth=.042;x.lineCap='round';for(const s of[-1,1]){x.beginPath();x.arc(s*.1,y+.02,.055,Math.PI,0);x.stroke()}sh(x,'#7b2b3a',x=>{x.moveTo(-.1,y+.17);x.lineTo(.1,y+.17);x.quadraticCurveTo(.09,y+.32,0,y+.32);x.quadraticCurveTo(-.09,y+.32,-.1,y+.17);x.closePath()},.03)}
 else if(o.m==='shut'){x.strokeStyle=INK;x.lineWidth=.042;x.lineCap='round';for(const s of[-1,1]){x.beginPath();x.moveTo(s*.05,y);x.lineTo(s*.15,y);x.stroke()}}
 else{if(o.cr>0){x.fillStyle=INK;for(const s of[-1,1]){x.beginPath();x.arc(s*.095,y,o.m==='wide'?.1:.082,0,TAU);x.fill()}}Art.eyes(x,'K',o.lx||0,o.ly||0,o.m||'',false);if(o.m==='wide'||o.m==='angry')sh(x,'#7b2b3a',el(0,y+.2,o.m==='wide'?.045:.075,.05),.028)}
 for(const h of o.front||[]){hand(x,h[2]===undefined?h[0]*.35:h[2],.06,h[0],h[1],H.c)}if(o.cake)x.save(),x.translate(o.cake[0],o.cake[1]),x.scale(o.cake[2]||1,o.cake[2]||1),cake(x),x.restore()}const KC=0; // королівський дім
const spot=(x,p,f,o={})=>{Na.shadow(x,[p[0],p[1],p[2]]);x.save();x.translate(p[0],p[1]-(o.z||0)*p[2]);if(o.rot){x.translate(0,.3*p[2]);x.rotate(o.rot);x.translate(0,-.3*p[2])}x.scale(p[2],p[2]);f(x);x.restore()};
const jester=(m,lx,t)=>x=>{Na.hero(x,{w:calm()?0:Math.sin((t||0)*.006)*.03});Art.face(x,lx||0,0,m||'',m!=='joy'&&(t||0)%3100<110)};
// ---- велика картина: її показуємо, кладемо в альбом і зберігаємо ----
// шматочками, щоб телефон не завмирав. w,h умовні точки, D щільність
function*paint(w,h,D,max){const cv=Art.make(Math.round(w*D),Math.round(h*D)),x=cv.getContext('2d');x.scale(D,D);x.lineJoin=x.lineCap='round';const s=w/6.4,L=layout(w,h,{s,y:h-1.02*s,top:h*.33});if(max){let n=0;for(const R of L.rows){n+=R.L.length}}L.sky=0;scene(x,w,h,L);rope(x,[-6,h*.05],[w/2,h*.13],h*.035,8,s*.24,0,0);rope(x,[w/2,h*.13],[w+6,h*.05],h*.035,8,s*.24,2,0);yield;
 for(const R of L.rows.slice().reverse()){for(const o of R.L){const r=G.rng(o.i*17+3),a=r(),k=R.k;Na.shadow(x,[o.x,R.y,k]);x.save();x.translate(o.x,R.y-r()*.06*k);x.scale(k,k);G.Oblychchya.person(x,o.q.c,o.q.p,{mood:a<.78?'joy':a<.88?'shut':'wide',arms:r()<.35?1:0});x.restore();if(o.i%6===5)yield}}
 for(const f of L.front.slice().sort((a,b)=>a.y-b.y)){const r=G.rng(f.q.p*7+1);spot(x,[f.x,f.y,f.k],x=>G.Oblychchya.person(x,f.q.c,f.q.p,{mood:'joy',arms:f.b&&r()<.6?1:0}));yield}
 spot(x,[w/2,L.y,s*1.1],x=>{Na.hero(x);Art.face(x,0,0,'joy',false)});spot(x,[w-.72*s,h-.5*s,s],x=>king(x,KC,{m:'laugh',cr:.8}));
 my().z.slice(0,2).forEach((u,i)=>{x.save();x.translate(i?w*.29:w*.12,h-.12*s);x.scale((i?-1:1)*s*.72,s*.72);Na.zv(x,i);x.restore()});return cv}
const my=()=>Na.my();
const drain=g=>{for(;;){const r=g.next();if(r.done)return r.value}};
const Sv={key:()=>'sv'+S.d.band.length,thumb:(w,h)=>{const q=Math.max(w,140);return drain(paint(q,q*h/w,w*Math.min(2.5,V.dpr)/q))}};
// ---- підготовка: важке малюється шматочками ще під час тронної сцени ----
let J=null;
function sizes(){const W=V.w,H=V.h,land=V.land,sa=Na.sa(),s=land?Math.min(H/6.4,W/11.5):Math.min(W/5.3,H/9);return{W,H,land,s,y:land?H-sa.b-1.12*s:Math.min(H*.75,H-sa.b-1.7*s),top:land?H*.3:H*.31}}
function prep(){const z=sizes(),k=[z.W,z.H,V.dpr,S.d.band.length].join();if(J&&J.key===k)return J;const L=layout(z.W,z.H,z);J={key:k,L,ok:[],joy:[],bg:null,pic:null};J.g=(function*(){const D=Math.min(V.dpr,z.land&&z.W>1200?1.25:2);{const cv=Art.make(Math.ceil(z.W*D),Math.ceil(z.H*D)),x=cv.getContext('2d');x.scale(D,D);L.sky=Na.sa().t;scene(x,z.W,z.H,L);J.bg=cv}yield;for(let i=0;i<L.rows.length;i++){J.ok[i]=rowPic(L.rows[i],z.W,D,0);yield;J.joy[i]=rowPic(L.rows[i],z.W,D,1);yield}J.pic=yield*paint(432,540,2.5);file(J)})();return J}
const work=(ms,j=J)=>{if(!j||!j.g)return;const t=G.time();do{if(j.g.next().done){j.g=null;return}}while(G.time()-t<ms)};
// ---- файл картинки: готуємо наперед, бо ділитись можна лише одразу від дотику ----
const cap=(cv)=>{const w=cv.width,h=cv.height,k=w/432,bar=Math.round(64*k),c=Art.make(w,h),x=c.getContext('2d');x.drawImage(cv,0,0);const st=Na.stats();x.fillStyle='rgba(23,13,43,.0)';x.save();x.scale(k,k);U.text(x,G.T&&G.T.title||G.T('velyke.pidstava'),216,38,44,{raw:1,w:900,c:GOLD,st:INK,sw:.24});x.restore();return c};
function file(j){try{const c=cap(j.pic);j.out=c;if(c.toBlob)c.toBlob(b=>{if(!b)return;j.blob=b;try{j.file=new File([b],'pidstava.png',{type:'image/png'})}catch(e){}},'image/png')}catch(e){}}
function save(q){const j=J;if(!j)return;const nav=globalThis.navigator;const load=()=>{try{const D=globalThis.document,a=D.createElement('a');a.href=URL.createObjectURL(j.blob);a.download='pidstava.png';D.body.appendChild(a);a.click();a.remove();q.saved=1}catch(e){Scr.toast={s:G.T('velyke.tut-kartynku-ne-zberehty'),t:0}}};
 if(!j.blob){Scr.toast={s:G.T('velyke.kartynka-shche-maliuietsia'),t:0};return}try{if(j.file&&nav.canShare&&nav.canShare({files:[j.file]})&&globalThis.matchMedia&&matchMedia('(pointer:coarse)').matches){nav.share({files:[j.file]}).then(()=>{q.saved=1},e=>{if(e&&e.name!=='AbortError')load()});return}}catch(e){}load()}
Sv.save=save;
// ---- хід свята ----
const splat=(a,b,s)=>{A.tone(190,.12,{to:70,v:.3});A.noise(.16,{f:900,to:260,v:.26});A.vib(16);fx.part(a,b,20,{c:[CR,'#fff','#ff8fb4'],v:220,s:s*.07,l:620,up:60,g:420})};
const ha=(n,at=0)=>{for(let i=0;i<n;i++)[0,.13,.26].forEach((d,j)=>A.tone(300+((i*67)%190)-j*22,.09,{type:'sawtooth',lp:1500,v:.05,at:at+d+i*.05}))};
const B=(k,ms,o={})=>({k,ms,...o}),LEN=s=>1500+s.length*42;
function plan(L){const b=[B('come',T_ARR)],fr=L.front,sp=fr.filter(f=>SAY[nameOf(f.q.p)]);let r=0;const list=sp.slice(0,8).map(f=>[f,SAY[nameOf(f.q.p)]]);for(const f of fr)if(list.length<MIN&&!sp.includes(f)&&r<REST.length)list.push([f,REST[r++]]);
 for(const[f,s]of list)b.push(B('say',LEN(s),{f,s}));b.push(B('king',2500,{s:G.T('velyke.zachekaite-ia-tezh')}),B('sorry',4000,{s:G.T('velyke.todi-ia-skazav-na')}),B('slip',2100),B('yum',3000,{s:G.T('velyke.smachno')}),B('jest',3600,{s:G.T('velyke.ranishe-vsi-tsilyly-v')}),B('still',1700,{s:G.T('velyke.ne-vorushitsia'),f:fr.length?fr[fr.length-1]:null}),B('pic',1e9));return b}
// again: дивимось з альбому; ret куди вертатись
Sv.start=function(again,ret){G.clock.clear();G.clock.rate=1;fx.clear();P.ribbon=null;Scr.sheet=Scr.title=Scr.waitRoad=null;Scr.camp=null;prep();work(60);const L=J.L;Na.cur={m:'sv',t:0,again:!!(ret),ret:ret||null,b:0,bt:0,L:plan(L),key:J.key};Scr.at='nah';A.duck(1);A.star(2)};
const step=(q,to)=>{q.b=to;q.bt=0;q.c=0};
Sv.tick=function(dt,q){work(P.busy?3:5);const w=Scr.wipe;if(w&&w.k>.6||Scr.sheet)return;q.bt+=dt;const b=q.L[q.b];if(!b)return;const z=J.L,cue=(at,f)=>{const id=at+'.'+q.b;if(q.bt>=at&&!(q.cs=q.cs||{})[id]){q.cs[id]=1;f()}},s=z.s,K=kp(z),Jp=[z.W/2,z.y];
 if(b.k==='come'){cue(200,()=>{A.win?A.win(6):0});cue(700,()=>conf(z));cue(1900,()=>ha(4))}
 if(b.k==='say')cue(20,()=>A.angry(b.f.q.c));
 if(b.k==='king'){cue(20,()=>{A.step();A.horse&&A.horse()});cue(700,()=>A.angry(KC))}
 if(b.k==='sorry')cue(20,()=>A.angry(KC));
 if(b.k==='slip'){cue(20,()=>A.sorry());cue(300,()=>{A.loose(1);A.duck(.3)});cue(620,()=>{A.poof();A.vib(8);for(const p of[Jp,K])fx.part(p[0],p[1],14,{k:'puff',c:['#fff','#ffd9ea','#e8dcff'],v:150,g:-30,s:12,l:420,dr:3})});cue(900,()=>splat(Jp[0],Jp[1]-.3*s,s))}
 if(b.k==='yum'){cue(20,()=>A.angry(KC));cue(1000,()=>{A.duck(1);ha(8)});cue(1650,()=>ha(6))}
 if(b.k==='jest')cue(20,()=>{A.bounce();A.duck(1)});
 if(b.k==='still')cue(20,()=>A.touch&&A.touch());
 if(b.k==='pic'){cue(10,()=>{A.clang();A.vib([20,30,20]);if(!my().sv){my().sv=1;S.save()}});cue(700,()=>{A.win?A.win(5):A.star(4);Na.ring(5,2);conf(z)})}
 if(q.bt>=b.ms)step(q,q.b+1)};
Sv.tap=function(){const q=Na.cur;if(!q||q.m!=='sv'||Scr.wipe)return;const b=q.L[q.b];if(b.k==='pic'||q.bt<260)return;if(b.k==='slip'&&q.bt<1300)return;step(q,q.b+1)};
const conf=z=>{if(calm())return;for(const d of[-1,1])fx.part(z.W/2+d*z.W*.42,z.H*.34,34,{k:'conf',c:Art.HOUSES.map(h=>h.c).concat('#fff'),v:380,a:-Math.PI/2-d*.5,w:1.1,g:330,l:1700,s:5,dr:.8})};
// місце короля: попереду праворуч
const kp=z=>z.land?[z.W/2+3.1*z.s,z.y+.42*z.s,z.s*1.05]:[z.W-.78*z.s,z.y+.8*z.s,z.s*1.05];
const ord={come:0,say:1,king:2,sorry:3,slip:4,yum:5,jest:6,still:7,pic:8};
Sv.draw=function(x,q){const u=V.u,W=V.w,H=V.h;if(prep().key!==q.key){q.key=J.key;q.L=plan(J.L);if(q.b>=q.L.length)q.b=q.L.length-1}const j=J,z=j.L,s=z.s,b=q.L[q.b],bt=q.bt,cc=calm(),t=q.t,o=ord[b.k];
 if(j.bg)x.drawImage(j.bg,0,0,W,H);else Na.bg(x,H*.5);if(!cc)salute(x,W,Na.sa().t,z.top,s);
 {const y=Na.sa().t+(z.land?6:H*.075),k=(z.land?15:14)*u,m=[W/2,Math.min(z.top-s*.9,y+(z.land?30:70)*u)],n=Math.max(6,Math.round(W*.5/(k*1.3)));rope(x,[-8,y],m,s*.12,n,k,0,cc?0:C.now);rope(x,m,[W+8,y],s*.12,n,k,2,cc?0:C.now)}
 // хто як почувається
 const still=o===7,wide=o===4&&bt>300||o===5&&bt<950,joy=!wide&&!still&&(o===0&&bt>1500||o===5||o===6&&bt>1900||o===8),laugh=o===5&&bt>950;
 const hop=(i,a=.12)=>cc||still?0:laugh?Math.abs(Math.sin(t*.013+i*.8))*a*1.3:joy?Math.max(0,Math.sin(t*.008-i*.55))*a:0;
 for(let i=z.rows.length-1;i>=0;i--){const R=z.rows[i],e=o?1:cc?ez(bt,300,500):E.out(ez(bt,450+i*110,1250+i*110)),cv=joy&&(j.joy[i]||j.ok[i])||j.ok[i];if(!cv||e<=0)continue;const k=R.k,dx=(1-e)*(i%2?1:-1)*(W*.7),dy=(e<1&&!cc?Math.abs(Math.sin(bt*.017+i))*.12:0)+hop(i+2);x.save();x.globalAlpha=cc?e:1;x.drawImage(cv,dx,R.y-k*1.18-dy*k,W,k*1.75);x.restore()}
 const O=[],fm=(f,i)=>{if(still)return i===2?'shut':'joy';if(b.f===f&&o===1)return'joy';if(wide)return'wide';if(joy)return'joy';return(t+i*730)%4300<130?'shut':'ok'};
 z.front.forEach((f,i)=>{const e=o?1:E.out(ez(bt,150+i*90,850+i*90)),sd=f.x<W/2?-1:1,sp=o===1&&b.f===f&&!cc?Math.abs(Math.sin(Math.min(1,bt/420)*Math.PI))*.2:0;O.push([f.y+(f.b?0:.01),()=>{const m=fm(f,i),ar=(laugh||o===0&&bt>1700)&&i%3!==1?1:0;Na.shadow(x,[f.x+sd*(1-e)*W*.6,f.y,f.k]);x.save();x.translate(f.x+sd*(1-e)*W*.6,f.y-(sp+hop(i)+(e<1&&!cc?Math.abs(Math.sin(bt*.017+i))*.12:0))*f.k);x.scale(f.k,f.k);Art.blit(x,Art.buddy(f.q.p,f.q.c,m,ar));x.restore()}])});
 // блазень і король
 const K=kp(z),Jp=[W/2,z.y,s*1.1],sw=o===4&&bt>=640||o===5,back=o===6?cc?1:E.io(ez(bt,0,520)):0,mix=(a,c,e)=>a.map((v,i)=>lerp(v,c[i],e));
 const hold=o===6?back:sw?0:1,jp=mix(K,Jp,hold),kk=mix(Jp,K,hold),jz=o===6&&back<1&&!cc?Math.sin(back*Math.PI)*.8:0;
 O.push([jp[1]+.02,()=>spot(x,jp,jester(o===4?bt>640?'joy':'wide':o===3||o===2?'':o===5&&bt<950?'':'joy',o===2||o===3?.9:o===5?-.9:0,t),{z:jz+hop(1)})]);
 if(o>=2){const in0=o===2?cc?1:E.out(ez(bt,0,900)):1,cr=o>=5?o===5?1:.85:o===4&&bt>900?1:0,p=[kk[0]+(1-in0)*W*.55,kk[1],kk[2]],m=o===2?'wide':o===3?'':o===4?'wide':o===5?bt<950?'shut':'laugh':o===7?'shut':'laugh',ck=o<4||o===4&&bt<300,st=o===4&&bt<640?Math.sin(ez(bt,0,300)*Math.PI/2)*.22:0;O.push([p[1]+(sw?.03:0),()=>spot(x,p,x=>king(x,KC,{m,cr,lx:hold?-.8:.6,front:ck?[[-.24,.2],[.24,.2]]:o===5||o===8?[]:[],cake:ck?[0,.2,.72]:null}),{rot:-st,z:(in0<1&&!cc?Math.abs(Math.sin(bt*.016))*.12:0)+(laugh?hop(3):0)})])}
 O.sort((a,b)=>a[0]-b[0]).forEach(f=>f[1]());
 // торт летить у блазня, а там уже король
 if(o===4&&bt>=300&&bt<900){const e=(bt-300)/600,a=lerp(K[0],Jp[0],e),c=lerp(K[1]-.1*s,Jp[1]-.3*s,e)-Math.sin(e*Math.PI)*s*.9;x.save();x.translate(a,c);x.rotate(-e*TAU*.9);x.scale(s,s);cake(x);x.restore()}
 // звірі скраю
 my().z.slice(0,z.land?4:2).forEach((v,i)=>{const e=o?1:ez(bt,1500+i*200,2300+i*200);if(e<=0)return;const a=z.land?(i%2?W-(.9+(i>>1))*s:(.9+(i>>1))*s):(.62+i*.95)*s,y=z.land?z.y+.55*s:z.y+1.2*s;x.save();x.translate(a-(1-e)*s*2,y);x.fillStyle='rgba(18,12,38,.28)';x.beginPath();x.ellipse(0,0,s*.3,s*.08,0,0,TAU);x.fill();x.scale(s*.8,s*.8);Na.zv(x,i,t);x.restore()});
 // слова
 const say=(w,a,c)=>Scr.kit.speech(x,w,a,c,cc?1:ez(bt,60,220),true);
 if(o===0){const e=E.back(ez(bt,250,560));if(e>0){const y=Math.max(Na.sa().t+(z.land?44:100)*u,z.land?0:H*.17);x.save();x.translate(W/2,y);x.scale(e,e);x.rotate(-.03);U.text(x,G.T('velyke.velyke-sviato'),0,0,z.land?big()?44:32:42,{w:900,c:GOLD,st:INK,sw:.24,max:W-30});x.restore()}}
 if(o===1&&bt>60)say(b.s,b.f.x,b.f.y-b.f.k*.7);
 if(o===2&&bt>700)Scr.kit.speech(x,b.s,K[0],K[1]-.8*s,cc?1:ez(bt,700,860),true);
 if(o===3)say(b.s,K[0],K[1]-.8*s);
 if(o===5)say(b.s,Jp[0],Jp[1]-.8*s);
 if(o===6&&bt>500)Scr.kit.speech(x,b.s,Jp[0],Jp[1]-.86*s,cc?1:ez(bt,500,660),true);
 if(o===7&&b.f)say(b.s,b.f.x,b.f.y-b.f.k*.7);
 if(o<8){U.hit('fin',0,0,W,H,Sv.tap,{quiet:1,exact:1});return}
 sum(x,q,bt);
 if(bt<420){x.fillStyle='rgba(255,255,255,'+(1-bt/420).toFixed(3)+')';x.fillRect(0,0,W,H)}};
// ---- підсумок: картина в рамці, лік, що далі ----
function sum(x,q,bt){const u=V.u,W=V.w,H=V.h,land=V.land,sa=Na.sa(),cc=calm(),st=Na.stats(),bh=54*u,j=J,k0=cc?1:ez(bt,250,650);x.fillStyle='rgba(20,12,42,'+(.86*k0).toFixed(2)+')';x.fillRect(0,0,W,H);U.hit('veil',0,0,W,H,()=>{},{quiet:1,exact:1});
 // плитки: число велике, слово під ним
 const T=[[String(st.n),st.n%10===1&&st.n%100!==11?G.T('velyke.novyi-druh'):st.n%10>1&&st.n%10<5&&(st.n%100<10||st.n%100>20)?G.T('velyke.novi-druzi'):G.T('velyke.novykh-druziv')]];if(st.fp)T.push(['',st.fr,G.T('velyke.pershyi-druh'),st.fp]);if(st.ch>1)T.push([String(st.ch),G.T('velyke.naidovshyi-lantsiuh')]);if(st.cl)T.push([String(st.cl),st.cl===st.of?G.T('velyke.usi-chysto'):G.T('velyke.chysto-z',{n:st.of}),'',null,1]);
 const by=H-Math.max(16*u,sa.b+8)-bh/2,top=sa.t+(land?14*u:16*u),fq=(land?10:9)*u,R=land?[W*.5+6*u,W-Math.max(18*u,sa.r+14)]:[14,W-14],rw=Math.min(R[1]-R[0],big()?520*u:9999),rx=land?R[0]+rw/2:W/2;
 const tH=62*u,rows=Math.ceil(T.length/2),two=T.length>1,g=8*u,gridH=rows*tH+(rows-1)*g;let py,ph,pw,px,hy,gy,ty;
 if(land){const b0=H-Math.max(16*u,sa.b+10);ph=Math.min(b0-top-2*fq,(W*.5-sa.l-(big()?160:62)*u)*1.25);pw=ph*.8;px=Math.max(sa.l+(big()?134:58)*u+pw/2+fq,W*.27);py=(top+b0)/2;const block=(big()?46:34)*u+gridH+(big()?44:30)*u+bh*2+g;hy=Math.max(top+16*u,(H-block)/2);gy=hy+(big()?40:26)*u;ty=gy+gridH+(big()?26:17)*u}
 else{const b2=by-bh-g-bh/2,free=b2-top-34*u-gridH-22*u-30*u-2*fq;ph=Math.min(free,(W-44*u)*1.25);pw=ph*.8;px=W/2;hy=top+18*u;const slack=Math.max(0,free-ph)/3;py=hy+22*u+fq+ph/2+slack;gy=py+ph/2+fq+14*u+slack;ty=gy+gridH+19*u}
 {const s=G.T('velyke.velyke-sviato-2'),hl=G.Menu.edge()+6*u,mx=land?rw:W-hl-12*u;x.font=G.font(28*u,900);U.text(x,s,land?rx:Math.max(rx,hl+Math.min(mx,x.measureText(s).width)/2),hy,land?big()?34:24:28,{w:900,c:GOLD,st:INK,sw:.2,max:mx})}
 {const e=cc?1:E.out(ez(bt,200,640));x.save();x.translate(px,py-(1-e)*H);x.rotate((1-ez(bt,300,800))*-.06);Na.frame(x,-pw/2,-ph/2,pw,ph,fq,true);if(j.out||j.pic)x.drawImage(j.out||j.pic,-pw/2,-ph/2,pw,ph);else{x.fillStyle='#3a2c62';x.fillRect(-pw/2,-ph/2,pw,ph);U.text(x,G.T('velyke.maliuiemo'),0,0,17,{w:700})}x.restore();if(!j.pic)work(8)}
 const cw=two?(Math.min(rw,440*u)-g)/2:Math.min(rw,220*u),x0=two?rx-(2*cw+g)/2:rx-cw/2;T.forEach((c,i)=>{const e=cc?1:E.back(ez(bt,800+i*180,1080+i*180));if(e<=0)return;const last=i===T.length-1&&T.length%2&&two,a=last?rx-cw/2:x0+(i%2)*(cw+g),b=gy+(i>>1)*(tH+g);x.save();x.translate(a+cw/2,b+tH/2);x.scale(e,e);x.translate(-cw/2,-tH/2);x.fillStyle='#170d2b';x.beginPath();rr(x,-2,-2,cw+4,tH+4,15*u);x.fill();x.fillStyle='#46367a';x.beginPath();rr(x,0,0,cw,tH,13*u);x.fill();
  if(c[3]){const r=44*u;x.save();x.translate(26*u,tH/2+3*u);x.scale(r,r);Art.blit(x,Art.buddy(c[3].p,c[3].c,'joy',0));x.restore();const m=cw-54*u;U.text(x,c[1],48*u,tH*.36,17,{w:800,c:'#ffe07a',al:'left',max:m});U.text(x,c[2],48*u,tH*.7,13.8,{w:600,c:'#e6dcff',al:'left',max:m})}
  else{const n=e>=1&&!cc?String(Math.round(+c[0]*E.out(ez(bt,1000+i*180,1700+i*180)))):c[0];if(c[4]){x.font=G.font(25*u,900);const w=x.measureText(c[0]).width;Na.bell(x,cw/2-w/2-5*u,tH*.37,9*u);U.text(x,n,cw/2+9*u,tH*.37,25,{w:900,c:'#ffe07a'})}else U.text(x,n,cw/2,tH*.37,25,{w:900,c:'#ffe07a'});U.text(x,c[1],cw/2,tH*.74,13.8,{w:600,c:'#e6dcff',max:cw-12*u})}x.restore()});
 if(ez(bt,1500,1900)>0){x.save();x.globalAlpha=ez(bt,1500,1900);U.text(x,G.T('velyke.diakuiu-shcho-ty-z'),rx,ty,16.5,{w:700,c:'#fff',max:rw});x.restore()}
 const bw=land?Math.min(rw,440*u):Math.min(W-28,380*u),b1=land?Math.min(by,ty+(big()?30:18)*u+bh*1.5+g):by;U.btn(x,'sgo',rx,b1,bw,bh,{label:q.again?G.T('velyke.do-albomu'):G.T('velyke.doroha-dali'),icon:q.again?undefined:'play',kind:'gold',pulse:bt>3200&&!q.again,f:()=>{if(Scr.wipe)return;if(q.again){Scr.go(()=>{fx.clear();Na.cur=q.ret},{x:W/2,y:H/2});return}S.d.cur=N();if(G.Kraina&&S.d.done[N()])G.Kraina.open({x:rx,y:b1});else Scr.road()}});
 U.btn(x,'spic',rx,b1-bh-g,bw,bh*.86,{label:q.saved?G.T('velyke.zberezheno'):G.T('velyke.zberehty-kartynku'),fs:16,kind:'dark',icon:q.saved?'check':undefined,f:()=>save(q)})}
// ---- звідки свято починається ----
// трон упав, усі побігли крізь двері: за ними село
{const F=G.Final,d=F.done,st=F.start;F.start=function(){st();prep()};F.done=function(){if(F.over||Scr.wipe)return;F.over=true;Scr.go(()=>Sv.start(),{x:V.w/2,y:V.h*.45})};const sp=F.step;F.step=function(dt){sp(dt);work(4)}}
// останнім пройдено не останній рівень (вернувся по пропущений): свято теж буде
{const nx=Scr.next;Scr.next=function(){const c=Scr.camp;if(!Scr.wipe&&Sv.due()&&c.id!==N()){Scr.go(()=>Sv.start(),{x:V.w/2,y:V.h*.55});return}nx()}}
Sv.due=()=>{const c=Scr.camp;return Scr.at==='camp'&&!!c&&!c.visit&&!G.endless&&!my().sv&&c.id<=N()&&full()};
const full=()=>{for(let i=1;i<=N();i++)if(!S.d.done[i])return false;return true};
Sv._=()=>J;
G.Sviato=Sv})(globalThis.PID=globalThis.PID||{});

// Історія: три рухомі картинки перед навчанням і по одній на початку розділів 2-5.
// Усе є функцією часу Is.t, тож дотик просто переставляє годинник. Нічого не зберігає, крім S.d.seen.ist і S.d.seen.ist11/21/31/41.
(function(G){
'use strict';
const{V,E,A,U,S,P,Art,fx,clamp,lerp}=G,TAU=Math.PI*2,INK=Art.INK,rr=Art.rr,{sh,el,poly,HY}=Art;
const calm=()=>S.d.set.calm;
// ---- слова ----
const SAY=G.T.list('istoria.say');
const CH=G.T.o({11:'',21:'',31:'',41:'',51:'',61:''},{11:'istoria.ch.11',21:'istoria.ch.21',31:'istoria.ch.31',41:'istoria.ch.41',51:'istoria.ch.51',61:'istoria.ch.61'});
const CHID=[11,21,31,41,51,61];
// ---- час вступу, мс ----
const S2=3200,S3=6900,END=11700;                       // початки картинок
const HIT1=950,LIFT=1650,THROW=2550,SWAP=3650,HIT2=4300,LAUGH=4800,BACK=5400,HIT3=5780; // торт у блазня, другий торт, обмін, відповідь
const GLARE=S3,HELM=GLARE+60,POINT=7950,HIDE=8650,RUN=9050,SET=10100,AIM=10800; // сварка, шоломи, «це він!», королі за стіл, усі по місцях, цілять одне в одного, далі в блазня
const Is={t:0,on:false,mode:'',i:0,say:SAY,CH,IDS:CHID};
const ez=(t,a,b)=>clamp((t-a)/(b-a),0,1),bump=(t,a,ms)=>t<a||t>a+ms?0:Math.sin((t-a)/ms*Math.PI);

// ---- запуск ----
// вступ. flow: після останньої картинки одразу навчання, без переходу, бо поле вже стоїть
Is.start=function(then,o={}){Is.on=true;Is.mode='intro';Is.then=then;Is.flow=!!o.flow;Is.over=false;Is.t=0;Is.i=0;Is.cast=cast();fx.clear();P.ribbon=null;G.Scr.at='ist';G.Scr.sheet=null;G.Scr.camp=null;G.Scr.title=null};
Is.chapter=function(id,then){Is.on=true;Is.mode='ch';Is.id=id;Is.then=then;Is.over=false;Is.t=0;Is.i=0;Is.who=band();fx.clear();P.ribbon=null;G.Scr.at='ist';G.Scr.sheet=null;G.Scr.camp=null;G.Scr.title=null};
// рівень id відкривається вперше: чи є до нього картинка
// або була раніше, та того вечора вже було що дивитись (vechir.js)
Is.gate=function(id,saved,keep,then){const Ve=G.Vechir,k=Ve?Ve.ist(id):G.Ch.pic(id);if(!CH[k]||saved||keep||G.endless||S.d.done[id]||S.d.seen['ist'+k]||id!==S.d.open||Ve&&(Ve.used||Ve.urok(id)&&(Ve.used=true)))return false;S.d.seen['ist'+k]=1;S.save();Is.chapter(k,then);return true};
// з меню: вступ і всі картинки, до яких уже дійшли
Is.all=function(back){const L=CHID.filter(i=>G.Ch.picAt(i)<=S.d.open);const step=()=>{const id=L.shift();if(id)Is.chapter(id,step);else{Is.on=false;back()}};G.Scr.close();G.Scr.go(()=>Is.start(step),{x:V.w/2,y:V.h/2})};
const release=()=>{Is.on=false;Art.setPx(V.c*1.06*V.dpr)};
function done(soft){if(Is.over||G.Scr.wipe&&!soft)return;Is.over=true;if(Is.mode==='intro'&&!S.d.seen.ist){S.d.seen.ist=1;S.save()}const f=Is.then;A.duck(1);
 if(soft&&Is.flow){release();f();settle();return}G.Scr.go(()=>{release();fx.clear();f();if(Is.mode==='intro'&&Is.flow)settle()},{x:V.w/2,y:V.h/2})}
Is.skip=()=>done(false);
Is.tap=function(){if(Is.mode==='ch'||Is.t>=S3){done(Is.flow&&Is.mode==='intro'&&Is.t>AIM+420);return}const to=Is.t<S2?S2:S3;fx.clear();Is.t=to;while(Is.i<cues.length&&cues[Is.i][0]<to)Is.i++};
// навчання ставить бійців падінням згори, а в нас вони вже стоять
function settle(){const T=G.clock,h=P.hero;if(!h)return;Is.lone=Is.cast.lone>=0?Is.cast.lone:undefined;for(let i=0;i<40;i++)T.step(30);fx.clear();for(const u of P.u.concat(h)){T.t.forEach(q=>{if(q.o===u)q.done=true});u.z=0;u.a=1;u.sx=u.sy=1;u.aim=Math.atan2(V.Y(h.x,h.y)-V.Y(u.x,u.y),V.X(h.x,h.y)-V.X(u.x,u.y))}h.z=0;h.a=1}

// ---- хто грає: бійці з першого поля навчання, тож у кінці вони стають рівно туди ----
function cast(){const L=G.School&&G.School.MAIN&&G.School.MAIN[0].L||G.LEVELS[0],u=L.u.filter(q=>q.c>=0&&!q.k),n=[0,1,2,3,4].map(c=>u.filter(q=>q.c===c).length),mx=c=>u.reduce((s,q)=>s+(q.c===c?V.X(q.x,q.y)/n[c]:0),0),a0=n.indexOf(Math.max(...n)),b0=n.findIndex((k,c)=>c!==a0&&k>0),fl=b0>=0&&u.length<5&&mx(b0)<mx(a0),a=fl?b0:a0,b=fl?a0:b0,SL=[[.82,-1.72],[1.72,-1.5],[1.72,1.72],[.95,1.9],[2.2,.2]],k={},ids=[2,3,4,6,7,1,9,5];let lone=-1;try{const M=G.School.MAIN,w=M[0].urok?M[0].urok.x:(M.find(q=>q.want==='hold')||{}).u,ev=G.R.act(L,G.R.init(L),w)[1].find(e=>e.t==='join');lone=ev.ids[0]}catch(e){}
 // на першому полі лише двоє? На святі однаково людно: зайві гості потім тікають за край
 const B=b<0?(a+1)%5:b,cnt=c=>u.filter(q=>q.c===c).length;while(cnt(a)<(u.length<5?3:0))u.push({c:a,x:0,y:3,out:-1});while(cnt(B)<(u.length<5?2:0))u.push({c:B,x:6,y:3,out:1});
 const ord=u.map((q,i)=>i).sort((i,j)=>(L.u.indexOf(u[i])===lone)-(L.u.indexOf(u[j])===lone));
 return{lone,a,b:b<0?(a+1)%5:b,hero:L.hero,k:ord.map((n,i)=>{const q=u[n],s=q.c===a?-1:1,j=k[q.c]=(k[q.c]===undefined?-1:k[q.c])+1,p=SL[j%SL.length],lo=L.u.indexOf(q)===lone;return{c:q.c,out:q.out||0,f:[q.x,q.y],h:[p[0]*s,p[1]],s:-s,lo,id:lo?P.whoId(0):ids[i%ids.length],i}})}}
const band=()=>{const seen=new Set();return S.d.band.slice().reverse().filter(q=>!seen.has(q.p)&&seen.add(q.p)).slice(0,6).map(q=>({p:q.p,c:q.c}))};

// ---- камера: спершу близько, під кінець рівно той кадр, з якого почнеться навчання ----
function geo(){const u=V.u,c=V.c,L=V.land,top=L?V.sa.t+8:V.headY+108*u,bot=V.h-V.sa.b-12,l=L?V.sa.l+6:V.sa.l+4,r=L?V.px-8:V.w-V.sa.r-4,z=Math.min((r-l)/(4.75*c),(bot-top)/(5.2*c)),vy=clamp((bot-top)/(5.2*c*z),1,1.38);return{z,vy,fx:(l+r)/2,fy:(top+bot)/2+.45*vy*c*z}}
function view(t){const g=Is.g,q=E.io(ez(t,RUN,SET)),push=1+.05*E.io(ez(t,THROW,HIT2))-.05*E.io(ez(t,GLARE,POINT)),z=lerp(g.z*push,1,q),X=lerp(g.fx-V.cx*z,0,q),Y=lerp(g.fy-V.cy*z,0,q);return{z,X:q>=1?0:X,Y:q>=1?0:Y}}
const at=(a,b)=>[V.cx+a*V.c,V.cy+b*V.c*Is.g.vy],mix=(p,q,k)=>[lerp(p[0],q[0],k),lerp(p[1],q[1],k)];
const scr=p=>{const v=Is.v;return[p[0]*v.z+v.X,p[1]*v.z+v.Y]};
const JO=[0,.78],KA=[-1.7,.02],KG=[-1.36,.6],KP=[-1.5,.12],KB=[1.66,.02],TB=[0,-.72];

// ---- звуки й бризки ----
const splat=(p,n=1)=>{const[a,b]=scr(p),z=Is.v.z*V.c;A.splat();A.vib(16);fx.kick(3*n);fx.part(a,b,12*n,{c:['#ffbfd6','#fff','#ff8fb4'],v:190,s:z*.06,l:520,up:60,g:420})};
const ha=(n,at=0)=>A.haha(n,at);
const cues=[[560,()=>A.loose(1)],[HIT1,()=>splat(at(JO[0],JO[1]-.25))],[HIT1+150,()=>ha(1)],[LIFT,()=>A.pull(2)],[THROW,()=>A.loose(0)],[THROW+50,()=>A.duck(.35)],
 [SWAP-400,()=>A.star(3)],[SWAP,()=>{A.poof();A.vib(8);for(const p of[JO,KB]){const[a,b]=scr(at(...p));fx.part(a,b,12,{k:'puff',c:['#fff','#ffd9ea','#e8dcff'],v:150,g:-30,s:12,l:420,dr:3})}}],
 [HIT2,()=>{splat(at(JO[0],JO[1]-.35),1.6);A.duck(1)}],[LAUGH,()=>ha(5)],[LAUGH+480,()=>ha(4)],[BACK,()=>A.loose(3)],[HIT3,()=>splat(at(KA[0],KA[1]-.35),1.3)],[HIT3+200,()=>ha(6)],[HIT3+760,()=>ha(4)],
 [GLARE,()=>A.angry(0)],[GLARE+260,()=>A.angry(1)],[POINT,()=>{A.sorry();A.duck(.4)}],[HELM,()=>A.clang()],[HELM+180,()=>A.clang()],[RUN,()=>A.horse()],[SET,()=>{A.pull(3);A.angry(0)}],[SET+200,()=>A.angry(1)],[AIM,()=>{A.pull(5);A.duck(1)}]];
Is.step=function(dt){if(!Is.on||G.Scr.sheet||Is.over)return;const w=G.Scr.wipe;if(w&&w.k>.5)return;Is.t+=dt;if(Is.mode==='ch'){const q=CUE[Is.id]||[];while(Is.i<q.length&&Is.t>=q[Is.i][0]){try{q[Is.i][1]()}catch(e){}Is.i++}if(Is.t>=CHEND)done(false);return}
 while(Is.i<cues.length&&Is.t>=cues[Is.i][0]){try{cues[Is.i][1]()}catch(e){}Is.i++}if(Is.t>=END)done(!G.Scr.wipe)};

// ---- речі ----
const CR='#ffbfd6',BOLT=poly(.08,-.34,-.16,.04,-.02,.04,-.1,.34,.17,-.08,.03,-.08);
// торт: два коржі, глазур із патьоками, вишня
function cake(x){sh(x,'#f1bd7f',x=>rr(x,-.33,-.1,.66,.31,.05),.04);x.fillStyle='#fff6e6';x.fillRect(-.31,.045,.62,.05);x.fillStyle='#d99a5a';x.fillRect(-.31,.145,.62,.045);
 sh(x,CR,x=>{x.moveTo(-.36,-.06);x.quadraticCurveTo(-.37,-.2,-.24,-.2);x.lineTo(.24,-.2);x.quadraticCurveTo(.37,-.2,.36,-.06);x.quadraticCurveTo(.35,.03,.27,.02);x.quadraticCurveTo(.22,0,.2,-.04);x.quadraticCurveTo(.17,.12,.09,.1);x.quadraticCurveTo(.04,.08,.02,-.03);x.quadraticCurveTo(-.03,.05,-.09,.03);x.quadraticCurveTo(-.13,.01,-.14,-.04);x.quadraticCurveTo(-.18,.09,-.26,.07);x.quadraticCurveTo(-.35,.05,-.36,-.06);x.closePath()},.04);
 for(const q of[-.2,.2])sh(x,'#fff',el(q,-.21,.075,.055),.03);sh(x,'#fff',el(0,-.23,.1,.065),.03);sh(x,'#ff3f6d',el(0,-.32,.075),.03);x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.arc(-.02,-.34,.02,0,TAU);x.fill()}
// крем на обличчі, k 1..0 сповзає. Рожевий і лише зверху, щоб борода й рот лишались видні
function cream(x,k){if(k<=0)return;x.save();x.translate(0,HY+(1-k)*.14);x.globalAlpha*=Math.min(1,k*3);sh(x,CR,x=>{x.moveTo(-.24,-.1);x.quadraticCurveTo(-.38,-.17,-.3,-.24);x.quadraticCurveTo(-.2,-.27,-.13,-.19);x.quadraticCurveTo(-.09,-.36,.02,-.31);x.quadraticCurveTo(.08,-.27,.09,-.19);x.quadraticCurveTo(.25,-.31,.32,-.2);x.quadraticCurveTo(.34,-.13,.24,-.09);x.quadraticCurveTo(.38,-.02,.31,.05);x.quadraticCurveTo(.25,.09,.19,.06);x.quadraticCurveTo(.19,.2,.12,.19);x.quadraticCurveTo(.07,.17,.07,.08);x.quadraticCurveTo(0,.13,-.08,.08);x.quadraticCurveTo(-.17,.15,-.23,.07);x.quadraticCurveTo(-.38,.1,-.35,-.01);x.quadraticCurveTo(-.32,-.07,-.24,-.1);x.closePath()},.04);x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(-.17,-.13,.06,.03,-.4,0,TAU);x.ellipse(.125,.13,.018,.035,0,0,TAU);x.fill();x.restore()}
function table(x){for(const a of[-1.02,1.02])sh(x,'#7d4b2a',x=>rr(x,a-.06,.1,.12,.36,.03),.045);sh(x,'#fff3dc',x=>{x.moveTo(-1.2,-.26);x.lineTo(1.2,-.26);x.lineTo(1.24,.2);for(let i=0;i<6;i++)x.quadraticCurveTo(1.24-(i+.5)*.413,.36,1.24-(i+1)*.413,.2);x.closePath()});x.fillStyle='#ff8fb4';for(let i=0;i<6;i++){x.beginPath();x.arc(-1.03+i*.412,.17,.05,0,TAU);x.fill()}sh(x,'#fffaf0',x=>rr(x,-1.26,-.36,2.52,.15,.06),.045)}
const hand=(x,a,b,c,d,col,sk)=>{x.lineCap='round';for(const[q,w]of[[INK,.175],[col,.1]]){x.strokeStyle=q;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}sh(x,sk||Art.SKIN[1],el(c,d,.085),.035)};
const finger=(x,c,d,s)=>{x.lineCap='round';for(const[q,w]of[[INK,.1],[Art.SKIN[1],.05]]){x.strokeStyle=q;x.lineWidth=w;x.beginPath();x.moveTo(c+s*.06,d);x.lineTo(c+s*.18,d-.015);x.stroke()}};
const put=(x,p,s,f,o={})=>{x.save();x.globalAlpha*=o.a===undefined?1:o.a;x.translate(p[0],p[1]);if(o.sh!==0){x.save();x.translate(0,.34*s);x.scale(s*clamp(1-(o.z||0)*.3,.4,1),s);Art.blit(x,Art.shadow());x.restore()}x.translate(0,-(o.z||0)*s);if(o.rot)x.rotate(o.rot);x.translate(0,.34*s);x.scale(s*(o.sx||1),s*(o.sy||1));x.translate(0,-.34);f(x);x.restore()};

// король: руки, крем, очі. m: laugh | wide | angry | shut | ''
function king(x,c,o){const H=Art.H(c);for(const h of o.back||[])hand(x,h[0]*.2,.05,h[0],h[1],H.d);Art.blit(x,Art.unit('K',c));cream(x,o.cr||0);const y=HY-.01;
 if(o.m==='laugh'){x.strokeStyle=INK;x.lineWidth=.042;x.lineCap='round';for(const s of[-1,1]){x.beginPath();x.arc(s*.1,y+.02,.055,Math.PI,0);x.stroke()}sh(x,'#7b2b3a',x=>{x.moveTo(-.1,y+.17);x.lineTo(.1,y+.17);x.quadraticCurveTo(.09,y+.32,0,y+.32);x.quadraticCurveTo(-.09,y+.32,-.1,y+.17);x.closePath()},.03)}
 else if(o.m==='shut'){x.strokeStyle=INK;x.lineWidth=.042;x.lineCap='round';for(const s of[-1,1]){x.beginPath();x.moveTo(s*.05,y);x.lineTo(s*.15,y);x.stroke()}}
 else{if(o.cr>0){x.fillStyle=INK;for(const s of[-1,1]){x.beginPath();x.arc(s*.095,y,o.m==='wide'?.1:.082,0,TAU);x.fill()}}Art.eyes(x,'K',o.lx||0,o.ly||0,o.m||'',false);if(o.m==='wide'||o.m==='angry')sh(x,'#7b2b3a',el(0,y+.2,o.m==='wide'?.045:.075,.05),.028)}
 for(const h of o.front||[]){hand(x,h[2]===undefined?h[0]*.35:h[2],.06,h[0],h[1],H.c);if(h[3])finger(x,h[0],h[1],h[3])}if(o.cake)x.save(),x.translate(o.cake[0],o.cake[1]),x.scale(o.cake[2]||1,o.cake[2]||1),cake(x),x.restore()}
// лицар без шолома, а далі в шоломі
const guest=(id,c,m,arms)=>Art.sprite('ig'+id+'_'+c+m+arms,2.1,x=>G.Oblychchya.person(x,c,id,{mood:m,arms,own:0,helm:arms?0:1}));
function knight(x,k,t,h){knight0(x,k,t,h);if(k.lo&&t>POINT+150){const q=E.back(ez(t,POINT+150,POINT+380));x.save();const r=E.io(ez(t,RUN,SET));love(x,k.p,q,r,k.hop);x.restore()}}
// серце: спершу над головою, на полі збоку вгорі, щоб картка навчання його не закрила
function love(x,p,q,r,hop){const c=V.c,b=calm()?1:1+Math.sin(G.ui.now*.006)*.06;x.save();x.translate(p[0]+c*lerp(.05,.43,r),p[1]-c*(lerp(.72+.24*q,.62,r)+(hop||0)));const z=q*c*lerp(1.9,1.45,r)*b;x.scale(z,z);G.heart(x,.13);x.restore()}
// те саме серце в навчанні, доки гравець не зробив першого ходу
Is.mark=function(x){if(Is.lone===undefined)return;const u=P.u[Is.lone];if(!G.School.on||!P.firstTap||!u||P.log.length){Is.lone=undefined;return}love(x,[V.X(u.x,u.y),V.Y(u.x,u.y)],1,1)};
const ang=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]),turn=(a,b,k)=>{const d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*k};
const spot=k=>k.out?[V.w/2+k.out*(V.w*.5+V.c*2.4),V.cy-V.c*.6]:[V.X(...k.f),V.Y(...k.f)];
function seat(C){for(const c of[C.a,C.b]){const K=C.k.filter(k=>k.c===c),H=K.map(k=>k.h),f=K.map(spot),d=(i,j)=>{const p=at(...H[j]);return Math.hypot(p[0]-f[i][0],p[1]-f[i][1])};let b=1e9,r=null;const go=(p,s)=>{if(s>=b)return;if(p.length===K.length){b=s;r=p;return}for(let j=0;j<H.length;j++)if(!p.includes(j))go([...p,j],s+d(p.length,j)**2)};go([],0);K.forEach((k,i)=>k.h=H[r[i]])}}
function knight0(x,k,t,h){const on=k.lo?RUN-120:HELM+k.i*70;if(t<on){const la=t>LAUGH+k.i*40&&t<GLARE,j=la&&!calm()?Math.abs(Math.sin((t-LAUGH)*.0115+k.i*1.3))*.13:0,m=la?'joy':t>HIT2&&t<GLARE?'wide':t>=GLARE?(k.lo&&t>POINT+80?'ok':'sad'):t>HIT1&&t<HIT1+900?'sad':t%2600>2450&&k.i%2?'shut':'ok';put(x,k.p,V.c*1.02,x=>Art.blit(x,guest(k.id,k.c,m,la&&k.i%2===0?1:0)),{z:j+k.hop+(k.lo?bump(t,POINT+120,260)*.16:0)});return}
 const q=ez(t,on,on+160),a=k.lo?ang(k.p,h):turn(ang(k.p,k.foe||h),ang(k.p,h),E.io(ez(t,AIM-60,AIM+110))),bw=ez(t,SET-350,SET-100),back=Math.sin(a)<-.25,bow=()=>{if(bw<=0)return;x.save();x.globalAlpha*=bw;x.translate(0,.11);Art.bow(x,a,lerp(.9,.15,ez(t,AIM+300,AIM+550))*ez(t,SET-100,SET+150)+.001,k.c,true);x.restore()};
 put(x,k.p,V.c*1.02,x=>{if(back)bow();x.save();x.translate(0,-(1-E.out(q))*.5);Art.blit(x,Art.unit('',k.c));t<POINT?Art.eyes(x,'',k.s,.15,'angry',false):Art.eyes(x,'',Math.cos(a),Math.sin(a),t<POINT+350?'wide':k.lo?'sorry':t>SET-150&&t<AIM?'angry':'',t>AIM&&t%3100<110);x.restore();if(!back)bow()},{z:k.hop+(t>on+250&&t<POINT?Math.abs(Math.sin(t*.016+k.i))*.07*(calm()?0:1):0),sy:1-bump(t,on+90,140)*.12,sx:1+bump(t,on+90,140)*.1})}

// двір без рамки: та сама шахівниця на весь екран
function yard(x,v){const c=V.c,L=G.Field.LOOK[0],x0=-v.X/v.z,y0=-v.Y/v.z,x1=x0+V.w/v.z,y1=y0+V.h/v.z,i0=Math.floor((x0-V.ox)/c)-1,j0=Math.floor((y0-V.oy)/c)-1,i1=Math.ceil((x1-V.ox)/c)+1,j1=Math.ceil((y1-V.oy)/c)+1;x.fillStyle=L.a;x.fillRect(x0-c,y0-c,x1-x0+2*c,y1-y0+2*c);x.fillStyle=L.b;for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++)if((i+j)&1)x.fillRect(V.ox+i*c,V.oy+j*c,c,c);
 x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=1.5;x.lineCap='round';x.beginPath();for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++){const h=((i*73+j*151)%17+17)%17;if(h<5){const a=V.ox+(i+.25+h*.1)*c,b=V.oy+(j+.35+h*.08)*c;x.moveTo(a-3,b-4);x.lineTo(a,b);x.lineTo(a+3,b-5)}}x.stroke()}

// ---- вступ ----
function intro(x){const t=Is.t,c=V.c,D=V.dpr,C=Is.cast;Is.g=geo();const v=Is.v=view(t);Art.setPx(Math.min(210,c*1.06*D*(G.slow?1:Is.g.z)));
 const bg=G.Field.build(1);x.drawImage(bg,0,0,bg.width/D,bg.height/D);x.save();x.translate(fx.sx,fx.sy);x.save();x.translate(v.X,v.Y);x.scale(v.z,v.z);const ya=1-ez(t,RUN+80,RUN+600);if(ya<1)x.drawImage(bg,0,0,bg.width/D,bg.height/D);if(ya>0){x.save();x.globalAlpha=ya;yard(x,v);x.restore()}
 // тепле світло на блазневі
 const run=E.io(ez(t,RUN,SET)),hf=[V.X(...C.hero),V.Y(...C.hero)],jo=at(...JO),ka=at(...KA),kb=at(...KB),tb=at(...TB);const sw=E.io(ez(t,SWAP,SWAP+260));
 const jp=mix(mix(jo,kb,sw),hf,run),kbp0=mix(kb,jo,sw),hid=E.io(ez(t,HIDE,RUN)),go=E.in(ez(t,RUN,SET-60)),tp=V.land?[tb[0]-go*c*6.6,tb[1]]:[tb[0]+go*c*.7,tb[1]-go*c*7.5],bob=go>0&&go<1&&!calm()?Math.abs(Math.sin(t*.022))*.09:0;
 const gl=(p,k)=>{const g=x.createRadialGradient(p[0],p[1],4,p[0],p[1],c*1.8);g.addColorStop(0,'rgba(255,208,110,'+.5*k+')');g.addColorStop(1,'rgba(255,208,110,0)');x.fillStyle=g;x.fillRect(p[0]-c*2,p[1]-c*2,c*4,c*4)};gl(jp,1);
 // гірлянда над столом: свято, а не бій
 const ga=1-ez(t,RUN-200,RUN+300);if(ga>0){x.save();x.globalAlpha=ga;const y=at(0,-2.98)[1],x0=V.cx-c*2.6,x1=V.cx+c*2.6;x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.moveTo(x0,y-c*.1);x.quadraticCurveTo(V.cx-c*1.3,y+c*.6,V.cx,y);x.quadraticCurveTo(V.cx+c*1.3,y+c*.6,x1,y-c*.1);x.stroke();for(let i=0;i<9;i++){const q=(i+.5)/9,s=q<.5?q*2:q*2-1,a=q<.5?[x0,y-c*.1,V.cx-c*1.3,y+c*.6,V.cx,y]:[V.cx,y,V.cx+c*1.3,y+c*.6,x1,y-c*.1],px=(1-s)*(1-s)*a[0]+2*s*(1-s)*a[2]+s*s*a[4],py=(1-s)*(1-s)*a[1]+2*s*(1-s)*a[3]+s*s*a[5];x.save();x.translate(px,py);x.rotate(calm()?0:Math.sin(t*.003+i)*.12);x.scale(c,c);sh(x,Art.HOUSES[[C.a,C.b][i%2]].c,poly(-.13,0,.13,0,0,.27),.035);x.restore()}x.restore()}
 // приціл, такий самий, як покаже навчання
 const aim=ez(t,AIM+120,AIM+420);const L=[];
 seat(C);for(const k of C.k){const d=k.i*45,q=E.io(ez(t,RUN+d*.5,SET-150+d*.5)),f=spot(k);k.p=mix(at(...k.h),f,q);k.hop=q>0&&q<1&&!calm()?Math.abs(Math.sin(t*.019+k.i))*.16:0;L.push([k.p[1],x=>knight(x,k,t,jp)])}
 for(const k of C.k){let b=1e9;k.foe=null;const alone=!C.k.some(o=>o.c!==k.c&&!o.lo&&!o.out);for(const o of C.k)if(o.c!==k.c&&!o.out&&(!o.lo||alone)){const d=Math.hypot(o.p[0]-k.p[0],o.p[1]-k.p[1]);if(d<b)b=d,k.foe=o.p}k.fd=b/c}
 if(aim>0){x.save();x.globalAlpha=aim;for(const k of C.k){if(k.out)continue;const p=k.p,a=Math.atan2(jp[1]-p[1],jp[0]-p[0]),l=Math.hypot(jp[0]-p[0],jp[1]-p[1])-c*.5;x.strokeStyle=INK;x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(p[0]+Math.cos(a)*c*.4,p[1]+Math.sin(a)*c*.4);x.lineTo(p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l);x.stroke();x.strokeStyle=Art.H(k.c).l;x.lineWidth=3.5;x.setLineDash([.1,9]);x.lineDashOffset=-G.ui.now*.03;x.stroke();x.setLineDash([])}x.restore()}
 // королі
 const KS=c*1.3,jm=calm()?0:1,under=hid>.62;
 {const p=mix(mix(mix(ka,at(...KG),E.io(ez(t,GLARE,GLARE+260))),at(...KP),E.io(ez(t,POINT-60,POINT+120))),[tp[0]-c*.55,tp[1]-c*.02],hid);let o={m:'laugh'};const jig=t<LIFT-300||t>HIT1&&t<LIFT?Math.abs(Math.sin(t*.013))*.05*jm:0;if(t>=LIFT-200)o.m='';if(t>=LIFT&&t<THROW){const q=E.back(ez(t,LIFT,LIFT+300)),w=ez(t,THROW-260,THROW);o={m:'laugh',front:[[lerp(.36,.5-w*.34,q),lerp(.1,-.42,q),.22]],cake:[lerp(.36,.5-w*.34,q),lerp(0,-.58,q),1.05*q+.01]}}
  else if(t>=THROW&&t<THROW+520){const w=ez(t,THROW+60,THROW+260);o={m:'laugh',front:[[lerp(.2,.54,w),lerp(-.46,-.04,w),.2]]}}else if(t>=SWAP+80&&t<LAUGH)o={m:'wide',lx:.8,ly:.3};else if(t>=LAUGH&&t<HIT3)o={m:t<LAUGH+350?'wide':'laugh',lx:.8};else if(t>=HIT3&&t<GLARE)o={m:t<HIT3+500?'shut':'wide',cr:1,lx:.7,ly:.2};else if(t>=GLARE&&t<POINT)o={m:'angry',cr:.9,lx:1,ly:.2};else if(t>=POINT)o={m:'angry',cr:.9,lx:1,front:t<HIDE+80?[[lerp(.3,.56,E.back(ez(t,POINT,POINT+200))),-.12,.18,1]]:0};
  L.push([hid>0?(hid<.72?tp[1]+c*2:tp[1]-c*.3):p[1],x=>put(x,[p[0],p[1]-hid*c*.4],KS*lerp(1,.88,hid),x=>king(x,C.a,o),{z:jig+bump(t,HIDE,RUN-HIDE)*.95+bob+bump(t,HIT3,240)*.12+bump(t,GLARE,260)*.2+(t>GLARE+300&&t<POINT?Math.abs(Math.sin(t*.014))*.06*jm:0),sh:under?0:1,a:t>SET?0:1,rot:t>HIT3&&t<HIT3+260?-bump(t,HIT3,260)*.2:0})])}
 {const q0=mix(kbp0,[tp[0]+c*.55,tp[1]-c*.02],hid),jig=t>HIT1&&t<LIFT?Math.abs(Math.sin(t*.013+1))*.05*jm:0,arc=bump(t,SWAP,260)*.8*jm;let o={m:'laugh'};if(t<600){const w=ez(t,300,560);o={m:'laugh',front:[[-.5+w*.3,-.42,-.22]],cake:t<560?[-.5+w*.3,-.58,1]:0}}else if(t<HIT1){const w=ez(t,600,740);o={m:'laugh',front:[[lerp(-.22,-.54,w),lerp(-.46,-.04,w),-.2]]}}else if(t>=LIFT&&t<SWAP)o={m:'laugh'};else if(t>=SWAP&&t<HIT2)o={m:'wide',lx:-.9};else if(t>=HIT2&&t<LAUGH)o={m:t<HIT2+330?'shut':'wide',cr:1};else if(t>=LAUGH&&t<BACK-250)o={m:'wide',cr:1,lx:t<LAUGH+330?.9:-.9};else if(t>=BACK-250&&t<BACK)o={m:'angry',cr:.95,lx:-1,front:[[lerp(.4,.46,ez(t,BACK-250,BACK)),lerp(-.05,-.5,ez(t,BACK-250,BACK)),.2]],cake:[.47,-.66,.6]};else if(t<HIT3+300&&t>=BACK)o={m:'angry',cr:.9,lx:-1,front:[[-.52,-.05,-.18]]};else if(t>=HIT3&&t<GLARE)o={m:'laugh',cr:.9};else if(t>=GLARE&&t<POINT)o={m:'angry',cr:.9,lx:-1,ly:-.1};else if(t>=POINT)o={m:'angry',cr:.9,lx:t<HIDE+200?1:-1,front:t<HIDE+80?[[lerp(.3,.55,E.back(ez(t,POINT+90,POINT+290))),-.14,.18,1]]:0};
  L.push([hid>0?(hid<.72?tp[1]+c*2.01:tp[1]-c*.29):q0[1]+(sw>0&&sw<1?c:0),x=>put(x,[q0[0],q0[1]-hid*c*.4],KS*lerp(1,.88,hid),x=>king(x,C.b,o),{z:jig+arc+bump(t,HIDE,RUN-HIDE)*.95+bob+bump(t,HIT2,240)*.1+(t>GLARE+300&&t<POINT?Math.abs(Math.cos(t*.014))*.06*jm:0),sh:under?0:1,a:t>SET?0:1,sx:1+bump(t,HIT2,200)*.12,sy:1-bump(t,HIT2,200)*.12})])}
 // стіл; коли втікає, під ним чотири ноги
 if(t<SET){L.push([tp[1],x=>{x.save();x.translate(tp[0],tp[1]-bob*c);if(go>0)x.rotate(Math.sin(t*.022)*.03*jm);x.scale(c*1.04,c);x.save();x.translate(0,.42);x.scale(3.6,1.2);x.globalAlpha=.8;Art.blit(x,Art.shadow());x.restore();if(under)for(let i=0;i<4;i++)sh(x,Art.H(i<2?C.a:C.b).d,el(-.62+i*.4+Math.sin(t*.03+i*2)*.08*(go>0?1:0),.44,.12,.075),.04);table(x);x.restore()}]);
  for(const i of t<LIFT?[0,1,2]:t<BACK-250?[1,2]:[1])L.push([tp[1]+.1,x=>{x.save();x.translate(tp[0]+(i-1)*c*.72,tp[1]-c*.53-bob*c*1.6);x.scale(c*.82,c*.82);cake(x);x.restore()}])}
 // блазень
 {const S=c*lerp(1.24,1.02*1.04,run),arc=bump(t,SWAP,260)*.95*jm,hj=run>0&&run<1&&!calm()?Math.abs(Math.sin(t*.017))*.15:0;let m='joy',lx=0,ly=0,cr=0,rot=0;if(t>=HIT1&&t<2150){m='sad';cr=1-ez(t,1500,2150);rot=t>1500&&t<2100?Math.sin(t*.045)*.12*jm:0}else if(t>=2150&&t<SWAP-420){m=t<THROW?'':'wide';lx=-.9}else if(t>=SWAP-420&&t<SWAP){m='';lx=.95}else if(t>=SWAP&&t<LAUGH)m=t<HIT2?'joy':'';else if(t>=LAUGH&&t<GLARE)m='joy';else if(t>=GLARE&&t<POINT){m='';lx=-.9}else if(t>=POINT&&t<RUN){m='wide';lx=-.6}else if(t>=RUN){m=t<AIM+60?'wide':'';lx=t>SET&&t<AIM?(t%500<250?-.9:.9):0}if(t>HIT2&&t<LAUGH)lx=-.9;const la=t>LAUGH&&t<GLARE?Math.abs(Math.sin(t*.012))*.1*jm:0;
  // кульки: він жонглює, поки не влучили
  const ju=t<HIT1;L.push([jp[1]+(sw>0&&sw<1?c*1.2:.2),x=>{put(x,jp,S,x=>{Art.blit(x,Art.hero(calm()?0:Math.round(Math.sin(t*.006)*1.6)));if(cr>0)cream(x,cr);Art.face(x,lx,ly,m,t%2900<110)},{z:arc+hj+la,rot,sy:1-bump(t,HIT1,200)*.14,sx:1+bump(t,HIT1,200)*.12});if(ju)for(let i=0;i<3;i++){const q=(t*.0011+i/3)%1,a=lerp(-.52,.52,q),b=-.15-Math.sin(q*Math.PI)*.95;x.save();x.translate(jp[0]+a*c*1.2,jp[1]+b*c*1.2);x.scale(c,c);sh(x,['#ff4f93','#ffd23e','#19b5a5'][i],el(0,0,.1),.04);x.restore()}}])}
 // обмін: дві стрілки показують, хто куди
 {const k=ez(t,SWAP-60,SWAP+220),a=1-ez(t,HIT2+100,HIT2+400);if(k>0&&a>0){x.save();x.globalAlpha=a;x.lineCap=x.lineJoin='round';for(const[p,q,sg]of[[jo,kb,1],[kb,jo,-1]]){const mx=(p[0]+q[0])/2+sg*c*.55,my=(p[1]+q[1])/2+sg*c*.72,pt=u=>[(1-u)*(1-u)*p[0]+2*u*(1-u)*mx+u*u*q[0],(1-u)*(1-u)*p[1]+2*u*(1-u)*my+u*u*q[1]];const e=.24+k*.5,h=pt(e),h0=pt(e-.06),an=Math.atan2(h[1]-h0[1],h[0]-h0[0]);for(const[cc,w]of[[INK,.17],['#ff6b9d',.09]]){x.strokeStyle=x.fillStyle=cc;x.lineWidth=w*c;x.beginPath();for(let i=0;i<=12;i++){const z=pt(lerp(.24,e,i/12));x[i?'lineTo':'moveTo'](z[0],z[1])}x.stroke();x.save();x.translate(h[0],h[1]);x.rotate(an);x.lineWidth=(w-.05)*c;x.beginPath();x.moveTo(c*.2,0);x.lineTo(-c*.03,-c*.15);x.lineTo(-c*.03,c*.15);x.closePath();x.stroke();x.fill();x.restore()}}x.restore()}}
 L.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1](x));
 // блискавка між королями
 if(t>GLARE+260&&t<POINT+40)for(const[p,d]of[[mix(at(...KG),jo,.52),1.05],[at(0,-1.62),.1]]){const k=E.back(ez(t,GLARE+260,GLARE+420))*(1+(jm?Math.sin(t*.03+d)*.08:0));x.save();x.translate(p[0],p[1]-c*d);x.scale(k*c*1.15,k*c*1.25);x.rotate(.12);sh(x,'#ffd23e',BOLT,.05);x.restore()}
 if(t>HIDE+350&&t<SET-100){const k=E.back(ez(t,HIDE+350,HIDE+500));x.save();x.translate(tp[0],tp[1]-c*1.25-bob*c);x.scale(k*c*.85,k*c*.85);x.rotate(.12);sh(x,'#ffd23e',BOLT,.055);x.restore()}
 // клац: фокус робить саме блазень
 {const k=bump(t,SWAP-420,480);if(k>0){x.save();x.translate(jo[0]+c*.62,jo[1]-c*.3);x.rotate(t*.004);x.fillStyle=INK;fx.star(x,c*.34*k);x.fillStyle='#ffe07a';fx.star(x,c*.25*k);x.restore()}}
 if(t>SET&&t<AIM)for(const k of C.k)if(k.foe&&!k.out&&!k.lo&&(k.c===C.b||C.k.filter(q=>!q.out).length<3)){const q=E.back(ez(t,SET+60,SET+220))*(1-ez(t,AIM-120,AIM));if(q<=0)continue;const m=mix(k.p,k.foe,.5);x.save();x.translate(m[0],m[1]-c*.1);x.scale(q*c*1.2,q*c*1.3);x.rotate(.12);sh(x,'#ffd23e',BOLT,.055);x.restore()}
 // торти в польоті
 const fly=(a,b,h,s,k,f)=>{if(k<=0||k>=1)return;const p=mix(a,b,k);x.save();x.translate(p[0],p[1]-Math.sin(k*Math.PI)*h*c);x.rotate((b[0]>a[0]?1:-1)*k*f);x.scale(c*s,c*s);cake(x);x.restore()};
 fly([kb[0]-c*.26,kb[1]-c*.75],[jo[0],jo[1]-c*.3],.35,1.25,ez(t,560,HIT1),2);
 if(t<HIT2){const k=ez(t,THROW,HIT2),q=k<.35?k/.35*.36:k<.8?.36+(k-.35)/.45*.12:.48+(k-.8)/.2*.52;fly([ka[0]+c*.21,ka[1]-c*.75],[jo[0],jo[1]-c*.42],.55,1.32,q,1.3)}
 fly([jo[0]-c*.4,jo[1]-c*.4],[ka[0],ka[1]-c*.42],.5,1,ez(t,BACK,HIT3),-3);
 // знак оклику над тим, на кого показали
 if(t>POINT+150&&t<RUN+100){const k=E.back(ez(t,POINT+150,POINT+330))*(1-ez(t,RUN-80,RUN+100));if(k>0){x.save();x.translate(jp[0],jp[1]-c*1.05);x.scale(k,k);x.fillStyle='#ff4f6d';x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.arc(0,0,c*.23,0,TAU);x.fill();x.stroke();U.text(x,'!',0,1,c*.36,{raw:1,w:900});x.restore()}}
 // сміх
 if(t>LAUGH&&t<GLARE){const W=[[0,-2.28,-.05],[-1.6,.98,.06]];W.forEach((w,i)=>{const p=((t-LAUGH)*.0011+i*.37)%1.15,k=Math.min(1,p*6)*clamp((1.15-p)*4,0,1);if(k<=0||t-LAUGH<i*110)return;const a=at(w[0],w[1]),lo=((Is.box&&!V.land?Is.box[1]+Is.box[3]:0)+12-v.Y)/v.z+c*.3;x.save();x.globalAlpha=k;x.translate(a[0],Math.max(lo,a[1]-p*c*.25));x.rotate(w[2]);U.text(x,G.T('istoria.khakha'),0,0,c*.27,{raw:1,w:900,c:'#ffe07a',st:INK,sw:.3});x.restore()})}
 x.restore();fx.draw(x);x.restore();if(!V.land){const g=x.createLinearGradient(0,0,0,V.headY+30*V.u);g.addColorStop(0,'rgba(18,12,40,.85)');g.addColorStop(1,'rgba(18,12,40,0)');x.fillStyle=g;x.fillRect(0,0,V.w,V.headY+30*V.u)}
 const n=t<S2?0:t<S3?1:2,t0=[0,S2,S3][n],t1=[S2,S3,END][n];caption(x,SAY[n],t-t0,1-ez(t,END-160,END)*.65,n,(t-t0)/(t1-t0),3)}
// напис: та сама картка на тому самому місці, що й у навчанні
function caption(x,s,t,a1,n,q,N,wide){const u=V.u,land=V.land,w=wide?(land?Math.min(V.w/2-V.sa.l+8,520*u):Math.min(V.w-V.sa.l-V.sa.r-20,560*u)):V.pw,l=wide?(land&&V.h<560?V.sa.l+12:(V.w-w)/2):V.px,fz0=land?16:19,pad=land&&!wide?9*u:14*u;let fz=fz0,h;s=s.replace(/ (і|а|у|в|на|з|не) /g,' $1\u00a0');const top=V.headY+31*u,max=land?(wide?72*u:V.h-top-20*u):V.oy+V.c*1.5-top;for(;;){h=U.wrap(x,s,0,0,fz,w-2*pad,{dry:1,w:700});if(h+pad*1.3<=max||fz<=15)break;fz-=.5}let tw=w-2*pad;while(tw>90&&U.wrap(x,s,0,0,fz,tw-6,{dry:1,w:700})<=h+.5)tw-=6;if(h<fz*u*2)tw=w;const H=h+pad*1.35,a=clamp(t/160,0,1);Is.box=[l,top,w,H];
 x.save();x.globalAlpha=(G.Poch&&G.Poch.hush?0:1)*(.35+.65*a)*a1;x.fillStyle='#fff3dc';x.strokeStyle=INK;x.lineWidth=3.5;x.beginPath();rr(x,l,top,w,H,16*u);x.stroke();x.fill();U.wrap(x,s,l+w/2,top+pad*.65,fz,tw+1,{c:INK,w:700});x.restore();
 U.hit('ist',0,0,V.w,V.h,Is.tap,{quiet:1,exact:1});const sk=N>1?124*u:0,pd=G.Menu.pad(l+2),bl=l+2+pd,bw=w-sk-pd-(sk?12*u:4);for(let i=0;i<N;i++){const g=6,ww=(bw-(N-1)*g)/N,X=bl+i*(ww+g),y=V.headY-3*u;x.fillStyle='rgba(20,12,40,.6)';x.beginPath();rr(x,X-1.5,y-1.5,ww+3,6*u+3,5*u);x.fill();x.fillStyle='rgba(255,255,255,.28)';x.beginPath();rr(x,X,y,ww,6*u,3*u);x.fill();const f=i<n?1:i===n?clamp(q,0,1):0;if(f>0){x.fillStyle='#ffe07a';x.beginPath();rr(x,X,y,Math.max(6*u,ww*f),6*u,3*u);x.fill()}}
 if(N>1)U.btn(x,'iskip',l+w-sk/2,V.headY,sk,36*u,{label:G.T('istoria.propustyty'),kind:'ghost',flat:1,fs:15,r:18*u,f:Is.skip})}

// ---- картинки розділів ----
// одна нитка: король скаржиться нагору, королі чекають відповіді, гінець стукає, а під дверима гора невідкритих листів. Далі порожній трон.
const CHEND=2950,CUE={11:[[500,()=>A.poof()],[900,()=>A.horse()]],21:[[300,()=>A.wall()],[800,()=>A.wall()],[1300,()=>A.wall()],[2300,()=>A.nobody()]],31:[[1750,()=>A.tone(240,.5,{to:420,type:'sawtooth',lp:700,v:.07})]],41:[[1250,()=>A.drop()],[1700,()=>A.nobody()]],51:[[1500,()=>A.pull(2)],[2400,()=>A.nobody()]],61:[[300,()=>A.crack()],[860,()=>A.crack()],[1420,()=>A.crack()],[1900,()=>A.nobody()]]};
function letter(x,k=1){sh(x,'#fffaf0',x=>rr(x,-.24*k,-.16*k,.48*k,.32*k,.03),.035);sh(x,0,x=>{x.moveTo(-.22*k,-.14*k);x.lineTo(0,.04*k);x.lineTo(.22*k,-.14*k)},.03);sh(x,'#e0315f',el(0,.045*k,.065*k),.025)}
function brolly(x,c){const H=Art.H(c);sh(x,0,x=>{x.moveTo(0,-.62);x.lineTo(0,.1)},.075);sh(x,0,x=>{x.moveTo(0,-.62);x.lineTo(0,.1)},.03,'#e8dcc4');sh(x,H.c,x=>{x.moveTo(-.55,-.55);x.quadraticCurveTo(-.45,-1.02,0,-1.04);x.quadraticCurveTo(.45,-1.02,.55,-.55);for(let i=0;i<4;i++)x.quadraticCurveTo(.55-(i+.5)*.275,-.66,.55-(i+1)*.275,-.55);x.closePath()},.045);x.fillStyle=H.l;x.beginPath();x.ellipse(-.2,-.82,.13,.05,-.5,0,TAU);x.fill()}
function balloon(x,c){const H=Art.H(c),w=calm()?0:Math.sin(Is.t*.003+c)*.05;sh(x,0,x=>{x.moveTo(0,.14);x.quadraticCurveTo(.05,-.2,w,-.5)},.045);sh(x,H.c,el(w,-.82,.27,.32),.045);sh(x,H.c,poly(w-.05,-.46,w+.05,-.46,w,-.53),.035);x.fillStyle=H.l;x.beginPath();x.ellipse(w-.1,-.94,.06,.1,.5,0,TAU);x.fill()}
// двері нагорі: op 0 зачинені .. 1 прочинені; за ними темно
function door(x,op,web){sh(x,'#6d5aa6',x=>{x.moveTo(-.95,0);x.lineTo(-.95,-1.55);x.arc(0,-1.55,.95,Math.PI,0);x.lineTo(.95,0);x.closePath()},.07);const D=x=>{x.moveTo(-.72,0);x.lineTo(-.72,-1.5);x.arc(0,-1.5,.72,Math.PI,0);x.lineTo(.72,0);x.closePath()};sh(x,'#120b24',D,.05);
 x.save();x.beginPath();D(x);x.clip();const w=.72*(1-op*.42);for(const s of[-1,1]){const ww=s<0?.72:w;x.save();x.translate(s*.72,0);x.beginPath();x.moveTo(0,.05);x.lineTo(-s*ww,s>0?.05-op*.0:.05);x.lineTo(-s*ww,-2.4);x.lineTo(0,-2.4);x.closePath();x.fillStyle=s<0?'#a3673a':'#965c32';x.fill();x.strokeStyle=INK;x.lineWidth=.045;x.stroke();x.lineWidth=.03;x.strokeStyle='rgba(60,30,20,.45)';x.beginPath();for(const q of[.33,.66]){x.moveTo(-s*ww*q,0);x.lineTo(-s*ww*q,-2.3)}x.stroke();sh(x,'#ffd23e',el(-s*ww*.8,-.85,.06),.03);x.restore()}x.restore();
 sh(x,0,D,.05);if(web){x.save();x.beginPath();D(x);x.clip();x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=.022;const ox=-.56,oy=-1.98,A=[-.35,.1,.5,.9,1.3,1.75],R=[1,.72,.66,.7,.62,.8];x.beginPath();A.forEach((a,i)=>{x.moveTo(ox,oy);x.lineTo(ox+Math.cos(a)*R[i],oy+Math.sin(a)*R[i])});for(const r of[.2,.36,.52])A.forEach((a,i)=>{const X=ox+Math.cos(a)*r,Y=oy+Math.sin(a)*r;if(!i)x.moveTo(X,Y);else{const m=(a+A[i-1])/2;x.quadraticCurveTo(ox+Math.cos(m)*r*.82,oy+Math.sin(m)*r*.82,X,Y)}});x.stroke();x.restore()}}
const who=(id,c,m,arms,step=0)=>Art.sprite('ih'+id+'_'+c+m+arms+step,2.1,x=>G.Oblychchya.person(x,c,id,{mood:m,arms,own:0,step}));
function chapter(x){const t=Is.t,W=V.w,H=V.h,u=V.u,land=V.land,id=Is.id,k=CHID.indexOf(id)+1,L=G.Field.LOOK[k],jm=calm()?0:1,s=Math.min(W/4.9,H/(land?4.9:7.6),150);Art.setPx(Math.min(210,s*1.25*V.dpr));
 const gy=H*(land?.6:.64),X=q=>W/2+q*s,Y=q=>gy+q*s,P2=(a,b)=>[X(a),Y(b)];x.save();x.translate(fx.sx,fx.sy);
 let g=x.createLinearGradient(0,0,0,gy);L.sky.forEach((c,i)=>g.addColorStop(i/2,c));x.fillStyle=g;x.fillRect(-9,-9,W+18,H+18);if(k===4||k===1){x.fillStyle='rgba(255,250,220,.6)';const r=G.rng(4);for(let i=0;i<34;i++)x.fillRect(r()*W,r()*gy*.5,1.6,1.6)}
 const hz=gy-.55*s;if(id===11)G.Field.castle(x,land?X(2.3):X(1.05),hz-.22*s,(land?.3:.45)*s);L.hill.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(-9,H);const y=hz-(1-i)*.35*s;x.lineTo(-9,y);for(let a=0;a<=6;a++)x.quadraticCurveTo(W*(a-.5)/6,y-((a+i)%3)*.12*s-4,W*a/6,y-((a+i+1)%2)*.1*s);x.lineTo(W+9,H);x.fill()});
 if(id===11){x.fillStyle=L.hill[1];x.beginPath();x.ellipse(land?X(2.3):X(1.05),hz+.75*s,2.3*s,1.05*s,0,0,TAU);x.fill()}
 g=x.createLinearGradient(0,hz,0,H);g.addColorStop(0,L.a);g.addColorStop(1,L.rim);x.fillStyle=g;x.fillRect(-9,hz+.18*s,W+18,H);
 const man=(p,z,f,o)=>put(x,p,s*z,f,o),env=(p,z,r=0)=>{x.save();x.translate(p[0],p[1]);x.rotate(r);x.scale(s*z,s*z);letter(x);x.restore()};
 if(id===11){ // побитий король і гінець із листом, що біжить до замку
  const cx=land?X(2.3):X(1.05),cy=hz-.1*s;
  const path=q=>{const a=E.io(q);return[lerp(X(-.05),cx,a)+Math.sin(q*Math.PI*1.5)*.5*s,lerp(Y(.75),cy-.2*s,Math.pow(q,.85))]};x.lineCap=x.lineJoin='round';for(const[c,w]of[['rgba(30,18,46,.35)',1.25],['#d8bd8c',1]]){x.fillStyle=c;x.beginPath();const l=[],r=[],p0=path(0),p1=path(.1),d=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),m=(H-p0[1])*1.1,T=[(p1[0]-p0[0])/d*m,(p1[1]-p0[1])/d*m],B=[X(-.35),H+14];for(let i=0;i<14;i++){const u=i/14,u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=3*u2-2*u3,h3=u3-u2,X0=h0*B[0]+h2*p0[0]+h3*T[0],Y0=h0*B[1]-h1*m+h2*p0[1]+h3*T[1],ww=lerp(1.0,.42,u)*s*(1+(w-1)*.6);l.push([X0-ww,Y0]);r.push([X0+ww,Y0])}for(let i=0;i<=20;i++){const q=i/20,p=path(q),ww=lerp(.42,.07,q)*s*w;l.push([p[0]-ww,p[1]]);r.push([p[0]+ww,p[1]])}l.concat(r.reverse()).forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.closePath();x.fill()}
  const kp=P2(-1.25,.85),wr=t<700;man(kp,1.3,x=>king(x,0,{m:'angry',lx:t<700?.6:1,ly:-.2,front:t<900?[[.5,wr?-.05+Math.sin(t*.03)*.03:-.12,.18]]:[[.55,-.2+Math.sin(t*.012)*.05*jm,.18,1]]}),{z:t>900?Math.abs(Math.sin(t*.012))*.05*jm:0});
  {x.save();x.translate(kp[0]-.02*s,kp[1]-.92*s);x.rotate(-.5);x.scale(s*.3,s*.3);sh(x,'#ffd9b5',x=>rr(x,-.55,-.18,1.1,.36,.18),.09);x.fillStyle='#d9a072';for(const a of[-.1,.1])for(const b of[-.07,.07]){x.beginPath();x.arc(a,b,.035,0,TAU);x.fill()}x.restore()}
  const q=ez(t,700,2800),p=path(q*.97),z=lerp(1.05,.26,E.io(q)),hop=q>0?Math.abs(Math.sin(t*.02))*.12*jm:0,st=q>0?Math.sin(t*.02)>0?1:-1:0;man(p,z,x=>{Art.blit(x,who(18,0,'wide',1,st));x.save();x.translate(0,-.72);x.rotate(Math.sin(t*.02)*.08*jm);x.scale(1.7,1.7);letter(x);x.restore()},{z:hop});if(q>.05&&q<.9&&jm&&Math.random()<.4)fx.part(p[0],p[1]+z*s*.3,1,{k:'puff',c:'rgba(255,240,210,.6)',v:30,g:-20,s:z*8,l:300});
 }else{ // під дверима
  const dz=land?.78:id===31?.98:1.3,dx=land?X(id===31?2.75:1.7):X(id===31?1.08:0),dy=Y(id===31?.1:.12);x.save();x.translate(dx,dy);x.scale(s*dz,s*dz);x.fillStyle='rgba(20,12,40,.55)';x.beginPath();x.moveTo(-12,.02);x.lineTo(-12,-1.2);for(let i=0;i<60;i++)x.lineTo(-12+i*.4,i%2?-1.2:-1.42),x.lineTo(-12+(i+1)*.4,i%2?-1.2:-1.42);x.lineTo(12,.02);x.closePath();x.globalAlpha=.55;x.fill();x.globalAlpha=1;
  const op=id===21?0:id===31?E.io(ez(t,1750,2350)):1;door(x,op,id===41);for(let i=0;i<2;i++)sh(x,['#b9b4d6','#a19bc4'][i],x=>rr(x,-1.12-i*.18,-.02+i*.13,2.24+i*.36,.15,.04),.045);x.restore();
  if(id===31){const n=(land?[[1.5,.5,0],[.5,.5,1],[-.5,.5,3]]:[[.62,.5,0],[-.36,.5,1],[-1.34,.5,3]]);n.forEach(([a,b,c],i)=>{const p=P2(land?a+.35:a,b),sg=t>1900+i*90;man(p,land?1.12:.98,x=>{brolly2(x,c,()=>king(x,c,{m:sg?'wide':t%2300<120?'shut':'',lx:.9,ly:sg?-.5:0,front:[[.33,.1,.2]]}));x.save();x.translate(.36,.02);x.scale(.95,.95);letter(x);sh(x,Art.SKIN[1],el(-.2,.08,.07),.035);x.restore()},{z:Math.max(0,Math.sin(t*.005+i*1.7))*.035*jm})});
   // равлик, що став у чергу раніше
   const sn=P2(lerp(-1.9,-1.1,t/CHEND)+(land?1.4:0),land?1.12:1.18);x.save();x.translate(sn[0],sn[1]);x.scale(s*.8,s*.8);sh(x,'#e8c79a',x=>{x.moveTo(-.34,.16);x.quadraticCurveTo(-.1,.04,.2,.06);x.lineTo(.26,-.14);x.quadraticCurveTo(.36,-.2,.4,-.08);x.lineTo(.36,.12);x.quadraticCurveTo(.3,.18,-.34,.16);x.closePath()},.035);sh(x,'#c8643a',el(-.02,-.06,.19),.035);sh(x,0,x=>{for(let i=0;i<=16;i++){const a=i*.6,r=.15-i*.0085;x[i?'lineTo':'moveTo'](-.02+Math.cos(a)*r,-.06+Math.sin(a)*r)}},.028);for(const q of[.29,.39]){sh(x,0,x=>{x.moveTo(q-.02,-.14);x.lineTo(q,-.27)},.03);sh(x,'#fff',el(q,-.29,.035),.02)}x.restore()}
  if(id===21){const kn=t<1650,p=land?P2(.95,.5):P2(-.62,.5),hit=kn&&(t%500)<140;man(p,1.12,x=>{x.translate(hit?.07:0,0);Art.blit(x,who(18,0,kn?'ok':'wide',2));x.save();x.translate(-.52,-.06);letter(x);x.restore()},{});if(kn&&(t%500)<330)U.text(x,G.T('istoria.tuk'),X(land?1.75:.2),Y(-.42)-(t%500)*.02*u,22,{w:900,c:'#ffe07a',st:INK,sw:.28});if(!kn){const q=E.back(ez(t,2300,2500));if(q>0){x.save();x.translate(p[0],p[1]-1.0*s);x.scale(q,q);U.text(x,'?',0,0,30,{w:900,c:'#ffe07a',st:INK,sw:.28});x.restore()}}}
  if(id===41){const r=G.rng(12),hp=[];for(let row=0;row<5;row++)for(let i=0;i<9-row*2+(row?0:1);i++)hp.push([(i-(9-row*2)/2+.5)*.36+(r()-.5)*.12,.72-row*.2+(r()-.5)*.06,(r()-.5)*.9]);hp.forEach(q=>env([dx+q[0]*s,Y(q[1])],1.05,q[2]));
   x.fillStyle='rgba(255,255,255,.92)';for(const[a,b,w]of[[-1.25,.22,.2],[1.2,.24,.24]]){x.beginPath();x.ellipse(dx+a*s,Y(b),w*s,.06*s,0,0,TAU);x.fill()}
   const q=ez(t,900,1500),b=q<1?lerp(land?-1.7:-2.6,-.18,q*q):-.18,sl=ez(t,1600,2100);env([dx+(.05+sl*1.0)*s,Y(b+sl*sl*.85)],1.15,Math.sin(q*6)*.3+sl*1.2)}}
 // ти зі своїми підходиш знизу й дивишся: блазень спереду посередині, решта рівними кроками, задні в проміжках
 {const st=land?.8:.97,cx=land?(k>2?-2.85:-3.05):0,by=land?1.16:2.12,SP=[[-1,0],[1,0],[-2,0],[2,0],[-1.5,1],[1.5,1]],n=[2,2,4,6][k-1],ord=Is.who.slice(0,n).map((q,i)=>({q,x:SP[i][0],b:SP[i][1],i:i+1}));ord.sort((a,b)=>b.b-a.b);ord.push({h:1,x:0,b:-.12,i:0});
  for(const o of ord){const e=E.out(ez(t,60+o.i*90,900+o.i*90)),p=P2(lerp(cx+o.x*st-(land?2.6:5.4),cx+o.x*st,e),by-(o.b>0?.56:o.b<0?-.08:0)),hop=e<1&&jm?Math.abs(Math.sin(t*.016+o.i))*.1:0,w=id===41&&t>1500||id===31&&t>1800;if(o.h)man(p,1.15,x=>{Art.blit(x,Art.hero(jm?Math.round(Math.sin(t*.006)*1.6):0));Art.face(x,land?.9:.1,-.9,w?'wide':'',t%2900<110)},{z:hop});else man(p,1.0,x=>Art.blit(x,Art.buddy(o.q.p,o.q.c,w?'wide':'ok',0)),{z:hop})}}
 G.Field.air(x,id,t,calm());fx.draw(x);x.restore();caption(x,CH[id],t,1,0,t/CHEND,1,1)}
function brolly2(x,c,f){f();x.save();x.translate(-.3,-.12);x.rotate(-.08);(Is.id===31?balloon:brolly)(x,c);x.restore()}
// ---- ще дві картинки між горою листів і троном ----
// 51: двері прочинені, королі пропускають одне одного вперед, а равлик із черги (картинка 31) просто заповзає
// 61: коридор за дверима, свічки загоряються одна за одною, і на жодному портреті найвищого короля нема його самого
function snail(x,p,z,f=1){x.save();x.translate(p[0],p[1]);x.scale(z*f,z);sh(x,'#e8c79a',x=>{x.moveTo(-.34,.16);x.quadraticCurveTo(-.1,.04,.2,.06);x.lineTo(.26,-.14);x.quadraticCurveTo(.36,-.2,.4,-.08);x.lineTo(.36,.12);x.quadraticCurveTo(.3,.18,-.34,.16);x.closePath()},.035);sh(x,'#c8643a',el(-.02,-.06,.19),.035);sh(x,0,x=>{for(let i=0;i<=16;i++){const a=i*.6,r=.15-i*.0085;x[i?'lineTo':'moveTo'](-.02+Math.cos(a)*r,-.06+Math.sin(a)*r)}},.028);for(const q of[.29,.39]){sh(x,0,x=>{x.moveTo(q-.02,-.14);x.lineTo(q,-.27)},.03);sh(x,'#fff',el(q,-.29,.035),.02)}x.restore()}
// крісла з портретів: той самий трон, що у фіналі, дзиґлик, гойдалка, трон спиною, дзиґлик із котом
const SEAT=[
 x=>G.throneArt(x,0,-.42,.98),
 x=>{for(const q of[-.22,0,.22])sh(x,'#a3673a',poly(q*.7-.05,-.6,q*.7+.05,-.6,q*1.4+.05,0,q*1.4-.05,0),.04);sh(x,'#c98e55',el(0,-.62,.38,.12),.045)},
 x=>{sh(x,0,x=>{x.arc(0,-1.05,1.08,.95,Math.PI-.95)},.13);sh(x,0,x=>{x.arc(0,-1.05,1.08,.95,Math.PI-.95)},.06,'#c98e55');sh(x,'#a3673a',x=>rr(x,-.3,-1.2,.12,1.1,.04),.04);sh(x,'#4c9bff',x=>rr(x,-.24,-1.1,.16,.66,.05),.035);sh(x,'#a3673a',x=>rr(x,-.3,-.48,.68,.14,.04),.04);sh(x,'#a3673a',x=>rr(x,.26,-.4,.1,.36,.03),.04)},
 x=>{sh(x,'#a3673a',x=>rr(x,-.38,-1.25,.76,1.2,.2),.05);x.strokeStyle='rgba(60,30,20,.5)';x.lineWidth=.03;x.beginPath();for(const q of[-.12,.12]){x.moveTo(q,-1.2);x.lineTo(q,-.1)}x.stroke();sh(x,'#ffd23e',el(0,-1.3,.12),.04)},
 x=>{SEAT[1](x);x.save();x.translate(0,-.66);x.scale(.62,.62);if(G.Nah)G.Nah.zv(x,8);x.restore()}];
function chapter2(x){const t=Is.t,W=V.w,H=V.h,u=V.u,land=V.land,id=Is.id,L=G.Field.LOOK[id===51?2:4],jm=calm()?0:1,s=Math.min(W/4.9,H/(land?4.9:7.6),150);Art.setPx(Math.min(210,s*1.25*V.dpr));
 const gy=H*(land?.6:.64),X=q=>W/2+q*s,Y=q=>gy+q*s,P2=(a,b)=>[X(a),Y(b)],man=(p,z,f,o)=>put(x,p,s*z,f,o);x.save();x.translate(fx.sx,fx.sy);
 if(id===51){let g=x.createLinearGradient(0,0,0,gy);L.sky.forEach((c,i)=>g.addColorStop(i/2,c));x.fillStyle=g;x.fillRect(-9,-9,W+18,H+18);x.fillStyle='rgba(255,250,220,.6)';const r0=G.rng(9);for(let i=0;i<30;i++)x.fillRect(r0()*W,r0()*gy*.5,1.6,1.6);const hz=gy-.55*s;L.hill.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(-9,H);const y=hz-(1-i)*.35*s;x.lineTo(-9,y);for(let a=0;a<=6;a++)x.quadraticCurveTo(W*(a-.5)/6,y-((a+i)%3)*.12*s-4,W*a/6,y-((a+i+1)%2)*.1*s);x.lineTo(W+9,H);x.fill()});
  g=x.createLinearGradient(0,hz,0,H);g.addColorStop(0,L.a);g.addColorStop(1,L.rim);x.fillStyle=g;x.fillRect(-9,hz+.18*s,W+18,H);
  const dz=land?.92:1.3,dx=land?X(1.6):X(0),dy=Y(.12);x.save();x.translate(dx,dy);x.scale(s*dz,s*dz);x.fillStyle='rgba(20,12,40,.55)';x.globalAlpha=.55;x.beginPath();x.moveTo(-12,.02);x.lineTo(-12,-1.2);for(let i=0;i<60;i++)x.lineTo(-12+i*.4,i%2?-1.2:-1.42),x.lineTo(-12+(i+1)*.4,i%2?-1.2:-1.42);x.lineTo(12,.02);x.closePath();x.fill();x.globalAlpha=1;door(x,1,false);for(let i=0;i<2;i++)sh(x,['#b9b4d6','#a19bc4'][i],x=>rr(x,-1.12-i*.18,-.02+i*.13,2.24+i*.36,.15,.04),.045);x.restore();
  // листи, що лишились від гори
  const r=G.rng(12);for(const[a,b]of[[-1.55,.42],[-1.3,.56],[1.45,.46],[1.2,.6],[-1.05,.44],[1.75,.62]]){x.save();x.translate(dx+a*s*(land?.9:1),Y(b));x.rotate((r()-.5)*.9);x.scale(s*.95,s*.95);letter(x);x.restore()}
  // равлик повзе до темряви й заходить; хвіст зникає за порогом
  const q=ez(t,150,2350),sx=lerp(land?-1.5:-1.65,.42,q),sy=lerp(.78,.2,Math.pow(q,1.6)),k=lerp(1,.72,q),lost=ez(t,2350,2700);
  // троє королів: кожен показує іншому на двері й відступає
  const K=land?[[-.35,.66,0,1],[3.25,.66,1,-1],[4.15,.62,3,-1]].map(z=>[z[0],z[1],z[2],z[3]]):[[-1.75,.7,0,1],[1.32,.72,1,-1],[2.0,.38,3,-1]];
  K.map((z,i)=>({z,i})).sort((a,b)=>a.z[1]-b.z[1]).forEach(({z:[a,b,c,f],i})=>{const saw=t>1500+i*110,sw=Math.sin(t*.0052+i*2.1),stp=saw?0:Math.max(0,sw)*.13*jm;man(P2(a+f*stp,b),i===2&&!land?.92:1.06,x=>king(x,c,{m:saw?'wide':t%2300<120?'shut':'',lx:saw?(land?(a<1.6?.9:-.9):-Math.sign(a)*.8):sw>0?f*.9:-f*.9,ly:saw?.5:0,front:saw?0:[[f*.5,-.02+Math.sin(t*.01+i)*.03*jm,f*.2,f]]}),{z:saw?bump(t,1500+i*110,260)*.16:stp*.3})});
  if(lost<1){x.save();x.globalAlpha=1-lost;x.beginPath();x.rect(-9,-9,W+18,H+18);x.clip();snail(x,[dx+sx*s,Y(sy)],s*k*.95);x.restore()}
  if(t>2300&&jm)for(let i=0;i<2;i++){/* двоє вічок із темряви */const e=ez(t,2550,2750);if(e>0){x.fillStyle='#fff';x.beginPath();x.arc(dx+(.36+i*.13)*s,Y(-.12),s*.045*e,0,TAU);x.fill();x.fillStyle=INK;x.beginPath();x.arc(dx+(.36+i*.13)*s,Y(-.12),s*.02*e,0,TAU);x.fill()}}
 }else{ // коридор
  const wy=Y(.35);let g=x.createLinearGradient(0,0,0,wy);g.addColorStop(0,'#1d1438');g.addColorStop(1,'#43336f');x.fillStyle=g;x.fillRect(-9,-9,W+18,H+18);x.fillStyle='rgba(255,255,255,.035)';const bw=.8*s,bh=.4*s;for(let j=0;j*bh<wy+bh;j++)for(let i=-1;i*bw<W+bw;i++)if((i*7+j*5)%3===0){x.beginPath();rr(x,i*bw+(j%2)*bw/2+2,wy-(j+1)*bh+2,bw-4,bh-4,4);x.fill()}
  x.fillStyle='#2a1d4c';x.fillRect(-9,wy-.16*s,W+18,.16*s);g=x.createLinearGradient(0,wy,0,H);g.addColorStop(0,'#6d5794');g.addColorStop(1,'#3b2c62');x.fillStyle=g;x.fillRect(-9,wy,W+18,H);
  // доріжка
  {const a=land?.55:.42;x.fillStyle='#a3195a';x.fillRect(-9,Y(.35+a),W+18,(land?.95:1.0)*s);x.fillStyle='#ffd23e';for(const q of[.06,land?.84:.89])x.fillRect(-9,Y(.35+a+q),W+18,.045*s)}
  const top=land?-2.05:-2.75,PT=land?[[-2.9,-1.1,1.2,0],[-1.15,-1.1,1.2,2],[.6,-1.1,1.2,3],[2.35,-1.1,1.2,1],[4.1,-1.1,1.2,4]].map(z=>[z[0]-.6,z[1],z[2],z[3]]):[[-1.55,-1.05,1.2,0],[0,-1.05,1.2,2],[1.55,-1.05,1.2,4]];
  PT.forEach(([a,b,w,j],i)=>{const on=ez(t,300+i*(land?330:560),520+i*(land?330:560)),pw=w*s,ph=w*1.36*s,cx=X(a),cy=Y(b)-ph*.12;
   {const R=1.25*s,gg=x.createRadialGradient(cx,cy,4,cx,cy,R*1.25);gg.addColorStop(0,'rgba(255,196,96,'+.5*on+')');gg.addColorStop(1,'rgba(255,196,96,0)');x.fillStyle=gg;x.fillRect(cx-R*1.4,cy-R*1.4,R*2.8,R*2.8)}
   if(G.Nah)G.Nah.frame(x,cx-pw/2,cy-ph/2,pw,ph,7*u,true);x.save();x.beginPath();x.rect(cx-pw/2,cy-ph/2,pw,ph);x.clip();const c=['#3f8f8a','#7a5fc0','#b3557f','#4f7fc4','#5b9a57'][j];x.fillStyle=c;x.fillRect(cx-pw/2,cy-ph/2,pw,ph);x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.ellipse(cx,cy-ph*.08,pw*.42,ph*.4,0,0,TAU);x.fill();x.fillStyle='rgba(20,12,40,.28)';x.fillRect(cx-pw/2,cy+ph*.28,pw,ph*.3);x.save();x.translate(cx,cy+ph*.36);x.scale(s*.72,s*.72);x.lineJoin=x.lineCap='round';SEAT[j](x);x.restore();x.fillStyle='rgba(18,10,34,'+.72*(1-on)+')';x.fillRect(cx-pw/2,cy-ph/2,pw,ph);x.restore();
   // свічка під рамою
   const fy=cy+ph/2+.42*s;x.save();x.translate(cx,fy);x.scale(s,s);sh(x,'#fff3dc',x=>rr(x,-.055,-.2,.11,.24,.03),.035);sh(x,'#ffd23e',x=>rr(x,-.14,.03,.28,.07,.03),.035);if(on>0){const f=1+Math.sin(t*.017+i*2)*.1*jm;x.scale(on,on*f);sh(x,'#ff9a35',x=>{x.moveTo(0,-.48);x.quadraticCurveTo(.12,-.3,0,-.2);x.quadraticCurveTo(-.12,-.3,0,-.48);x.closePath()},.03)}x.restore()});
  snail(x,P2(lerp(land?.4:.3,land?1.4:1.55,t/CHEND),land?.78:.72),s*.8)}
 {const st=land?.8:.97,cx=land?-2.85:0,by=land?1.16:2.12,SP=[[-1,0],[1,0],[-2,0],[2,0],[-1.5,1],[1.5,1]],ord=Is.who.slice(0,6).map((q,i)=>({q,x:SP[i][0],b:SP[i][1],i:i+1}));ord.sort((a,b)=>b.b-a.b);ord.push({h:1,x:0,b:-.12,i:0});
  for(const o of ord){const e=E.out(ez(t,60+o.i*90,900+o.i*90)),p=P2(lerp(cx+o.x*st-(land?2.6:5.4),cx+o.x*st,e),by-(o.b>0?.56:o.b<0?-.08:0)),hop=e<1&&jm?Math.abs(Math.sin(t*.016+o.i))*.1:0,w=id===51?t>2350:t>1500;if(o.h)man(p,1.15,x=>{Art.blit(x,Art.hero(jm?Math.round(Math.sin(t*.006)*1.6):0));Art.face(x,land?.9:.1,-.9,w?'wide':'',t%2900<110)},{z:hop});else man(p,1.0,x=>Art.blit(x,Art.buddy(o.q.p,o.q.c,w?'wide':'ok',0)),{z:hop})}}
 if(id===51)G.Field.air(x,G.Ch.picAt(51),t,calm());fx.draw(x);x.restore();caption(x,CH[id],t,1,0,t/CHEND,1,1)}
Is.draw=function(x){if(Is.mode==='intro')intro(x);else if(Is.id>41)chapter2(x);else chapter(x)};
Is.times={S2,S3,END,HIT1,LIFT,THROW,SWAP,HIT2,LAUGH,BACK,HIT3,GLARE,POINT,HELM,HIDE,RUN,SET,CHEND};
G.Istoria=Is})(globalThis.PID=globalThis.PID||{});
/* etap4 */

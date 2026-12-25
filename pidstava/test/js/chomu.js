// Чому саме так: кожен постріл розказано словами. Хто стріляє, у кого й чому саме він.
// Чотири місця: поки тримаєш лицаря, під час самих пострілів, «Як так вийшло?» після ходу і навчання (js/uroky.js).
// Слова рахує tell() лише з подій рушія, нічого не вгадує. Вимикається в налаштуваннях: S.d.set.poj.
(function(G){
'use strict';
const{V,E,A,R,U,P,S,Art,fx,clamp,Scr}=G,T=G.clock,C=G.ui,TAU=Math.PI*2,INK=Art.INK,rr=Art.rr,Sc=G.School;
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),calm=()=>!!S.d.set.calm,cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const Ch={re:null,cur:null,off:false,hov:-1};

// ---- слова ----
const hto=u=>G.T.hto(u);
// Один хід словами. L рівень, s0 стан до ходу, ev події рушія. Повертає {x,O,to,U,steps,end} або null, коли стріляти не мали (фокус друга, обмін).
// Крок: k чому; a хто; ref звідки міряємо; goal у кого цілить; v у кого влучив; at стіна; near хто ближче, та не стріляє; s чому саме він; s2 що сталось; tag коротко; i0,i1 номери подій; st поле перед пострілом
const joinSay=(e,un)=>e.quiet?G.T('chomu.nikhto-ne-bachyt-kydaie'):e.king?G.T('chomu.korolia-nema-i-reshta'):e.dawn?G.T('chomu.svitaie-khto-vstoiav-perekhodyt'):e.gate?G.T('chomu.khto-stoit-poruch-ide'):e.walk?G.T('chomu.druh-diishov-do-kraiu'):e.ids.length===1&&un(e.ids[0]).k!=='M'?G.T('chomu.perekhodyt',{v:hto(un(e.ids[0]))}):G.T('chomu.khto-lyshyvsia-odyn-svoho');
function tell(L,s0,ev){if(!ev||!ev.length||ev[0].t!=='swap')return null;const W=R.who(L,s0),x=ev[0].x,O=ev[0].to,s={live:s0.live.slice(),sh:s0.sh.slice(),zz:s0.zz.slice(),hp:s0.hp.slice(),pos:s0.pos.slice(),hero:ev[0].from};s.pos[x]=O;
 const snap=()=>({live:s.live.slice(),sh:s.sh.slice(),zz:s.zz.slice(),hp:s.hp.slice()}),steps=[],end=[],un=i=>W[i],M={x,O,to:ev[0].from,U:W,pos:s.pos,steps,end};
 let why=null,cur=null,boomV=-1,wh=-1;const fin=(i,t)=>end.push({k:'end',s:t,i0:i,st:snap(),e:ev[i]});
 const mates=(c,no)=>W.map((_,i)=>i).filter(i=>s.live[i]&&i!==no&&W[i].c===c&&(R.archer(W[i])||W[i].k==='K'));
 const first=(a,i)=>{const d0=D(s.pos[a],O),q={k:'first',a,ref:O,refI:-1,goal:x,i0:i,tag:G.T('chomu.naiblyzhchyi-2')};
  if(wh>=0){q.k='whistle';q.s=G.T('chomu.pershyi-striliaie-ty-iomu',{a:G.T.hto(un(a))});q.tag=G.T('chomu.pochuv-svystok');return q}
  // хто стоїть ближче, та вистрілити не може
  const nr=W.map((_,j)=>j).filter(j=>j!==x&&j!==a&&s.live[j]&&(R.archer(W[j])||W[j].k==='K')&&D(s.pos[j],O)<d0-1e-9).sort((m,n)=>D(s.pos[m],O)-D(s.pos[n],O))[0];
  if(nr!==undefined){const u=un(nr),b=s.zz[nr]||u.k==='K'?null:R.block(L,s,s.pos[nr],O,[nr,x]);q.near={i:nr,w:b&&!!b.w,by:b&&(b.w?G.wallHit(s.pos[nr],O,b.w):s.pos[b.i])};const say=s.zz[nr]?'spyt':u.k==='K'?'korol':b.w?'stina':hto(un(b.i)).nom===hto(u).nom?'takyi':'khto';
   q.k='clear';q.s=G.T('chomu.blyzhche.'+say,{a:hto(un(a)),u:hto(u),o:hto(un(a))===hto(u)?1:0,b:b&&!b.w?hto(un(b.i)):null});q.tag=G.T('chomu.naiblyzhchyi-khto-bachyt')}
  else{const j=W.findIndex((_,j)=>j!==x&&j!==a&&s.live[j]&&R.archer(W[j])&&!s.zz[j]&&Math.abs(D(s.pos[j],O)-d0)<1e-9&&!R.block(L,s,s.pos[j],O,[j,x])),tie=j>=0;
   q.s=tie?'':G.T('chomu.naiblyzhchyi',{a:hto(un(a))});if(tie){q.k='tie';q.tie=s.pos[j][1]===s.pos[a][1]?2:1;q.eq=j}}return q};
 const rev=(e,i)=>{const v=un(e.v),n=hto(un(e.i)),q={k:'rev',a:e.i,ref:s.pos[e.v],refI:e.v,i0:i,tag:G.T('chomu.za',{v:G.T.hto(v)})},only=mates(v.c,-1).filter(j=>!s.zz[j]).length===1,d1=D(s.pos[e.i],q.ref),tj=mates(v.c,-1).find(j=>j!==e.i&&!s.zz[j]&&Math.abs(D(s.pos[j],q.ref)-d1)<1e-9);
  if(e.t==='heart'){q.only=1;q.k='love';q.s=G.T('chomu.za-mstyt-vony-zakokhani',{v:G.T.hto(v),n:n});q.tag=G.T('chomu.za-kokhannia');return q}
  const near=mates(v.c,-1).find(j=>s.zz[j]&&D(s.pos[j],q.ref)<D(s.pos[e.i],q.ref)-1e-9);
  if(boomV===e.v)q.s=G.T('chomu.bochka-pomsta',{v:hto(v),n,o:n===hto(v)?1:0});
  else if(tj!==undefined){q.s='';q.to=hto(v);q.tie=s.pos[tj][1]===s.pos[e.i][1]?2:1;q.eq=tj}
  else if(only&&near===undefined)q.only=q.fs=1,q.s=G.T(n===G.T.kol(v.c)?'chomu.ostannii':'chomu.iedynyi',{v:hto(v),n});
  else if(near!==undefined)q.s=G.T('chomu.za-mstyt-naiblyzhchyi-iz',{v:G.T.hto(v),n:n});
  else{q.fs=!steps.some(z=>z.k==='rev');q.s=G.T('chomu.pomsta',{v:hto(v),n})}if(q.fs){const z=G.T('chomu.v-koho');if((q.s+z).length>73)q.late=z;else q.s+=' '+z}return q};
 for(let i=0;i<ev.length;i++){const e=ev[i];
  if(e.t==='whistle')wh=e.i;
  else if(e.t==='angry'||e.t==='heart')why=rev(e,i);
  else if(e.t==='shot'){const u=un(e.a);if(!why)why=steps.length?{k:'back',a:e.a,ref:null,refI:-1,i0:i,s:u.k==='K'&&cur&&cur.kingUp?G.T('chomu.korol-ustoiav-i-sam'):G.T('chomu.shchyt-uriatuvav-i-odrazu',{u:G.T.hto(u)}),tag:G.T('chomu.u-vidpovid')}:first(e.a,i);
   cur=why;why=null;cur.i1=i;cur.st=snap();cur.v=e.wall?-1:e.v;cur.at=e.wall?e.at:null;cur.bolt=e.bolt;cur.goal=cur.goal!==undefined?cur.goal:e.meant!==undefined?e.meant:steps.length?steps[steps.length-1].a:x;steps.push(cur);
   const g=un(cur.goal);if(e.wall)cur.s2=G.T('chomu.tsilyt-u-ale-na',{g:G.T.hto(g)});
   else if(e.v!==cur.goal){const v=un(e.v);cur.s2=v.k==='B'?G.T('chomu.na-dorozi-bochka-vona'):G.T('chomu.na-dorozi',{g:hto(g),v:hto(v),o:hto(g)===hto(v)?1:0});cur.stray=1;cur.sb=G.T(v.k==='H'?'chomu.na-dorozi-vershnyk':'chomu.na-dorozi-khto',{g:hto(g),v:hto(v),o:hto(g)===hto(v)?1:0})+' '}
   if(e.through&&e.through.length)cur.s2=G.T('chomu.arbalet-probyvaie-vsikh-na',{a:cur.sb||''})}
  else if(e.t==='own'){const u=un(e.i);steps.push({k:'own',a:e.i,ref:O,refI:-1,goal:e.i,v:e.i,own:1,i0:i,i1:i,st:snap(),s:G.T('chomu.tvoho-staroho-mistsia-bilshe'),s2:G.T('chomu.sam-u-sebe',{v:hto(u)}),tag:G.T('chomu.sam-u-sebe-2')});cur=steps[0]}
  else if(e.t==='nobody')fin(i,G.T('chomu.tvoho-staroho-mistsia-nikhto'));
  else if(e.t==='fall'){s.live[e.i]=false;s.sh[e.i]=false;if(cur&&cur.boom&&un(e.i).k==='K')cur.kb=2;if(cur&&e.i===cur.v&&un(e.i).k==='K')cur.s2=(cur.sb||'')+(cur.sb?G.T('chomu.vin-padaie'):G.T('chomu.korol-padaie'));if(un(e.i).k==='F')fin(i,G.T('chomu.vluchyly-v-druha-riven'))}
  else if(e.t==='king'){s.hp[e.i]=e.hp;if(cur&&cur.boom)cur.kb=1;if(cur&&e.i===cur.v){cur.kingUp=1;cur.s2=(cur.sb||'')+(cur.sb?G.T('chomu.korona-zletila-ta-vin'):G.T('chomu.korona-zletila-ale-korol'))}}
  else if(e.t==='clang'){s.sh[e.i]=false;if(cur)cur.s2=cur.own?G.T('chomu.striliaie-sam-u-sebe'):G.T('chomu.strila-zbyvaie-lyshe-shchyt',{a:cur.sb||''})}
  else if(e.t==='boom'){s.live[e.i]=false;let b=-1;for(const j of e.hit)if(!'BFKM'.includes(un(j).k||'-')&&(b<0||D(s.pos[j],s.pos[cur.v])<D(s.pos[b],s.pos[cur.v])))b=j;cur.boom=(cur.boom||[]).concat(e.i);const n=ev.slice(i).find(z=>z.t==='angry'||z.t==='heart');boomV=n?n.v:-1;if(!cur.stray)cur.s2=G.T('chomu.bochka-vybukhaie-i-padaiut')}
  else if(e.t==='horse'){if(e.hit.length)cur.s2=cur.sb?G.T('chomu.na-dorozi-vershnyk-vin'):G.T('chomu.vershnyk-padaie-a-kin')}
  else if(e.t==='wake')s.zz[e.i]=false;
  else if(e.t==='sorry')fin(i,un(cur.v).k==='B'?G.T('chomu.naiblyzhche-do-bochky-buv'):G.T('chomu.vluchaie-u-svoho-za',{a:G.T.hto(un(e.a))}));
  else if(e.t==='shame')fin(i,G.T('chomu.vluchyly-v-chentsia-usim'));
  else if(e.t==='calm'){const v=un(cur.v);fin(i,W.some((u,j)=>s.live[j]&&s.zz[j]&&u.c===e.c)?G.T('chomu.reshta-ioho-koloru-spyt'):e.c>=0?G.T('chomu.nema-komu',{c:G.T.kol(e.c)}):G.T('chomu.mstyty-nikomu-use-stykhaie'))}
  else if(e.t==='join'){if(!end.length&&cur&&cur.boom&&!s.live[cur.a])fin(i,G.T('chomu.vybukh-zvalyv-i-samoho'));
   fin(i,joinSay(e,un));end[end.length-1].join=e.ids;e.ids.forEach(j=>s.live[j]=false)}}
 if(!end.length&&cur&&cur.boom&&!s.live[cur.a])fin(ev.length-1,G.T('chomu.vybukh-zvalyv-i-samoho-2'));
 else if(!end.length&&cur&&cur.kb)cur.s2=cur.kb===2?G.T('chomu.vybukh-bochky-valyt-korolia'):G.T('chomu.vybukh-bochky-zbyvaie-koronu');
 else if(!end.length&&cur&&cur.boom)cur.s2=cur.sb?G.T('chomu.na-dorozi-bochka-vona-2'):G.T('chomu.bochka-vybukhaie-ta-poruch');
 for(const q of steps)if(q.late&&!q.s2)q.s2=q.late;
 M.fin=snap();const gd=L.goal;if(gd&&gd.k==='dawn'&&s0.taps+1<gd.n&&ev.some(e=>e.t==='lose')&&!ev.some(e=>e.t==='lose'&&e.friend)){const st=end.length?end[end.length-1].st:M.fin;end.splice(0,end.length,{k:'end',s:G.T('tsil.nema-z-kym',{k:gd.n-s0.taps-1}),i0:ev.length-1,st,e:{t:'lose'}})}return M}
Ch.tell=tell;
// нічия: вищий на полі, тоді лівіший; боком поле лежить на боці
const side=q=>V.land?q.tie===1?G.T('chomu.livishe'):G.T('chomu.nyzhche'):q.tie===1?G.T('chomu.vyshche'):G.T('chomu.livishe'),tieFix=q=>q.tie?G.T('chomu.nichyia',{m:q.k==='rev',s:side(q),r:q.tie===1?q.refI<0?G.T('chomu.do-mistsia'):G.T('chomu.do-koho',{v:q.to}):V.land?G.T('chomu.odyn-nad-odnym'):G.T('chomu.na-odnii-vysoti')}):q.s;Ch.words=tieFix;
// бирка стрільця; коли двоє однаково близько, вона каже, чим він кращий
const tagOf=q=>q.tie?G.T('chomu.stoit',{side:side(q)}):q.tag;

// ---- збереження: скільки разів що пояснили. Що частіше бачив, то коротша пауза ----
const load=S.load;S.load=function(){load();let q=null;try{q=JSON.parse(localStorage.getItem('pidstava-1'))}catch(e){}const p=q&&q.poj,n={};if(p&&p.n&&typeof p.n==='object')for(const k in p.n)if(Number.isInteger(p.n[k]))n[k]=clamp(p.n[k],0,999);S.d.poj={n,c:p&&Number.isInteger(p.c)?p.c:0};S.d.set.poj=q&&q.set&&'poj'in q.set?(q.set.poj?1:0):1;return S.d};
const wipe=S.wipe;S.wipe=function(){wipe();S.d.poj={n:{},c:0};S.save()};
const my=()=>S.d.poj||(S.d.poj={n:{},c:0});
// чи пояснюємо зараз. Вимкнув гравець, то вимкнено; виняток лише той, про який гра сама сказала: перший рівень із новою фігурою
const on=Ch.on=()=>!Ch.off&&(!Sc.on||(Sc.alt||Sc.cur||{}).want==='free')&&!!(S.d.set.poj!==0||S.d.seen.pojn&&P.L&&P.L.intro);
Ch.flip=()=>{const t=S.d.set;t.poj=t.poj===0?1:0;delete S.d.seen.pojn;S.d.seen.pojq=1;S.save();A.vib(12)};

// ---- поки тримаєш: ланцюг іде по кроках ----
const read=(s,f=1)=>clamp(500+s.length*26,900,2300)*f;
let hk=null,hm=null,hl=null;
function plan(){if(hk!==P.prev){hk=P.prev;hm=P.prev?tell(P.level(),P.st,P.prev):null;hl=null;if(hm){const full=Sc.on||P.id<=G.Ch.full,max=full?99:3;let t=160;hl=[];const st=hm.steps.slice(0,max);st.forEach((q,i)=>{const f=i<2?1:.7,a=read(q.s,f),b=q.s2?read(q.s2,f):0;hl.push({q,i,t0:t,t2:q.s2?t+a:1e9,t1:t+a+b});t+=a+b});
  if(hm.steps.length>max)hl.push({q:{k:'more',s:G.T('chomu.dali-bude-shche-ta')},i:-1,t0:t,t2:1e9,t1:1e9});else hm.end.forEach((q,j)=>{const a=read(q.s);hl.push({q,i:-1,t0:t,t2:1e9,t1:j===hm.end.length-1?1e9:t+a});t+=a})}}return hl}
const stepping=()=>P.sel>=0&&P.prev&&on()&&plan();
// гачки draw.js: коли летить i-та стрілка, скільки їх уже видно, як яскраво
// перші 8 ходів ланцюг іде по кроку, далі його видно весь одразу, а слова й підсвітка йдуть по кроках
const quick=Ch.quick=()=>!Sc.on&&my().c>=8;
Ch.at=(i,d)=>{const l=stepping();if(!l||quick())return d;const z=l.find(z=>z.i===i);if(z)return z.t0+Math.min(450,(z.t1-z.t0)*.35);const e=l.filter(z=>z.i>=0).pop();return e?e.t1:d};
Ch.cut=n=>{const l=stepping();if(!l||quick())return n;let k=0;for(const z of l)if(z.i>=0&&P.held>=z.t0)k=z.i+1;return Math.min(n,Math.max(1,k))};
const now=()=>{const l=stepping();if(!l)return null;let r=null;for(const z of l)if(P.held>=z.t0)r=z;return r};
Ch.now=()=>now();Ch.pale=(i,d)=>{const z=now();return!z||quick()&&P.held<1700?d:z.i<0||z.i===i?1:.35};

// ---- малюнок: коло від місця, з якого міряємо, до стрільця ----
const X=p=>V.X(p[0],p[1]),Y=p=>V.Y(p[0],p[1]);
// мішень така сама, як у перегляді (draw.js, why)
function spotMark(x,p,a){const c=V.c;x.save();x.globalAlpha*=a;for(const[r,col]of[[.56,INK],[.52,'#ff4f6d'],[.38,'#fff3dc'],[.24,'#ff4f6d']]){x.fillStyle=col;x.beginPath();x.ellipse(X(p),Y(p)+c*.3,c*r,c*r*.42,0,0,TAU);x.fill()}x.restore()}
function circle(x,q,k,M,bare){if(!q.ref||q.own)return;const c=V.c,lw=Math.max(1,c/62),a=X(q.ref),b=Y(q.ref)-c*.05,far=M.pos[q.a],r=q.only||q.k==='whistle'?c*.62:Math.max(c*.5,Math.hypot(X(far)-a,Y(far)-c*.05-b)),e=E.out(clamp(k,0,1)),col=q.refI>=0?Art.H(M.U[q.refI].c).l:'#fff3c4';x.save();x.beginPath();rr(x,V.ox,V.oy,V.fw,V.fh,c*.25);x.clip();
 x.save();x.beginPath();rr(x,V.ox,V.oy,V.fw,V.fh,c*.25);x.clip();x.globalAlpha=.13;x.fillStyle=col;x.beginPath();x.arc(a,b,r*e,0,TAU);x.fill();x.restore();x.globalAlpha=.95;x.strokeStyle='rgba(30,18,46,.8)';x.lineWidth=5.5*lw;x.beginPath();x.arc(a,b,r*e,0,TAU);x.stroke();x.strokeStyle=col;x.lineWidth=3*lw;x.setLineDash([9*lw,7*lw]);x.lineDashOffset=calm()?0:-C.now*.012;x.stroke();x.setLineDash([]);
 if(bare){x.restore();return}if(q.refI<0)spotMark(x,q.ref,1);
 // хто ближче, та не може: сіра лінія до перешкоди й хрестик на ній
 if(q.near&&k>.6){const n=M.pos[q.near.i],by=q.near.by;x.globalAlpha=clamp((k-.6)/.4,0,1);const s=c*.15,cross=(p,d)=>{x.save();x.translate(X(p),Y(p)+d);for(const[z,w]of[[INK,9],['#cfc6dc',4.5]]){x.strokeStyle=z;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(-s,-s);x.lineTo(s,s);x.moveTo(s,-s);x.lineTo(-s,s);x.stroke()}x.restore()};
  if(by){const m=.5*c/Math.max(1,Math.hypot(X(by)-X(n),Y(by)-Y(n)));for(const[z,w]of[['rgba(30,18,46,.8)',5],['#d5cde6',2.5]]){x.strokeStyle=z;x.lineWidth=w;x.setLineDash([5,6]);x.beginPath();x.moveTo(X(n)+(X(by)-X(n))*m,Y(n)+(Y(by)-Y(n))*m);x.lineTo(X(by),Y(by));x.stroke()}x.setLineDash([]);Ch.cross=()=>cross(by,q.near.w?0:c*.22)}else Ch.cross=()=>cross(n,c*.22)}
 x.restore()}
// Єдине місце, де шукаємо, куди стати напису. C пробує [x,y,штраф], B зайняте [x0,y0,x1,y1], box межі. Віддає [x,y,скільки закрив]
Ch.free=function(w,h,C0,B,box,own){let best=null,m=1e12;const k=V.c*V.c;for(const q of C0){const a=clamp(q[0],box[0]+w/2,box[2]-w/2),b=clamp(q[1],box[1]+h/2,box[3]-h/2);let hard=0,soft=0;for(const z of B){const v=Math.max(0,Math.min(a+w/2,z[2])-Math.max(a-w/2,z[0]))*Math.max(0,Math.min(b+h/2,z[3])-Math.max(b-h/2,z[1]));if(z[5])soft=Math.max(soft,v*z[5]);else hard+=v*(z[4]||1)}let far=0;
  // own: [чий напис, решта]. Напис має стояти ближче до свого, ніж до будь-кого іншого
  if(own){const D=p=>Math.hypot(Math.max(0,Math.abs(a-p[0])-w/2-V.c*.3),Math.max(0,Math.abs(b-p[1]+V.c*.08)-V.c*.5-h*.3))/V.c,me=D(own[0]);let o=9;for(const p of own[1])o=Math.min(o,D(p));far=me*k*.5+(me>.2&&o<me+.05?k*(.9+me-o):0);if(me>.85&&o<me+.05)hard+=w*h}
  const n=(hard>w*h*.1?1e6:0)+far+soft+(q[2]||0)*k*.25+(Math.abs(a-q[0])+Math.abs(b-q[1]))*V.c*.03+hard*3;if(n<m){m=n;best=[a,b,hard]}}return best};
const area=()=>{const c=V.c;return[V.land?V.ox-c*.3:4,V.oy-c*.38,V.land?Math.min(V.ox+V.fw+c*.3,V.px-7):V.w-4,V.oy+V.fh+c*.1]};
// рука, що тримає лицаря: від пальця до правого нижнього кута. Під нею напис можна поставити лише тоді, коли більше нікуди
const palm=(a,b)=>{if(G.mouse)return[];const c=V.c,dx=(S.d.set.liva?0:V.w)-a,dy=V.h-b,l=Math.hypot(dx,dy)||1,R=[];for(let d=0;d<=l;d+=c*.3){const r=Math.min(c*1.15,c*.5+d*.22,54*V.u);R.push([a+dx*d/l-r,b+dy*d/l-r,a+dx*d/l+r,b+dy*d/l+r,0,1.6])}return R};Ch.palm=palm;
// Коротка бирка біля бійця. Стає туди, де не закриває ні голів, ні чисел, ні імен, ні інших бирок; нема такого місця, то й бирки нема
function label(x,p,s,o={}){if(!s)return;const c=V.c,u=V.u,f=Math.max(12.5,13.5*u);x.font=G.font(f,800);const w=x.measureText(s).width+f*1.1,h=f*1.65,a=X(p),b=Y(p),key=[s,a|0,b|0,o.key||''].join();
 if(!o.at||o.at.key!==key){const C0=[];for(const[dx,dy,k]of[[0,-1,0],[1,-.5,.1],[-1,-.5,.1],[0,1,.15],[1,.4,.2],[-1,.4,.2],[.6,-1.2,.2],[-.6,-1.2,.2],[.6,1.2,.3],[-.6,1.2,.3],[0,-1.6,.5],[0,1.6,.5],[.8,-1.6,.6],[-.8,-1.6,.6],[.8,1.6,.6],[-.8,1.6,.6],[1,-1.2,.45],[-1,-1.2,.45],[1,1.2,.5],[-1,1.2,.5],[1.35,-.5,.6],[-1.35,-.5,.6],[1.35,.4,.65],[-1.35,.4,.65],[.3,-1.25,.4],[-.3,-1.25,.4],[.3,1.25,.45],[-.3,1.25,.45]]){const e=Math.max(0,Math.abs(dy)-1.2)*h*3;C0.push([a+dx*(w/2+c*.5),(dy<0?b-c*.8-h/2+(Math.abs(dy)<1?c*.55:Math.abs(dy)>1?-c*.12:0)-e:b+c*.46+h/2+(dy<1?-c*.3:dy>1?c*.12:0)+e),k])}
  const best=Ch.free(w,h,C0,o.busy||[],area(),o.oth&&[[a,b],o.oth]);o.at={key,x:best[0],y:best[1],hide:best[2]>w*h*.1,box:[best[0]-w/2-6,best[1]-h/2-6,best[0]+w/2+6,best[1]+h/2+6,40]}}
 const q=o.at;Ch.seen&&Ch.seen.push({s,...q});if(q.hide)return q;x.save();x.globalAlpha*=o.a===undefined?1:o.a;x.fillStyle=o.c||'#fff8ea';x.strokeStyle=INK;x.lineWidth=2.6;x.lineJoin='round';
 // хвостик до того, про кого мова
 const tx=a,ty=b-c*.1,ex=clamp(tx,q.x-w/2+h*.5,q.x+w/2-h*.5),ey=q.y,dx=tx-ex,dy=ty-ey,dl=Math.hypot(dx,dy)||1,out=Math.abs(dy)>h/2?h/2/Math.abs(dy)*dl:Math.max(0,h*.5),len=Math.min(c*.34,dl-out-c*.34),tail=len>4&&(Math.abs(dy)>h*.6||Math.abs(tx-q.x)>w/2)&&!(o.busy||[]).some(z=>z[4]===40&&ex+dx/dl*(out+len)>z[0]&&ex+dx/dl*(out+len)<z[2]&&ey+dy/dl*(out+len)>z[1]&&ey+dy/dl*(out+len)<z[3]),pill=()=>{x.beginPath();rr(x,q.x-w/2,q.y-h/2,w,h,h*.42)},tri=()=>{const nx=-dy/dl*h*.26,ny=dx/dl*h*.26,p=out+len;x.beginPath();x.moveTo(ex+nx,ey+ny);x.lineTo(ex+dx/dl*p,ey+dy/dl*p);x.lineTo(ex-nx,ey-ny);x.closePath()};
 if(tail){tri();x.stroke()}pill();x.stroke();if(tail){tri();x.fill()}pill();x.fill();x.fillStyle=o.t||INK;x.textAlign='center';x.textBaseline='middle';x.fillText(s,q.x,q.y+f*.06);x.restore();return q}
// усі бирки кроку разом: спершу стрілець, тоді той, хто так само близько, тоді старе місце. Кожна наступна обходить попередні
function labels(x,M,q,o,B){const live=q.st?q.st.live:[],go=(k,p,s,c,me)=>{const z=o[k]=o[k]||{c};z.busy=B;z.oth=z.oth||M.pos.filter((_,i)=>i!==me&&live[i]).map(p=>[X(p),Y(p)]);const r=label(x,p,s,z);if(r&&!r.hide)B=B.concat([r.box])};go('l1',M.pos[q.a],tagOf(q),0,q.a);if(q.eq!==undefined)go('l3',M.pos[q.eq],G.T('chomu.tak-samo-blyzko'),'#e3dcf2',q.eq);if(q.refI<0&&q.ref&&q.k!=='whistle')go('l2',q.ref,G.T('chomu.tvoie-stare-mistse'),'#ffe07a',M.x)}
// чого не можна закривати: голови й луки живих, блазень, числа біля стріл
function busy(M,live,heroAt,nums){const c=V.c,B=[];for(const u of P.u)if(u.name&&u.st==='up'){const w=G.T.nm(u.name).length*4.6*V.u+4;B.push([V.X(u.x,u.y)-w,V.Y(u.x,u.y)+c*.5-9*V.u,V.X(u.x,u.y)+w,V.Y(u.x,u.y)+c*.5+9*V.u,20])}M.pos.forEach((p,i)=>{if(live[i])B.push([X(p)-c*.36,Y(p)-c*.8,X(p)+c*.36,Y(p)+c*.34],[X(p)-c*.27,Y(p)-c*.5,X(p)+c*.27,Y(p)+c*.05,6])});for(const w of P.walls)B.push([V.X(w.x,w.y)-c*.3,V.Y(w.x,w.y)-c*.3,V.X(w.x,w.y)+c*.3,V.Y(w.x,w.y)+c*.3]);if(heroAt)B.push([X(heroAt)-c*.4,Y(heroAt)-c*.8,X(heroAt)+c*.4,Y(heroAt)+c*.35,6]);for(const n of nums||[])if(n)B.push([n[0]-c*.24,n[1]-c*.24,n[0]+c*.24,n[1]+c*.24]);return B}
// смужка зі словами. Стоїть над полем, а боком у правому стовпчику, тож палець і рука її не закривають
function box(){const u=V.u,ch=V.chips*.86;if(!V.land){const b1=V.chipY-ch/2-5*u,t1=V.headY+15*u;Ch.hides=b1-t1<54*u;if(!Ch.hides)return[V.px+2,t1,V.pw-4,b1-t1];const e=G.Menu&&G.Menu.edge,l=e?e():V.px+50*u,t=V.sa.t+5*u;return[l,t,V.px+V.pw-(e?2:0)-l,b1-t]}const g=Scr.gap;Ch.hides=!(g&&g[1]-g[0]>120*u);if(!Ch.hides)return[V.px,g[0]+4,V.pw,g[1]-g[0]-8,1];const t=V.sa.t+6;return[V.px,t,V.pw,Math.max(70*u,(Scr.rects&&Scr.rects.chips?Scr.rects.chips[1]:V.chipY)-6-t)]}
function strip(x,s,o={}){const u=V.u,b=o.box||box(),pad=(V.land?8:11)*u;let f=o.f||(V.land?V.h>=560?17:15:16);const min=V.land?11.5:12;let h;for(;;){h=U.wrap(x,s,0,0,f,b[2]-2*pad,{dry:1,w:700});if(h+8*u<=b[3]||f<=min)break;f-=.5}
 const H=Math.min(Math.max(h+9*u,o.min||0),Math.max(b[3],h+6*u)),y=b[4]?b[1]:Math.max(b[1]-2*u,b[1]+(b[3]-H)/2);x.save();x.globalAlpha*=o.a===undefined?1:o.a;x.fillStyle='#fff3dc';x.strokeStyle=INK;x.lineWidth=3;x.beginPath();rr(x,b[0],y,b[2],H,14*u);x.stroke();x.fill();U.wrap(x,s,b[0]+b[2]/2,y+H/2,f,b[2]-2*pad,{c:INK,w:700,mid:1});x.restore();Ch.box=[b[0],y,b[2],H,f*u]}
Ch.label=label;Ch.labels=labels;Ch.seen=null;
// «Притисни й тримай» біля руки: там, де нікого нема (learn.js)
Ch.holdWord=function(x,px,py){const c=V.c,s=G.T('chomu.prytysny-i-trymai');x.font=G.font(20*V.u,800);const w=x.measureText(s).width+10,h=26*V.u,B=[[px-c*.2,py-c*.1,px+c*.75,py+c*1.1]];for(const u of P.u.concat(P.hero))if(u.st!=='gone')B.push([V.X(u.x,u.y)-c*.4,V.Y(u.x,u.y)-c*.85,V.X(u.x,u.y)+c*.4,V.Y(u.x,u.y)+c*.4,40]);for(const z of P.walls)B.push([V.X(z.x,z.y)-c*.5,V.Y(z.x,z.y)-c*.5,V.X(z.x,z.y)+c*.5,V.Y(z.x,z.y)+c*.5,40]);const C0=[],e=area();e[0]=Math.max(e[0],V.ox);for(const dy of[-1.05,1.45])C0.push([px,py+dy*c,0]);for(let i=-6;i<=6;i++)for(let j=-9;j<=10;j++)C0.push([px+i*w*.18,py+j*c*.3,.3+Math.abs(i)*.12+Math.abs(j)*.07]);const q=Ch.free(w,h,C0,B,e);Ch.seen&&Ch.seen.push({s,x:q[0],y:q[1],hard:q[2],w,h});U.text(x,s,q[0],q[1],20,{w:800,c:'#fff',st:INK})};
Ch.strip=strip;Ch.circle=circle;Ch.busy=busy;

// Під бійцями. fx.drawHot кличуть і до затемнення, і після; коло потрібне лише після
let calls=0;const hot=fx.drawHot;fx.drawHot=function(x){x.save();x.beginPath();rr(x,V.ox,V.oy,V.fw,V.fh,V.c*.25);x.clip();hot(x);x.restore();calls++;Ch.cross=null;if(P.sel>=0&&P.prev&&!P.busy){if(P.dimv>.02&&calls<2)return;const z=now();if(z&&z.i>=0&&P.held>=z.t0)circle(x,z.q,(P.held-z.t0)/500,hm,1)}else if(Ch.cur&&P.busy&&Ch.cur.q.a!==undefined&&!Ch.cur.done&&(Sc.on||Ch.cur.ms>300))circle(x,Ch.cur.q,(T.now-Ch.cur.t)/420,Ch.cur.M)};
const field=G.drawField;G.drawField=function(x){calls=0;Ch.cross=null;field(x);if(Ch.cross)Ch.cross();
 const z=now();if(z){const q=z.q,live=P.st.live,nums=(P.lanes||[]).slice(0,z.i<0||quick()?99:z.i+1).map(o=>o&&o.n);if(q.a!==undefined){const u=P.u[P.sel],c=V.c,fx0=V.X(u.x,u.y),fy=V.Y(u.x,u.y),B=busy(hm,live,null,nums).concat([[fx0-c*.6,fy-c*.7,fx0+c*.7,fy+c*2]],P.down?palm(fx0,fy):[]);if(P.bub){const a=fx0+P.bub[0]*c,b=fy+P.bub[1]*c;B.push([a-c*.48,b-c*.48,a+c*.48,b+c*.48,6])}
   if(P.held-z.t0>200)labels(x,hm,q,z,B)}}
 const k=Ch.cur;if(k&&P.busy&&k.q.a!==undefined&&!k.done&&T.now-k.t>150){k.B=k.B||busy(k.M,k.q.st.live,k.M.to);labels(x,k.M,k.q,k,k.B)}};

// ---- під час самих пострілів ----
// play.js питає перед кожною подією. Пауза є лише перед першими двома пострілами, далі хід іде майже як завжди: усе разом до 6 секунд.
// Кроки, які гравець щойно бачив, поки тримав, ідуть без пауз і лише з короткою биркою. Дотик усе прискорює
let run=null,w0=null;const known=k=>{const n=my().n[k]||0;return n<3?1:n<8?.75:.5},WAIT=[1000,600,120];
function show(M,q,s,ms,keep){const c=Ch.cur;Ch.cur={q,s,M,t:T.now,ms,l1:keep&&c?c.l1:null,l2:keep&&c?c.l2:null,l3:keep&&c?c.l3:null,done:!!keep}}
function*rest(){const c=Ch.cur;if(!c)return;while(T.now-c.t<c.ms*(P.fast?.3:1))yield 40}
Ch.gate=function(ev,i){
 // фокус друга чи обмін: пострілів нема, та хтось міг лишитись сам. Кажемо, чому він іде
 if(ev[0].t!=='swap'){run=null;w0=null;if(i===0)Ch.cur=null;const e=ev[i];if(e.t!=='join'||e.yush||!on())return null;const U=R.who(P.level(),P.st);return(function*(){Ch.cur={q:{k:'end'},s:joinSay(e,i=>U[i]),t:T.now,ms:100,done:true}})()}
 if(i===0){run=null;Ch.cur=null;if(!on())return null;const s0=P.hist[P.hist.length-2],M=s0&&tell(P.level(),s0,ev);if(!M)return null;run={M,seen:w0&&w0.x===ev[0].x&&w0.n===P.log.length-1?w0.k:0};w0=null;my().c++;return null}if(!run)return null;const M=run.M,seen=M.steps[0]&&M.steps[0].own?0:run.seen,q=M.steps.find(z=>z.i0===i),f=M.steps.find(z=>z.i1===i-1&&z.s2&&!z.at),e=M.end.find(z=>z.i0===i);if(!q&&!f&&!e)return null;
 return(function*(){if(f&&M.steps.indexOf(f)>=seen){show(M,f,f.s2,M.steps.indexOf(f)<2?450*known('2'+f.k):100,1);count('2'+f.k);yield P.fast?30:60}
  if(q){const n=M.steps.indexOf(q),saw=n<seen;yield*rest();show(M,q,saw?'':q.at?q.s2:tieFix(q),saw?110:n<2?WAIT[n]*known(q.k):WAIT[2]);if(!P.fast)T.rate=saw?1.3:n<2?1:1.6;if(!saw)count(q.k);if(P.lit){P.lit.add(P.u[q.a]);if(q.refI>=0)P.lit.add(P.u[q.refI])}yield*rest();if(Ch.cur){Ch.cur.done=true;Ch.cur.ms=0}}
  if(e){yield*rest();show(M,e,e.s,100)}})()};
// скільки кроків гравець устиг побачити, поки тримав
const watch=()=>{const l=stepping();if(!l)return;let k=0;for(const z of l)if(z.i>=0&&P.held>=z.t0+650)k=z.i+1;w0={x:P.sel,n:P.log.length,k}};
const count=k=>{const n=my().n;n[k]=Math.min(999,(n[k]||0)+1)};
// бойові вигуки поступаються місцем поясненням
const bub=fx.bubble;fx.bubble=function(s,u,o){if(run&&P.busy&&!P.over)return;bub(s,u,o)};
// ті самі слова не кажемо двічі: поради «свій збив свого» й «хто на дорозі» вже прозвучали
const after=G.Learn.after;G.Learn.after=function(ev){if(!run)return after(ev);for(const[k,b]of[['sorry',ev.some(e=>e.t==='sorry')],['stray',run.M.steps.some(q=>q.stray)]])if(b){S.d.seen['t'+k]=1;S.d.seen['i'+k]=1}S.save()};
const start=P.start;P.start=function(L,id,sv){run=null;Ch.cur=null;Ch.re=null;hk=null;start(L,id,sv)};
const back=P.back;P.back=function(n){
 // посеред ланцюга гра ходу не повертає, тож і пояснення не чіпаємо
 if(P.busy&&!P.over)return back(n);run=null;Ch.cur=null;Ch.re=null;return back(n)};

// ---- «Як так вийшло?»: останній хід по кроках, уперед і назад ----
// програш: остання сторінка каже, через кого спіймали, і обводить саме їх. Хто пішов до тебе, про того тут мовчимо
function caught(M,z){const L=P.level(),s=P.st,g=L.goal,fr=P.last.some(e=>e.t==='lose'&&e.friend),up=M.U.map((_,i)=>i).filter(i=>s.live[i]),dot=t=>/[.!?…]$/.test(t)?t:t+'.',say=z.filter(e=>!e.join).map(e=>e.s).slice(-1),by={};
 for(const i of up)if(!'BMKF'.includes(M.U[i].k||'-'))(by[M.U[i].c]=by[M.U[i].c]||[]).push(i);const same=Object.values(by).filter(v=>v.length>1),king=up.filter(i=>M.U[i].k==='K');let ids=same.flat(),mark=[],t='';
 if(!fr){if(!g&&!king.length&&ids.length){const N=G.T.list('why.cnt');t=same.length>1||!N[ids.length]?G.T('chomu.lyshylys-odnakovi'):G.T('chomu.lyshylys-odnoho-koloru',{a:cap(N[ids.length])})}
  else{t=G.Why.text(L,s,false);mark=king.length?king:g&&g.i!==undefined&&s.live[g.i]?[g.i]:[]}}
 if(t&&!(say[0]&&say[0].startsWith(t.replace(/[.!?…]$/,''))))say.push(dot(t));ids=mark.length?mark.concat(king.length?ids:[]):ids;
 return{k:'end',s:say.join(' '),st:{...(z.length?z[z.length-1].st:M.fin),live:s.live.map((v,i)=>v||!!(z.length&&z[z.length-1].st.live[i]))},all:1,join:ids.length?ids:undefined,lose:1,mark,ids}}
const can=()=>P.last&&P.last[0]&&P.last[0].t==='swap'&&P.hist.length>1&&!Sc.on;
Ch.open=function(){if(!can()||P.busy&&!P.over)return;const s0=P.hist[P.hist.length-2],M=tell(P.level(),s0,P.last);if(!M)return;const L=M.steps.slice(),z=M.end;
 // один крок на постріл, а наприкінці весь хід разом і чим скінчилось
 const no=P.over==='lose'||P.st.over==='lose';if(no)L.push(caught(M,z));else if(z.length)L.push({k:'end',s:z.map(e=>e.s).join(' '),st:z[z.length-1].st,all:1,join:z[z.length-1].join});if(!L.length)return;
 const pos=M.pos.map(p=>({x:p[0],y:p[1]})),sh=M.steps.map(q=>({a:pos[q.a],ai:q.a,b:q.at?(G.drawKit.hitOf?G.drawKit.hitOf(pos[q.a],pos[q.goal],q.at):{x:q.at[0],y:q.at[1]}):pos[q.v],bi:q.v,c:M.U[q.a].c,wall:q.at,bolt:q.bolt,own:q.own}));Ch.re={M,L,k:0,t:0,sh,lanes:null,key:''};A.touch()};
Ch.shut=()=>{Ch.re=null};
Ch.go=d=>{const r=Ch.re;if(!r)return;const k=r.k+d;if(k>=r.L.length){Ch.shut();return}if(k<0)return;r.k=k;r.t=d<0?900:0;r.l1=r.l2=r.l3=null};
// кнопка під полем там, де була мета. Віддає, звідки починати мету, або -1, коли місце зайняте
Ch.btn=function(x,a,b,y){if(V.land&&(Ch.cur&&!Scr.title||now()))return-1;if(!can()||P.busy||P.over||P.down||Scr.title||Scr.sheet||P.deadShown)return a;const u=V.u,g=G.Goal&&G.Goal.short(),w=b-a,h=46*u;if(G.Tykho||g||w<118*u){if(w<46*u)return a;U.btn(x,'yak',a+23*u,y,h,h,{icon:'trail',kind:'dark',r:h/2,f:Ch.open});return g&&w-56*u>=90?a+56*u:-1}
 const q=Math.min(w,230*u);U.btn(x,'yak',(a+b)/2,y,q-4,42*u,{icon:'trail',label:G.T('chomu.iak-tak-vyishlo'),kind:'dark',fs:15,f:Ch.open});return-1};
// аркуш програшу: рядок над кнопками веде туди ж
Ch.more=()=>can()?1:0;
Ch.link=function(x,cx,y,w){if(!can())return;U.btn(x,'l9',cx,y,w,40*V.u,{icon:'trail',label:G.T('chomu.iak-tak-vyishlo'),kind:'dark',fs:14.5,f:Ch.open})};
function pawn(x,i,st,M,a=1){const u=P.u[i],p=M.pos[i];G.drawUnit(x,{...u,...M.U[i],i,k:M.U[i].k||'',x:p[0],y:p[1],z:0,rot:0,sx:1,sy:1,a:1,st:'up',mood:'',helm:null,sh:st.sh[i],zz:st.zz[i],hp:st.hp[i],red:0,tl:0,tu:0,hank:0,name:M.U[i].k==='F'||P.L.u[i].name&&u.name?u.name:'',...(u._o||{})},{a})}
function replay(x){const r=Ch.re,q=r.L[r.k],M=r.M,u=V.u,c=V.c,D0=V.dpr,K=G.drawKit,bg=G.Field.build(P.id),t=r.t;x.save();x.drawImage(bg,0,0,bg.width/D0,bg.height/D0);x.fillStyle='rgba(20,12,40,.42)';x.fillRect(0,0,V.w,V.h);U.hit('ground',0,0,V.w,V.h,()=>{},{quiet:1,exact:1});
 if(!M.steps.length&&G.Pokaz)G.Pokaz.still(x,r.t);const st=q.st,n=M.steps.indexOf(q),aim=q.a!==undefined,after=q.k==='end'||q.all?M.steps.length:n;for(const w of P.walls)K.wall(x,{...w,sh:0});
 Ch.cross=null;if(aim){circle(x,q,t/420,M);if(G.Pokaz)G.Pokaz.tie(x,q,M,t)}else if(!M.steps.length)spotMark(x,M.O,1);
 const key=[V.c,V.ox,V.oy].join();if(r.key!==key){r.key=key;const keep=P.u,l0=P.hist[P.hist.length-2].live;P.u=M.pos.map((p,i)=>({x:p[0],y:p[1],st:l0[i]?'up':'gone'}));try{r.lanes=K.lanes(r.sh)}finally{P.u=keep}}
 // хто впав раніше, той сидить блідий
 const hitNow=new Set(),sh=st.sh.slice(),hp=st.hp.slice();let off=-1;if(aim){const j=P.last;for(let i=q.i1+1;i<j.length&&!['angry','heart','shot','sorry','calm','join','shame'].includes(j[i].t);i++){const e=j[i];if(e.t==='fall'||e.t==='boom')hitNow.add(e.i);else if(t>1000&&e.t==='clang'){sh[e.i]=false;off=e.i}else if(t>1000&&e.t==='king')hp[e.i]=e.hp}}const done=aim&&t>1000,ids=M.pos.map((_,i)=>i).filter(i=>P.hist[P.hist.length-2].live[i]).sort((a,b)=>Y(M.pos[a])-Y(M.pos[b]));
 const focus=new Set(aim?[q.a,q.goal,q.v,q.refI,q.near?q.near.i:-1]:q.join||ids);
 for(const i of ids){const u0=P.u[i],p=M.pos[i],down=!st.live[i]||done&&hitNow.has(i);u0._o=down&&M.U[i].k!=='B'?{st:'sit',stars:0,rot:0,helm:null}:{tx:0,bow:1,aim:0};const g=aim&&i===q.a?M.pos[q.goal]:null,h=g||M.to;u0._o.aim=Math.atan2(Y(h)-Y(p),X(h)-X(p));u0._o.lx=Math.cos(u0._o.aim);u0._o.ly=Math.sin(u0._o.aim);u0._o.pull=aim&&i===q.a&&t<700?.8:.15;if(aim&&i===q.a&&M.U[i].k==='K')u0._o.kb=1;if(!(down&&M.U[i].k==='B'))pawn(x,i,{...st,sh,hp},M,down?.5:focus.has(i)?1:.62);delete u0._o}
 {const p=M.to;x.save();x.translate(X(p),Y(p));x.scale(c*1.06,c*1.06);Art.blit(x,Art.shadow&&Art.hero(0));Art.face(x,0,0,q.lose?'sad':'joy');x.restore()}
 for(let i=0;i<(q.all||q.k==='end'?after:n+1);i++){const z=r.sh[i],o=r.lanes[i],me=i===n,f=me?clamp((t-420)/330,0,1):1;if(!o||f<=0)continue;x.globalAlpha=me||q.all?1:.3;const col=Art.H(z.c).l;if(o.p)K.lane(x,o.p,f,col,4.5*Math.max(1,c/62),[.1,10*Math.max(1,c/62)],0);if(f>=1){K.num(x,o.n[0],o.n[1],i+1,col);if(z.wall&&K.stopped)K.stopped(x,z,me?(t-750)/200:1,col)}x.globalAlpha=1}
 if(q.lose){const at=i=>({...M.U[i],i,x:M.pos[i][0],y:M.pos[i][1]}),k=clamp((t-250)/260,0,1);if(G.Poch&&!q.mark.length)G.Poch.stay(x,q.ids.map(at),k,1);x.save();x.globalAlpha*=k;for(const i of q.mark)for(const[z,w]of[[INK,.13],['#ff4f6d',.07]]){x.strokeStyle=z;x.lineWidth=w*c;x.beginPath();x.arc(X(M.pos[i]),Y(M.pos[i])-c*.08,c*.58,0,TAU);x.stroke()}x.restore()}
 if(off>=0&&t<1600){const p=M.pos[off],k=(t-1000)/600;x.save();x.globalAlpha=1-k*k;x.translate(X(p)-c*.1+(calm()?0:c*.7*k),Y(p)+c*.15-(calm()?0:Math.sin(k*2.6)*c*.75));x.rotate(calm()?0:k*4);x.scale(c,c);Art.blit(x,Art.shield(M.U[off].c));x.restore()}
 if(Ch.cross)Ch.cross();if(!M.steps.length&&G.Pokaz)G.Pokaz.still(x,t,1);
 const B=busy(M,st.live,M.to,r.lanes.slice(0,n+1).map(o=>o&&o.n));if(aim&&t>150)labels(x,M,q,r,B);else if(!M.steps.length){r.l2=r.l2||{c:'#ffe07a'};r.l2.busy=B;label(x,M.O,G.T('chomu.tvoie-stare-mistse'),r.l2)}
 // слова, лік і кнопки
 const land=V.land,s=(tieFix(q)||'')+(q.s2&&q.s2!==q.s?' '+q.s2:''),fy=land?V.h-V.sa.b-14-25*u:V.footY,no=q.a!==undefined&&n>=0?G.T('chomu.postril-z',{n:n+1,length:M.steps.length}):G.T('chomu.kinets');
 const l=V.px+(land?0:50*u),w=V.px+V.pw-l,top=V.sa.t+(land?10*u:4*u);U.text(x,no,l+w/2,top+9*u,14,{w:800,c:'#ffe07a',st:INK,sw:.25});strip(x,s,{box:[l,top+20*u,w,(land?fy-(land?90:0)*u-34*u:V.oy-c*.5)-top-20*u,1],f:land?V.h>=560?17:15:15.5});
 const last=r.k===r.L.length-1,h=48*u;if(land){U.btn(x,'reN',V.px+V.pw/2,fy,V.pw-6,h,{label:last?G.T('chomu.zrozumilo'):G.T('chomu.dali'),icon:last?'check':'next',kind:'gold',fs:16,f:()=>Ch.go(1)});U.btn(x,'reB',V.px+V.pw/2,fy-56*u,V.pw-6,42*u,{label:G.T('chomu.krok-nazad'),icon:'left',kind:'dark',fs:14.5,dis:!r.k,f:()=>Ch.go(-1)})}
 else{const bw=V.pw*.38;U.btn(x,'reB',V.px+bw/2+2,fy,bw,h,{label:G.T('chomu.nazad'),icon:'left',kind:'dark',fs:15.5,dis:!r.k,f:()=>Ch.go(-1)});U.btn(x,'reN',V.px+bw+10*u+(V.pw-bw-12*u)/2,fy,V.pw-bw-12*u,h,{label:last?G.T('chomu.zrozumilo'):G.T('chomu.dali'),icon:last?'check':'next',kind:'gold',fs:17,pulse:t>2600,f:()=>Ch.go(1)})}
 U.btn(x,'reX',V.sa.l+8+22*u,V.sa.t+8+22*u,42*u,42*u,{icon:'close',kind:'ghost',flat:1,r:21*u,f:Ch.shut});x.restore()}

// ---- раз на гру: питаємо, чи пояснювати далі. Саме воно не зникає ----
const due=()=>!S.d.seen.pojq&&S.d.set.poj!==0&&my().c>=24&&P.id>G.Ch.full&&P.id<9000;
// ---- щокадру ----
const step=Scr.step;Scr.step=function(dt){step(dt);watch();if(Ch.re)Ch.re.t+=dt;if(Scr.wipe&&Ch.re)Ch.re=null;
 if(Scr.at==='play'&&!Scr.sheet&&!Scr.wipe&&!Sc.on&&!P.busy&&!P.over&&P.firstTap&&P.st&&!P.log.length&&!(G.Druh.on&&G.Druh.ask)&&due()){S.d.seen.pojq=1;S.save();Scr.open({k:'poj'})}
 // миша: навів і зачекав, видно те саме, що й коли тримаєш
 const m=G.Menu&&G.Menu.mouse;if(!P.down){let i=-1;if(m&&on()&&Scr.at==='play'&&!Scr.sheet&&!Ch.re&&!P.busy&&!P.over&&!P.mode&&!(G.Druh.m)&&!U.find(m.x,m.y))for(const u of P.u)if(R.canTap(P.level(),P.st,u.i)&&u.st==='up'&&Math.hypot(V.X(u.x,u.y)-m.x,V.Y(u.x,u.y)-V.c*.1-m.y)<V.c*.5)i=u.i;
  if(i!==Ch.hov){Ch.hov=i;Ch.ht=0;if(Ch.hp){Ch.hp=false;if(!P.busy)P.choose(-1,true)}}else if(i>=0){Ch.ht+=dt;if(!Ch.hp&&Ch.ht>650){Ch.hp=true;const h=P.hint;P.choose(i,true);P.hint=h;P.held=80}else if(Ch.hp&&P.sel===i)P.held+=dt}}else{Ch.hp=false;Ch.hov=-1;Ch.ht=0}};
// чи стоять зараз слова там, де мета й ходи: тоді screens.js тих двох не малює
Ch.up=()=>{if(Scr.at!=='play'||Scr.wipe||Scr.sheet||Ch.re)return false;box();if(!Ch.hides)return false;if(now())return!(Sc.on&&(Sc.alt||Sc.cur||{}).want!=='free');const k=Ch.cur;return!!(k&&k.s&&!P.over&&!P.deadShown&&!Scr.title&&(P.busy||T.now-k.t<(V.land?1700:2600)))};
// вільне поле в навчанні: картка завдання потрібна до ходу. Хід зроблено, далі говорять самі постріли; боком місце на обидві не вистачає й поки тримаєш
Ch.mute=()=>Sc.on&&(Sc.alt||Sc.cur||{}).want==='free'&&on()&&(P.log.length>0||V.land&&!!now());
const draw=Scr.draw;Scr.draw=function(x,dt){draw(x,dt);if(Scr.at!=='play'||Scr.wipe)return;if(Ch.re){const f=P.first;P.first=-1;replay(x);P.first=f;return}if(Scr.sheet)return;const z=now();if(Sc.on&&(Sc.alt||Sc.cur||{}).want!=='free')return;if(z){strip(x,P.held>=z.t2?z.q.s2:tieFix(z.q));return}
 const k=Ch.cur;if(!k||P.over||P.deadShown&&!P.busy)return;if(!k.s)return;const a=P.busy?1:clamp(((V.land?1700:2600)-(T.now-k.t))/300,0,1);if(a>0&&!Scr.title)strip(x,k.s,{a});else if(!P.busy)Ch.cur=null};
// Esc і «назад» закривають перегляд; картка-питання
{const M=G.Menu,b=M.back;M.back=function(){if(Ch.re){Ch.shut();return true}return b()};const sh=M.sheet;M.sheet=function(x){const s=Scr.sheet;if(!s||s.k!=='poj')return sh(x);
 const u=V.u,q=M.gold(0),pad=14*u,w=V.land?Math.min(360*u,V.w*.5):Math.min(V.w-16,400*u),tx=G.T('chomu.kozhen-postril-hra-rozkazuie'),th=U.wrap(x,tx,0,0,15.5,w-40*u,{dry:1,w:600}),h=pad*2+36*u+th+14*u+44*u+8*u+54*u+4*u,cx=V.land?V.w-V.sa.r-22+pad-w/2:V.w/2,y=q.y+q.h/2+pad-h+(1-s.v)*60;
 x.fillStyle='rgba(14,8,30,'+(.62*clamp(s.v,0,1)).toFixed(2)+')';x.fillRect(0,0,V.w,V.h);U.hit('veil',0,0,V.w,V.h,()=>{},{quiet:1,exact:1});x.save();x.globalAlpha=clamp(s.v*1.6,0,1);U.panel(x,cx-w/2,y,w,h,22*u);U.text(x,G.T('chomu.poiasniuvaty-postrily-dali'),cx,y+pad+12*u,20,{w:800,c:'#ffe07a',max:w-30*u});U.wrap(x,tx,cx,y+pad+34*u,15.5,w-40*u,{c:'#e6dcff',w:600});const b0=y+pad+36*u+th+14*u,bw=w-2*pad;
 U.btn(x,'poj0',cx,b0+22*u,bw,44*u,{label:G.T('chomu.uzhe-rozumiiu-lyshe-pro'),kind:'dark',fs:15,f:()=>{S.d.set.poj=0;S.d.seen.pojn=1;S.save();Scr.close()}});U.btn(x,'poj1',cx,b0+44*u+8*u+27*u,bw,54*u,{label:G.T('chomu.tak-poiasniui'),icon:'check',kind:'gold',fs:17.5,f:()=>{S.save();Scr.close()}});x.restore();return true}}
G.Chomu=Ch})(globalThis.PID=globalThis.PID||{});

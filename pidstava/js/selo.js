// Село: місце, де росте все, що зібрав гравець. Кожен новий знімає шолом, і з шолома виходить щось корисне.
// Будівлі й пороги беремо з js/gurt.js, малюнки з js/seloart.js. Збереження: S.d.selo={n усіх, хто прийшов; v скільки з них уже показано}
(function(G){
'use strict';
const{V,E,A,U,P,S,Art,fx,clamp,lerp,Scr}=G,C=G.ui,TAU=Math.PI*2,INK=Art.INK,rr=Art.rr,AR=G.SeloArt,{B:BA,I:IA,D:DA}=AR;
const calm=()=>!!S.d.set.calm,now=()=>C.now;

// ---- що за чим росте ----
// після останньої будівлі з фокусом село росте далі: ці нічого не вміють, зате гарні
const DIVA=[['vezha',19,'Вежа','виросла','Звідси видно, хто йде в гості.'],['dzvin',42,'Дзвіниця','виросла','Дзвонить на обід. І просто так.'],['karu',69,'Карусель','закрутилась','Коні обрали цю роботу самі.'],['kulia',104,'Повітряна куля','прилетіла','Нагорі тихо. І ніхто не цілиться.']];
const STUB=[['yush',5,'Кухня','відкрилась'],['kopy',10,'Стодола','відкрилась'],['koly',16,'Тепла хата','відкрилась'],['bary',23,'Льох','відкрився'],['shch',31,'Кузня','відкрилась'],['mlyn',41,'Млин','відкрився'],['farb',52,'Фарбарня','відкрилась'],['svat',66,'Альтанка','відкрилась']].map(([id,need,bud,v])=>({id,need,bud,v}));
let BUDS=null;
function buds(){if(BUDS)return BUDS;const g=(G.Gurt&&G.Gurt.BUD||STUB).map(b=>({...b})).sort((a,b)=>a.need-b.need),z=g[g.length-1].need;BUDS=g.concat(DIVA.map(([id,d,bud,v,s])=>({id,need:z+d,bud,v,s,diva:1})));return BUDS}
const art=id=>BA[id]||BA.any;
// місця будівель: x і y від 0 до 1 по землі, третє число збільшує чи зменшує. Перше прямо, друге боком
const LOT={yush:[[.205,.405],[.315,.47]],kopy:[[.15,.15],[.075,.2]],vizo:[[.15,.15],[.6,.14]],koly:[[.5,.105],[.435,.13]],bary:[[.165,.685],[.185,.62]],shch:[[.815,.44],[.69,.47]],mlyn:[[.2,-.035,.95],[.2,-.03,.95]],farb:[[.835,.7],[.845,.6]],svat:[[.85,.165],[.075,.2]],
 vezha:[[.9,-.03,.85],[.93,.1,.85]],dzvin:[[.335,.135,.92],[.74,.09]],karu:[[.7,-.035,.8],[.335,-.02,.85]],kulia:[[.925,-.235,.55],[.83,-.12,.7]]};
const SPARE=[[[.36,.2],[.5,.05]],[[.66,.22],[.65,.02]],[[.5,.7],[.93,.35]]];
// дрібниці за чергою: [що, прямо x,y, боком x,y]
const THINGS=[['log',.355,.565,.43,.64],['drova',.62,.575,.575,.655],['likht',.31,.675,.385,.45],['namet',.4,.245,.385,.27],['klumba',.415,.765,.33,.87],['stezhka',.5,.665,.5,.78],['vidro',.325,.36,.4,.55],['prapor',.262,.57,.61,.42],['kury',.385,.665,.345,.76],['horshchyk',.06,.27,.03,.42],
 ['horod',.1,.835,.075,.74],['bilyzna',.685,.125,.27,.2],['lava',.64,.665,.64,.68],['namet',.605,.25,.53,.22],['likht',.685,.335,.62,.27],['opudalo',.9,.835,.03,.72],['klumba',.585,.765,.585,.8],['horod',.9,.86,.935,.36],['hirlianda',.5,.3,.5,.36],['horshchyk',.945,.29,.97,.62],
 ['viz',.335,.8,.29,.73],['derevo',.045,.55,.13,.42],['vulyk',.955,.52,.985,.3],['kryn',.675,.8,.72,.72],['stezhka',.5,.76,.5,.88],['budka',.7,.665,.25,.4],['derevo',.955,.39,.8,.27],['harbuz',.21,.85,.12,.8],['prapor',.605,.03,.36,.13],['horshchyk',.955,.64,.78,.5],['klumba',.5,.585,.3,.62]];
const SOLID=20; // перші двадцять стають біля вогнища, далі через одного то двір, то хатка на пагорбі
function thing(i){const g=THINGS.length;if(i<SOLID)return{g:i};const k=i-SOLID;if(k<2*(g-SOLID))return k%2?{g:SOLID+(k>>1)}:{h:k>>1};return{h:k-(g-SOLID)}}

// ---- збереження ----
const cnt=()=>{const b=S.d.band.length,q=S.d.selo;return Math.max(b,q&&q.n||0)};
const showN=()=>{const q=S.d.selo;return q?Math.min(q.v,cnt()):0};
const zoom=(n,big)=>n<5?big?1.47:1.15:n<11?big?1.24:1.05:1;

// ---- геометрія ----
let g={};
// велике вікно на комп'ютері: V.sa там несе широкі береги для поля, а село стоїть на всю ширину
const big=()=>V.land&&V.h>=560;
function geo(n){const W=V.w,H=V.h,sl=big()?0:V.sa.l,sr=big()?0:V.sa.r,u=V.u,land=V.land,bh=54*u,by=H-Math.max(16,V.sa.b+8)-bh/2,hz0=land?V.sa.t+H*.27:V.sa.t+(H-V.sa.t)*.258,gb0=land?H-Math.max(8,V.sa.b*.6):by-bh/2-12*u,s=land?Math.min(H/7.6,Math.max(Math.min(W/13.5,74),W/15.5),130):Math.min(54*u,W/7.3),z=zoom(n,big()),ay=lerp(hz0,gb0,.66),gw=land?Math.min(W-sl-sr-8,H*2.75):Math.min(W,H*.86),cx=land?sl+(W-sl-sr)/2:W/2,hz=Math.max(ay+(hz0-ay)*z,big()?V.sa.t+H*.19:0),gb=Math.min(ay+(gb0-ay)*z,big()?H*1.065:1e9);
 return{W,H,u,land,bh,by,q:Math.min(s*z/50,hz/100),s:s*z,z,hz,gb,gw:gw*z,cx,ay,X:x=>cx+(x-.5)*gw*z,Y:y=>hz+(gb-hz)*y,K:y=>s*z*(.64+.42*Math.max(-.12,y))}}
const at=(q)=>{const p=q[g.land?1:0];return{x:g.X(p[0]),y:g.Y(p[1]),k:g.K(p[1])*(p[2]||1),gy:p[1]}};
function lot(b){if(LOT[b.id])return at(LOT[b.id]);const u=buds().filter(q=>!LOT[q.id]);return at(SPARE[Math.max(0,u.findIndex(q=>q.id===b.id))%SPARE.length])}
// хатки на пагорбах: три ряди, повз млин, карусель і вежу
let HL=null,HK='';
function hills(){const k=[g.W,g.H,g.z].join();if(k===HK)return HL;HK=k;HL=[];const r=G.rng(77),big=['mlyn','karu','vezha'].map(id=>({...lot({id}),w:art(id).w})),u=g.s/50;for(const[dy,q]of[[3,20],[19,17],[33,14]]){const row=[],st=q*1.42*u;for(let a=st*.7+(dy%2?0:st/2);a<g.W-st*.5;a+=st){const y=g.hz-dy*u-r()*3*u,x=a+(r()-.5)*st*.25;if(big.some(b=>Math.abs(b.x-x)<b.k*b.w*.8+q*.35*u))continue;if(Math.abs(x-castle().x)<castle().s*2.1&&dy>25)continue;row.push({x,y,s:q*u})}HL.push(...row)}
 // спершу ті, що ближче, і врозсип, а не зліва направо
 const o=HL.map((q,i)=>[Math.floor(i/14)*1e3+(i*37%14),q]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);HL=o;return HL}
const castle=()=>({x:g.X(g.land?.67:.53),y:g.hz-(g.land?25:33)*g.q,s:(g.land?15:17)*g.q});
function spotOf(i){const t=thing(i);if(t.g!==undefined){const q=THINGS[t.g],a=at([[q[1],q[2]],[q[3],q[4]]]);return{...a,id:q[0],i}}const h=hills();if(t.h<h.length)return{x:h[t.h].x,y:h[t.h].y,k:h[t.h].s,hut:1,i};const j=t.h-h.length,r=G.rng(j*7+1);r();return{x:g.W*(.03+.94*r()),y:g.hz-(44+r()*13)*g.s/50,k:g.s*.1,far:1,i}}
const colorOf=i=>{const b=S.d.band,o=cnt()-b.length,q=b[i-o];return q?q.c:(i*3+1)%5};

// ---- картинки ----
let SP={},SK='';
function spr(key,k,L,T,R,Bt,f){const px=Math.max(8,Math.round(k*V.dpr)),id=key+'_'+px;let c=SP[id];if(!c){c=Art.make(Math.max(2,Math.ceil((R-L)*px)),Math.max(2,Math.ceil((Bt-T)*px)));const x=c.getContext('2d');x.scale(px,px);x.translate(-L,-T);x.lineJoin='round';f(x);c.b=[L,T,R-L,Bt-T];SP[id]=c}return c}
const put=(x,c,a,b,k)=>x.drawImage(c,a+c.b[0]*k,b+c.b[1]*k,c.b[2]*k,c.b[3]*k);
const bspr=(id,k)=>{const q=art(id);return spr('b'+(BA[id]?id:'any'),k,-q.w-.2,-q.h-.35,q.w+.2,.24,q.f)};
const ispr=(id,c,k)=>{const q=IA[id];return spr('i'+id+c,k,-q.w-.2,-q.h-.2,q.w+.32,.24,x=>q.f(x,c))};
const hspr=(c,v,k)=>spr('h'+c+v,k,-.72,-1,.72,.12,x=>AR.hut(x,c,v));
// контур майбутньої будівлі: світлий пунктир по силуету
function ghost(id,k){const key='g'+id+'_'+Math.round(k*V.dpr);if(SP[key])return SP[key];const mk=art(id).mask,s=mk?spr('m'+id,k,-art(id).w-.2,-art(id).h-.35,art(id).w+.2,.24,x=>{art(id).f(x);x.fillStyle='#000';x.fillRect(...mk);const tp=art(id).top;if(tp){x.beginPath();Art.poly(...tp)(x);x.fill()}}):bspr(id,k),w=s.width,h=s.height,c=Art.make(w,h),x=c.getContext('2d'),d=Math.max(1.5,1.5*V.dpr);for(let i=0;i<12;i++)x.drawImage(s,Math.cos(i*TAU/12)*d,Math.sin(i*TAU/12)*d);x.globalCompositeOperation='source-in';x.fillStyle='#fff3cf';x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-out';x.drawImage(s,0,0);x.lineWidth=d*2.1;x.strokeStyle='#000';x.beginPath();for(let a=-h;a<w+h;a+=d*7.4){x.moveTo(a,0);x.lineTo(a+h*.6,h)}x.stroke();x.globalCompositeOperation='destination-over';const f=Art.make(w,h),z=f.getContext('2d');z.drawImage(s,0,0);z.globalCompositeOperation='source-in';z.fillStyle='rgba(255,243,207,.17)';z.fillRect(0,0,w,h);x.drawImage(f,0,0);c.b=s.b;SP[key]=c;return c}
const man=(id,c,o,k)=>{const m=o.mood||'ok',key='p'+id%60+'_'+c+m+(o.arms||0)+(o.lx||0)+(o.step||0)+(o.own===0?'n':'');return spr(key,k,-.68,-.82,.68,.46,x=>G.Oblychchya.person(x,c,id,o))};
// сидить: тулуб без ніг, ноги вперед
const sitter=(id,c,o,k)=>spr('q'+id%60+'_'+c+(o.mood||'ok')+(o.lx||0),k,-.68,-.82,.68,.46,x=>{x.save();x.translate(0,.05);x.beginPath();x.rect(-1,-1,2,1.26);x.save();x.clip();G.Oblychchya.person(x,c,id,o);x.restore();x.restore();for(const s of[-1,1])Art.sh(x,'#4a3550',Art.el(s*.13,.33,.095,.08),.045)});
// спить: лежить під ковдрою
const sleeper=(id,c,k)=>spr('z'+id%60+'_'+c,k,-.85,-.55,.85,.4,x=>{const h=Art.H(c);Art.sh(x,'#fff6e2',x=>rr(x,-.74,-.02,.5,.26,.1),.045);x.save();x.translate(-.4,-.04);x.rotate(-.35);x.scale(.92,.92);G.Oblychchya.head(x,c,id,{mood:'shut'});x.restore();Art.sh(x,h.c,x=>{x.moveTo(-.26,.24);x.quadraticCurveTo(-.24,-.12,0,-.13);x.quadraticCurveTo(.5,-.16,.72,.08);x.quadraticCurveTo(.8,.2,.72,.28);x.closePath()},.05);Art.sh(x,h.l,x=>{x.moveTo(-.26,.24);x.quadraticCurveTo(-.24,-.12,0,-.13);x.quadraticCurveTo(-.06,.04,-.08,.26);x.closePath()},.035);for(const[a,b,q]of[[.18,.05,GOLD],[.45,.1,PINK]])Art.sh(x,q,x=>rr(x,a-.08,b-.07,.16,.15,.02),.026)});
const GOLD='#ffd23e',PINK='#ff4f93';

// ---- тло: малюємо раз, поки не змінився розмір, розділ чи кількість людей ----
const SKY=[{sky:['#17122f','#3a2a5e','#8a5688'],far:'#33285a',hill:'#2c2350',gr:['#46655a','#28433f'],path:'#5f6a58',star:1},{sky:['#3a2150','#b34a62','#ffad5e'],far:'#7a3d63',hill:'#54315a',gr:['#77744d','#434a36'],path:'#8d7b56'},{sky:['#1d2a3f','#3c5468','#8198a6'],far:'#3a5265',hill:'#2b3f50',gr:['#4a6d63','#284542'],path:'#5d6f66'},{sky:['#2f5a9e','#8a9fd0','#ffd9a8'],far:'#6f8fbc',hill:'#4f8a78',gr:['#77a35d','#4a7643'],path:'#a3a266'},{sky:['#3b4a88','#a98bc4','#ffd2bd'],far:'#959bcb',hill:'#7f8bbb',gr:['#c3cde4','#8f9dc4'],path:'#a3a9c6',star:1}];
const lookOf=id=>Math.max(0,G.Field.LOOK.indexOf(G.Field.look(id)));
let bg=null,bk='',DC=[];
function back(id,n){const c0=nAll()||n;const lk=lookOf(id),k=[g.W,g.H,V.dpr,g.z,lk,n,!!S.d.done[50],S.d.band.length].join();if(k===bk&&bg)return bg;bk=k;const D=V.dpr;bg=Art.make(Math.ceil(g.W*D),Math.ceil(g.H*D));const x=bg.getContext('2d'),{W,H,hz,s}=g,L=SKY[lk],q=s/50;x.scale(D,D);
 let c=x.createLinearGradient(0,0,0,hz);L.sky.forEach((a,i)=>c.addColorStop(i/2,a));x.fillStyle=c;x.fillRect(0,0,W,hz+4);const r=G.rng(5);
 if(L.star){for(let i=0;i<60;i++){x.globalAlpha=.25+r()*.6;x.fillStyle='#fff3cf';const z=r()<.15?2.2:1.4;x.fillRect(r()*W,r()*hz*.75,z,z)}x.globalAlpha=1}
 {const a=(big()?0:V.sa.l)+(g.land?W*.1:24*g.u),b=V.sa.t+(g.land?30:26)*g.u,q=g.q;x.fillStyle='rgba(255,243,207,.13)';x.beginPath();x.arc(a,b,25*q,0,TAU);x.fill();x.fillStyle='#fff3cf';x.beginPath();x.arc(a,b,14*q,0,TAU);x.fill();x.fillStyle='rgba(220,190,150,.5)';for(const[i,j,z]of[[-4,-3,3],[4,3,2.4],[3,-6,1.6]]){x.beginPath();x.arc(a+i*q,b+j*q,z*q,0,TAU);x.fill()}}
 // дальній хребет, замок, пагорб
 const ridge=(col,y,h,ph)=>{x.fillStyle=col;x.beginPath();x.moveTo(-5,H);x.lineTo(-5,y);for(let i=0;i<=40;i++){const a=i/40;x.lineTo(a*(W+10)-5,y-(Math.sin(a*6.3+ph)*.5+Math.sin(a*14+ph*2)*.22+.6)*h)}x.lineTo(W+5,H);x.fill()};
 ridge(L.far,hz-40*g.q,22*g.q,1.2);{const z=castle();G.Field.castle(x,z.x,z.y,z.s);if(S.d.done[50]){x.fillStyle='#5b3a24';x.fillRect(z.x-.7,z.y-3.7*z.s,1.6,z.s);x.fillStyle=PINK;x.beginPath();x.moveTo(z.x,z.y-3.7*z.s);x.lineTo(z.x+z.s*.95,z.y-3.4*z.s);x.lineTo(z.x,z.y-3.05*z.s);x.fill()}}ridge(L.hill,hz-20*g.q,17*g.q,3.1);
 // земля
 c=x.createLinearGradient(0,hz,0,g.gb);c.addColorStop(0,L.gr[0]);c.addColorStop(1,L.gr[1]);x.fillStyle=c;x.beginPath();x.moveTo(-5,H+5);x.lineTo(-5,hz);for(let i=0;i<=24;i++){const a=i/24;x.lineTo(a*(W+10)-5,hz-Math.sin(a*9+.7)*2.4*q-1)}x.lineTo(W+5,H+5);x.fill();
 for(let i=0;i<120;i++){const y=r(),b=lerp(hz+6,H,y*y*.4+y*.6),z=.6+y;x.fillStyle=r()<.5?'rgba(255,255,255,.055)':'rgba(10,10,40,.085)';x.beginPath();x.ellipse(r()*W,b,(7+r()*20)*z*q,(2+r()*3.4)*z*q,0,0,TAU);x.fill()}
 x.lineCap='round';for(let i=0;i<70;i++){const y=r(),a=r()*W,b=g.Y(y),z=(.6+.5*y)*q;x.strokeStyle=r()<.5?'rgba(255,255,255,.16)':'rgba(10,20,40,.2)';x.lineWidth=1.5*z;x.beginPath();x.moveTo(a-3*z,b-5*z);x.lineTo(a,b);x.lineTo(a+3*z,b-6*z);x.stroke()}
 // втоптана стежка: чим більше людей, тим ширша
 const w=clamp(.35+c0/45,.35,1),F=fire();x.fillStyle=L.path;const pth=(a,b,c1,d,e,f,z)=>{const N=20,l=[],m=[];for(let i=0;i<=N;i++){const t=i/N,q1=1-t,X=q1*q1*g.X(a)+2*q1*t*g.X(c1)+t*t*g.X(e),Y=q1*q1*g.Y(b)+2*q1*t*g.Y(d)+t*t*g.Y(f),dx=(1-t)*(g.X(c1)-g.X(a))+t*(g.X(e)-g.X(c1)),dy=(1-t)*(g.Y(d)-g.Y(b))+t*(g.Y(f)-g.Y(d)),h=Math.hypot(dx,dy)||1,R=(11+9*t+Math.sin(i*.9+a*9)*.9)*z*w*q;l.push([X-dy/h*R*1.7,Y+dx/h*R*.7]);m.push([X+dy/h*R*1.7,Y-dx/h*R*.7])}x.beginPath();const o=l.concat(m.reverse());x.moveTo(o[0][0],o[0][1]);for(let i=1;i<o.length;i++)x.quadraticCurveTo(o[i-1][0],o[i-1][1],(o[i][0]+o[i-1][0])/2,(o[i][1]+o[i-1][1])/2);x.closePath();x.fill();x.beginPath();x.ellipse(g.X(e),g.Y(f),14*z*w*q,8*z*w*q,0,0,TAU);x.fill()};
 x.beginPath();x.ellipse(F.x,F.y,s*(1.4+w*.9),s*(.62+w*.34),0,0,TAU);x.fill();pth(.5,.5,.5,.8,.5,1.04,1.35);if(c0>=11){pth(.45,.55,.3,.6,.1,.6,.8);pth(.55,.55,.7,.6,.92,.59,.8)}if(c0>=18)pth(.5,.42,.47,.25,.5,.12,.55);
 // хатки й далекі вогники
 const far=[],hu=[];for(let i=0;i<n;i++){const t=thing(i);if(t.h===undefined)continue;const o=spotOf(i);(o.far?far:hu).push(o)}far.forEach(o=>light(x,o));hu.sort((a,b)=>a.y-b.y).forEach(o=>{x.fillStyle='rgba(20,14,44,.2)';x.beginPath();x.ellipse(o.x,o.y,o.k*.6,o.k*.14,0,0,TAU);x.fill();put(x,hspr(colorOf(o.i),o.i%4,o.k),o.x,o.y,o.k)});
 const lf=LEAF[lk],lamps=[];DC=decor();DC.forEach(o=>{const p=DA[o.id];shade(x,o.x,o.y,o.k*p.w*.8,p.flat);if(o.id==='oak'&&o.v===2)lamps.push([o.x-.3*o.k,o.y-.44*o.k,o.k*1.05]);if(o.id==='shatro'){x.save();x.translate(o.x,o.y);x.scale(1,.32);const R=o.k*1.9,v=x.createRadialGradient(0,0,2,0,0,R);v.addColorStop(0,'rgba(255,196,96,.55)');v.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=v;x.fillRect(-R,-R,R*2,R*2);x.restore()}put(x,spr('d'+o.id+o.v+lk,o.k,-p.w-.12,-p.h-.12,p.w+.12,.16,z=>p.f(z,lf,o.v)),o.x,o.y,o.k)});
 // край лісу темніший, тож око йде до вогню
 {const a=lk>2?.1:.32,v=x.createRadialGradient(F.x,F.y,s*3.2,F.x,F.y,Math.max(W*.6,s*6));v.addColorStop(0,'rgba(14,10,38,0)');v.addColorStop(1,'rgba(14,10,38,'+a+')');x.fillStyle=v;x.fillRect(0,hz-s*2.2,W,H-hz+s*2.2)}
 for(const[a,b,R]of lamps){const v=x.createRadialGradient(a,b,2,a,b,R);v.addColorStop(0,'rgba(255,206,110,.42)');v.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=v;x.fillRect(a-R,b-R,R*2,R*2)}
 // низьке й пласке теж лишається на тлі
 const low=[];for(let i=0;i<n;i++){const t=thing(i);if(t.g!==undefined&&!IA[THINGS[t.g][0]].up&&!IA[THINGS[t.g][0]].live)low.push(spotOf(i))}low.sort((a,b)=>(IA[b.id].flat|0)-(IA[a.id].flat|0)||a.y-b.y).forEach(o=>{shade(x,o.x,o.y,o.k*IA[o.id].w,IA[o.id].flat);put(x,ispr(o.id,colorOf(o.i),o.k),o.x,o.y,o.k)});return bg}
// ліс і кущі довкола галявини: з перших днів тут затишно, а коли село росте, ліс відступає перед хатами й людьми
const LEAF=[['#25564a','#33705a','#57997a'],['#a8482f','#cf6a35','#f0a04e'],['#2d6257','#3d7c6c','#6aa592'],['#3b8748','#55a552','#93d072'],['#6f8db8','#dfe8f6','#ffffff']];
function decor(){const u=g.u,X=[],o=(a,b,w,h,f=.12)=>X.push([a-w,b-h,a+w,b+f,b]),r=G.rng(41),out=[],land=g.land;
 for(let i=0;i<c.n;i++){const p=spotOf(i);if(p.far)continue;p.hut?o(p.x,p.y,p.k*.6,p.k*.9):o(p.x,p.y,(IA[p.id].w+.08)*p.k,IA[p.id].h*p.k,p.k*.15)}
 for(const b of buds()){const l=lot(b),a=art(b.id),nx=b.need>c.n;o(l.x,l.y,(a.w+.12)*l.k,a.h*l.k,(nx?1:.35)*l.k);if(nx){X[X.length-1][4]=1e9;break}}
 const man=(a,b,k)=>o(a,b,k*.5,k*1.1,k*.2);for(const p of ros)if(p.w)for(let i=0;i<=14;i++){const y=lerp(p.w[1],p.w[3],i/14);man(g.X(lerp(p.w[0],p.w[2],i/14)),g.Y(y),g.K(y))}else man(p.x,p.y,p.k);
 for(const p of SEAT.concat([HERO])){const a=at(p);man(a.x,a.y,a.k)}{const y=land?.87:.915;o(g.X(.5),g.Y(y)+g.s*.3,g.s*(land?2.6:9),g.s*1.7,g.s)}for(let i=0;i<8;i++){const y=.6+i*.07;o(g.X(.5),g.Y(y),g.s*.75,g.s*.3)}if(c.n>=11)for(let i=0;i<20;i++)o(g.X(.09+i*.043),g.Y(.6),g.s*.3,g.s*.25);
 const clash=(px,py,k,p,lo)=>{const L=px-p.w*k,R=px+p.w*k,T=py-p.h*k,B=py+k*.1;return X.some(z=>L<z[2]&&R>z[0]&&T<z[3]&&B>z[1]&&(lo||py>z[4]-g.s*.12||z[4]===1e9))},fix=(id,wx,wy,m,v)=>{const p=DA[id],k=g.K(wy)*m,px=g.X(wx),py=g.Y(wy);if(clash(px,py,k,p,id==='tyn'))return;out.push({id,v,x:px,y:py,k});o(px,py,p.w*k,p.h*k,k*.1)};
 // блазневе шатро й паркан, що поволі розбирають на хати
 if(land)fix('shatro',.72,.4,1.1,0);{const w=1.62*g.K(.2)/g.gw;for(let i=-2;i<3;i++)if(i)fix('tyn',.5+(i-Math.sign(i)*.18)*w,.2-Math.abs(i)*.012,1,i+4)}
 const F=fire(),cs=castle(),st=g.s/g.gw,rx=land?g.z>1.4?.158:.185:.4,ry=land?.46:.42;
 for(let y=.02,j=0;y<1.12;y+=land?.095:.075,j++)for(let a=-.04+(j%2)*st*.5;a<1.05;a+=st*.98){const q=r(),q2=r(),q3=r(),wx=a+(q-.5)*st*.55,wy=y+(q2-.5)*.05,d=Math.hypot((wx-.5)/rx,(wy-.5)/ry),v=Math.floor(q3*97);
  let id=null;if(d<.62)continue;if(d<1.02){if(q3>.45)continue;id=['trava','kvity','trava','gryb'][v%4]}else{const deep=d>1.5&&wy<.8;if(deep&&q3<.74)id=v%3?'pine':'oak';else if(d>1.25&&q3<.8)id=v%5===0?'oak':v%5===1?'rock':v%5===2?'pen':'bush';else if(q3<.86)id=['kvity','trava','gryb','bush','trava','rock'][v%6]}if(!id||DA[id].h<1&&wy<.045)continue;
  const p=DA[id],k=g.K(wy)*(.92+q*.26),px=g.X(wx),py=g.Y(wy);if(px<-k||px>g.W+k||py>g.H+k*.6)continue;if(wy<.09&&Math.abs(px-cs.x)<cs.s*3.2&&p.h>1)continue;if(wy<.09&&p.h>1&&Math.abs(px-g.W/2)<g.W*.2)continue;
  if(clash(px,py,k,p,p.h<1))continue;out.push({id,v:v%4,x:px,y:py,k})}
 out.sort((a,b)=>a.y-b.y);out.forEach((q,i)=>{if(q.id==='oak'&&q.v===2){const a=q.x-.3*q.k,b=q.y-.44*q.k;if(a<g.s*.3||a>g.W-g.s*.3||out.some((z,j)=>j>i&&Math.abs(z.x-a)<DA[z.id].w*z.k+g.s*.1&&b>z.y-DA[z.id].h*z.k-g.s*.1))q.v=0}else if(q.id==='oak'&&q.v===0)q.v=1});return out}
function light(x,o){x.fillStyle='rgba(255,210,110,.28)';x.beginPath();x.arc(o.x,o.y,4*g.s/50,0,TAU);x.fill();x.fillStyle='#ffe08a';x.fillRect(o.x-1.1*g.s/50,o.y-1.3*g.s/50,2.2*g.s/50,2.6*g.s/50)}
function shade(x,a,b,w,no){if(no)return;x.fillStyle='rgba(18,12,38,.28)';x.beginPath();x.ellipse(a,b,w*1.08,Math.max(2,w*.2),0,0,TAU);x.fill()}
const FIRE=[[.5,.48],[.5,.54]],fire=()=>at(FIRE);

// ---- хто де живе ----
const SEAT=[[[.315,.49],[.405,.535]],[[.4,.4],[.442,.425]],[[.475,.37],[.485,.352]],[[.56,.375],[.535,.385]],[[.635,.425],[.575,.45]]],HERO=[[.665,.515],[.61,.565]];
// робоче місце біля будівлі: зсув у клітинках і що робить
const WORK={yush:[[-.06,.05,'cook']],kopy:[[1.05,.1,'stand']],vizo:[[1.05,.1,'stand']],koly:[[1.02,.1,'sing']],bary:[[.1,.14,'keg']],shch:[[.24,.08,'smith']],mlyn:[[-.8,.1,'sack']],farb:[[.07,.12,'stir']],svat:[[-.2,-.1,'love'],[.2,-.1,'love']],vezha:[[0,-1.52,'look']],dzvin:[[.74,.1,'stand']],any:[[-.75,.1,'stand']]};
// вулиці: ходять туди й назад. [прямо, боком], що несуть
const WALK=[[[.36,.635,.68,.64],[.5,.745,.69,.755],'viz'],[[.08,.235,.92,.23],[.2,.27,.82,.26],'doshka'],[[.3,.845,.72,.85],[.22,.95,.66,.95],'vidro'],[[.33,.72,.66,.725],[.24,.5,.38,.62],''],[[.05,.93,.3,.93],[.1,.86,.36,.68],'sino'],[[.93,.55,.68,.72],[.64,.86,.82,.7],'mishok'],[[.26,.035,.8,.035],[.3,.08,.72,.07],'']];
// просто стоять і говорять по двоє
const CHAT=[[[.42,.75,.54,.755],[.385,.9,.44,.9]],[[.05,.305,.14,.31],[.17,.4,.225,.4]],[[.86,.325,.95,.33],[.865,.33,.92,.33]],[[.72,.27,.8,.275],[.56,.74,.61,.74]],[[.27,.25,.36,.255],[.24,.25,.29,.25]]];
const BED=[[[.4,.285],[.385,.33]],[[.6,.29],[.54,.262]]],DIG=[[[.115,.79],[.12,.71]],[[.885,.805],[.9,.52]]];
let ros=[];
function people(n,skip,old){ros=[];const B=S.d.band.slice(0,S.d.band.length-skip),NM=P.NAMED,used=new Set(),cap=G.slow?12:g.land?26:24;const nb=buds().find(b=>b.need>n),nl=nb&&lot(nb),nq=nb&&art(nb.id),zone=nb?[nl.x-Math.max(nq.w*nl.k,46*g.u),nl.y-nq.h*nl.k,nl.x+Math.max(nq.w*nl.k,46*g.u),nl.y+(low(nb,nl)+.13)*nl.k]:null;
 const bad=(X,Y,k)=>!!zone&&X+.33*k>zone[0]&&X-.33*k<zone[2]&&Y>zone[1]&&Y-1.02*k<zone[3];
 const free=o=>{if(o.w){for(let i=0;i<=12;i++){const X=g.X(lerp(o.w[0],o.w[2],i/12)),y=lerp(o.w[1],o.w[3],i/12);if(bad(X,g.Y(y),g.K(y)))return false}return true}return!bad(o.x,o.y,o.k)};
 const add=(q,o)=>{if(!q||ros.length>=cap)return false;used.add(q.p);ros.push({p:q.p,c:q.c,...o,id:ros.length});return true};
 const open=buds().filter(b=>b.need<=n),has=id=>open.some(b=>b.id===id),find=p=>B.find(b=>b.p===p&&!used.has(p));
 const seats=old||[];seats.forEach((q,i)=>{const a=at(SEAT[(i+(seats.length<4?1:0))%5]);add(q,{x:a.x,y:a.y,k:a.k,act:'sit',seat:i})});
 // четверо знайомих мають свої місця
 const nm=(name,o,alt)=>{const q=find(NM[name]);if(q){if(alt&&!free(o)){const a=at(alt);o={...o,x:a.x,y:a.y,k:a.k}}add(q,{...o,name})}};
 if(has('vezha')){const l=lot({id:'vezha'});nm('Марко',{x:l.x,y:l.y-1.52*l.k,k:l.k*.9,act:'look',zy:l.y+.5,wait:((c&&c.sc||[]).find(s=>s.b.id==='vezha')||{done:0}).done})}else{const a=at([[.93,.215],[.8,.3]]);nm('Марко',{x:a.x,y:a.y,k:a.k,act:'look'},[[.5,.205],[.22,.88]])}
 {const a=at([[.285,.235],[.335,.205]]);nm('Гнат',{x:a.x,y:a.y,k:a.k,act:'rope'},[[.5,.205],[.22,.88]])}{const a=at(BED[0]);nm('Панас',{x:a.x,y:a.y,k:a.k,act:'sleep'})}{const a=at([[.745,.56],[.685,.59]]);nm('Марта',{x:a.x,y:a.y,k:a.k,act:'whistle'},[[.735,.675],[.755,.86]])}
 // господар кожної будівлі біля неї
 const later=[];for(const b of open){const w=WORK[b.id]||(b.id==='karu'||b.id==='kulia'?[]:WORK.any),l=lot(b);w.forEach((o,i)=>{if(o[2]==='look')return;let q=!i&&!b.diva&&G.Gurt&&G.Gurt.keeper?G.Gurt.keeper(b.id,B,S.d.druh&&S.d.druh.m):null;if(q&&(used.has(q.p)))q=null;later.push([q,{x:l.x+o[0]*l.k,y:l.y+o[1]*l.k,k:l.k*.96,act:o[2],b:b.id,wait:((c&&c.sc||[]).find(s=>s.b.id===b.id)||{done:0}).done,zy:l.y+(o[1]<0?1:o[1]*l.k),side:i}])})}later.forEach(q=>{if(q[0])used.add(q[0].p)});
 const pool=[];for(let i=B.length-1;i>=0;i--)if(!used.has(B[i].p)&&!pool.some(q=>q.p===B[i].p))pool.push(B[i]);let k=0;const nx=()=>pool[k++];later.forEach(([q,o])=>{if(free(o))add(q||nx(),o)});const guests=skip>0||c&&c.cs&&c.cs.nw.length;
 const L=g.land?1:0,wk=j=>{const w=WALK[j],a=w[L];if(!free({w:a})||guests&&(j===2||j===4||!j&&g.land))return;add(nx(),{act:'walk',w:a,prop:w[2],j})},ch=j=>{const a=CHAT[j][L];if(guests&&g.land&&(j===0||j===3))return;if(pool.length-k<2||[0,2].some(i=>!free({x:g.X(a[i]),y:g.Y(a[i+1]),k:g.K(a[i+1])})))return;for(const s of[0,1]){const y=a[s*2+1];add(nx(),{x:g.X(a[s*2]),y:g.Y(y),k:g.K(y),act:'chat',side:s,j})}},bd=j=>{if(j===0&&ros.some(r=>r.act==='sleep'))return;const a=at(BED[j]);if(n>(j?13:3)&&free(a))add(nx(),{x:a.x,y:a.y,k:a.k,act:'sleep'})},dg=j=>{const a=at(DIG[j]);if(n>(j?16:8)&&free(a))add(nx(),{x:a.x,y:a.y,k:a.k,act:'dig'})};
 // чергу складено так, щоб і восьмеро, і тридцятеро розійшлись по всьому селу
 [()=>wk(0),()=>dg(0),()=>ch(0),()=>wk(1),()=>bd(1),()=>wk(2),()=>g.land&&dg(1),()=>ch(1),()=>ch(2),()=>wk(4),()=>bd(0),()=>wk(5),()=>ch(3),()=>wk(3),()=>wk(6),()=>ch(4)].forEach(f=>{if(k<pool.length)f()})}
function walkAt(o,t){const[a,b,c,d]=o.w,T=9000+o.j*1700,q=((t+o.j*2900)%(T*2))/T,dir=q<1?1:-1,v=q<1?q:2-q,m=clamp((v-.08)/.84,0,1),y=lerp(b,d,m);return{x:g.X(lerp(a,c,m)),y:g.Y(y),k:g.K(y),go:v>.08&&v<.92,dir:(c>a?1:-1)*dir}}

// ---- слова: рід невідомий, тож жодного «сам» чи «я зробив» ----
const SAY=['Лук? Тепер це вішак.','Хто з’їв мою юшку?','Тут тихо. Аж дивно.','Раніше був наказ. Тепер обід.','Не стріляй! А, це ти. Звичка.','Паркан рівний. Майже.','На варті. Вартую юшку.','Поміняй мене місцями з котом.','Мій колишній ворог позичає сіль. І вертає!','Вдень гамак, увечері гамак. Служба!','Кажуть, тут ще й годують.','Нікому не кажи, але тут гарно.','А капітан досі нас рахує.','Ходімо до вогню, там місце є.','Шолом у ділі: у ньому ростуть квіти.','Сьогодні нікуди не біжу. Краса.'];
const BYC=['Лиси не крадуть курей. Лише позичають.','Щука на суші. Нічого, звикаю.','Кар! Жартую.','Рогами чіпляюсь за білизну.','Мед не чіпати. То мій.'];
const NMS={'Марта':['Свиснути? Тільки скажи.','Один свист, і всі біжать на обід.'],'Марко':['Звідси видно все. Навіть що в казані.','Внизу шумно. Нагорі саме добре.'],'Гнат':['Мотузку змотую. Буде гойдалка!','Тепер вона мене слухається. Майже.'],'Панас':['Хр-р-р… ще п’ять хвилин…','А? Вже вечеря?']};
const ACT={sleep:['Хр-р… не цілюсь… хр-р…','Ще хвилинку. Або дві.'],walk:['Несу. Куди, ще не знаю.','Обережно, спина!'],dig:['Морква росте вниз. Хто б подумав.','Капуста слухняніша за піхоту.'],chat:['Ми тут про погоду. Чесно.','А він мені: «Ой, вибач». І все!'],love:['Тс-с. У нас побачення.','Ми цілились одне в одного. Влучили.']};
const HUS={yush:['Юшка з усього, що було. Смачно!','Ложку бери свою.'],vizo:['І-го-го. Тобто: сідай, підвезу.','Кінь вернувся: тут краще годують.'],kopy:['І-го-го. Тобто: сіна вистачить.','Кінь вернувся: тут краще годують.'],koly:['Тс-с. Хтось уже спить.','Подушок досить на всіх.'],bary:['Тут квашена капуста. І трохи пороху.','Не переплутай бочки!'],shch:['Дзень! Куємо щити й сковорідки.','Мечі скінчились. І добре.'],mlyn:['Меле все. Навіть плітки.','Вітер є, млинці будуть.'],farb:['Якого кольору завтра?','Хто скупав кота в синьому?'],svat:['Гірко!','Хто наступний під вінець?'],vezha:['Видно стіни, поле й чиюсь білизну.'],dzvin:['Бам! Усі сюди. Або ні, як хочеш.'],karu:['Ще кружечок!'],kulia:['Нагорі ніхто не цілиться.']};
const BSND={yush:()=>A.drop(),kopy:()=>A.horse(),vizo:()=>A.horse(),koly:()=>A.calm(),bary:()=>A.drop(),shch:()=>A.clang(),mlyn:()=>A.step(),farb:()=>A.poof(),svat:()=>A.heart(),dzvin:()=>A.bell(),karu:()=>A.horse(),kulia:()=>A.poof()};
let say=null;
const seen=()=>{if(c&&c.built&&c.t>c.built.done+900)c.read=1};
const talk=(s,f,o)=>{seen();say={s,f,t:0,o}};
function tapMan(o){const L=o.name?NMS[o.name]:G.pick('selo2',[0,1,2])===0&&BYC[o.c]?[BYC[o.c]]:ACT[o.act]&&G.pick('selo3',[0,1,2])<2?ACT[o.act]:SAY;const s=L.length>3?G.pick('selo1',L):L[(o.nt=(o.nt===undefined?-1:o.nt)+1)%L.length];o.hop=now();if(o.name==='Марта')A.whistle();else A.angry(o.c);talk(s,()=>over(o,o.pos),o)}
function tapHut(b){const k=lot(b);const L=HUS[b.id]||['Стук-стук. Хто там?'];b.nt=(b.nt===undefined?-1:b.nt)+1;b.hop=now();(BSND[b.id]||A.wall)();talk(L[b.nt%L.length],()=>({x:k.x,y:k.y-art(b.id).h*k.k*.78}),b)}

// ---- вхід: після рівня або з мапи ----
const nAll=()=>c?c.n:0;let c=null;
const Se={count:cnt,buds,_:()=>({c,ros,g,DC,HL,geo,thing,spotOf}),
 // n людей уже полічено; список подій складаємо наперед, а крок лише проходить повз них
 enter(o={}){const nw=o.visit?[]:Scr.newbies||[],had=!!S.d.selo,n0=S.d.selo&&S.d.selo.n||0;const q=S.d.selo||(S.d.selo={n:0,v:0});q.n=S.d.band.length<400?S.d.band.length:Math.max(400,n0+(o.visit?0:nw.length));const n=q.n,cc=calm(),first=!had&&n-nw.length>=3;
  const base=first?0:Math.min(q.v,n),pre=Math.max(base,n-nw.length);c={visit:!!o.visit,n,base,pre,ev:[],t:0,pop:new Map(),up:new Map(),built:null,lapse:0,first,cs:o.visit?null:Scr.camp,bp:0};SP={};bk='';g=geo(n);say=null;
  const k=c.cs?c.cs.nw.length:0,f=cc?.35:1;let T=0;const all=buds();
  // 1. що назбиралось без показу: швидка перемотка від вогнища до села
  if(pre>base){const m=pre-base;c.lapse=m>=6&&!cc?Math.min(3300,900+m*38):Math.min(500,m*70)*f;const TL=c.lapse;for(let i=base;i<pre;i++)c.pop.set(i,150+TL*Math.pow((i-base)/m,.8));if(m>=6)for(const b of all)if(b.need>base&&b.need<=pre)c.up.set(b.id,{t:150+TL*Math.pow((b.need-base)/m,.8),ms:cc?200:420,quick:1});T=TL+(TL>900?500:0)}
  // 2. новенькі заходять, шолом летить і стає чимось корисним
  c.t0=T;c.in=[];for(let i=0;i<k;i++){const t=T+(cc?0:i*240),idx=n-nw.length+i,has=i<nw.length;c.in.push({t,ms:cc?1:640,off:t+(cc?0:690),land:t+(cc?60:1210),idx:has?idx:-1});if(has)c.pop.set(idx,t+(cc?60:1210))}for(let i=k;i<nw.length;i++)c.pop.set(n-nw.length+i,T+1300*f+(i-k)*90);
  T+=k?(cc?200:1300+(k-1)*240):0;if(nw.length>k)T+=(nw.length-k)*90;
  // 3. нова будівля: одна сцена на кожну, якої ще не бачили
  c.sc=[];for(const b of all)if(b.need>base&&b.need<=n&&!c.up.has(b.id)){const a=T+(cc||art(b.id).sky?150:750),m=cc?300:1250;c.up.set(b.id,{t:a,ms:m});c.sc.push({b,t:a,done:a+m});T=a+m+1600}
  c.say=k||c.sc.length?T+(c.sc.length?300:0):700;c.end=T;
  q.v=c.sc.length?Math.min(n,c.sc[0].b.need-1):n;S.save();
  for(const[i,t]of c.pop)c.ev.push([t,()=>popped(i)]);c.in.forEach((q,i)=>c.ev.push([q.t+120,()=>A.step()],[q.off,()=>A.pull(6)]));for(const[id,u]of c.up){const l=()=>lot(all.find(b=>b.id===id));if(u.quick)c.ev.push([u.t,()=>{A.drop();dust(l(),5)}]);else{for(const d of cc?[0]:[0,380,760])c.ev.push([u.t+d,()=>{A.wall();A.vib(10);dust(l(),9)}]);const s=c.sc.find(z=>z.b.id===id),j=c.sc.indexOf(s);c.ev.push([u.t,()=>{q.v=c.sc[j+1]?Math.min(n,c.sc[j+1].b.need-1):n;S.save()}],[s.done,()=>{c.built=s;A.word(9);A.vib([20,40,30]);const z=l(),y=z.y-art(id).h*z.k*.6;fx.part(z.x,y,26,{k:'conf',c:Art.HOUSES.map(h=>h.c).concat('#fff'),v:260,up:120,g:340,l:1100,s:4.5,dr:.8});fx.part(z.x,y,8,{k:'star',c:['#ffe07a','#fff'],v:150,s:6,g:60,l:700})}])}}
  c.ev.sort((a,b)=>a[0]-b[0]);people(n,nw.length,c.cs?c.cs.old:S.d.band.filter(z=>!Object.values(P.NAMED).includes(z.p)).slice(-5));fx.clear()},
 leave(){c=null;SP={};bg=null;bk=''},
 // з мапи
 open(from){Scr.go(()=>{Scr.at='camp';Scr.camp={visit:1,id:Math.min(S.d.open,G.LEVELS.length),t:0,old:[],nw:[],more:0};G.endless=false;Se.enter({visit:1})},from)},
 step(dt){if(!c)return;if(Scr.at!=='camp'){if(!Scr.wipe||Scr.at==='play'||Scr.at==='map')Se.leave();return}if(!Scr.wipe||c.t>0||Scr.wipe.k<.6)c.t+=dt;let q=0;while(c.ev.length&&c.t>=c.ev[0][0]){const e=c.ev.shift();c.hush=q++>5||c.t-e[0]>400;e[1]()}if(say&&(say.t+=dt)>2600)say=null},
 running:()=>!!c&&c.t<c.end,skip(){if(!c)return;c.skip=1;c.t=Math.max(c.t,c.end+20)},
 draw(x){if(!c)Se.enter({visit:Scr.camp&&Scr.camp.visit});draw(x)},
 // кнопка на мапі
 mapBtn(x,a,b,s){U.btn(x,'mselo',a,b,s,s,{icon:'none',kind:'dark',r:s/2,f:()=>Se.open({x:a,y:b})});const k=U.k('mselo');x.save();x.translate(a,b+k*2);x.scale(s*.5*(1-k*.05),s*.5*(1-k*.05));x.translate(0,.5);x.lineJoin='round';AR.hut(x,0,1);x.restore()}};
function popped(i){if(c.hush||c.skip)return;const o=spotOf(i);if(!(c.lapse&&c.t<c.t0&&i%3))A.join((i%5));fx.part(o.x,o.y-o.k*.2,o.hut||o.far?4:7,{k:'puff',c:['#fff3dc','#d9c7a5'],v:60,s:o.hut?3:5,g:-20,l:420,dr:3});if(!o.far)fx.part(o.x,o.y-o.k*.6,3,{k:'star',c:['#ffe07a','#fff'],v:70,s:4,g:20,l:500})}
function dust(l,n){if(c.hush||c.skip)return;fx.part(l.x,l.y,n,{k:'puff',c:['#fff3dc','#cdb9a0','#e6d5bb'],v:120,s:l.k*.13,g:-30,l:560,dr:3,r:l.k*1.5})}

// ---- кадр ----
function draw(x){const t=c.t,cc=calm(),cs=Scr.camp;{const q=geo(c.n);if(q.W!==g.W||q.H!==g.H||q.s!==g.s||V.dpr!==g.d){const o=c.cs?c.cs.old:null;g=q;g.d=V.dpr;SP={};bk='';people(c.n,c.cs?(Scr.newbies||[]).length:0,o||S.d.band.filter(z=>!Object.values(P.NAMED).includes(z.p)).slice(-5))}}
 const{W,H,u,land}=g,T=now();
 x.save();// від'їзд: коли село переростає екран, камера відступає
 const z0=zoom(Math.max(c.base,0),big()),zk=cc?1:lerp(z0/g.z,1,E.io(clamp((t-(c.lapse>900?200:0))/(c.lapse>900?c.lapse:1100),0,1)));if(zk!==1){x.translate(g.cx,g.ay);x.scale(zk,zk);x.translate(-g.cx,-g.ay)}
 let solid=c.base;const waiting=[...c.pop.keys()].filter(i=>t<c.pop.get(i)+320);if(!waiting.length)solid=c.n;const B=back(cs.id,solid);x.drawImage(B,0,0,W,H);
 if(!cc&&!G.slow&&lookOf(cs.id)!==0)G.Field.air(x,cs.id,T,cc);
 const F=fire(),fk=cc?0:Math.sin(T*.013)*.03+Math.sin(T*.031)*.02;{const R=g.s*(c.n<11?6.6:5.4),q=Math.min(1,(F.y-g.hz+g.s*.9)/R),gr=x.createRadialGradient(0,0,6,0,0,R);gr.addColorStop(0,'rgba(255,176,74,'+(.5+fk)+')');gr.addColorStop(.35,'rgba(244,142,60,'+(c.n<11?.27:.2)+')');gr.addColorStop(1,'rgba(200,90,40,0)');x.save();x.translate(F.x,F.y);x.scale(1,q);x.fillStyle=gr;x.fillRect(-R,-R,R*2,R*2);x.restore()}
 // світлячки між деревами
 if(!G.slow&&lookOf(cs.id)<2&&DC.length)for(let i=0;i<(land?18:8);i++){const o=DC[Math.floor((i+.5)*DC.length/(land?18:8))],b=cc?.7:.5+.5*Math.sin(T*.0016+i*2.1);if(b<.15)continue;const a=o.x+(i%2?1:-1)*o.k*.5+(cc?0:Math.sin(T*.0005+i)*o.k*.35),e=o.y-o.k*(.35+i%3*.25)+(cc?0:Math.cos(T*.0007+i*1.7)*o.k*.16);x.globalAlpha=b;x.fillStyle='rgba(255,226,122,.22)';x.beginPath();x.arc(a,e,g.s*.085,0,TAU);x.fill();x.fillStyle='#ffe89a';x.beginPath();x.arc(a,e,g.s*.03,0,TAU);x.fill()}x.globalAlpha=1;
 const L=[],hot=[];
 // дрібниці: стійкі вже на тлі, високі й щойно поставлені малюємо тут
 const n1=c.n;for(let i=0;i<n1;i++){const tp=c.pop.get(i),th=thing(i),fresh=tp!==undefined&&solid<c.n;if(fresh&&t<tp)continue;const id=th.g!==undefined?THINGS[th.g][0]:null,ar=id&&IA[id];if(!fresh&&i<solid&&!(ar&&(ar.up||ar.live)))continue;const o=spotOf(i),e=fresh&&!cc?clamp((t-tp)/320,0,1):1,q=e<1?E.back(e):1;L.push({y:ar&&ar.flat?g.hz-2:o.y,f:()=>{if(o.far){light(x,o);return}x.save();x.translate(o.x,o.y);if(q!==1)x.scale(lerp(1.25,1,e)*Math.max(.05,Math.min(1.1,e*3)),Math.max(.05,q));if(o.hut)put(x,hspr(colorOf(i),i%4,o.k),0,0,o.k);else{shade(x,0,0,o.k*ar.w,ar.flat);if(id==='kury'&&!cc)x.translate(Math.sin(T*.0007)*o.k*.25,-Math.abs(Math.sin(T*.006))*(Math.sin(T*.0011)>.5?3:0));put(x,ispr(id,colorOf(i),o.k),0,0,o.k)}x.restore()}});if(id==='kury')hot.push(['kury',o.x-22,o.y-26,44,32,()=>{A.nobody();talk('Ко-ко?',()=>({x:o.x,y:o.y-o.k*.3}))}])}
 // будівлі
 const all=buds(),nx=nextOf(t);for(const b of all){const p=c.up.get(b.id),on=b.need<=c.n&&(!p||t>=p.t);if(!on&&b!==nx)continue;const l=lot(b),a=art(b.id);if(!on){L.push({y:l.y,f:()=>plan(x,b,l,t)});continue}const e=p?clamp((t-p.t)/p.ms,0,1):1;L.push({y:l.y,f:()=>house(x,b,l,a,e,p,t,T)});if(e>=1)hot.push(['b'+b.id,l.x-a.w*l.k,l.y-a.h*l.k,a.w*2*l.k,a.h*l.k,()=>tapHut(b)])}
 // люди
 const helpers=c.sc.find(s=>t>s.t-200&&t<s.done+900);for(const o of ros){const i0=c.lapse>900?150+(c.lapse)*(o.id+1)/(ros.length+1):0;if(t<i0||o.wait&&t<o.wait)continue;let m=o.act==='walk'?walkAt(o,cc?o.j*5000:T):o;if(o.seat!==undefined&&o.seat<3-Math.min(3,c.in.length)){const cw=crew(c.in.length+o.seat,{x:o.x,y:o.y,k:o.k},t);if(cw){L.push({y:cw.y,f:()=>builder(x,o,cw)});continue}}const hp=o.hop!==undefined&&T-o.hop<420&&!cc?Math.sin((T-o.hop)/420*Math.PI)*.22:0,bk0=c.sc.length&&helpers&&!cc&&o.act!=='sleep'&&o.act!=='love'?Math.abs(Math.sin(T*.012+o.id))*.1:0;o.pos={x:m.x,y:m.y-.68*m.k};const e=i0||o.wait?clamp((t-(o.wait||i0))/250,0,1):1;L.push({y:o.zy||m.y,f:()=>person(x,o,m,T,hp+bk0,cc,e,!!helpers&&o.act!=='sleep')});const w=Math.max(34,m.k*.72);hot.push(['p'+o.id,m.x-w/2,m.y-m.k*.72,w,m.k*1.08,()=>tapMan(o),m.y])}
 // новенькі
 const inn=arrivals(x,L,hot,t,T,cc);
 // вогонь і блазень
 L.push({y:F.y+1,f:()=>flame(x,F,T,cc)});hot.push(['fire',F.x-22*u,F.y-34*u,44*u,44*u,()=>{A.crack();fx.part(F.x,F.y-F.k*.5,12,{c:['#ffe27a','#ff9a35'],v:90,up:90,g:-20,s:2.6,l:900,dr:1});talk('Трісь!',()=>({x:F.x,y:F.y-F.k*.9}))}]);
 const he=at(HERO);if(c.hh===undefined)c.hh=-1e9;const hj=!cc&&T-c.hh<460?Math.sin((T-c.hh)/460*Math.PI)*.4:0;L.push({y:he.y,f:()=>{x.save();x.translate(he.x,he.y-.36*he.k);x.scale(he.k,he.k);x.save();x.translate(0,.34);Art.blit(x,Art.shadow());x.restore();x.translate(0,-hj);const h=spr('hero'+(cc?0:Math.round(Math.sin(T*.003)*1.4)),he.k,-.75,-.95,.75,.5,z=>Art.blit(z,Art.hero(cc?0:Math.round(Math.sin(T*.003)*1.4))));put(x,h,0,0,1);const w=c.in.length&&t<c.in[c.in.length-1].off;Art.face(x,w?.9:0,w?.5:0,'joy',T%3100<110);x.restore()}});hot.push(['hero',he.x-22*u,he.y-he.k,44*u,he.k*1.1,()=>{c.hh=now();A.bounce();talk(G.pick('selo4',['Дзень-дзень!','Де всі, там і я.','Ну що, підставимо ще когось?']),()=>({x:he.x,y:he.y-he.k*1.05}))}]);
 L.sort((a,b)=>a.y-b.y);c.sg=c.sh=null;for(const o of L)o.f();if(c.sg&&!hid(c.br))c.sg();{const s=c.sc.find(s=>t>=s.done&&t<s.done+READY);if(s){const l=lot(s.b),e=cc?1:E.back(clamp((t-s.done)/220,0,1));x.save();x.translate(l.x,l.y+low(s.b,l)*l.k);x.scale(e,e);x.translate(-l.x,-l.y-low(s.b,l)*l.k);sign(x,l.x,l.y+low(s.b,l)*l.k,0,null);x.restore()}}// табличка поверх людей, щоб її завжди було видно
 // шоломи в польоті
 for(const q of c.in)if(t>=q.off&&t<q.land&&q.idx>=0&&!cc){const e=(t-q.off)/(q.land-q.off),o=spotOf(q.idx),a=lerp(q.x,o.x,E.io(e)),b=lerp(q.y-.62*q.k,o.y-o.k*.4,e)-Math.sin(e*Math.PI)*g.s*1.5,k=lerp(q.k,Math.max(o.k*.6,g.s*.3),e);x.save();x.translate(a,b);x.rotate(e*TAU*(o.x<q.x?-1.5:1.5));AR.helm(x,0,0,k,q.c);x.restore()}
 fx.draw(x);x.restore();
 // дотики: люди поверх будівель, що ближче, те й перше. Порожня земля промотує сцену
 U.hit('ground',0,g.hz-50*u,W,H-g.hz+50*u,()=>{if(Se.running())Se.skip();else{seen();c.hh=now();A.bounce()}},{quiet:1,exact:1});if(!Se.running()||c.lapse<900)hot.sort((a,b)=>(a[0][0]==='b'?0:1)-(b[0][0]==='b'?0:1)||(a[6]||0)-(b[6]||0)).forEach(q=>U.hit('s'+q[0],q[1],q[2],q[3],q[4],q[5],{quiet:1,exact:1}));
 if(c.sh&&!Se.running())U.hit(...c.sh,{quiet:1});
 head(x,t);
 // розмови
 const ln=cs.line;let br=null;if(ln&&!c.visit&&!say){const t0=c.say,nn=ln.t.filter(z=>z.w==='new').length>1;ln.t.forEach((q,i)=>{const two=nn&&q.w==='new',t1=t0+(two&&i?2500:i*1200),k=clamp((t-t1)/160,0,1);if(k<=0||two&&!i&&t>t0+2400||t>t1+3400+q.s.length*45)return;let p=null;if(q.w==='old'){const o=ros.find(z=>z.seat===ln.by);p=over(o,o&&o.pos)}else p=inn[q.i||0];if(p){br=bub(x,q.s,p,cc?1:k)}})}
 if(say){const p=say.f();if(p){br=bub(x,say.s,p,cc?1:clamp(say.t/140,0,1))}}c.br=br;
 foot(x,t)}
// у великому вікні хмаринка стає просто над тим, хто говорить, і з краю теж: speech() береже боки під кнопки, а вони нижче
function bub(x,s,p,k){const sa=V.sa,e=p.y<g.by-g.bh?10-186*V.u:0;if(big())V.sa={...sa,l:e,r:e};const r=cloud(x,s,p.x,p.y);Scr.kit.speech(x,s,p.x,p.y,k,true);V.sa=sa;return r}
// де ляже хмаринка: ті самі розміри, що в speech() зі screens.js. Табличку під нею ховаємо
function cloud(x,s,a,b){const u=V.u,f=16.5,sd=V.land?186*u+V.sa.l:10,sr=V.land?186*u+V.sa.r:10,w=Math.min(V.land?V.w-sd-sr-28*u:V.w*.74,(V.land?520:290)*u);x.font=G.font(f*u,700);const tw=Math.min(w,x.measureText(s).width+2),ph=U.wrap(x,s,0,0,f,tw+1,{dry:1,w:700})+15*u,pw=tw+28*u,cx=clamp(a,pw/2+sd,V.w-pw/2-sr);return[cx-pw/2,b-11*u-ph,cx+pw/2,b]}
// млин і вежа стоять над іншими дахами, тож їхня табличка вища
const low=(b,l)=>l.gy<0&&b.id!=='karu'&&!art(b.id).sky?.34:.68;
function hid(r){const b=nextOf(c.t);if(!r||!b)return false;const l=lot(b),y=l.y+low(b,l)*l.k,w=52*g.u;return l.x+w>r[0]&&l.x-w<r[2]&&y+4>r[1]&&y-28*g.u<r[3]}
// хто сидить біля вогню, говорить понад усіма головами півкола
const over=(o,p)=>{if(!p||!o||o.act!=='sit')return p;const s=ros.filter(z=>z.act==='sit'&&z.pos);return{x:p.x,y:Math.min(...s.map(z=>z.pos.y-.12*z.k))}};
// скільки стоїть «Готово!», перш ніж з'явиться контур наступної: щоб нове число не здалось кроком назад
const READY=1500;
// наступна будівля, контур якої видно
function nextOf(t){const all=buds();for(const s of c.sc)if(t<s.done+READY)return t<s.t?s.b:null;return all.find(b=>b.need>c.n)||null}
const left=(b,t)=>{let k=c.n;if(c.sc.some(s=>s.b===b))k=Math.min(k,b.need);let m=0;for(const[i,tp]of c.pop)if(t<tp)m++;return Math.max(0,b.need-(k-m))};
function plan(x,b,l,t){const all=buds(),i=all.indexOf(b),p0=i?all[i-1].need:0,lf=left(b,t),fr=clamp(1-lf/(b.need-p0),0,1),a=art(b.id),s=bspr(b.id,l.k),gh=ghost(b.id,l.k);if(c.lapse>900&&t<c.t0)return;if(c.gb!==b.id){c.gb=b.id;c.gf=fr;c.ga=c.sc.length&&t>c.sc[0].t?t:-1e4}const ga=calm()?1:clamp((t-c.ga)/350,0,1);x.globalAlpha=ga;put(x,gh,l.x,l.y,l.k);c.gf+=(fr-c.gf)*.12;if(Math.abs(fr-c.gf)<.002)c.gf=fr;
 // зведене знизу росте з кожною людиною
 const f=c.gf*.6;if(c.gf>.25){const h=(a.h*f+.24)*l.k,sh=s.height*(h/(s.b[3]*l.k));x.drawImage(s,0,s.height-sh,s.width,sh,l.x+s.b[0]*l.k,l.y+.24*l.k-h,s.b[2]*l.k,h);x.strokeStyle='#fff3cf';x.lineWidth=2;x.lineCap='round';x.beginPath();x.moveTo(l.x-a.w*.9*l.k,l.y-a.h*f*l.k);x.lineTo(l.x+a.w*.9*l.k,l.y-a.h*f*l.k);x.stroke()}x.globalAlpha=1;
 if(lf)c.sg=()=>sign(x,l.x,l.y+low(b,l)*l.k,lf,b)}
function sign(x,a,b,n,bd){const u=Math.max(.92,g.u),s=bd?'ще '+n:'Готово!';x.font=G.font(15*u,800);const w=x.measureText(s).width+(bd?38:22)*u,h=25*u;a=clamp(a,w/2+6,g.W-w/2-6);const y=b-h*.55;x.fillStyle=INK;x.fillRect(a-3.5*u,y,7*u,h*.5+9*u);x.fillStyle='#8a5630';x.fillRect(a-1.6*u,y,3.2*u,h*.5+7.5*u);x.fillStyle=INK;x.beginPath();rr(x,a-w/2-2.4,y-h/2-2.4,w+4.8,h+4.8,8*u);x.fill();x.fillStyle=bd?'#ffe3a6':'#a6e07e';x.beginPath();rr(x,a-w/2,y-h/2,w,h,6*u);x.fill();U.text(x,s,bd?a-9*u:a,y+1,15*u,{raw:1,w:800,c:INK});if(!bd)return;const p=a+w/2-14*u;x.fillStyle='#8c4a86';x.beginPath();x.arc(p,y-4.2*u,4.4*u,0,TAU);x.fill();x.beginPath();x.moveTo(p-7*u,y+9*u);x.quadraticCurveTo(p-7*u,y+.6*u,p,y+.6*u);x.quadraticCurveTo(p+7*u,y+.6*u,p+7*u,y+9*u);x.closePath();x.fill();
 c.sh=['plan',a-w/2-6,y-h/2-10,w+12,h+20,()=>{A.step();talk('Тут буде '+bd.bud.toLowerCase()+'. '+need(n)+'!',()=>({x:a,y:y-h*.6}))}]}
const need=n=>{const a=n%10,b=n%100;return'Ще '+n+' '+(a===1&&b!==11?'людина':a>1&&a<5&&(b<12||b>14)?'людини':'людей')};
function house(x,b,l,a,e,p,t,T){x.save();x.translate(l.x,l.y);if(!a.sky)shade(x,0,0,l.k*a.w,0);else if(!calm())x.translate(Math.sin(T*.0006)*4,Math.sin(T*.0011)*4);const s=bspr(b.id,l.k),cc=calm();
 if(e<1&&!cc){if(p.quick){const q=E.back(e);x.scale(lerp(.7,1,Math.min(1,q)),Math.max(.03,q));put(x,s,0,0,l.k)}else{ // три удари: стіни, верх, дах
   const st=Math.min(2,Math.floor((t-p.t)/380)),lc=clamp(((t-p.t)-st*380)/240,0,1),f=[.45,.75,1.12][st],f0=[.12,.45,.75][st],v=lerp(f0,f,E.back(lc)),h=Math.min(s.b[3],a.h*v+.24)*l.k,sh=s.height*(h/(s.b[3]*l.k)),sq=1+(1-lc)*.07;put(x,ghost(b.id,l.k),0,0,l.k);x.scale(sq,1/sq);x.drawImage(s,0,s.height-sh,s.width,sh,s.b[0]*l.k,.24*l.k-h,s.b[2]*l.k,h)}x.restore();return}
 if(cc&&e<1)x.globalAlpha=e;let hp=b.hop!==undefined&&T-b.hop<360&&!cc?Math.sin((T-b.hop)/360*Math.PI):0;const fr=p&&!p.quick&&!cc?clamp((t-p.t-p.ms)/420,0,1):1;if(fr<1)hp+=Math.sin(fr*Math.PI)*1.6;if(hp)x.scale(1+hp*.035,1-hp*.05);put(x,s,0,0,l.k);if(a.over){x.scale(l.k,l.k);x.lineJoin='round';const ring=b.id==='dzvin'&&b.hop!==undefined&&T-b.hop<1500?Math.sin((T-b.hop)*.012)*.45*(1-(T-b.hop)/1500):cc?0:Math.sin(T*.0016)*.05;if(b.id!=='vezha'){a.over(x,cc?400:T,ring)}}x.restore();
 // дим
 const sm={koly:[.42,-1.72],shch:[.57,-1.98],farb:[.12,-1.6],yush:[.31,-.72]}[b.id];if(sm&&!cc&&!G.slow)for(let i=0;i<3;i++){const q=((T*.00028+i/3+sm[0])%1),r=(.07+q*.13)*l.k;x.globalAlpha=(1-q)*.42*Math.min(1,q*6);x.fillStyle='#f3ecff';x.beginPath();x.arc(l.x+(sm[0]+Math.sin(q*5+i)*.09+q*.18)*l.k,l.y+(sm[1]-q*.75)*l.k,r,0,TAU);x.fill()}x.globalAlpha=1}
function person(x,o,m,T,hop,cc,e,busy){const k=m.k,id=o.p,c0=o.c,bl=(T+o.id*733)%4300<130,md=q=>q==='ok'&&bl?'shut':q;x.save();x.translate(m.x,m.y-.36*k);if(e<1)x.globalAlpha=e;const a=o.act;
 if(a==='sleep'){shade(x,0,.3*k,k*.62);const wake=o.hop!==undefined&&T-o.hop<900;x.translate(0,cc?0:Math.sin(T*.002+o.id)*.6);put(x,sleeper(id,c0,k),0,.08*k,k);if(!cc&&!wake)for(let i=0;i<3;i++){const q=(T*.00035+i/3+o.id*.2)%1;x.globalAlpha=Math.min(1,(1-q)*1.6)*Math.min(1,q*5);U.text(x,'z',(-.1+q*.32+i*.04)*k,(-.4-q*.62)*k,(.2+q*.13)*k,{raw:1,w:900,c:'#fff',st:INK,sw:.3})}x.restore();return}
 if(a!=='look'||!o.zy||o.name!=='Марко'||o.zy<=m.y){x.save();x.translate(0,.34*k);x.scale(k,k);Art.blit(x,Art.shadow());x.restore()}
 if(a==='sit'){const lx=o.x<fire().x?1:-1;put(x,sitter(id,c0,{mood:md(busy?'joy':o.seat!==undefined&&Scr.camp.line&&Scr.camp.line.by===o.seat?'joy':'ok'),lx},k),0,-hop*k+(cc?0:Math.sin(T*.003+o.id*1.3)*.8),k);x.restore();return}
 if(a==='walk'){const st=m.go&&!cc?(Math.floor(T*.007+o.j)%2?1:-1):0,pr=o.prop;x.translate(0,-(m.go&&!cc?Math.abs(Math.sin(T*.011+o.j))*.07:0)*k-hop*k);if(pr==='viz'||pr==='vidro'){put(x,man(id,c0,{mood:md('ok'),lx:m.dir,step:st},k),0,0,k);x.scale(k,k);x.translate(m.dir*.32,.3);bucket(x)}else{put(x,man(id,c0,{mood:md('ok'),lx:m.dir,step:st,arms:pr?1:0},k),0,0,k);if(pr){x.scale(k,k);x.translate(0,-.42);if(pr==='doshka'){x.translate(0,.42);plank(x)}else if(pr==='sino')AR.snip(x);else AR.sack(x,0,.02,.62)}}x.restore();return}
 let mood='ok',arms=0,lx=0,step=0;const sw=cc?.3:T*.006+o.id;
 if(busy){mood='joy'}else if(a==='chat'){const me=Math.floor(T/1700+o.j)%2===o.side;mood=me?'joy':'ok';lx=o.side?-1:1}else if(a==='love'){mood='joy';lx=o.side?-1:1}else if(a==='look'){arms=0;lx=Math.sin(T*.0008)>.3?1:Math.sin(T*.0008)<-.3?-1:0}else if(a==='sing')mood='shut';else if(a==='whistle')mood='ok';else if(a==='sack')arms=1;
 x.translate(a==='love'&&!cc?Math.sin(T*.003)*.03*k*(o.side?-1:1):0,-hop*k+(cc?0:Math.sin(T*.003+o.id*1.7)*.012*k));put(x,man(id,c0,{mood:md(mood),arms,lx},k),0,0,k);x.scale(k,k);x.lineJoin='round';
 if(a==='cook'||a==='stir'){const q=cc?0:Math.sin(sw)*.07;AR.line(x,.045,'#e8c79a',.27,.12,.4+q,-.12);if(a==='cook')Art.sh(x,'#fff',x=>{x.moveTo(-.2,-.42);x.lineTo(.2,-.42);x.lineTo(.2,-.52);x.quadraticCurveTo(.36,-.6,.2,-.7);x.quadraticCurveTo(0,-.84,-.2,-.7);x.quadraticCurveTo(-.36,-.6,-.2,-.52);x.closePath()},.04)}
 else if(a==='smith'){const q=cc?.4:(T%900)/900;hammer(x,q);if(!cc&&q>.74&&q<.9){x.fillStyle='#ffe27a';for(let i=0;i<5;i++){const a=-2.6+i*.5,d=.1+(q-.74)*2;x.beginPath();x.arc(.5+Math.cos(a)*d,.04+Math.sin(a)*d,.03,0,TAU);x.fill()}}}
 else if(a==='keg'){x.translate(.42,.36);Art.sh(x,'#a86f3f',Art.el(0,-.19,.19),.045);Art.sh(x,'#c9874d',Art.el(0,-.19,.12),.03);x.rotate(0)}
 else if(a==='dig'){const q=cc?0:Math.max(0,Math.sin(sw*.8))*.35;x.translate(.28,.12);x.rotate(.25+q);AR.line(x,.045,'#c98e55',0,.24,0,-.5);Art.sh(x,'#a3a7ba',x=>rr(x,-.17,.2,.2,.09,.02),.035)}
 else if(a==='sing'&&!cc){for(let i=0;i<2;i++){const q=(T*.0004+i/2)%1;x.globalAlpha=Math.min(1,(1-q)*2)*Math.min(1,q*5);AR.note(x,.34+q*.2+i*.1,-.3-q*.5,.24)}}
 else if(a==='love'&&!cc&&o.side===0){for(let i=0;i<2;i++){const q=(T*.00033+i/2)%1;x.globalAlpha=Math.min(1,(1-q)*2)*Math.min(1,q*5);AR.heart(x,.2+Math.sin(q*6)*.07,-.5-q*.55,.085)}}
 else if(a==='sack')AR.sack(x,0,-.4,.6);
 else if(a==='rope'){const q=cc?0:Math.sin(sw*.7)*.03;for(const[w,cl]of[[.075,INK],[.042,'#e9cf98']]){Art.sh(x,0,z=>{z.moveTo(.3,.3);z.quadraticCurveTo(.5,.42,.62,.36);z.quadraticCurveTo(.74,.3,.86,.37)},w,cl)}for(const[d,r]of[[0,.17],[.03,.13],[-.02,.2]])for(const[w,cl]of[[.075,INK],[.042,'#e9cf98']])Art.sh(x,0,Art.el(.27+d,.2+q,r*.62,r),w,cl);Art.sh(x,G.Art.SKIN[0],Art.el(.24,.08+q,.05),.03)}
 else if(a==='whistle'){AR.thin(x,.022,INK,-.1,.05,0,.18);AR.thin(x,.022,INK,.1,.05,0,.18);Art.sh(x,GOLD,Art.el(0,.2,.06,.05),.03)}
 else if(a==='chat'&&!busy){const me=Math.floor(T/1700+o.j)%2===o.side;if(me){x.translate(o.side?-.3:.3,-.62);Art.sh(x,'#fff8ea',z=>rr(z,-.2,-.13,.4,.24,.11),.04);x.fillStyle=INK;for(let i=-1;i<2;i++){x.beginPath();x.arc(i*.1,-.01+(cc?0:Math.sin(T*.01+i)*.02),.028,0,TAU);x.fill()}}}
 x.restore();if(a==='look'&&o.name==='Марко'&&o.zy>m.y){const l=lot({id:'vezha'});x.save();x.translate(l.x,l.y);x.scale(l.k,l.k);x.lineJoin='round';BA.vezha.over(x);x.restore()}}
const bucket=x=>{Art.sh(x,0,z=>z.arc(0,-.24,.12,Math.PI,0),.03);Art.sh(x,'#a86f3f',z=>{z.moveTo(-.14,-.24);z.lineTo(-.1,0);z.lineTo(.1,0);z.lineTo(.14,-.24);z.closePath()},.04);Art.sh(x,'#7ec3ea',Art.el(0,-.24,.14,.04),.03)};
function flame(x,F,T,cc){x.save();x.translate(F.x,F.y);const q=F.k*.5,u=F.k/50;x.lineCap='round';x.fillStyle='rgba(30,16,40,.35)';x.beginPath();x.ellipse(0,2,q*1.3,q*.36,0,0,TAU);x.fill();for(let i=0;i<9;i++){const a=i*TAU/9;x.fillStyle=INK;x.beginPath();x.ellipse(Math.cos(a)*q*1.15,2+Math.sin(a)*q*.34,6.4*u,4.8*u,0,0,TAU);x.fill();x.fillStyle=i%2?'#a3a7ba':'#8a8fa6';x.beginPath();x.ellipse(Math.cos(a)*q*1.15,1+Math.sin(a)*q*.34,5*u,3.6*u,0,0,TAU);x.fill()}
 for(const[a,w,c1]of[[.35,12,INK],[.35,7.6,'#7d4b2a'],[-.35,12,INK],[-.35,7.6,'#95592f']]){x.save();x.rotate(a);x.strokeStyle=c1;x.lineWidth=w*u;x.beginPath();x.moveTo(-q*.8,0);x.lineTo(q*.8,0);x.stroke();x.restore()}
 for(const[c1,z,ph]of[['#f0592b',1.25,0],['#ff9a35',.95,1.4],['#ffe27a',.58,2.6]]){const h=cc?0:Math.sin(T*.011+ph)*.09+Math.sin(T*.023+ph)*.05,f=q*z;x.fillStyle=c1;x.beginPath();x.moveTo(-f*.5,0);x.quadraticCurveTo(-f*.78,-f*.7,-f*.12+h*f,-f*(1.55+h));x.quadraticCurveTo(f*.05,-f*1.0,f*.28,-f*(1.15-h));x.quadraticCurveTo(f*.8,-f*.5,f*.48,0);x.quadraticCurveTo(0,f*.22,-f*.5,0);x.fill()}x.restore()}
// хто будує: біжить із дошкою, б'є молотком, радіє й вертається. h це домівка, i номер у бригаді
function crew(i,h,t){if(calm()||i>3)return null;const s=c.sc.find(s=>t>s.t-700&&t<s.done+1150);if(!s||art(s.b.id).sky)return null;const l=lot(s.b),sd=i%2?1:-1,a=clamp(l.x+sd*(.42+.62*(i>>1))*l.k,24,g.W-24),b=l.y+(.2+.1*(i>>1))*l.k,k=l.k,ph=t<s.t?'go':t<s.done?'hit':t<s.done+450?'joy':'back',e=ph==='go'?E.io(clamp((t-s.t+700)/700,0,1)):ph==='back'?1-E.io(clamp((t-s.done-450)/700,0,1)):1;return{x:lerp(h.x,a,e),y:lerp(h.y,b,e),k:lerp(h.k,k,e),ph,sd,q:((t-s.t)%380)/380,st:Math.floor(t*.012+i)%2?1:-1,hop:ph==='joy'?Math.sin((t-s.done)/450*Math.PI)*.3:ph==='hit'?0:Math.abs(Math.sin(t*.018+i))*.1}}
function builder(x,q,m){const k=m.k;x.save();x.translate(m.x,m.y-.36*k);x.save();x.translate(0,.34*k);x.scale(k,k);Art.blit(x,Art.shadow());x.restore();x.translate(0,-m.hop*k);const go=m.ph==='go';put(x,man(q.p,q.c,{mood:'joy',arms:go||m.ph==='joy'?1:0,step:go||m.ph==='back'?m.st:0},k),0,0,k);x.scale(k,k);x.lineJoin='round';if(go)plank(x);else if(m.ph==='hit'){x.scale(-m.sd,1);hammer(x,m.q)}x.restore()}
const plank=x=>{x.save();x.translate(0,-.42);Art.sh(x,'#c98e55',x=>rr(x,-.72,-.13,1.44,.13,.03),.045);AR.thin(x,.02,'#7d4b2a',-.5,-.07,.1,-.07);x.restore()};
// q від 0 до 1: замах і удар
const hammer=(x,q)=>{const r=q<.55?lerp(.3,-1.1,E.out(q/.55)):lerp(-1.1,.3,E.in(Math.min(1,(q-.55)/.2)));x.save();x.translate(.27,.14);x.rotate(r+.4);AR.line(x,.05,'#a86f3f',0,0,0,-.42);Art.sh(x,'#a3a7ba',x=>rr(x,-.14,-.54,.28,.16,.03),.04);x.restore()};
function arrivals(x,L,hot,t,T,cc){const cs=Scr.camp,k=cs.nw.length,out=[];cs.nw.forEach((q,i)=>{const w=c.in[i];if(!w)return;const sp=Math.min(g.land?.085:.21,.86/k),y0=g.land?.87:.915,kk=g.K(y0)*(g.land?1:k>4?.95:1.06),tx=g.X(.5+(i-(k-1)/2)*sp),ty=g.land?g.Y(y0):Math.min(g.Y(y0),g.by-g.bh/2-27*g.u);const e=cc?1:E.out(clamp((t-w.t)/w.ms,0,1));if(t<w.t)return;const px=lerp(g.W+kk,tx,e),hat=t<w.off&&!cc,dt=t-w.off,hp=cc?0:e<1?Math.abs(Math.sin(t*.017+i))*.16:dt>0&&dt<420?Math.sin(dt/420*Math.PI)*.34:0;w.x=px;w.y=ty-.36*kk;w.k=kk;w.c=q.c;out[i]={x:px,y:ty-1.08*kk};const o=w.o||(w.o={p:q.p,c:q.c,act:'stand',id:900+i,name:Object.keys(P.NAMED).find(z=>P.NAMED[z]===q.p)});o.pos=out[i];
  const cw=crew(i,{x:px,y:ty,k:kk},t);if(cw){L.push({y:cw.y,f:()=>builder(x,q,cw)});return}
  L.push({y:ty,f:()=>{const h2=hp+(o.hop!==undefined&&T-o.hop<420&&!cc?Math.sin((T-o.hop)/420*Math.PI)*.22:0);x.save();x.translate(px,ty-.36*kk);x.save();x.translate(0,.34*kk);x.scale(kk,kk);Art.blit(x,Art.shadow());x.restore();x.translate(0,-h2*kk);if(hat){const s=spr('kn'+q.c,kk,-.7,-.95,.7,.5,z=>Art.blit(z,Art.unit('',q.c)));put(x,s,0,0,kk);x.scale(kk,kk);Art.eyes(x,'',-.8,0,'',false)}else put(x,man(q.p,q.c,{mood:dt<900&&!cc?'joy':(T+i*600)%4100<130?'shut':'joy',arms:dt<620&&!cc?1:0},kk),0,cc?0:Math.sin(T*.003+i)*.6,kk);x.restore();if(k<=4&&(dt>150||cc))U.text(x,P.nameOf(q.p),px,ty+13*g.u,14.5,{w:800,c:'#ffe9bd',st:'rgba(20,10,34,.8)',sw:.22,max:g.gw*sp-4})}});
  if(t>w.off)hot.push(['n'+i,px-22,ty-kk,44,kk*1.05,()=>tapMan(o),ty])});return out}
const WHAT={yush:'кухню',vizo:'стодолу',kopy:'стодолу',koly:'теплу хату',bary:'льох',shch:'кузню',mlyn:'млин',farb:'фарбарню',svat:'альтанку',vezha:'вежу',dzvin:'дзвіницю',karu:'карусель',kulia:'повітряну кулю'};
// картка нового фокуса: стоїть, доки не торкнешся
function card(x,b,top,k){const u=g.u,tx=b.b.s||'';if(!tx)return;const w=Math.min(g.W-28,(g.land?470:360)*u),t1=b.b.fok?'Новий фокус: '+b.b.fok.toLowerCase():'',h1=t1?21*u:0,h=U.wrap(x,tx,0,0,15,w-28*u,{dry:1,w:600})+h1+15*u,cx=g.W/2;x.save();x.translate(cx,top+h/2);x.scale(k,k);x.translate(-cx,-top-h/2);x.fillStyle=INK;x.beginPath();rr(x,cx-w/2-2.5,top-2.5,w+5,h+8,17*u);x.fill();x.fillStyle='#fff3dc';x.beginPath();rr(x,cx-w/2,top,w,h,15*u);x.fill();if(t1)U.text(x,t1,cx,top+17*u,16.5,{w:800,c:'#a3195a',max:w-24*u});U.wrap(x,tx,cx,top+7*u+h1,15,w-28*u,{c:INK,w:600});x.restore();U.hit('card',cx-w/2,top,w,h,()=>{c.read=1},{quiet:1,exact:1})}
function head(x,t){const cs=Scr.camp,{W,H,u,land}=g,hy=V.sa.t+(land?big()?38:24:32)*(land?1:u),b=c.built;let h,s,k=1;const cd=b&&!c.read;if(b){h=WHAT[b.b.id]?'Твої люди збудували '+WHAT[b.b.id]+'!':b.b.bud+' '+(b.b.v||'відкрилась')+'!';s=cd?'':b.b.fok?'Фокус «'+b.b.fok+'» твій':'';k=calm()?1:E.back(clamp((t-b.done)/260,0,1))}else if(c.first&&(c.visit||t<c.t0+900)&&t<c.t0+4200){h='Оце так село!';s='Його збудували твої люди'}else if(c.visit){h='Село';s=inVil(c.n)}else{h=G.Story.head(cs.id,Scr.clean);s=cs.nw.length&&(Scr.newbies||[]).length?Scr.kit.joinText(cs.nw,cs.more):''}
 let q=x.createLinearGradient(0,0,0,hy+(land?44:58)*u);q.addColorStop(0,'rgba(16,10,34,.62)');q.addColorStop(.6,'rgba(16,10,34,.34)');q.addColorStop(1,'rgba(16,10,34,0)');x.fillStyle=q;x.fillRect(0,0,W,hy+(land?44:58)*u);x.save();x.translate(W/2,hy);x.scale(k,k);U.text(x,h,0,0,b?(land?21:23):land?23:28,{w:900,c:'#ffe07a',st:'rgba(18,10,34,.75)',sw:.22,max:W-(back2()?110:40)*u});x.restore();if(s){const w=Math.min(W-36*u,land?640*u:370*u);U.wrap(x,s,W/2,hy+(land?14:19)*u,15.5,w,{c:'#f4ebff',w:600,st:'rgba(18,10,34,.7)',sw:.2})}if(cd)card(x,b,hy+(land?17:21)*u,k)}
const inVil=n=>{const a=n%10,b=n%100;return!n?'Поки що тут лише вогонь і ти':(a===1&&b!==11?'Тут живе '+n+' людина':a>1&&a<5&&(b<12||b>14)?'Тут живе '+n+' людини':'Тут живе '+n+' людей')};
const back2=()=>!c.visit&&Scr.camp.id<1000&&Scr.kit.waits();
function foot(x,t){const cs=Scr.camp,{W,H,u,land,bh,by}=g,N=G.LEVELS.length,go=(f,a)=>Scr.go(f,a||{x:W/2,y:H*.63}),d=S.d,bw=land?150*u:Math.min(W-96*u-40,300*u),nx=land?W-V.sa.r-bw/2-22:W/2+26*u,puls=t>c.end+900;
 if(c.visit){const cid=Math.min(d.open,N),all=!!d.done[N];U.btn(x,'next',nx,by,bw,bh,{label:Scr.waitRoad?'Шукаю поле…':all?'Поле '+((d.end&&d.end.n)||1):'Рівень '+cid,icon:'play',kind:'gold',f:()=>{if(all){Scr.road(d.game&&d.game.e?d.game:null);return}go(()=>Scr.play(cid,d.game&&!d.game.e&&d.game.l===cid?d.game:null))}});U.btn(x,'cmap',land?V.sa.l+22+bh*.47:nx-bw/2-38*u,by,bh*.94,bh*.94,{icon:'map',kind:'ghost',r:bh*.47,f:Scr.toMap});return}
 const wt=back2();if(wt){U.btn(x,'cmap',W-V.sa.r-32*u,V.sa.t+32*u,42*u,42*u,{icon:'map',kind:'ghost',flat:1,r:21*u,f:Scr.toMap});const nm=wt.u.find(q=>q.name).name,fw=Math.min(W-28,380*u),hw=land?bw:(fw-10)/2;U.btn(x,'cback',land?V.sa.l+22+bw/2:W/2-hw/2-5,by,hw,bh,{fs:15.5,label:'Назад по '+({'Марта':'Марту','Панас':'Панаса'}[nm]||nm),icon:wt.later==='sv'?'whistle':'trade',kind:'pink',f:()=>{if(!Scr.wipe)go(()=>Scr.play(wt.id))}});U.btn(x,'next',land?nx:W/2+hw/2+5,by,hw,bh,{label:'Далі',icon:'play',kind:'gold',f:Scr.next});return}
 U.btn(x,'next',nx,by,bw,bh,{label:Scr.waitRoad?'Шукаю поле…':cs.id===N?'До трону':'Далі',icon:'play',kind:'gold',pulse:puls,f:Scr.next});U.btn(x,'cmap',land?V.sa.l+22+bh*.47:nx-bw/2-38*u,by,bh*.94,bh*.94,{icon:'map',kind:'ghost',r:bh*.47,f:Scr.toMap})}

// ---- гачки, що не чіпають чужих файлів ----
{const tc=Scr.toCamp;Scr.toCamp=function(){tc();Se.enter()};const st=Scr.step;Scr.step=function(dt){st(dt);Se.step(dt)}}
G.Selo=Se})(globalThis.PID=globalThis.PID||{});

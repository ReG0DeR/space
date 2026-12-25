// Нагороди: бубонець за чисту перемогу, картина розділу й альбом, ковпаки за чистий розділ, звірі на рівнях без людей, лік шляху.
// Грошей, таймерів, серій і порівнянь нема. Звичайна перемога ніколи не звучить як «міг краще».
// Збереження: S.d.nah={ch найдовший ланцюг, z[ключі рівнів, звідки прийшли звірі], al{розділ: скільки рівнів було} картину показано, ck{розділ:1} ковпаки роздано,
//  sv велику картину бачили, rc чисті поля дороги, h шапка блазня, u ким грали до оновлення}
(function(G){
'use strict';
const{V,E,A,U,P,S,Art,fx,clamp,lerp,Scr}=G,C=G.ui,T=G.clock,M=G.Menu,O=G.Oblychchya,TAU=Math.PI*2,INK=Art.INK,{rr,sh,el,poly}=Art;
const calm=()=>!!S.d.set.calm,N=()=>G.LEVELS.length,GOLD='#ffd23e',PINK='#ff4f93',TEAL='#19b5a5';
const Na={cur:null,ani:-1};
const ez=(t,a,b)=>clamp((t-a)/(b-a),0,1);

// ---- збереження ----
const KEY='pidstava-1',blank=()=>({ch:0,z:[],al:{},ck:{},sv:0,rc:0,h:'',hn:0,tq:0,fp:null});
const my=Na.my=()=>S.d.nah||(S.d.nah=blank());
const int=(v,a,z)=>Number.isInteger(v)&&v>=a&&v<=z?v:0;
function norm(q){const d=blank();if(!q||typeof q!=='object')return d;d.ch=int(q.ch,0,99);d.rc=int(q.rc,0,1e6);d.sv=q.sv?1:0;d.tq=q.tq?1:0;d.hn=int(q.hn,0,1e5);if(q.fp&&Number.isInteger(q.fp.p)&&q.fp.c>=0&&q.fp.c<5)d.fp={p:q.fp.p,c:q.fp.c|0};if(typeof q.h==='string'&&q.h.length<9)d.h=q.h;if(Array.isArray(q.z))d.z=[...new Set(q.z.filter(u=>typeof u==='string'&&u.length<14))].slice(0,ZV.length*2);
 for(const k of['al','ck'])if(q[k]&&typeof q[k]==='object')for(const c in q[k])if(c.length<9&&int(q[k][c],1,99))d[k][c]=q[k][c];return d}
const stored=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
// старе збереження: картини вже пройдених розділів одразу в альбомі, без черги показів. Звірі приходять за рівні, які колись скінчились без людей
function first(d){for(const c of G.Ch.all){if(all(c))d.al[c.k]=len(c);if(full(c))d.ck[c.k]=1}const won=S.d.done[N()];for(let i=1;i<=N();i++)if(S.d.done[i]&&!(i===N()&&won&&S.d.open>N()&&!S.d.done[N()-1])&&!S.d.band.some(b=>b.l===i)&&d.z.length<ZV.length)d.z.push(uid(i));if(G.Doroha)d.hn=G.Doroha.count();
 // ланцюг раніше не рахували: беремо його з чистих перемог, там хід відомий
 for(let i=1;i<=N();i++)if(S.d.done[i]===2)try{const L=G.LEVELS[i-1];let q=G.R.init(L);for(const m of L.sol){const[z,e]=G.R.act(L,q,m);d.ch=Math.max(d.ch,falls(e));q=z}}catch(e){}return d}
const friend=()=>{const d=my(),b=S.d.band[0];if(!d.fp&&b)d.fp={p:b.p,c:b.c};return d.fp};
const uid=id=>id>1000?'r'+(id-1000):(G.LEVELS[id-1]||{}).uid||'l'+id;
{const ld=S.load;S.load=function(){ld();const q=stored(),had=q&&q.nah;S.d.nah=norm(had);if(!had)first(S.d.nah);last='';caps();return S.d};
 const wp=S.wipe;S.wipe=function(){wp();S.d.nah=blank();caps()}}
// друга вкладка: зливаємо, нічого не меншає
let last='';
if(S.sync){const sy=S.sync;S.sync=function(ext){if(sy(ext)===false)return false;let r=ext||null;if(!r)try{r=localStorage.getItem(KEY)}catch(e){}if(r&&r!==last){last=r;let q=null;try{q=JSON.parse(r)}catch(e){}if(q&&q.nah&&(q.w||0)===(S.d.w||0)){const o=norm(q.nah),d=my();d.ch=Math.max(d.ch,o.ch);d.rc=Math.max(d.rc,o.rc);d.hn=Math.max(d.hn|0,o.hn);d.sv|=o.sv;d.tq|=o.tq;if(!d.h)d.h=o.h;if(!d.fp)d.fp=o.fp;for(const u of o.z)if(!d.z.includes(u)&&d.z.length<ZV.length*2)d.z.push(u);for(const k of['al','ck'])for(const c in o[k])d[k][c]=Math.max(d[k][c]||0,o[k][c])}}return true}}

// ---- лік ----
const len=c=>c.last-c.first+1,cnt=(c,v)=>{let n=0;for(let i=c.first;i<=c.last;i++)if((S.d.done[i]|0)>=v)n++;return n};
const all=c=>cnt(c,1)===len(c),full=c=>cnt(c,2)===len(c);
Na.clean=c=>cnt(c,2);Na.full=full;Na.passed=all;Na.len=len;
Na.crew=c=>{const s=new Set();return S.d.band.filter(q=>q.l>=c.first&&q.l<=c.last&&!s.has(q.p)&&s.add(q.p))};
Na.stats=()=>{let cl=0;for(const k in S.d.done)if(S.d.done[k]===2)cl++;const f=friend();return{n:G.Selo?G.Selo.count():S.d.band.length,ch:my().ch,cl,of:N(),fr:f?P.nameOf(f.p):'',fp:f,z:my().z.length}};
const falls=e=>e?e.reduce((a,q)=>a+(q.t==='fall'?1:0),0):0;
const hod=n=>n===1?G.T('nahorody.za-khid'):G.T('nahorody.za-khody',{n});
Na.want=L=>G.T('nahorody.chysto-bez-lampy-i',{hod:hod(L.min||1)});

// ---- бубонець ----
// a, b центр; r радіус; rot гойдання
const bell=Na.bell=function(x,a,b,r,rot=0){x.save();x.translate(a,b-r*1.1);x.rotate(rot);x.translate(0,r*1.1);x.scale(r,r);x.lineCap=x.lineJoin='round';sh(x,0,z=>z.arc(0,-1.04,.27,0,TAU),.44);sh(x,0,z=>z.arc(0,-1.04,.27,0,TAU),.17,GOLD);sh(x,GOLD,el(0,0,.9),.24);
 x.fillStyle='#e6a516';x.beginPath();x.arc(0,0,.79,.12,Math.PI-.12);x.closePath();x.fill();x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.ellipse(-.34,-.42,.22,.13,-.6,0,TAU);x.fill();sh(x,0,z=>{z.moveTo(-.82,.08);z.lineTo(.82,.08)},.14);sh(x,0,z=>{z.moveTo(0,.42);z.lineTo(0,.8)},.17);x.fillStyle=INK;x.beginPath();x.arc(0,.4,.17,0,TAU);x.fill();x.restore()};
const ring=Na.ring=(n=3,q=0)=>{for(let i=0;i<n;i++){const t=i*.075;A.tone(A.note(17+q+(i%2)*2),.3,{v:.055,at:t,wob:0});A.tone(A.note(17+q+(i%2)*2)*2.76,.12,{v:.022,at:t,wob:0})}};
// лік бубонців: x праворуч
Na.count=function(x,c,a,b,f=12.5,o={}){const s=Na.clean(c)+'/'+len(c),u=V.u;x.font=G.font(f*u,800);const w=x.measureText(s).width;U.text(x,s,a,b+1,f,{al:'right',w:800,c:full(c)?'#8ff0b5':'#ffe07a',...o});bell(x,a-w-8.5*u,b,5.6*u);return w+15*u};

// ---- чиста перемога на полі: бубонець злітає з ковпака й дзеленчить над словом; у таборі він лягає в лік розділу ----
let fly=null;
{const w=fx.word;fx.word=function(s,a,b,o){if(G.T.l('peremoha').includes(s)&&Scr.clean&&!G.School.on){Na.pn=!S.d.seen.byb||P.id%7===3;if(Na.pn)s=G.T('nahorody.chysto');const u=V.u,up=b-58*u,lim=V.land?V.sa.t+34*u:V.chipY+44*u,near=y=>P.u.concat(P.hero).some(q=>q.st!=='gone'&&Math.abs(V.X(q.x,q.y)-a)<V.c*.8&&Math.abs(V.Y(q.x,q.y)-y)<V.c*.55+20*u),dn=b+62*u;fly={t0:T.now,x:V.X(P.hero.x,P.hero.y),y:V.Y(P.hero.x,P.hero.y)-V.c*.62,x1:a,y1:up<lim||near(up)&&!near(dn)&&dn+V.c*.4<V.h-V.sa.b-8?dn:up,i:0}}w(s,a,b,o)}}
Na._fly=()=>fly;
const label=x=>{const u=V.u,s=G.endless?G.T('nahorody.pole',{a:P.id-1000}):G.T('nahorody.riven',{id:P.id}),m=V.land?V.pw*.9:V.pw*.3;x.font=G.font(17*u,800);const w=Math.min(m,x.measureText(s).width);return[(V.land?V.px+V.pw/2-w/2:V.px+V.pw-2-w)-13*u,V.headY]};
{const dc=G.drawCrowns;G.drawCrowns=function(x){dc(x);if(G.School.on||Scr.at!=='play')return;const u=V.u;if(!fly||T.now<fly.t0||P.over!=='win'){fly=null;if(!G.endless&&!(G.Poch&&G.Poch.on()&&P.id===1)&&S.d.done[P.id]===2&&P.over!=='win'&&!Scr.sheet&&Scr.nmOn!==false&&!(G.Chomu&&G.Chomu.up&&G.Chomu.up())&&(V.land||!(P.chain>=3&&(P.busy||C.now-P.beat<900)))){const[a,b]=label(x),k=Scr.rects&&Scr.rects.cards;/* довга мета дістає до номера рівня: бубонець не лягає на слова */if(V.land||!k||k[0]+k[2]<a-6.6*u)bell(x,a,b,6.6*u)}return}
 const t=T.now-fly.t0,cc=calm(),up=E.back(ez(t,60,300)),k1=E.out(ez(t,60,360)),a=lerp(fly.x,fly.x1,k1),b=lerp(fly.y,fly.y1,k1)-Math.sin(k1*Math.PI)*V.c*.3,sw=cc?0:Math.sin(t*.021)*.42*(1-ez(t,300,1300))*(t>120?1:0);
 if(!fly.i&&t>120){fly.i=1;ring(7);A.vib([12,30,12]);fx.part(fly.x1,fly.y1,10,{k:'star',c:['#ffe07a','#fff'],v:150,s:6,g:60,l:620})}if(t>60)bell(x,a,b,V.c*.36*Math.max(.01,Math.min(1.08,up)),sw)}}
{const h=G.Story.head;G.Story.head=(id,c)=>c&&Na.pn?G.T('nahorody.chysto'):h(id,c)} // про чисту перемогу каже бубонець, а слова щоразу різні: «Як по нотах!» спершу й потім зрідка
// «Спочатку» це нова спроба: лампу й повернення забуто. Повернений хід лічиться завжди, хоч би й до самого початку: так каже й підказка
{const r=Scr.restart;Scr.restart=function(){r();P.helps=0;P.rew=0;P.save()}}
{const p=P.play;P.play=function(m){const n=P.evs.length;p(m);if(G.School.on||P.evs.length===n)return;const f=falls(P.evs[P.evs.length-1]);if(f>my().ch){my().ch=f;if(P.over!=='win')S.save()}}}
{const w=G.won;G.won=function(){const id=P.id,was=!G.endless&&S.d.done[id];w();const d=my(),j=P.joined();friend();fly=null;Na.ani=-1;d.ch=Math.max(d.ch,...P.evs.map(falls));if(G.endless&&Scr.clean)d.rc++;
 if(!j.length&&!was&&d.z.length<ZV.length*2&&!d.z.includes(uid(id))){d.z.push(uid(id));Na.ani=d.z.length-1}S.save()}}
// на вже пройденому рівні картка назви каже, за скільки ходів виходить чисто
{const p=Scr.play;Scr.play=function(id,saved,keep,told){p(id,saved,keep,told);const t=Scr.title;if(Scr.at==='play'&&!G.endless&&P.id===id&&t&&S.d.done[id]===1&&!P.L.again){t.q=Na.want(P.L);t.stay=true}}}

// ---- ковпаки ----
const CAPS=[[PINK,TEAL],['#4c9bff',GOLD],['#2fc79a','#f2692a'],['#7440be',GOLD],['#f2692a','#4c9bff'],[GOLD,PINK]];
let CM=new Map(),bare=null,vsi=-1; // vsi: малюємо картину чистого розділу, там у ковпаках усі
function caps(){const o=CM;CM=new Map();G.Ch.all.forEach((c,i)=>{if(my().ck[c.k])Na.crew(c).forEach((q,j)=>{if(j%3===1&&!CM.has(q.p))CM.set(q.p,i)})});if(o.size!==CM.size||[...CM].some(([k,v])=>o.get(k)!==v)){Art.ready=false;if(V.c)Art.setPx(V.c*1.06*V.dpr);PIC.clear()}}
Na.capped=p=>CM.has(p);
// ковпак на голові з центром (0,0): два роги, без середнього, щоб блазня ні з ким не сплутати
function cap(x,i,C,L='#fff3dc',B='#ffe27a'){const[a,b]=C||CAPS[i%CAPS.length];x.lineJoin='round';sh(x,b,z=>{z.moveTo(-.01,-.15);z.quadraticCurveTo(.14,-.5,.43,-.33);z.quadraticCurveTo(.31,-.24,.29,-.03);z.closePath()});sh(x,a,z=>{z.moveTo(.01,-.15);z.quadraticCurveTo(-.14,-.5,-.43,-.33);z.quadraticCurveTo(-.31,-.24,-.29,-.03);z.closePath()});
 sh(x,L,z=>{z.moveTo(-.3,-.02);z.quadraticCurveTo(0,-.2,.3,-.02);z.lineTo(.295,-.1);z.quadraticCurveTo(0,-.3,-.295,-.1);z.closePath()},.035);for(const s of[-1,1])sh(x,B,el(s*.43,-.29,.055),.03)}
// той самий ковпак, що наповнюється бубонцями: сірий, а знизу вже барвистий на частку k
function fillCap(x,i,k){if(k<1)cap(x,i,['#978cbd','#7f73a8'],'#b7add4','#c9c1e0');if(k<=0)return;x.save();if(k<1){x.beginPath();x.rect(-1,lerp(-.13,-.52,k),2,1);x.clip()}cap(x,i);x.restore()}
// лік без слів: скільки бубонців уже є, скільки ще треба, і хто за них дістане ковпак. y середина рядка
const who=(x,c,m,k)=>{const L=Na.crew(c),ci=G.Ch.all.indexOf(c),q=L.find(z=>CM.get(z.p)===ci)||L.find((z,j)=>j%3===1&&!CM.has(z.p))||L[1]||L[0];/* той, хто справді ходитиме селом у ковпаку: правило те саме, що в caps() */if(q)Art.blit(x,Art.buddy(q.p,q.c,m,0));x.translate(0,-.2);fillCap(x,ci,k)};Na.who=who;
function row(x,c,cx,y,w,on,H=(on?42:36)*V.u){const u=V.u,n=len(c),k=Na.clean(c),st=Math.min(19*u,(w-H*1.3)/n),r=st*.4,W=n*st+H*1.15,l=cx-W/2;for(let i=0;i<n;i++){const a=l+st*(i+.5);if(i<k)bell(x,a,y+r*.15,r);else{x.fillStyle=on?'rgba(60,40,110,.2)':'rgba(255,255,255,.17)';x.beginPath();x.arc(a,y+r*.15,r*.72,0,TAU);x.fill()}}
 x.save();x.translate(l+n*st+H*.62,y+H*.06);x.scale(H,H);who(x,c,k===n?'joy':'ok',k/n);x.restore()}
Na.cap=cap;
{const pr=O.person,hd=O.head;const on=(id,o)=>(vsi>=0||CM.has(id))&&!(o&&o.own===0)&&!(bare&&bare.has(id));
 O.person=(x,c,id,o)=>{pr(x,c,id,o);if(on(id,o)){x.save();x.translate(0,-.2);x.rotate(o&&o.tilt||0);cap(x,vsi>=0?vsi:CM.get(id));x.restore()}};O.head=(x,c,id,o)=>{hd(x,c,id,o);if(on(id,o))cap(x,vsi>=0?vsi:CM.get(id))}}

// ---- звірі: приходять, коли на рівні ніхто не перейшов ----
// малюнок: лапи на y=0, розмір як у речей села. n слово, s що прийшло, t що каже
const eye=(x,a,b,r=.028)=>{x.fillStyle=INK;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(a-r*.3,b-r*.35,r*.36,0,TAU);x.fill()},leg=(x,c,...L)=>{for(const a of L)sh(x,c,z=>rr(z,a-.04,-.15,.08,.16,.03),.032)};
const ZV=[
 G.T.o({s:'',t:G.T.list('nahorody.zv.0.t'),c:[['#f0a04e','#fff3dc'],['#6d6980','#fff']],f(x,[a,b],q){sh(x,0,z=>{z.moveTo(-.2,-.1);z.quadraticCurveTo(-.46,-.12,-.4,-.4+q)},.13);sh(x,0,z=>{z.moveTo(-.2,-.1);z.quadraticCurveTo(-.46,-.12,-.4,-.4+q)},.07,a);sh(x,a,z=>{z.moveTo(-.22,0);z.quadraticCurveTo(-.26,-.36,.02,-.36);z.quadraticCurveTo(.26,-.34,.22,0);z.closePath()},.04);sh(x,b,el(.02,-.11,.1,.11),0);
   for(const s of[-1,1])sh(x,a,poly(.03+s*.06,-.6,.03+s*.2,-.74,.03+s*.21,-.48),.036);sh(x,a,el(.03,-.45,.215,.185),.04);x.fillStyle=b;x.beginPath();x.ellipse(.03,-.375,.1,.07,0,0,TAU);x.fill();eye(x,-.05,-.47,.032);eye(x,.11,-.47,.032);sh(x,'#ff8f9a',poly(0,-.41,.06,-.41,.03,-.375),.015);for(const s of[-1,1])sh(x,0,z=>{z.moveTo(.03+s*.1,-.385);z.lineTo(.03+s*.25,-.4);z.moveTo(.03+s*.1,-.36);z.lineTo(.03+s*.24,-.345)},.014);for(const s of[-.1,.13])sh(x,b,el(s,-.015,.06,.035),.03)}},{s:'nahorody.zv.0.s'}),
 G.T.o({s:'',t:G.T.list('nahorody.zv.1.t'),c:[['#fff6e8','#cdbfae'],['#9a7b5b','#6b513a']],f(x,[a,b],q){leg(x,b,-.22,-.1,.1,.22);sh(x,a,z=>rr(z,-.32,-.42,.62,.31,.14),.042);sh(x,a,z=>{z.moveTo(-.3,-.36);z.lineTo(-.4,-.48+q);z.lineTo(-.24,-.42);z.closePath()},.034);for(const s of[0,.1])sh(x,0,z=>{z.moveTo(.25+s,-.66);z.quadraticCurveTo(.2+s,-.86,.08+s,-.84)},.085);for(const s of[0,.1])sh(x,0,z=>{z.moveTo(.25+s,-.66);z.quadraticCurveTo(.2+s,-.86,.08+s,-.84)},.04,'#e0c08a');sh(x,a,z=>{z.moveTo(.16,-.34);z.quadraticCurveTo(.14,-.7,.32,-.68);z.quadraticCurveTo(.54,-.66,.54,-.52);z.quadraticCurveTo(.5,-.44,.36,-.46);z.lineTo(.32,-.28);z.closePath()},.04);sh(x,a,el(.17,-.6,.09,.04,.5),.03);sh(x,a,poly(.38,-.46,.46,-.46,.4,-.32),.028);eye(x,.35,-.58);x.fillStyle='#ff8f9a';x.beginPath();x.arc(.52,-.54,.022,0,TAU);x.fill()}},{s:'nahorody.zv.1.s'}),
 G.T.o({s:'',t:G.T.list('nahorody.zv.2.t'),c:[['#ffffff','#dfe4f0'],['#b9b3c9','#8f88a8']],f(x,[a,b],q){for(const s of[-.06,.08])sh(x,0,z=>{z.moveTo(s,-.12);z.lineTo(s,-.01);z.lineTo(s+.07,-.01)},.04,'#ff8a2a');sh(x,a,z=>{z.moveTo(-.38,-.34+q);z.quadraticCurveTo(-.2,-.38,0,-.36);z.quadraticCurveTo(.14,-.36,.13,-.62);z.quadraticCurveTo(.12,-.82,.26,-.82);z.quadraticCurveTo(.38,-.8,.35,-.66);z.quadraticCurveTo(.28,-.56,.3,-.36);z.quadraticCurveTo(.28,-.08,0,-.08);z.quadraticCurveTo(-.26,-.08,-.38,-.34+q);z.closePath()},.042);sh(x,b,z=>{z.moveTo(-.24,-.3);z.quadraticCurveTo(.02,-.36,.12,-.24);z.quadraticCurveTo(0,-.12,-.24,-.3);z.closePath()},.03);sh(x,'#ff9a35',poly(.34,-.76,.52,-.69,.34,-.65),.03);eye(x,.27,-.73)}},{s:'nahorody.zv.2.s'}),
 G.T.o({s:'',t:G.T.list('nahorody.zv.3.t'),c:[['#7d5a48','#f0d2ac'],['#5b5178','#e6cfe6']],f(x,[a,b],q){for(const s of[-.1,.16])sh(x,b,el(s,-.02,.055,.035),.03);sh(x,a,z=>{z.moveTo(.2,-.06);const n=11;for(let i=0;i<=n;i++){const t=Math.PI*(1.98-.98*(i/n)),R=i%2?.27:.37;z.lineTo(-.03+Math.cos(-t)*R*1.02,-.1-Math.abs(Math.sin(t))*R*1.12-(i%2?0:q))}z.lineTo(-.3,-.04);z.closePath()},.042);sh(x,b,z=>{z.moveTo(.08,-.3);z.quadraticCurveTo(.3,-.32,.42,-.13);z.quadraticCurveTo(.3,-.03,.08,-.04);z.quadraticCurveTo(0,-.16,.08,-.3);z.closePath()},.038);x.fillStyle=INK;x.beginPath();x.arc(.42,-.14,.04,0,TAU);x.fill();eye(x,.2,-.2);sh(x,'#e8564a',el(-.12,-.45,.075),.03);sh(x,0,z=>{z.moveTo(-.12,-.52);z.lineTo(-.09,-.59)},.025)}},{s:'nahorody.zv.3.s'}),
 G.T.o({s:'',t:G.T.list('nahorody.zv.4.t'),c:[['#d9a072','#7d4b2a'],['#4a4560','#fff3dc']],f(x,[a,b],q){sh(x,0,z=>{z.moveTo(-.26,-.3);z.quadraticCurveTo(-.42,-.36,-.4,-.54+q*2)},.13);sh(x,0,z=>{z.moveTo(-.26,-.3);z.quadraticCurveTo(-.42,-.36,-.4,-.54+q*2)},.07,a);leg(x,a,-.2,-.08,.1,.2);sh(x,a,z=>rr(z,-.3,-.4,.56,.3,.13),.042);sh(x,a,el(.22,-.5,.2,.18),.042);sh(x,'#fff3dc',el(.32,-.44,.13,.1),.03);sh(x,b,el(.06,-.5,.07,.14,.2),.036);x.fillStyle=INK;x.beginPath();x.ellipse(.42,-.48,.042,.032,0,0,TAU);x.fill();eye(x,.23,-.55);sh(x,'#ff6b8f',z=>{z.moveTo(.3,-.38);z.quadraticCurveTo(.34,-.28,.38,-.38);z.closePath()},.022);sh(x,0,z=>{z.moveTo(.06,-.36);z.quadraticCurveTo(.16,-.3,.28,-.33)},.05,PINK)}},{s:'nahorody.zv.4.s'}),
 G.T.o({s:'',t:G.T.list('nahorody.zv.5.t'),c:[['#ffb3c4','#ff8aa6'],['#e8b98a','#b8794a']],f(x,[a,b],q){sh(x,0,z=>{z.arc(-.36,-.3+q,.06,1,6)},.06);sh(x,0,z=>{z.arc(-.36,-.3+q,.06,1,6)},.025,b);leg(x,b,-.2,-.08,.08,.19);sh(x,a,el(-.03,-.27,.31,.2),.042);sh(x,b,poly(.04,-.44,.02,-.58,.17,-.5),.034);sh(x,b,poly(.3,-.5,.4,-.58,.38,-.42),.034);sh(x,a,el(.21,-.36,.19,.17),.042);sh(x,b,el(.29,-.33,.095,.075),.034);for(const s of[-.03,.035]){x.fillStyle=INK;x.beginPath();x.ellipse(.29+s,-.33,.016,.026,0,0,TAU);x.fill()}eye(x,.13,-.42);eye(x,.29,-.45)}},{s:'nahorody.zv.5.s'}),
 G.T.o({s:'',t:G.T.list('nahorody.zv.6.t'),c:[['#9a6f45','#f0d2ac'],['#dfe4f0','#ffffff']],f(x,[a,b],q){sh(x,'#7d4b2a',z=>rr(z,-.25,-.13,.5,.15,.05),.04);sh(x,a,z=>{z.moveTo(-.22,-.68);z.quadraticCurveTo(-.1,-.62,0,-.64);z.quadraticCurveTo(.1,-.62,.22,-.68);z.quadraticCurveTo(.3,-.34,.18,-.16);z.quadraticCurveTo(0,-.06,-.18,-.16);z.quadraticCurveTo(-.3,-.34,-.22,-.68);z.closePath()},.042);sh(x,b,el(0,-.27,.12,.12),0);for(const s of[-1,1]){sh(x,a,z=>{z.moveTo(s*.2,-.42);z.quadraticCurveTo(s*(.34+q),-.26,s*.17,-.14);z.quadraticCurveTo(s*.14,-.3,s*.2,-.42);z.closePath()},.032);sh(x,'#fff',el(s*.09,-.49,.092),.03);eye(x,s*.08,-.485,.042);sh(x,0,z=>{z.moveTo(s*.05-.03,-.11);z.lineTo(s*.05+.03,-.11)},.045,'#ff9a35')}sh(x,'#ff9a35',poly(-.04,-.44,.04,-.44,0,-.36),.026)}},{s:'nahorody.zv.6.s'}),
 G.T.o({s:'',t:G.T.list('nahorody.zv.7.t'),c:[['#f3ecff','#ffb3c4'],['#b98d66','#ffd9b5']],f(x,[a,b],q){sh(x,'#fff',el(-.24,-.14,.08),.034);sh(x,a,z=>{z.moveTo(-.2,0);z.quadraticCurveTo(-.3,-.32,.02,-.34);z.quadraticCurveTo(.2,-.32,.18,0);z.closePath()},.042);for(const s of[-.02,.13]){sh(x,a,el(s,-.68+q,.055,.17,s?.16:-.16),.036);sh(x,b,el(s,-.68+q,.022,.11,s?.16:-.16),0)}sh(x,a,el(.06,-.42,.175,.155),.042);eye(x,0,-.44);eye(x,.13,-.44);sh(x,'#ff8f9a',poly(.04,-.39,.09,-.39,.065,-.365),.014);x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=.014;x.beginPath();x.rect(.045,-.352,.04,.04);x.fill();x.stroke();sh(x,'#ff8a2a',poly(.2,-.16,.46,-.24,.24,-.05),.032);sh(x,0,z=>{z.moveTo(.21,-.1);z.lineTo(.12,-.04);z.moveTo(.21,-.12);z.lineTo(.1,-.12)},.035,'#4d9d55')}},{s:'nahorody.zv.7.s'})];
Na.zv=function(x,i,t=0){const z=ZV[i%ZV.length];x.lineJoin=x.lineCap='round';z.f(x,z.c[Math.floor(i/ZV.length)%2],calm()||!t?0:Math.sin(t*.004+i*1.9)*.022)};
// підпис у селі, коли новеньких нема
Na.sub=()=>{const cs=Scr.camp;if(!cs||cs.visit||Na.ani<0)return'';return ZV[Na.ani%ZV.length].s};
// село: де хто з них живе. Місце шукаємо повз будинки, речі, людей і стежку новеньких
let HO=[],hk='';
Na.village=function(L,hot,o){const{g,t,T:tt,c}=o,z=my().z,new1=!c.visit&&Na.ani>=0,k=[g.W,g.H,g.s,c.n,z.length].join();
 if(k!==hk){hk=k;HO=[];const X=[],add=(a,b,w,h,d=.1)=>X.push([a-w,b-h,a+w,b+d]);for(const b of o.buds()){const l=o.lot(b),q=o.art(b.id);if(q.sky)continue;add(l.x,l.y,(q.w+.1)*l.k,q.h*l.k,.3*l.k);if(b.need>c.n)break}for(let i=0;i<c.n;i++){const p=o.spotOf(i);if(p.far||p.hut)continue;const q=o.IA[p.id];if(q.flat)continue;add(p.x,p.y,(q.w+.05)*p.k,q.h*p.k*.8,p.k*.12)}
  for(const p of o.ros)if(p.w)for(let i=0;i<=10;i++){const y=lerp(p.w[1],p.w[3],i/10);add(g.X(lerp(p.w[0],p.w[2],i/10)),g.Y(y),g.K(y)*.4,g.K(y)*.95)}else add(p.x,p.y,p.k*.42,p.k*.95);add(g.X(.5),g.Y(.52),g.s*1.5,g.s*1.2,g.s*.5);add(g.X(.5),g.Y(.95),g.s*(g.land?2.6:3.2),g.s*1.1,g.s);
  const r=G.rng(913),bot=g.by-g.bh/2-8*g.u;for(let i=0;i<z.length&&i<14;i++){let s=null;for(let j=0;j<160&&!s;j++){const wy=.22+r()*.8,k1=g.K(wy)*.78,a=k1*.6+r()*(g.W-k1*1.2),b=g.Y(wy);if(b>bot)continue;const q=[a-k1*.44,b-k1*.8,a+k1*.44,b+k1*.06];if(X.some(e=>q[0]<e[2]&&q[2]>e[0]&&q[1]<e[3]&&q[3]>e[1]))continue;s={x:a,y:b,k:k1,i,f:r()<.5?-1:1};X.push([q[0]-4,q[1],q[2]+4,q[3]])}if(s)HO.push(s)}}
 const one=(q,hop=0)=>{L.push({y:q.y,f:()=>{const x=o.x;x.save();x.translate(q.x,q.y);x.fillStyle='rgba(18,12,38,.28)';x.beginPath();x.ellipse(0,0,q.k*.34,q.k*.08,0,0,TAU);x.fill();x.translate(0,-hop);x.scale(q.k*(q.f||1),q.k);Na.zv(x,q.i,tt);x.restore()}});const w=Math.max(44,q.k*.9);hot.push(['z'+q.i,q.x-w/2,q.y-q.k*.85,w,Math.max(44,q.k*.95),()=>{q.hop=tt;voice(q.i);q.nt=(q.nt|0)+1;const s=ZV[q.i%ZV.length].t;o.talk(s[q.nt%2?0:1],()=>({x:q.x,y:q.y-q.k*.85}))},q.y])};
 for(const q of HO){if(new1&&q.i===Na.ani)continue;const h=q.hop!==undefined&&tt-q.hop<420&&!calm()?Math.sin((tt-q.hop)/420*Math.PI)*q.k*.25:0;one(q,h)}
 if(new1){const t0=c.t0+150,e=calm()?1:E.out(ez(t,t0,t0+1000));if(t<t0)return;const y0=g.land?.87:.9,kk=g.K(y0)*1.05,y=Math.min(g.Y(y0),g.by-g.bh/2-14*g.u);const q=Na.nq||(Na.nq={});Object.assign(q,{x:lerp(g.W+kk,g.X(.5),e),y,k:kk,i:Na.ani,f:-1});if(!Na.said&&e>=1){Na.said=1;voice(Na.ani)}const h=q.hop!==undefined&&tt-q.hop<420&&!calm()?Math.sin((tt-q.hop)/420*Math.PI)*kk*.25:e<1?Math.abs(Math.sin(t*.018))*kk*.14:0;one(q,h)}};
function voice(i){const k=i%ZV.length,t=(f,d,o)=>A.tone(f,d,o);if(k===0){t(520,.16,{to:760,type:'triangle',v:.09});t(760,.3,{to:420,type:'triangle',v:.09,at:.15})}else if(k===1){for(let j=0;j<4;j++)t(330,.07,{to:300,type:'sawtooth',lp:1200,v:.07,at:j*.08})}else if(k===2){for(const a of[0,.17])t(300,.13,{to:230,type:'sawtooth',lp:1500,v:.1,at:a})}else if(k===3)A.noise(.16,{type:'bandpass',f:1800,to:900,v:.09});else if(k===4){for(const a of[0,.2])t(260,.1,{to:150,type:'sawtooth',lp:1100,v:.13,at:a})}else if(k===5){for(const a of[0,.14])t(150,.1,{to:110,type:'sawtooth',lp:600,v:.14,at:a})}else if(k===6){t(390,.2,{to:370,v:.1});t(330,.4,{to:310,v:.11,at:.26})}else for(let j=0;j<3;j++)A.noise(.04,{type:'highpass',f:2600,v:.08,at:j*.1})}
// кому дістались ковпаки, той частіше ходить селом: кожен третій у черзі
Na.mix=function(pool){if(!CM.size)return;const a=pool.filter(q=>CM.has(q.p)),b=pool.filter(q=>!CM.has(q.p));pool.length=0;while(a.length||b.length){if(b.length)pool.push(b.shift());if(b.length)pool.push(b.shift());if(a.length)pool.push(a.shift())}};
{const tc=Scr.toCamp;Scr.toCamp=function(){Na.said=0;Na.nq=null;tc();const id=P.id;Na.rung=Scr.clean?C.now:0;Na.tell=Scr.clean&&!S.d.seen.byb&&(P.L.min||1)>1&&!G.endless}}

// ---- картини ----
// жарт під картиною розділу
const CAP=G.T.o({dvir:'',stina:'',korol:'',x1:'',bochka:'',shchyt:'',x2:'',svyst:'',want:'',kin:'',x3:'',druh:'',gate:'',love:'',son:'',x4:'',dawn:'',obmin:'',walk:'',mon:'',arb:'',fin:''},{dvir:'nahorody.cap.dvir',stina:'nahorody.cap.stina',korol:'nahorody.cap.korol',x1:'nahorody.cap.x1',bochka:'nahorody.cap.bochka',shchyt:'nahorody.cap.shchyt',x2:'nahorody.cap.x2',svyst:'nahorody.cap.svyst',want:'nahorody.cap.want',kin:'nahorody.cap.kin',x3:'nahorody.cap.x3',druh:'nahorody.cap.druh',gate:'nahorody.cap.gate',love:'nahorody.cap.love',son:'nahorody.cap.son',x4:'nahorody.cap.x4',dawn:'nahorody.cap.dawn',obmin:'nahorody.cap.obmin',walk:'nahorody.cap.walk',mon:'nahorody.cap.mon',arb:'nahorody.cap.arb',fin:'nahorody.cap.fin'});
const cap1=c=>CAP[c.k]||G.T('nahorody.usi-z-vidkrytymy-ochyma');
const Pg=(x,p,s,f)=>{x.save();x.translate(p[0],p[1]);x.scale(s,s);x.lineJoin=x.lineCap='round';f(x);x.restore()},spr=(x,i)=>Art.blit(x,i);
// річ розділу позаду людей: g(x,W,H,s,hz)
const PROP={
 stina:(x,W,H,s,hz)=>{for(let j=0;j<2;j++)for(let i=0;i<9;i++)Pg(x,[W/2+(i-4)*s*.92,hz+s*(.05-(1-j)*.72)],s,x=>spr(x,Art.wall(0)))},
 korol:(x,W,H,s,hz)=>{for(const[a,b,r]of[[.17,-.62,-.3],[.83,-.62,.3],[.5,-1.15,0]])Pg(x,[W*a,hz+b*s],s*1.05,x=>{x.rotate(r);spr(x,Art.crown())})},
 x1:(x,W,H,s,hz)=>G.Field.castle(x,W/2,hz-.1*s,s*.95),
 bochka:(x,W,H,s,hz)=>{for(const[a,b]of[[.1,0],[.27,-.06],[.9,0],[.73,-.06],[.185,-.62],[.815,-.62]])Pg(x,[W*a,hz+b*s],s*1.1,x=>spr(x,Art.unit('B',-1)))},
 shchyt:(x,W,H,s,hz)=>{for(let i=0;i<5;i++)Pg(x,[W*(.1+i*.2),hz-s*(.42+(i%2)*.24)],s*1.35,x=>spr(x,Art.shield(i)))},
 x2:(x,W,H,s,hz)=>{for(let i=0;i<9;i++)Pg(x,[W/2+(i-4)*s*.92,hz+.05*s],s,x=>spr(x,Art.wall(1)));for(const a of[.2,.8])Pg(x,[W*a,hz-.72*s],s,x=>spr(x,Art.unit('B',-1)));Pg(x,[W/2,hz-.72*s],s*1.2,x=>spr(x,Art.shield(0)))},
 svyst:(x,W,H,s,hz)=>{U.icon(x,'whistle',W/2,hz-.95*s,s*.62,INK);U.icon(x,'whistle',W/2,hz-.98*s,s*.56,GOLD);for(const a of[-1,1])if(G.SeloArt)Pg(x,[W/2+a*s*1.5,hz-.8*s],s,x=>G.SeloArt.note(x,0,0,.5))},
 want:(x,W,H,s,hz)=>{for(const[a,b,c]of[[.24,-.75,0],[.76,-.95,1]]){const t=G.T(c?'nahorody.nu-dobre':'nahorody.khody-do-nas');x.font=G.font(100,800);const f=.21,h=Math.max(.5,x.measureText(t).width/100*f/2+.15);Pg(x,[clamp(W*a,h*s+6,W-h*s-6),hz+b*s],s,x=>{sh(x,'#fff8ea',z=>rr(z,-h,-.34,h*2,.62,.28),.05);sh(x,'#fff8ea',poly(c?-.1:.1,.24,c?-.3:.3,.5,c?-.34:.34,.2),.05);x.fillStyle='#fff8ea';x.fillRect(-.38,.05,.76,.2);U.text(x,t,0,-.02,f,{raw:1,w:800,c:INK})})}},
 kin:(x,W,H,s,hz)=>{for(const[a,c,f]of[[.17,0,1],[.83,1,-1],[.5,4,1]]){x.fillStyle='rgba(20,12,40,.22)';x.beginPath();x.ellipse(W*a,hz+(a===.5?.34:.4)*s,s*.62,s*.09,0,0,TAU);x.fill();Pg(x,[W*a,hz-(a===.5?.26:.2)*s],s*1.5,x=>{x.scale(f,1);spr(x,Art.pony(c))})}},
 x3:(x,W,H,s,hz)=>{for(const[a,c,k]of[[.14,0,1.5],[.86,1,1.5],[.5,3,1.8]])G.Field.tree(x,'tent',W*a,hz+.1*s,s*k,c)},
 druh:(x,W,H,s,hz)=>{for(const a of[.2,.5,.8])Pg(x,[W*a,hz-.72*s],s,x=>{for(const[w,cl]of[[.2,INK],[.12,'#e9cf98']])for(const r of[.34,.22])sh(x,0,el(0,0,r,r*.8),w*.7,cl);for(const[w,cl]of[[.14,INK],[.07,'#e9cf98']])sh(x,0,z=>{z.moveTo(.3,.1);z.quadraticCurveTo(.5,.3,.36,.44)},w,cl)})},
 gate:(x,W,H,s,hz)=>Pg(x,[W/2,hz],s*1.25,x=>{const p=z=>{z.moveTo(-.78,.1);z.lineTo(-.78,-.8);z.arc(0,-.8,.78,Math.PI,0);z.lineTo(.78,.1);z.closePath()};sh(x,'#8d7ab8',z=>{z.moveTo(-1.05,.1);z.lineTo(-1.05,-.8);z.arc(0,-.8,1.05,Math.PI,0);z.lineTo(1.05,.1);z.closePath()},.06);sh(x,'#ffe3a8',p,.05);x.save();x.beginPath();p(x);x.clip();x.fillStyle='#7fae72';x.beginPath();x.ellipse(0,.15,1.2,.6,0,0,TAU);x.fill();x.fillStyle='#fff6cf';x.beginPath();x.arc(.2,-.85,.2,0,TAU);x.fill();x.restore();for(const q of[-1,1])sh(x,'#a3673a',poly(q*.8,.1,q*.8,-.85,q*1.28,-1.0,q*1.28,.2),.05)}),
 love:(x,W,H,s,hz)=>{if(G.SeloArt)for(const[a,b,k]of[[.13,-.5,.34],[.87,-.5,.34],[.32,-1.05,.24],[.68,-1.05,.24],[.5,-1.3,.42]])Pg(x,[W*a,hz+b*s],s,x=>G.SeloArt.heart(x,0,0,k))},
 son:(x,W,H,s,hz)=>{for(const[a,b,k]of[[.2,-.55,.5],[.3,-.95,.36],[.38,-1.25,.26],[.84,-.6,.46],[.75,-1,.32]])U.text(x,'Z',W*a,hz+b*s,k*s,{raw:1,w:900,c:'#fff6d8',st:INK,sw:.26})},
 x4:(x,W,H,s,hz)=>Pg(x,[W/2,hz],s*1.3,x=>{sh(x,'#7d4b2a',z=>rr(z,-.07,-1.35,.14,1.5,.04),.05);for(const[b,q,c]of[[-1.2,1,'#c98e55'],[-.85,-1,'#b4713c']])sh(x,c,poly(-q*.55,b-.14,q*.5,b-.14,q*.75,b,q*.5,b+.14,-q*.55,b+.14),.05);U.text(x,G.T('nahorody.dali'),-.03,-1.19,.2,{raw:1,w:800,c:'#fff3dc'});U.text(x,G.T('nahorody.shche-dali'),.02,-.84,.19,{raw:1,w:800,c:'#fff3dc'})}),
 dawn:(x,W,H,s,hz)=>{const g=x.createRadialGradient(W/2,hz-.4*s,s*.2,W/2,hz-.4*s,s*3);g.addColorStop(0,'rgba(255,226,140,.95)');g.addColorStop(1,'rgba(255,200,110,0)');x.fillStyle=g;x.fillRect(0,0,W,hz+s);Pg(x,[W/2,hz-.35*s],s,x=>{for(let i=0;i<9;i++){x.save();x.rotate(-Math.PI/2+(i-4)*.36);sh(x,'#ffe07a',poly(1.0,-.09,1.35,0,1.0,.09),.035);x.restore()}sh(x,GOLD,el(0,0,.85),.06)})},
 obmin:(x,W,H,s,hz)=>{U.icon(x,'trade',W/2,hz-.85*s,s*.66,INK);U.icon(x,'trade',W/2,hz-.89*s,s*.6,'#ff8fb8')},
 walk:(x,W,H,s,hz)=>{for(let i=0;i<7;i++)Pg(x,[W*(.1+i*.135),hz-s*(.25+i*.12+(i%2)*.16)],s,x=>{x.rotate(1.1);sh(x,'#ffe07a',el(0,0,.1,.17),.035);sh(x,'#ffe07a',el(0,-.24,.085,.065),.03)})},
 mon:(x,W,H,s,hz)=>{for(const a of[.17,.83])Pg(x,[W*a,hz-.25*s],s*1.35,x=>{spr(x,Art.unit('M',-1));Art.eyes(x,'M',.5,.1,'',false);x.strokeStyle=INK;x.lineWidth=.04;x.beginPath();x.arc(0,Art.HY+.12,.075,.35,Math.PI-.35);x.stroke()});Pg(x,[W/2,hz-.45*s],s*1.5,x=>{sh(x,GOLD,z=>{z.moveTo(-.1,-.62);z.quadraticCurveTo(-.32,-.5,-.32,-.1);z.lineTo(-.46,.08);z.lineTo(.46,.08);z.lineTo(.32,-.1);z.quadraticCurveTo(.32,-.5,.1,-.62);z.closePath()},.05);sh(x,'#bd8a0a',el(0,.13,.1),.04)})},
 arb:(x,W,H,s,hz)=>{for(const[a,r,c]of[[.2,-.6,0],[.8,-2.54,3],[.5,-1.57,2]])Pg(x,[W*a,hz-.6*s],s*1.5,x=>Art.xbow(x,r,.1,c))},
 fin:(x,W,H,s,hz)=>G.throneArt(x,W/2,hz-.1*s,s*1.35)};
// хто де стоїть: перший ряд попереду, блазень посередині
function seats(n,W,H,s){const o=[],r=[4,5,6,7,8];let i=0,k=1,y=H-.52*s;for(let q=0;q<r.length&&i<n;q++){const m=Math.min(r[q],n-i),st=q?Math.min(W/(m+.35),s*1.02*k):s*1.02;for(let j=0;j<m;j++){const a=q?W/2+(j-(m-1)/2)*st:W/2+(j%2?1:-1)*((j>>1)+1)*st;o.push([a,y-(q?0:Math.abs((j>>1))*.05*s),s*k,q])}i+=m;y-=.6*s*k;k*=.93}return o}
// c розділ; w,h у пікселях екрана. no: кого малювати без ковпака. Віддає {cv, at:[[x,y,s,p]]}
const PIC=new Map();
Na.pic=function(c,w,h,no){const cr=Na.crew(c),key=[c.k,Math.round(w),Math.round(h),V.dpr,cr.length,no?1:0,my().h,Na.zc(c).length].join();let q=PIC.get(key);if(q)return q;if(PIC.size>40)PIC.clear();
 const D=Math.min(V.dpr,2.5),cv=Art.make(Math.ceil(w*D),Math.ceil(h*D)),x=cv.getContext('2d');x.scale(D,D);x.lineJoin=x.lineCap='round';const L=G.Field.LOOK[c.look]||G.Field.LOOK[0],nm=Object.values(P.NAMED);let list=cr.filter(q=>nm.includes(q.p)).concat(cr.filter(q=>!nm.includes(q.p))).slice(0,18);
 const s=w/5.5,hz=h*.52,r=G.rng(c.first*7+3);ground(x,w,h,hz,s,L,r);try{(PROP[c.k]||(()=>0))(x,w,h,s,hz)}catch(e){}
 const old=bare;bare=no?new Set(list.map(q=>q.p)):null;vsi=!no&&my().ck[c.k]?G.Ch.all.indexOf(c):-1;const st=seats(list.length,w,h,s),at=[];const F=list.map((q,i)=>({q,i,p:st[i]})).sort((a,b)=>a.p[1]-b.p[1]);let sh1=0;
 for(const{q,i,p}of F){const f=p[3],m=!sh1&&i===(c.first*5)%Math.max(3,list.length)?(sh1=1,'shut'):r()<.62?'joy':r()<.4?'wide':'ok',ar=f&&r()<.35?1:0;shadow(x,p);x.save();x.translate(p[0],p[1]);x.scale(p[2],p[2]);O.person(x,q.c,q.p,{mood:m,arms:ar,lx:r()*1.6-.8,tilt:(r()-.5)*.16});x.restore();at.push([p[0],p[1],p[2],q.p,i])}
 bare=old;vsi=-1;{const p=[w/2,h-.48*s,s*1.12];shadow(x,p);x.save();x.translate(p[0],p[1]);x.scale(p[2],p[2]);Na.hero(x);Art.face(x,.3,0,'joy',false);x.restore()}
 Na.zc(c).slice(0,2).forEach((i,j)=>{x.save();x.translate(j?w*.07+s*.2:w-s*.42,h-.1*s);x.scale((j?1:-1)*s*.72,s*.72);Na.zv(x,i);x.restore()});
 q={cv,at,s};PIC.set(key,q);return q};
Na.zc=c=>my().z.map((u,i)=>[u,i]).filter(([u])=>{for(let i=c.first;i<=c.last;i++)if(uid(i)===u)return true;return false}).map(q=>q[1]);
function shadow(x,p){x.fillStyle='rgba(20,14,40,.28)';x.beginPath();x.ellipse(p[0],p[1]+.36*p[2],p[2]*.33,p[2]*.11,0,0,TAU);x.fill()}
function ground(x,w,h,hz,s,L,r){let g=x.createLinearGradient(0,0,0,hz);L.sky.forEach((c,i)=>g.addColorStop(i/2,c));x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,250,220,.55)';if(L.air==='fly'||L.air==='snow')for(let i=0;i<22;i++)x.fillRect(r()*w,r()*hz*.6,s*.03,s*.03);L.hill.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(-9,h);const y=hz-(1-i)*.3*s-.2*s;x.lineTo(-9,y);for(let a=0;a<=5;a++)x.quadraticCurveTo(w*(a-.5)/5,y-((a+i)%3)*.12*s-.08*s,w*a/5,y-((a+i+1)%2)*.1*s);x.lineTo(w+9,h);x.fill()});
 g=x.createLinearGradient(0,hz,0,h);g.addColorStop(0,L.a);g.addColorStop(1,L.rim);x.fillStyle=g;x.beginPath();x.moveTo(-9,h+9);x.lineTo(-9,hz);x.quadraticCurveTo(w/2,hz-.14*s,w+9,hz);x.lineTo(w+9,h+9);x.fill();for(let i=0;i<14;i++){x.fillStyle=i%2?'rgba(255,255,255,.06)':'rgba(0,0,0,.08)';x.beginPath();x.ellipse(r()*w,hz+s*.2+r()*(h-hz),s*(.15+r()*.35),s*.06,0,0,TAU);x.fill()}}
Na.ground=ground;Na.shadow=shadow;
// рамка довкола прямокутника картини: дерев'яна, а за чистий розділ золота
Na.frame=function(x,a,b,w,h,q,gold){const c=gold?['#ffd23e','#b97a0c','#fff0a8']:['#b4713c','#6d4527','#e0a566'];x.fillStyle='rgba(10,6,24,.4)';x.beginPath();rr(x,a-q,b-q+q*.6,w+2*q,h+2*q,q*.8);x.fill();x.fillStyle=INK;x.beginPath();rr(x,a-q-2.5,b-q-2.5,w+2*q+5,h+2*q+5,q*.9);x.fill();x.fillStyle=c[1];x.beginPath();rr(x,a-q,b-q,w+2*q,h+2*q,q*.75);x.fill();x.fillStyle=c[0];x.beginPath();rr(x,a-q,b-q,w+2*q,h+2*q-q*.35,q*.75);x.fill();x.strokeStyle=c[2];x.lineWidth=Math.max(1,q*.14);x.beginPath();rr(x,a-q*.72,b-q*.72,w+q*1.44,h+q*1.3,q*.5);x.stroke();x.fillStyle=INK;x.fillRect(a-2,b-2,w+4,h+4)};

// ---- блазень: той самий, що в art.js, але шапка може бути інша (doroha.js дає G.Hats) ----
Na.hero=function(x,o={}){const H=G.Hats&&G.Hats.on(o.hat===undefined?my().h:o.hat),c='#fff3dc',A2='#c71f5e',w=o.w||0,HY=Art.HY;for(const s of[-1,1]){sh(x,A2,el(s*.115,.335,.1,.065));sh(x,GOLD,el(s*.2,.31,.035),.025)}
 const body=z=>{z.moveTo(-.14,-.02);z.lineTo(.14,-.02);z.quadraticCurveTo(.26,.1,.24,.29);z.quadraticCurveTo(0,.36,-.24,.29);z.quadraticCurveTo(-.26,.1,-.14,-.02);z.closePath()};sh(x,c,body);x.save();x.beginPath();body(x);x.clip();x.fillStyle=TEAL;for(let i=-2;i<3;i++)for(let j=0;j<4;j++)if((i+j)&1){x.beginPath();poly(i*.11,j*.1-.08,i*.11+.11,j*.1+.02,i*.11,j*.1+.12,i*.11-.11,j*.1+.02)(x);x.fill()}x.restore();
 for(const[s,q]of[[-1,'#ff3f86'],[0,GOLD],[1,TEAL]])sh(x,q,poly(s*.13-.09,-.03,s*.13+.09,-.03,s*.16,.1),.03);x.save();x.translate(0,HY);if(H&&H.back)H.back(x,w);sh(x,Art.SKIN[3],el(0,.03,.27,.255));x.fillStyle='rgba(255,90,110,.45)';for(const s of[-1,1]){x.beginPath();x.ellipse(s*.17,.12,.055,.035,0,0,TAU);x.fill()}
 if(H)H.f(x,w);else{sh(x,TEAL,z=>{z.moveTo(.02,-.13);z.quadraticCurveTo(.16,-.46,.43,-.3+w);z.quadraticCurveTo(.3,-.24,.285,-.03);z.closePath()});sh(x,'#ff3f86',z=>{z.moveTo(-.02,-.13);z.quadraticCurveTo(-.16,-.46,-.43,-.3-w);z.quadraticCurveTo(-.3,-.24,-.285,-.03);z.closePath()});sh(x,GOLD,z=>{z.moveTo(-.17,-.14);z.quadraticCurveTo(-.14,-.42,.03+w,-.56);z.quadraticCurveTo(.15,-.42,.17,-.14);z.closePath()});sh(x,A2,z=>{z.moveTo(-.29,-.02);z.quadraticCurveTo(0,-.2,.29,-.02);z.lineTo(.285,-.09);z.quadraticCurveTo(0,-.29,-.285,-.09);z.closePath()},.035);for(const[a,b]of[[.43,-.27+w],[-.43,-.27-w],[.03+w,-.57]])sh(x,'#ffe27a',el(a,b,.052),.03)}x.restore()};
{const h=Art.hero;Art.hero=w=>{const k=my().h;return k&&G.Hats&&G.Hats.on(k)?Art.sprite('hero'+w+'_'+k,2.1,x=>Na.hero(x,{w:w*.03})):h(w)}}
Na.wear=function(k){my().h=k;Art.ready=false;Art.setPx(V.c*1.06*V.dpr);PIC.clear();S.save()};

// ---- екран: показ картини після розділу й альбом. Scr.at==='nah' ----
let s0={t:0,r:0,b:0,l:0};{const f=V.fit;V.fit=function(w,h,d,sa){s0=sa||{t:0,r:0,b:0,l:0};f(w,h,d,sa);PIC.clear();hk=''}}
Na.sa=()=>s0;
const big=()=>V.land&&V.h>=560;
const leave=()=>{G.clock.clear();G.clock.rate=1;fx.clear();P.busy=P.down=false;P.slowmo=1;P.ribbon=null;Scr.sheet=Scr.title=Scr.waitRoad=null;Scr.waitBack=Scr.wantHint=false};
// що показати після рівня id: картину розділу, ковпаки
function due(id){if(G.Vechir&&!G.Vechir.free())return null;const d=my(),at=c=>{if(!all(c))return null;const f=d.al[c.k]!==len(c),k=full(c)&&!d.ck[c.k];return f||k?{c,first:f,caps:k}:null};if(id>=N())return at(G.Ch.of(id));for(const c of G.Ch.all){if(c.first>id)break;const q=at(c);if(q)return q}return null}
{const nx=Scr.next;Scr.next=function(){if(Scr.wipe)return;const c=Scr.camp;if(Scr.at==='camp'&&c&&!c.visit&&!G.endless&&c.id<=N()){const q=due(c.id);if(q){const d=my();d.al[q.c.k]=len(q.c);if(q.c.last===N()&&c.id===N()){if(q.caps)d.ck[q.c.k]=1;S.save();caps()}else{Scr.go(()=>{leave();if(G.Vechir)G.Vechir.used=true;show({...q,m:'one',then:()=>nx()})},{x:V.w/2,y:V.h*.6});return}}}nx()}}
// чи покажемо щось своє після «Далі»: картину, шапку, свято. Реклама (reklama.js) тоді мовчить: дві вистави поспіль ні до чого
Na.next=()=>{const c=Scr.camp;if(Scr.at!=='camp'||!c||c.visit)return false;return G.endless?!!(G.Doroha&&G.Doroha.due()):!!(G.Vechir&&G.Vechir.busy()||due(c.id)||G.Sviato&&G.Sviato.due())};
{const tc=Scr.toCamp;Scr.toCamp=function(){const R=G.Reklama;if(R&&R.due&&!R.due.nah){const d=R.due;R.due=function(){return Na.next()?false:d.apply(this,arguments)};R.due.nah=1}return tc.apply(this,arguments)}}
// мелодія наших екранів: свято догравають фінальною, Тихе поле й шапки як у селі, альбом як у меню
Na.tune=()=>{const m=Na.cur&&Na.cur.m;return m==='sv'?'final':m==='tykhe'||m==='hat'||m==='one'&&!Na.cur.up?'selo':'menu'};
function show(q){if(q.caps)q.one=!Object.keys(my().ck).length;Na.cur={t:0,i:0,...q};Scr.at='nah';if(q.caps){my().ck[q.c.k]=1}S.save()}
// відкрити альбом звідусіль, де є кнопка
Na.open=function(tab,from){if(Scr.wipe)return;const at=Scr.at,cp=Scr.camp;Scr.go(()=>{leave();const cl=G.Ch.all.findIndex(c=>c===G.Ch.of(Math.min(S.d.open,N())));Na.cur={m:'alb',tab:tab||'k',t:0,pg:-1,want:cl,ret:at,camp:cp};Scr.at='nah'},from||{x:V.w/2,y:V.h/2})};
Na.back=function(){const q=Na.cur;if(!q)return false;if(q.m==='one'&&q.up){Na.cur={...q.up,t:900};return true}if(q.m==='one'||q.m==='hat'){caps();M.map();return true}if(q.m==='tykhe'&&q.back){q.back();return true}if(q.m==='sv'&&q.ret){const r=q.ret;Scr.go(()=>{fx.clear();Na.cur=r},{x:V.w/2,y:V.h/2});return true}if(q.ret==='camp'&&q.camp&&q.camp.visit)G.Selo.open();else M.map();return true};
{const b=M.back;M.back=function(){if(Scr.at==='nah'&&!Scr.sheet&&!Scr.wipe)return Na.back();return b()}}
{const st=Scr.step;Scr.step=function(dt){st(dt);if(Scr.at==='nah'&&Na.cur&&!(Scr.wipe&&Scr.wipe.k>.7)){Na.cur.t+=dt;if(Na.cur.m==='sv')G.Sviato.tick(dt,Na.cur)}else if(Scr.at!=='nah'&&Na.cur&&!Scr.wipe)Na.cur=null}}
// темне тло з теплим світлом посередині
Na.bg=function(x,cy){const W=V.w,H=V.h;let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a1233');g.addColorStop(1,'#33245c');x.fillStyle=g;x.fillRect(0,0,W,H);g=x.createRadialGradient(W/2,cy,20,W/2,cy,Math.max(W,H)*.55);g.addColorStop(0,'rgba(255,190,96,.32)');g.addColorStop(1,'rgba(255,170,80,0)');x.fillStyle=g;x.fillRect(0,0,W,H)};
Na.draw=function(x){const q=Na.cur;if(!q){map0(x);return}if(q.m==='one')one(x,q);else if(q.m==='hat')G.Doroha.gift(x,q);else if(q.m==='tykhe')G.Doroha.quiet(x,q);else if(q.m==='sv')G.Sviato.draw(x,q);else album(x,q);fx.draw(x)};
const map0=x=>{x.fillStyle='#1a1233';x.fillRect(0,0,V.w,V.h)};
const gname=c=>c.n||G.T('nahorody.rozdil');
// одна картина на весь екран
function one(x,q){const u=V.u,W=V.w,H=V.h,land=V.land,c=q.c,t=q.up?9999:q.t,cc=calm(),gb=M.gold(0),top=s0.t+(land?big()?84*u:58*u:104*u),capH=land?0:58*u,bot=land?H-Math.max(16,s0.b+10)-18*u:gb.y-gb.h/2-22*u-capH,fq=land?11*u:12*u;
 const mw=land?Math.min(W*.5,(bot-top)*1.02):Math.min(W-44*u,520*u),ph=Math.min(bot-top-2*fq,mw*1.08),pw=ph/1.08,cx=land?Math.max(s0.l+W*.32,pw/2+fq+16*u+(big()?0:52*u)):W/2,cy=(top+bot)/2,e=cc?1:E.out(ez(t,0,420)),bn=cc?1:lerp(1.12,1,E.back(ez(t,120,520)));Na.bg(x,cy);
 const hy0=Math.max(s0.t+68*u,(s0.t+52*u+cy-ph/2-fq)/2-10*u),fr=q.caps&&t<capT(99),P0=Na.pic(c,pw,ph,q.caps),y0=cy+(1-e)*-H*.9;x.save();x.translate(cx,y0);x.rotate((1-ez(t,120,700))*-.05);x.scale(bn,bn);Na.frame(x,-pw/2,-ph/2,pw,ph,fq,Na.full(c)&&(!q.caps||t>2200));x.drawImage(P0.cv,-pw/2,-ph/2,pw,ph);
 // ковпаки сідають на голови по одному
 if(q.caps){const ix=G.Ch.all.indexOf(c);P0.at.slice().sort((a,b)=>a[4]-b[4]).forEach((p,i)=>{const k=ez(t,capT(i),capT(i)+(cc?1:300));if(k<=0)return;x.save();x.translate(p[0]-pw/2,p[1]-ph/2-.2*p[2]-(1-k*k)*ph*.5);x.rotate((1-k)*(i%2?1.2:-1.2));x.scale(p[2],p[2]*(k>=1?1:1.1));cap(x,ix);x.restore();if(k>=1&&(q.i|0)<=i){q.i=i+1;ring(1,i%5);if(i<9)A.vib(6)}})}x.restore();
 if(!q.s0&&t>150){q.s0=1;if(!q.up){A.drop();A.star(3);if(!cc)for(const d of[-1,1])fx.part(cx+d*pw*.5,cy-ph*.2,18,{k:'conf',c:Art.HOUSES.map(h=>h.c).concat('#fff'),v:300,a:-Math.PI/2-d*.5,w:1.1,g:360,l:1300,s:4.5,dr:.8})}}
 // слова
 const hd=q.up?G.T('nahorody.rozdil-2',{gname:gname(c)}):q.caps&&!q.first?G.T('nahorody.use-chysto',{gname:gname(c)}):G.T('nahorody.rozdil-proideno',{gname:gname(c)}),k=Na.clean(c),s2=q.caps&&q.one?G.T('nahorody.usi-khto-zvidsy-teper'):'',R=land?[cx+pw/2+fq+18*u,W-Math.max(16*u,s0.r+12)]:[14,W-14],tx=(R[0]+R[1])/2,tw=R[1]-R[0];
 if(land){const f=big()?27:21;let y=top+(big()?ph*.14:6*u);y+=U.wrap(x,hd,tx,y,f,tw,{w:900,c:'#ffe07a',st:INK,sw:.2})+10*u;y=stat(x,q,tx,y,tw,s2)+10*u;plaque(x,cap1(c),tx,y,tw)}
 else{U.text(x,hd,W/2,hy0,23,{w:900,c:'#ffe07a',st:INK,sw:.2,max:W-28});plaque(x,cap1(c),W/2,cy+ph/2+fq+9*u,tw);q.rb=cy-ph/2-fq;if(!s2)stat(x,q,W/2,0,tw,s2,hy0+25*u);}
 if(!land&&s2)U.text(x,s2,W/2,hy0+25*u,15,{w:700,c:'#f4ebff',max:W-28});
 const g2=land?{...gb,x:clamp(tx,gb.w/2+8,W-s0.r-gb.w/2-14)}:gb;if(q.up){const A1=G.Ch.all.filter(all),i=A1.indexOf(c),go=d=>()=>{const z=A1[(i+d+A1.length)%A1.length];Na.cur={...q,c:z,t:0,i:0,caps:false};A.slide()};U.btn(x,'next',g2.x,g2.y,Math.min(g2.w,land?tw-116*u:W-150*u),g2.h,{label:G.T('nahorody.do-rivniv'),icon:'map',kind:'gold',f:()=>toCh(c)});if(A1.length>1)for(const d of[-1,1])arrow(x,d<0?'al':'ar',g2.x+d*(Math.min(g2.w,land?tw-116*u:W-150*u)/2+34*u),g2.y,d,go(d))}
 else U.btn(x,'next',g2.x,g2.y,g2.w,g2.h,{label:G.T('nahorody.dali'),icon:'play',kind:'gold',pulse:t>2600,f:()=>{if(Scr.wipe)return;caps();const f=q.then;Scr.camp=Scr.camp||{id:c.last,t:0,old:[],nw:[],more:0};f()}})}
const capT=i=>900+Math.min(i,18)*130;
function arrow(x,id,a,b,d,f,o={}){const r=44*V.u;U.btn(x,id,a,b,r,r,{icon:'none',kind:'dark',r:r/2,f,...o});const k=U.k(id);x.save();x.translate(a,b+clamp(k,0,1)*3.6*V.u);x.scale(d*r*.2,r*.2);x.strokeStyle=o.dis?'#8c83ad':'#fff';x.lineWidth=.5;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(-.4,-.8);x.lineTo(.45,0);x.lineTo(-.4,.8);x.stroke();x.restore()}
Na.arrow=arrow;
// лік бубонців словами; лише коли він не нуль
function stat(x,q,cx,y,w,s2,up){const u=V.u,c=q.c,k=Na.clean(c);if(!s2&&q.caps&&!q.first)return y;if(s2){return y+U.wrap(x,s2,cx,y,16,w,{w:700,c:'#f4ebff'})}if(!k)return y;if(!q.up&&k<len(c)){if(up){/* між назвою й рамою */const a=up-11*u,h=Math.min(36*u,q.rb-4*u-a);row(x,c,cx,a+h/2,w,0,h)}else row(x,c,cx,y+16*u,w);return y+34*u}const s=k===len(c)?G.T('nahorody.use-chysto-2'):G.T(q.up?'nahorody.chysto-kovpaky':'nahorody.chysto-iz',{k,n:len(c)}),yy=up||y+11*u;x.font=G.font(15*u,700);const tw=Math.min(w-22*u,x.measureText(s).width);bell(x,cx-tw/2-5*u,yy,7*u);U.text(x,s,cx+8*u,yy+1,15,{w:700,c:'#f4ebff',max:w-22*u});return yy+12*u}
function plaque(x,s,cx,y,w){const u=V.u,f=16;let h=U.wrap(x,s,0,0,f,w-34*u,{dry:1,w:600});x.font=G.font(f*u,600);let tw=Math.min(w,x.measureText(s).width+34*u);while(h>f*u*1.4&&tw>120*u&&U.wrap(x,s,0,0,f,tw-46*u,{dry:1,w:600})===h)tw-=12*u;w=tw;x.fillStyle=INK;x.beginPath();rr(x,cx-tw/2-2.5,y-2.5,tw+5,h+13*u,13*u);x.fill();x.fillStyle='#fff3dc';x.beginPath();rr(x,cx-tw/2,y,tw,h+8*u,11*u);x.fill();U.wrap(x,s,cx,y+4*u,f,w-34*u,{w:600,c:INK});return y+h+12*u}
Na.plaque=plaque;
const toCh=c=>Scr.go(()=>{leave();Scr.camp=null;Scr.at='map';Scr.scroll=null;Scr.vel=0;G.Mapa.to(G.Mapa.at(c));if(calm())return},{x:V.w/2,y:V.h/2});

// ---- альбом ----
Na.tabs=()=>[['k',G.T('nahorody.kartyny')]].concat(G.Doroha&&S.d.done[N()]?[['d',G.T('nahorody.doroha')]]:[]);
function album(x,q){const u=V.u,W=V.w,H=V.h,land=V.land,tabs=Na.tabs();Na.bg(x,H*.5);const hy=s0.t+8+22*u;U.text(x,G.T('nahorody.albom'),W/2,hy,land?22:25,{w:900,c:'#ffe07a',st:INK,sw:.2});let top=hy+26*u;
 if(tabs.length>1){const tw=Math.min(150*u,(W-40)/2),ty=land?hy:top+18*u,x0=land?W-s0.r-14-tabs.length*(tw*.8+8*u)+tw*.4:W/2-(tabs.length-1)*(tw+8*u)/2;tabs.forEach(([k,s],i)=>{const on=q.tab===k;U.btn(x,'tab'+k,x0+i*((land?tw*.8:tw)+8*u),ty,land?tw*.8:tw,38*u,{label:s,fs:15.5,flat:1,kind:on?'pink':'ghost',r:19*u,f:()=>{q.tab=k;q.pg=-1;q.t=0}})});if(!land)top+=44*u}
 const bot=H-Math.max(14*u,s0.b+8);if(q.tab==='d'){G.Doroha.page(x,q,top,bot);return}
 const L=G.Ch.all.filter(c=>c.n).map(c=>({c})).concat({fin:1}),gap=9*u,cols=land?Math.max(5,Math.min(8,Math.floor((W-s0.l-s0.r-120*u)/(150*u)))):3,mw=land?Math.min(W-s0.l-s0.r-32,cols*190*u):Math.min(W-20,560*u),navH=54*u;let tw=(mw-(cols-1)*gap)/cols,nmH=21*u,cell=tw*1.08+nmH+9*u;const avail=bot-top-navH;let rows=Math.max(1,Math.floor((avail+gap)/(cell+gap)));if(land&&rows*cell>avail){tw=(avail-nmH-9*u)/1.08;cell=avail}
 const per=rows*cols,pages=Math.ceil(L.length/per);if(q.pg<0||q.per!==per){q.per=per;q.pg=clamp(Math.floor(q.want/per),0,pages-1)}const X0=W/2-(cols*tw+(cols-1)*gap)/2,th=rows*cell+(rows-1)*gap,Y0=top+Math.max(0,(avail-th)/2);let bud=1;
 L.slice(q.pg*per,q.pg*per+per).forEach((o,i)=>{const a=X0+(i%cols)*(tw+gap),b=Y0+Math.floor(i/cols)*(cell+gap),id='p'+i,k=U.k(id),h=tw*1.08,f=5*u;x.save();x.translate(a+tw/2,b+h/2);const s=(1-k*.04)*(calm()?1:lerp(.86,1,E.back(ez(q.t,i*28,i*28+260))));x.scale(s,s);x.translate(-tw/2,-h/2);const w1=tw-2*f,h1=h-2*f;
  if(o.fin){const on=!!S.d.done[N()];Na.frame(x,f,f,w1,h1,f,on);if(on&&G.Sviato&&my().sv)thumb(x,G.Sviato.key(),()=>G.Sviato.thumb(w1,h1),f,w1,h1,bud-->0);else empty(x,f,w1,h1,on?G.T('nahorody.sviato'):'?','')}
  else{const c=o.c,ok=all(c),op=c.first<=S.d.open;Na.frame(x,f,f,w1,h1,f,ok&&full(c));if(ok){const key='t'+c.k;if(!thumb(x,key,()=>Na.pic(c,w1,h1).cv,f,w1,h1,bud>0))bud--}else empty(x,f,w1,h1,op?G.T('nahorody.z',{cnt:cnt(c,1),len:len(c)}):'',op?'':'lock');const n=Na.clean(c);if(n&&op){const s1=n===len(c)?G.T('nahorody.use'):String(n);x.font=G.font(14*u,800);const w2=x.measureText(s1).width+24*u;x.fillStyle=INK;x.beginPath();rr(x,tw-w2-1*u,h-20*u,w2,21*u,10*u);x.fill();bell(x,tw-w2+9.5*u,h-9*u,5.8*u);U.text(x,s1,tw-7*u,h-8.6*u,14,{al:'right',w:800,c:n===len(c)?'#8ff0b5':'#ffe07a'})}}
  U.text(x,o.fin?G.T('nahorody.velyke-sviato'):gname(o.c),tw/2,h+nmH*.62,14.2,{w:700,c:o.fin?S.d.done[N()]?'#ffe07a':'#a99ad6':all(o.c)?'#fff':'#a99ad6',max:tw});x.restore();
  const can=o.fin?S.d.done[N()]:o.c.first<=S.d.open;if(can)U.hit(id,a,b,tw,cell,()=>{if(o.fin){{const back=Na.cur;Scr.go(()=>G.Sviato.start(1,back))}}else if(all(o.c))Na.cur={m:'one',c:o.c,up:q,t:0,i:0};else toCh(o.c)})});
 if(pages>1){const y=bot-24*u;q.pages=pages;const go=d=>()=>{q.pg=(q.pg+d+pages)%pages;q.want=q.pg*per;q.t=0;A.slide()};q.go=go;arrow(x,'al',W/2-78*u,y,-1,go(-1));arrow(x,'ar',W/2+78*u,y,1,go(1));for(let i=0;i<pages;i++){x.fillStyle=i===q.pg?'#ffe07a':'rgba(255,255,255,.3)';x.beginPath();x.arc(W/2+(i-(pages-1)/2)*18*u,y,(i===q.pg?5:4)*u,0,TAU);x.fill()}}else q.go=null}
const TH=new Map();
// мала картина малюється одна на кадр, доти видно порожнє полотно
function thumb(x,k,f,q,w,h,may){k+=[w,h,V.dpr,S.d.band.length,CM.size,my().h].join();let c=TH.get(k);if(!c&&may){if(TH.size>40)TH.clear();c=f();TH.set(k,c)}if(c)x.drawImage(c,q,q,w,h);else{x.fillStyle='#e9d9b6';x.fillRect(q,q,w,h)}return!!c}
function empty(x,q,w,h,s,ic){x.fillStyle='#3a2c62';x.fillRect(q,q,w,h);x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=2;for(let i=1;i<6;i++){x.beginPath();x.moveTo(q,q+h*i/6);x.lineTo(q+w*i/6,q);x.stroke()}if(ic)U.icon(x,ic,q+w/2,q+h/2,Math.min(w,h)*.13,'#8d80b8');else U.text(x,s,q+w/2,q+h/2,s==='?'?34:16,{w:800,c:'#e6dcff',max:w-6})}
// палець убік гортає альбом
let sx=null;{const d=G.down,p=G.up;G.down=function(a,b){sx=Scr.at==='nah'&&Na.cur&&!Scr.wipe?[a,b]:null;d(a,b)};G.up=function(a,b,c){const s=sx,q=Na.cur;sx=null;if(s&&!c&&q&&Math.abs(a-s[0])>46&&Math.abs(a-s[0])>Math.abs(b-s[1])*1.4){p(-99,-99,true);const g=q.m==='alb'?q.go:null;if(g)g(a<s[0]?1:-1)();else if(q.m==='one'&&q.up){const h=U.hits().find(z=>z.id===(a<s[0]?'ar':'al'));if(h)h.f()}return}p(a,b,c)}}

// ---- кнопка альбому в правому куті мапи й села, а після чистої перемоги на ній лік бубонців ----
{const cr=M.corner;M.corner=function(x){cr(x);const al0=Na.al;Na.al=0;if(Scr.wipe)Na.al=al0;if(Scr.sheet||Scr.wipe&&Scr.wipe.k>.9||Scr.at!=='map'&&Scr.at!=='camp'||!S.d.seen.school)return;const u=V.u,w=42*u,a=V.w-s0.r-8-22*u,b=s0.t+8+22*u,cs=Scr.at==='camp'&&Scr.camp,ok=Object.keys(S.d.done).length>0;if(!ok)return;
 // село каже, що збудували: на вузькому екрані цей напис займає весь верх, тож кут поступається. Лік гравець уже бачив, поки люди працювали
 const sv=cs&&G.Selo&&G.Selo._().c;if(sv&&(sv.built||!cs.visit||sv.G&&sv.G.some(z=>z.big&&sv.t>=z.t))&&sv.tx&&sv.tx[0]&&sv.tx[0][2]>V.w-s0.r-12-(cs.visit?42:58)*u-(big()?66*u:0)){if(Na.tell)tell(x);return}
 const cl=cs&&!cs.visit&&Scr.clean&&cs.id<=N()&&Na.rung,rd=cs&&!cs.visit&&cs.id>1000&&G.Doroha;const p={x:a,y:b};
 if(cl){const c=G.Ch.of(cs.id),t=C.now-Na.rung,cc=calm(),n=Na.clean(c),L=len(c),ww=58*u,ax=V.w-s0.r-8-ww/2,LA=cc?0:1450,hit=t>=LA,f=clamp((t-LA)/320,0,1),z=cc?1:1+Math.sin(clamp((t-LA)/520,0,1)*Math.PI)*.2,kc=35*u,b1=b+5*u;if(!hit)Na.rs=0;else if(!Na.rs){Na.rs=1;ring(n===L?7:4,1);fx.part(ax,b-8*u,n===L?22:9,{k:'star',c:['#ffe07a','#fff'],v:n===L?210:120,s:6,g:60,l:700})}
  U.btn(x,'alb',ax,b1-u,ww,w+5*u,{icon:'none',kind:'ghost',flat:1,r:15*u,f:()=>Na.open('k',p)});x.save();x.translate(ax,b1-3*u);x.scale(kc*z,kc*z);who(x,c,hit?'joy':'ok',lerp(n-1,n,f)/L);x.restore();{const s1=(hit?n:n-1)+'/'+L;x.font=G.font(13.6*u,800);const w1=x.measureText(s1).width;bell(x,ax-w1/2-1*u,b1+14.4*u,5.4*u);U.text(x,s1,ax+7*u,b1+15*u,13.6,{w:800,c:hit&&n===L?'#8ff0b5':'#ffe07a',st:INK,sw:.3,max:ww-18*u})}
  if(!hit&&t>450){const q=E.io(ez(t,820,LA)),X0=V.w/2,Y0=V.h*.4,R=lerp(24*u*Math.max(.01,E.back(ez(t,450,700))),7*u,q);bell(x,lerp(X0,ax,q),lerp(Y0,b-12*u,q)-Math.sin(q*Math.PI)*30*u,R,Math.sin(t*.022)*.35*(1-q))}}
 else if(rd)G.Doroha.corner(x,a,b,w,p);
 else{const wd=big();const ww=wd?124*u:w,ax=V.w-s0.r-8-ww/2-(wd?0:1*u);U.btn(x,'alb',ax,b,ww,w,{icon:'none',kind:'ghost',flat:1,r:w/2,f:()=>Na.open('k',p)});const k=U.k('alb');x.save();x.translate(wd?ax-ww/2+24*u:ax,b+k*1.6*u);x.scale(9.5*u,9.5*u);pic0(x);x.restore();if(wd)U.text(x,G.T('nahorody.albom'),ax+12*u,b+1+k*1.6*u,15.5,{w:800})}
 {const h=U.hits().find(q=>q.id==='alb');if(h)Na.al=h.x}
 if(cs&&Na.tell)tell(x)}}
const pic0=x=>{x.lineJoin='round';sh(x,0,z=>rr(z,-1,-.8,2,1.6,.2),.3,'#fff');x.fillStyle='#fff';x.beginPath();x.arc(.42,-.28,.2,0,TAU);x.fill();x.beginPath();x.moveTo(-.72,.5);x.lineTo(-.2,-.25);x.lineTo(.12,.16);x.lineTo(.32,-.02);x.lineTo(.72,.5);x.closePath();x.fill()};
// перше «Чисто!» на рівні, де ходів щонайменше два: один раз пояснюємо, що це
function tell(x){const se=G.Selo&&G.Selo._().c;if(se&&se.sc.length){Na.tell=false;return}// село саме стає містечком: чекаємо, доки доросте, а за дев'ять секунд ідемо самі. На широкому екрані стоїмо праворуч під лічильником, щоб не закрити ратуші
 if(!se)return;const t1=Math.max(se.t0+1500,...(se.G||[]).filter(z=>z.big).map(z=>z.t+z.ms+1700));if(se.t<t1)return;if(se.t>t1+9000){Na.tell=false;return}const u=V.u,land=V.land,w=Math.min(V.w-28,(land?334:350)*u),s=G.Tykho?'':G.T('nahorody.tak-buvaie-koly-khodiv'),h1=22*u,h=(s?U.wrap(x,s,0,0,15,w-30*u,{dry:1,w:600}):-4*u)+h1+(18+42)*u,cx=land?V.w-s0.r-10-w/2:V.w/2,top=s0.t+(land?60:78)*u,k=calm()?1:E.back(ez(se.t,t1,t1+260));x.save();x.translate(cx,top+h/2);x.scale(k,k);x.translate(-cx,-top-h/2);x.fillStyle=INK;x.beginPath();rr(x,cx-w/2-2.5,top-2.5,w+5,h+8,17*u);x.fill();x.fillStyle='#fff3dc';x.beginPath();rr(x,cx-w/2,top,w,h,15*u);x.fill();x.font=G.font(17*u,800);const hw=x.measureText(G.T('nahorody.bubonets-tvii')).width;bell(x,cx-hw/2-3*u,top+18*u,8*u);U.text(x,G.T('nahorody.bubonets-tvii'),cx+12*u,top+18*u,17,{w:800,c:'#a3195a'});row(x,G.Ch.of(Scr.camp.id),cx,top+(s?22:30)*u+h1,w-30*u,1);if(s)U.wrap(x,s,cx,top+48*u+h1,15,w-30*u,{c:INK,w:600});x.restore();if(!S.d.seen.byb){S.d.seen.byb=1;S.save()}U.hit('byb',cx-w/2,top,w,h,()=>{Na.tell=false},{exact:1})}

// ---- мапа: позначка на вузлі, картка вже пройденого рівня ----
Na.mark=function(x,r,u){const a=r*.8,b=r*.78;x.fillStyle=INK;x.beginPath();x.arc(a,b,12.6*u,0,TAU);x.fill();x.fillStyle='#d8296f';x.beginPath();x.arc(a,b,10.4*u,0,TAU);x.fill();bell(x,a,b+.8*u,6.4*u)};
// рівень ще не пройдено, то одразу граємо; пройдено, то картка: хто звідси, за скільки ходів чисто
Na.node=function(id,p){if(!S.d.done[id]||G.Story.lit&&G.Story.lit(id))return M.level(id,p);const g=S.d.game;if(g&&!g.e&&g.l===id&&g.t.length)return M.level(id,p);Scr.open({k:'riv',id,p})};
{const ms=M.sheet;M.sheet=function(x){const s=Scr.sheet;if(!s||s.k!=='riv')return ms(x);const u=V.u,id=s.id,L=G.LEVELS[id-1],q=M.gold(0),pad=14*u,w=V.land?Math.min(380*u,V.w*.55):Math.min(V.w-16,400*u),cx=V.land?V.w-V.sa.r-22+pad-w/2:V.w/2,seen=new Set(),fr=S.d.band.filter(b=>b.l===id&&!seen.has(b.p)&&seen.add(b.p)),z=my().z.indexOf(uid(id)),n=Math.min(6,fr.length),fs=52*u,fh=n||z>=0?fs+26*u:0,cl=S.d.done[id]===2,tx=cl?G.T('nahorody.chysto-bubonets-tvii'):Na.want(L),hh=U.wrap(x,tx,0,0,15.5,w-64*u,{dry:1,w:600}),h=pad*2+30*u+fh+Math.max(24*u,hh)+14*u+54*u+4*u,y=q.y+q.h/2+pad-h+(1-s.v)*60;
 x.fillStyle='rgba(14,8,30,'+(.55*clamp(s.v,0,1)).toFixed(2)+')';x.fillRect(0,0,V.w,V.h);U.hit('veil',0,0,V.w,V.h,Scr.close,{quiet:1,exact:1});x.save();x.globalAlpha=clamp(s.v*1.6,0,1);U.panel(x,cx-w/2,y,w,h,22*u);U.hit('pan',cx-w/2,y,w,h,()=>{},{quiet:1,exact:1});U.text(x,id+'. '+(L.name||G.T('nahorody.riven-2')),cx,y+pad+10*u,20,{w:800,c:'#ffe07a',max:w-30*u});let b=y+pad+28*u;
 if(fh){const all1=fr.slice(0,6),st=Math.min(fs*1.12,(w-40*u)/Math.max(1,n));all1.forEach((f,i)=>{const a=cx+(i-(n-1)/2)*st;x.save();x.translate(a,b+fs*.6);x.scale(fs,fs);Art.blit(x,Art.buddy(f.p,f.c,(C.now+i*800)%4200<130?'shut':'joy',0));x.restore();x.font=G.font(13.6*u,700);U.text(x,P.nameOf(f.p),a,b+fs+13*u,13.6,{w:700,c:'#e6dcff',max:n>4?st+4*u:st*1.4})});if(!n&&z>=0){x.save();x.translate(cx,b+fs*.92);x.scale(fs*1.05,fs*1.05);Na.zv(x,z,C.now);x.restore()}b+=fh}
 x.font=G.font(15.5*u,600);const one1=hh<24*u;let tw=one1?x.measureText(tx).width:w-64*u;if(!one1)while(tw>90&&U.wrap(x,tx,0,0,15.5,tw-6,{dry:1,w:600})<=hh+.5)tw-=6;bell(x,cx-tw/2-3*u,b+Math.max(24*u,hh)/2,8*u);U.wrap(x,tx,cx+11*u,b+(Math.max(24*u,hh)-hh)/2,15.5,one1?w-64*u:tw,{w:600,c:'#f4ebff'});U.btn(x,'riv1',cx,q.y,w-2*pad,54*u,{label:G.T('nahorody.hraty-shche-raz'),icon:'play',kind:'gold',f:()=>{const p=s.p;Scr.close();M.level(id,p)}});x.restore();return true}}
// зміна мови: картини зі словами перемальовуємо
if(G.T&&G.T.on)G.T.on(()=>{PIC.clear();TH.clear()});
G.Nah=Na})(globalThis.PID=globalThis.PID||{});
/* etap4 */

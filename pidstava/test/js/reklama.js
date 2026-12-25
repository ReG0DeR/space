// Реклама й «Без реклами». Тут правила: де пропонуємо, коли показуємо, що запам'ятовуємо. Самої реклами й оплати тут нема,
// їх приносить міст: зараз zaglushka.js (білі плашки), у застосунку його замінить справжній. Що має вміти міст, написано в HOOKS.md.
// Правила для людей: нічого не вискакує посеред поля; відео лише з кнопки гравця; «ні» такого ж розміру, як «так»; кожне поле проходиться без допомоги.
(function(G){
'use strict';
const{V,A,U,P,S,Scr,clamp}=G,M=G.Menu,Art=G.Art,rr=Art.rr,INK=Art.INK;
// УСІ ЧИСЛА ТУТ
const ZA={from:30,    // між рівнями реклами нема, доки не пройдено стільки рівнів: перші три розділи вчать грати
 hata:60,             // до цього рівня й нова будівля відкладає рекламу на вечір, а далі село росте щовечора, і вона вже не рахується
 every:8,             // не частіше ніж раз на стільки перемог
 gap:480,             // і не частіше ніж раз на стільки секунд
 warm:3,              // скільки перемог після відкриття гри без реклами: щойно зайшов, то спершу грай
 vid:11,              // з цього рівня друга й дальші підказки на полі за відео. До нього лампа вільна
 gift:true,           // відео нема (нема мережі чи показів): віддаємо допомогу просто так
 wait:8};             // скільки секунд чекаємо, поки реклама відкриється

// Складні поля: навмання виграє менш як чверть спроб (test/skladni.cjs рахує наново). Перед ними реклами нема
const HARD=new Set('korol3 korol6 korol9 korol10 svyst1 svyst2 svyst6 svyst10 want4 want9 druh2 druh3 gate11 gate10 gate4 son5 x41 x42 x43 dawn2 dawn3 dawn6 dawn7 dawn4 dawn5 obmin1 obmin2 obmin7 obmin6 walk1 walk2 walk3 walk7 walk8 mon2 mon5 arb6 arb8 fin2 fin4 fin6'.split(' '));

// ---- пам'ять. Окремо від поступу: «Стерти все» і код перенесення покупки не чіпають ----
// n перемог від останньої реклами, t коли вона була (секунди), z скільки їх було, b яким мостом куплено «Без реклами», g на яких позиціях поля вже підказували
// s до якого зросту село вже перетворювалось на очах (1 містечко, 2 місто)
const KEY='pidstava-reklama',blank=()=>({v:1,n:0,t:0,z:0,b:'',s:0,g:{l:0,k:[]}});let d=blank(),raw=null;
const int=(v,z)=>Number.isInteger(v)&&v>=0&&v<=z?v:0,sec=()=>Math.floor(Date.now()/1000);
function load(){let r=null;try{r=localStorage.getItem(KEY)}catch(e){return}if(r===raw)return;raw=r;const b=blank();try{const q=JSON.parse(r);if(q&&typeof q==='object'&&!Array.isArray(q)){b.n=int(q.n,1e6);b.t=int(q.t,1e11);b.z=int(q.z,1e9);b.s=int(q.s,9);if(typeof q.b==='string'&&q.b.length<20)b.b=q.b;if(q.g&&typeof q.g==='object'&&Array.isArray(q.g.k)){b.g.l=int(q.g.l,1e6);b.g.k=q.g.k.filter(k=>Number.isInteger(k)).slice(-40)}}}catch(e){}d=b}
function save(){try{const t=JSON.stringify(d);localStorage.setItem(KEY,t);raw=t}catch(e){}}

// ---- міст ----
let br={id:'',ready:()=>false,show:(k,cb)=>cb('fail'),price:()=>'',buy:cb=>cb('fail'),restore:cb=>cb('fail'),owned:()=>null},live=null,quiet=false,ses=0,busy='';
const ask=(f,no)=>{try{return f()}catch(e){if(globalThis.console)console.error(e);return no}};
// чи куплено: true і false каже лише крамниця, null означає «не знаю» (нема мережі), тоді віримо тому, що запам'ятали
// sure: щойно куплено, а крамниця ще не встигла оновити свою відповідь
let sure=false;
function own(){const o=ask(()=>br.owned(),null);if(o===true)sure=false;if(o===true&&d.b!==br.id){d.b=br.id;save()}else if(o===false&&d.b&&!sure){d.b='';save()}return!!d.b&&d.b===br.id}
// музика мовчить, поки на екрані реклама: жоден дотик її не будить
{const w=A.wake;A.wake=function(a){if(!quiet)w(a)};A.hush=v=>{if(quiet===v)return;quiet=v;if(v)A.sleep();else if(!(globalThis.document&&document.hidden))w(1)}}
// показ. end(full, failed) кличеться рівно раз, що б не сталось
function play(kind,end){if(live)return;const L=live={kind,at:G.time(),open:0,tap:0};
 const fin=L.fin=(full,failed)=>{if(L.end)return;L.end=1;if(live===L){live=null;A.hush(false)}end(!!full,!!failed)};
 A.hush(true);ask(()=>{br.show(kind,e=>{if(e==='open'){L.open=1;
   // відкрилась, коли ми вже перестали чекати: просто мовчимо під нею
   if(L.end&&!live){L.end=0;end=()=>{};live=L;L.at=G.time();A.hush(true)}}else if(e==='done')fin(true);else if(e==='closed')fin(false);else fin(false,true)});return 1},0)||fin(false,true)}

// ---- відео з кнопки гравця ----
const here=()=>{let h=5381;const s=G.R.key(P.st);for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return h};
let hs=null,hk=0;const pos=()=>{if(hs!==P.st){hs=P.st;hk=here()}return hk},told=()=>d.g.l===P.id&&d.g.k.includes(pos());
let want=null;const back=s=>{Scr.sheet=s&&s.back||null};
const R={ZA,HARD,log:[],
 // off: старим перевіркам, які чекають лампу без ліміту й поле одразу після села
 off:false,
 // міст стає сюди: G.Reklama.use(міст)
 use(b){br=b;load();ask(()=>{if(b.start)b.start(changed);return 1});own()},
 owned:own,live:()=>live,bridge:()=>br,state:()=>d,play,
 // чи буде наступна підказка за відео: значок ▶ на лампі. Та сама позиція вдруге не коштує нічого
 hint2:()=>!R.off&&P.id>=ZA.vid&&P.helps>=1&&!P.L.must&&!!P.st&&!told(),
 // ще один хід: після другого програшу, раз на поле, лише коли він справді рятує (saves рахує розв'язувач). На рівні, де вчимо обмін (must), не пропонуємо
 extraTap:saves=>!P.L.must&&P.id>=ZA.vid&&P.losses>=2&&!P.extra&&P.L.taps>0&&!!saves,
 show(place,reward){R.log.push(place);if(place==='hint2'){want={reward:()=>{reward();mark()},st:P.st,t:0};return}offer(place,reward,Scr.sheet&&Scr.sheet.k==='lose'?Scr.sheet:null)}};
function offer(place,reward,b){Scr.open({k:'ad',m:'vid',place,reward,back:b})}
// спершу рахуємо, чи є що підказувати. Глухий кут кажемо задарма, непевну підказку теж
function think(dt){if(!want)return;if(Scr.at!=='play'||P.busy||P.over||Scr.sheet||P.st!==want.st||Scr.wipe){want=null;return}const L=P.level(),q=want;if(!G.Solver.known(L,P.st)){if(!G.Solver.busy())G.Solver.ask(L,P.st);if(!q.t)G.fx.bubble(G.T('reklama.dumaiu'),P.hero,{ms:1600});q.t+=dt;return}
 want=null;const r=G.Solver.get(L,P.st);if(r&&r.length)offer('hint2',q.reward,null);else q.reward()}
function watch(s){const go=()=>{back(s);s.reward()};if(!ask(()=>br.ready('video'),false)){ZA.gift?Scr.open({...s,m:'nema',v:0}):Scr.open({...s,m:'rano',nope:1,v:0});return}
 play('video',(full,failed)=>{if(full){d.n=0;d.t=sec();save();go()}else if(failed)Scr.open({...s,m:ZA.gift?'nema':'rano',nope:1,v:0});else Scr.open({...s,m:'rano',nope:0,v:0})})}
// позначаємо позиції, на яких уже підказали
{const h=Scr.hint;Scr.hint=function(){if(want||live)return;const n=P.helps;h();if(P.helps>n)mark()}}
function mark(){if(d.g.l!==P.id)d.g={l:P.id,k:[]};if(!told()){d.g.k.push(pos());d.g.k=d.g.k.slice(-40);save()}}

// ---- між рівнями: після «Далі» в селі, поки наступне поле ще не відкрито ----
// sore: на щойно пройденому полі хоч раз програли чи застрягли. Після такого реклами нема, вона чекає спокійнішого вечора
let sore=false;
{const w=G.won;G.won=function(){if(!G.School.on){load();d.n++;ses++;sore=P.losses>0;save()}w()}}
// село на очах стає містечком чи містом: це свято. Нова хата чи будівля після ZA.hata ні, бо село росте майже щовечора.
// Хто тисне «Далі» посеред перетворення, тому село показує його щовечора знову. Уперше поруч реклами нема, а далі обірваний повтор її вже не спиняє.
// Докінчене свято спиняє завжди. 900: стільки триває перехід, за нього перетворення не має початись
const wave=()=>{const v=G.Selo&&G.Selo._&&G.Selo._().c;return v&&Array.isArray(v.G)?v.G.filter(z=>z.big&&v.t>=z.t-900).map(z=>({b:Math.floor(z.b+1e-6),end:v.t>=z.t+z.ms})):[]};
// у селі спокійно, і попереду звичайний рівень: ні нового розділу, ні картинки, ні нового прикола, ні людини з історії
function calmNow(){const c=Scr.camp,n=G.LEVELS.length,NM=Object.values(P.NAMED);if(!c||c.visit||Scr.at!=='camp'||Scr.wipe||Scr.sheet||P.missed())return false;if((Scr.newbies||[]).some(q=>NM.includes(q.p)))return false;
 const v=G.Selo&&G.Selo._&&G.Selo._().c;if(v&&(v.first||c.id<=ZA.hata&&v.sc&&v.sc.length)||wave().some(z=>z.end||z.b>d.s))return false;
 if(c.id>1000)return(c.id-1000)%10!==0&&!!(G.Road.get(S.d.end.n)&&!G.School.need(G.Road.get(S.d.end.n)).length);
 let i=c.id+1;while(i<S.d.open&&i<=n&&S.d.done[i])i++;if(i>n)return false;const L=G.LEVELS[i-1];
 return!HARD.has(L.uid)&&G.Ch.of(i).first!==i&&!G.Ch.pic(i)&&!L.must&&!G.School.need({...L,trick:L.trick||L.later&&S.d.done[L.from]&&L.later}).length}
R.due=function(){if(R.off||sore)return false;load();const t=sec();return S.d.open>ZA.from+1&&d.n>=ZA.every&&ses>=ZA.warm&&(t<d.t||t-d.t>=ZA.gap)&&!own()&&calmNow()&&ask(()=>br.ready('mizh'),false)};
// «Далі» лише зводить (arm). Показуємо аж тоді, коли гра справді відкриває рівень просто із села: якщо «Далі» веде на свято
// (картина розділу, шапка, край, країна, велика картина), перехід скінчиться без рівня, arm згасне, і реклами не буде ні перед святом, ні після нього
let arm=false,then=null;
{const nx=Scr.next;Scr.next=function(){if(live||then||br.up&&br.up())return;arm=R.due();const w=Scr.at==='camp'&&!Scr.wipe?wave():[];nx();if(!Scr.wipe)arm=false;else for(const z of w)if(z.b>d.s){d.s=z.b;save()}}}
// true: реклама стала на екран, f зробимо, коли її закриють. false: показати не вийшло, хай іде, як ішло
function inter(f){let end=false,bad=false;play('mizh',(full,failed)=>{end=true;bad=failed;if(!failed){R.log.push('mizh');load();d.n=0;d.t=sec();d.z++;save()}then=f});if(end&&bad){then=null;return false}return true}
const held=f=>{const a=arm&&Scr.at==='camp';arm=false;return a&&inter(f)};
{const p=Scr.play;Scr.play=function(...a){if(!held(()=>Scr.go(()=>Scr.play(...a),{x:V.w/2,y:V.h*.63})))p(...a)}}
{const r=Scr.road;Scr.road=function(...a){if(!held(()=>Scr.road(...a)))r(...a)}}

// ---- «Без реклами» ----
const OK=()=>G.T('reklama.hotovo-reklamy-mizh-rivniamy'),shop=()=>{const s=Scr.sheet;return s&&s.k==='ad'&&s.m==='bez'?s:null};
const say=(msg)=>{const s=shop();if(s)s.msg=msg;else if(msg)Scr.toast={t:0,s:msg.split('. ')[0].replace(/[.!]$/,'')}};
// крамниця сама каже про зміну: оплата дійшла пізніше, покупку повернули, купили на іншому телефоні
function changed(){const was=!!d.b;const o=own();if(o&&!was){busy='';say(OK())}}
R.open=()=>{busy='';Scr.open({k:'ad',m:'bez',msg:'',back:Scr.sheet&&Scr.sheet.k==='set'?Scr.sheet:null})};
const deal=(what,f)=>{if(busy)return;busy=what;say('');const me=what;let once=0;ask(()=>{f(r=>{if(once++)return;if(busy===me)busy='';if(r==='ok'){sure=true;d.b=br.id;save();say(OK());A.star&&A.star(1)}
  else if(r==='wait')say(G.T('reklama.oplata-shche-v-dorozi'));else if(r==='none')say(G.T('reklama.pokupky-na-tsomu-akaunti'));else if(r==='fail')say(G.T('reklama.kramnytsia-ne-vidpovidaie-sprobui'))});return 1},0)||(busy='',say(G.T('reklama.kramnytsia-ne-vidpovidaie-sprobui')))};

// ---- аркуші (кличе menu.js: вид 'ad'). Кнопки однакового розміру, золота внизу, як усюди ----
const low=()=>V.land&&V.h/V.u<530;
const par=(x,s,c='#e6dcff')=>{const u=V.u,w=M.rk.width()-10*u,o={c,mid:1},h=U.wrap(x,s,0,0,15.5,w,{dry:1});return{h:h+6*u,f:(cx,cy)=>U.wrap(x,s,cx,cy,15.5,w,o)}};
R.sheet=function(x,s){const{box,row}=M.rk,no=M.back,H=50,hint=s.place==='hint2';
 if(s.m==='bez'){const b=own(),pr=ask(()=>br.price(),'')||'',note=!b&&br.note?' '+br.note:'',L=[],m=busy?busy==='buy'?G.T('reklama.vidchyniaiu-kramnytsiu'):G.T('reklama.shukaiu-pokupku'):s.msg;
  if(b)L.push(par(x,s.msg||G.T('reklama.kupleno-mizh-rivniamy-reklamy')));else{if(!m||!low())L.push(par(x,G.T('reklama.prybyraie-reklamu-mizh-rivniamy',{note:note})));if(m)L.push(par(x,m,'#ffe07a'))}
  const pv=ask(()=>br.privacy&&br.privacy(),null);if(pv)L.push(row(x,'adpv',G.T('reklama.dani-dlia-reklamy'),undefined,()=>ask(pv)));
  if(b){if(br.undo)L.push(row(x,'adun',G.T('reklama.povernuty-reklamu-proba'),'again',()=>{sure=false;br.undo();own();s.msg=''}));L.push(row(x,'adno',G.T('reklama.harazd'),'check',no,'gold',H))}
  else{L.push(row(x,'adre',G.T('reklama.vidnovyty-pokupku'),'again',()=>deal('re',f=>br.restore(f))));L.push(row(x,'adno',G.T('reklama.ne-treba'),undefined,no,'dark',H));L.push(row(x,'adbuy',pr?G.T('reklama.kupyty-za',{pr:pr}):G.T('reklama.kupyty'),undefined,()=>deal('buy',f=>br.buy(f)),'gold',H))}
  box(x,s,L,G.T('reklama.bez-reklamy'));return true}
 if(s.m==='nema'){box(x,s,[par(x,hint?G.T('reklama.mabut-nema-internetu-trymai'):G.T('reklama.mabut-nema-internetu-trymai-2')),row(x,'ad',G.T('reklama.diakuiu'),'check',()=>{back(s);s.reward()},'gold',H)],G.T('reklama.video-des-zahubylos'));return true}
 const again=s.m==='rano';
 box(x,s,[...(G.Tykho&&!again?[]:[par(x,again?s.nope?G.T('reklama.video-zaraz-ne-vidkryvaietsia'):hint?G.T('reklama.video-zakrylos-ranishe-nizh'):G.T('reklama.video-zakrylos-ranishe-nizh-2')
   :hint?G.T('reklama.dodyvyshsia-korotke-video-do'):G.T('reklama.dodyvyshsia-korotke-video-do-2'))]),
  row(x,'adno',G.T('reklama.ne-treba'),undefined,no,'dark',H),row(x,'ad',again?G.T('reklama.sprobuvaty-shche'):G.T('reklama.dyvytys'),'play',()=>watch(s),'gold',H)],again?G.T('reklama.shche-raz'):hint?G.T('reklama.pidkazka-za-video'):G.T('reklama.shche-odyn-khid-za'));return true};
// рядок у налаштуваннях, відкритих із головного меню. Аркуш гортається (nal.js), тож рядок є на будь-якому екрані
R.rows=(x,s)=>s.from!=='main'?[]:[M.rk.row(x,'mbez',own()?G.T('reklama.bez-reklamy-kupleno'):G.T('reklama.bez-reklamy'),'noads',R.open)];
// значок: плашка, перекреслена навскіс
{const ic=U.icon;U.icon=function(x,n,a,b,r,c='#fff'){if(n!=='noads')return ic(x,n,a,b,r,c);x.save();x.translate(a,b);x.scale(r,r);x.strokeStyle=c;x.fillStyle=c;x.lineCap=x.lineJoin='round';x.lineWidth=.22;x.beginPath();rr(x,-.92,-.62,1.84,1.24,.26);x.stroke();x.lineWidth=.26;x.beginPath();x.moveTo(-.72,.92);x.lineTo(.72,-.92);x.stroke();x.restore()}}
// друге місце: головне меню, лівий верхній кут, порожній на меню. Лише тоді, коли реклама вже може траплятись і її ще не прибрали
{const dr=M.draw;M.draw=function(x){dr(x);if(Scr.at!=='menu'||Scr.sheet||S.d.open<=ZA.from+1||own())return;const u=V.u,h=42*u,s0=M.rk.sa(),y=s0.t+8+22*u,l=s0.l;x.font=G.font(14*u,800);const w=x.measureText(G.T('reklama.bez-reklamy')).width+h*.54+36;U.btn(x,'pbez',l+8+w/2,y,w,h,{label:G.T('reklama.bez-reklamy'),icon:'noads',fs:14,kind:'ghost',flat:1,r:h/2,f:R.open})}}

// ---- як це живе поруч із рештою гри ----
// поки реклама на екрані, гра стоїть, кнопок під нею нема
{const st=Scr.step;Scr.step=function(dt){if(live){const L=live,t=G.time();if(!L.open&&t-L.at>ZA.wait*1000)L.fin(false,true);
   // гравець торкається гри, а міст іще мовчить: реклами на екрані вже нема. Даємо їй півтори секунди сказати, чим скінчилось
   else if(L.tap&&t-L.tap>1500)L.fin(false);if(live)return}if(!Scr.wipe){arm=false;if(then){const f=then;then=null;if(Scr.at==='camp'&&!Scr.sheet)f()}}st(dt);think(dt)}}
{const dr=Scr.draw;Scr.draw=function(x,dt){dr(x,dt);let up=false;if(br.draw){x.save();up=ask(()=>br.draw(x),0);x.restore();if(up===0&&live)live.fin(false,true)}if(live&&!up){U.begin();x.fillStyle='rgba(14,8,30,.8)';x.fillRect(0,0,V.w,V.h);if(!live.open)U.text(x,G.T('reklama.khvylynku'),V.w/2,V.h/2,18,{w:800})}}}
{const dn=G.down;G.down=function(a,b){if(live&&live.open&&!br.draw&&!live.tap&&G.time()-live.at>1000)live.tap=G.time();dn(a,b)}}
{const k=G.key;G.key=c=>live||br.up&&br.up()?false:k(c)}
{const u=Scr.undo;Scr.undo=function(){if(live||Scr.sheet&&Scr.sheet.k==='ad')return;u()}}
{const b=M.back;M.back=function(){if(br.up&&br.up()){br.back();return true}if(live)return true;const s=Scr.sheet;if(s&&s.k==='ad'){if(s.m==='nema'){back(s);s.reward();return true}busy='';if(s.back){Scr.sheet=s.back;s.back.v=1}else Scr.sheet=null;return true}return b()}}
{const st=G.start;G.start=function(){st();addEventListener('storage',load);document.addEventListener('visibilitychange',()=>{if(!document.hidden){load();if(live)live.tap=0}})}}
load();
G.Reklama=R;G.Ads=R})(globalThis.PID=globalThis.PID||{});

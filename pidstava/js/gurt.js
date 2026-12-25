// Гурт: хто перейшов до тебе, той будує село, а будівля відкриває фокус. Одна таблиця для села, вибору друга й правил.
// Лише дані й лічба, без малювання. Хазяїн файлу: сесія «Люди з фокусами». Село звідси тільки читає.
(function(G){
'use strict';
// id      сталий ключ, лежить у збереженні й у ходах, не міняти
// need    скільки людей має бути в гурті (S.d.band.length), щоб будівля стала
// was     скільки було треба до 160 рівнів. Хто грав раніше, у того вже збудоване стоїть далі: need для нього підставляє selo.js
// bud     назва будівлі;  v: «відкрилась / відкрився / відкрилось» під рід назви
// fok     коротка назва фокуса, до 9 літер;  s одне речення, що він робить;  ask що просимо торкнути (перше й друге)
// nav     коли він виручає, одне речення; є лише там, де з s цього не видно
// ic      значок для кнопки (малює druh.js: Druh.icon(x,ic,...))
// pick    що вибирає гравець: 'one' лицаря | 'cell' вільне місце | 'two' двох лицарів
// roby    чим зайняті ті, хто тут живе (для підписів у селі)
const BUD=[
 G.T.o({id:'yush',need:5,was:5,bud:'',     v:'',fok:'',     ic:'pot',   pick:'one', s:'',ask:G.T.list('gurt.bud.yush.ask'),roby:''},{bud:'gurt.bud.yush.bud',v:'gurt.bud.yush.v',fok:'gurt.bud.yush.fok',s:'gurt.bud.yush.s',roby:'gurt.bud.yush.roby'}),
 G.T.o({id:'vizo',need:14,was:11,bud:'',   v:'',fok:'',      ic:'cart',  pick:'cell',s:'',nav:'',ask:G.T.list('gurt.bud.vizo.ask'),roby:''},{bud:'gurt.bud.vizo.bud',v:'gurt.bud.vizo.v',fok:'gurt.bud.vizo.fok',s:'gurt.bud.vizo.s',nav:'gurt.bud.vizo.nav',roby:'gurt.bud.vizo.roby'}),
 G.T.o({id:'koly',need:26,was:18,bud:'',v:'',fok:'',ic:'moon',  pick:'one', s:'',ask:G.T.list('gurt.bud.koly.ask'),roby:''},{bud:'gurt.bud.koly.bud',v:'gurt.bud.koly.v',fok:'gurt.bud.koly.fok',s:'gurt.bud.koly.s',roby:'gurt.bud.koly.roby'}),
 G.T.o({id:'bary',need:40,was:26,bud:'',      v:'', fok:'',   ic:'keg',   pick:'cell',s:'',ask:G.T.list('gurt.bud.bary.ask'),roby:''},{bud:'gurt.bud.bary.bud',v:'gurt.bud.bary.v',fok:'gurt.bud.bary.fok',s:'gurt.bud.bary.s',roby:'gurt.bud.bary.roby'}),
 G.T.o({id:'shch',need:58,was:35,bud:'',     v:'',fok:'',      ic:'shield',pick:'one', s:'',nav:'',ask:G.T.list('gurt.bud.shch.ask'),roby:''},{bud:'gurt.bud.shch.bud',v:'gurt.bud.shch.v',fok:'gurt.bud.shch.fok',s:'gurt.bud.shch.s',nav:'gurt.bud.shch.nav',roby:'gurt.bud.shch.roby'}),
 G.T.o({id:'mlyn',need:76,was:46,bud:'',      v:'', fok:'',  ic:'push',  pick:'one', s:'',ask:G.T.list('gurt.bud.mlyn.ask'),roby:''},{bud:'gurt.bud.mlyn.bud',v:'gurt.bud.mlyn.v',fok:'gurt.bud.mlyn.fok',s:'gurt.bud.mlyn.s',roby:'gurt.bud.mlyn.roby'}),
 G.T.o({id:'farb',need:96,was:58,bud:'',  v:'',fok:'',    ic:'paint', pick:'one', s:'',ask:G.T.list('gurt.bud.farb.ask'),roby:''},{bud:'gurt.bud.farb.bud',v:'gurt.bud.farb.v',fok:'gurt.bud.farb.fok',s:'gurt.bud.farb.s',roby:'gurt.bud.farb.roby'}),
 G.T.o({id:'svat',need:118,was:72,bud:'',  v:'',fok:'',  ic:'heart', pick:'two', s:'',ask:G.T.list('gurt.bud.svat.ask'),roby:''},{bud:'gurt.bud.svat.bud',v:'gurt.bud.svat.v',fok:'gurt.bud.svat.fok',s:'gurt.bud.svat.s',roby:'gurt.bud.svat.roby'})];
const by=Object.fromEntries(BUD.map(b=>[b.id,b]));
const Gu={BUD,by:id=>by[id]||null,
 // будівлі, що вже стоять, коли в гурті n людей
 open:n=>BUD.filter(b=>b.need<=n),
 // найближча наступна й скільки людей до неї; null, коли село готове
 next:n=>{const b=BUD.find(b=>b.need>n);return b?{...b,left:b.need-n}:null},
 // що відкрилось, коли людей стало n, а було m (для вечора після рівня)
 fresh:(m,n)=>BUD.filter(b=>b.need>m&&b.need<=n),
 // де живе людина номер i гурту (від 0): перші біля вогнища (null), далі в будівлі, яка відкрилась останньою до неї
 home:i=>{let r=null;for(const b of BUD)if(b.need<=i+1)r=b.id;return r},
 // господар: той, з ким будівля відкрилась. Він і ходить на рівні. band це S.d.band; keep: запам'ятані господарі (S.d.druh.m)
 keeper:(id,band,keep)=>keep&&keep[id]||band[by[id].need-1]||null,
 // усі, хто живе в будівлі: [{p,c,l,i}]
 folk:(id,band)=>band.map((q,i)=>({...q,i})).filter(q=>Gu.home(q.i)===id)};
G.Gurt=Gu})(globalThis.PID=globalThis.PID||{});

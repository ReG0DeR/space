// Повне навчання словами: гра спиняється на кожному кроці й чекає на гравця. Тут же покази нових фігур і розділ «Як грати».
(function(G){
'use strict';
const{V,E,A,R,U,S,P,Art,fx,clamp}=G,T=G.clock,TAU=Math.PI*2,INK=Art.INK,rr=Art.rr;
const f=(s,w)=>({hero:[3,7],taps:0,min:1,w:w||[],u:s.map(q=>({x:q[0],y:q[1],c:q[2],k:q[3]||undefined,hp:q[4]||undefined,love:q[5]||undefined,name:q[6]}))});
// ---- поля для навчання. Клітинки 7x9, два верхні ряди вільні: там текст ----
// перше поле: месник найближчий до збитого, а не до стрільця. Друге: будь-який рудий виграє, цей синій програє. Стріли не летять крізь блазня
const FIRST=f([[0,2,0],[6,4,0],[0,8,0],[5,2,1],[2,5,1]]);
const SECOND={...f([[0,4,0],[6,6,0],[6,2,0],[3,2,1],[2,5,1]]),taps:1};
// нові фігури: поле, кого торкнути, назва й правило
const D={
 sorry:{L:f([[1,5,0],[5,6,0],[2,2,1],[5,3,1]]),x:0,h:'Свій збив свого',s:'Якщо найближчий лицар того самого кольору, він збиває свого. Мстити нікому, стрілянина спиняється, а хід витрачено.'},
 stray:{L:f([[0,2,0],[6,6,0],[3,3,1],[0,8,1],[0,5,2],[6,2,2]]),x:1,h:'Хто на дорозі',s:'Стріла влучає в першого, хто стоїть на дорозі. Далі мстить уже його колір. А крізь тебе стріли пролітають.'},
 w:{L:f([[0,7,0],[5,5,0],[0,5,1],[4,4,1]],[[4,6],[2,5]]),x:0,h:'Стіна',s:'Стіна спиняє стріли. Хто за нею, той тебе не бачить і не стріляє.'},
 B:{L:f([[2,6,0],[4,3,1],[1,7,1],[6,3,1],[6,5,0],[5,4,-1,'B']]),x:0,h:'Бочка',s:'Стріла влучила в бочку, і вона вибухає. Падають усі, хто стоїть поруч.'},
 S:{L:f([[6,6,0,'S'],[5,3,0],[1,3,1],[0,6,1]]),x:0,h:'Щит',s:'Перша стріла збиває лише щит, і лицар сам стріляє у відповідь. Друга стріла вже звалить.'},
 K:{L:f([[0,8,0,'K',2],[6,7,0],[6,3,0],[0,5,1],[0,2,1],[3,4,1]]),x:1,h:'Король',s:'З королем не поміняєшся. Скільки над ним корон, стільки треба влучань. Свої в нього не ціляться, хіба він стоїть на дорозі. Упав король, і це перемога.'},
 H:{L:f([[4,4,0,'H'],[5,2,1],[6,5,1],[2,3,1],[0,2,0]]),x:1,h:'Вершник',s:'Вершник упав, а кінь мчить далі туди, куди летіла стріла, і збиває всіх на шляху.'},
 M:{L:f([[6,5,-1,'M'],[3,3,0],[6,8,0],[0,7,1],[6,2,1]]),x:3,h:'Чернець',s:'Чернець не стріляє. Якщо влучили в ченця, усім стає соромно, і стрілянина одразу спиняється.'},
 love:{L:f([[0,4,0,0,0,1],[0,7,1,0,0,1],[6,7,2],[6,4,0],[3,3,2]]),x:1,h:'Закохані',s:'Двоє із серцем це пара. Упаде один, і за нього мстить друге серце, хоч би якого було кольору.'},
 Z:{L:f([[0,6,0,'Z'],[6,7,0],[6,4,1],[2,6,1],[1,7,0]]),x:1,h:'Соня',s:'Хто в ковпаку, той спить і не стріляє. Прокинеться, коли хтось упаде поруч.'},
 A:{L:f([[4,3,1,'A'],[4,7,0],[3,3,0],[1,4,0],[5,6,1],[2,4,1]]),x:1,h:'Арбалет',s:'Стріла з арбалета летить наскрізь і збиває всіх, хто на лінії до цілі. Щит від неї не рятує.'},
 F:{L:f([[3,4,-2,'F',0,0,'Гнат'],[0,3,0],[0,6,0],[6,2,1],[6,5,1]]),x:2,h:'Друг у мотузках',s:'Це свій, він не стріляє. Влучать у нього, і рівень програно. Стеж, щоб він не стояв на лінії пострілу.'}};
const SV={...f([[5,3,0],[4,5,0],[6,6,0],[1,7,1],[0,5,1],[2,5,1]]),taps:1,trick:'sv'},OB={...f([[6,7,0],[0,3,0],[0,7,0],[3,3,1],[6,3,1]]),taps:1,trick:'ob'};
const TRICK={
 sv:[{L:SV,h:'Свисток',s:'Тепер у тебе є свисток, один на рівень. Натисни рожеву кнопку.',want:'trick',m:['trick'],cards:1},
  {s:'Вибери, хто вистрілить першим. Торкни цього рудого.',want:'pick',u:2,m:[2],cards:1},
  {s:'Тепер притисни того, з ким поміняєшся, подивись і відпусти.',want:'tap',u:3,m:[3],cards:1},
  {at:['shot',1],s:'Першим стріляє той, хто почув свисток, а не найближчий.',m:['shot'],cards:1},
  {at:['win'],s:'Далі все як завжди: за збитого мстить його колір. Свисток потрібен, коли найближчий тобі не підходить.',go:'До рівня'}],
 ob:[{L:OB,h:'Обмін',s:'Тепер у тебе є обмін: двоє лицарів міняються місцями, і ніхто не стріляє. Натисни рожеву кнопку.',want:'trick',m:['trick'],cards:1},
  {s:'Торкни першого з двох.',want:'pick',u:3,m:[3],cards:1},{s:'І другого. Вони поміняються.',want:'pick',u:2,m:[2],cards:1},
  {s:'Хід іще є: обмін його не забирає. Тепер підстав цього.',want:'tap',u:0,m:[0],cards:1},
  {at:['win'],s:'Без обміну тут було не виграти. Обмін один на рівень.',go:'До рівня'}]};
// ---- головне навчання ----
const MAIN=[
 {L:FIRST,h:'Підстава',s:'Ти блазень, і всі лицарі ціляться в тебе. Притисни цього лицаря й тримай.',want:'hold',u:2,m:['aim',2]},
 {s:'Пунктир показує, що буде. Відпусти, і ви поміняєтесь місцями. Передумаєш, відведи палець убік.',want:'release',u:2},
 {at:['angry',1],s:'Вистрілив найближчий до твого старого місця. Тепер за рудого мстить рудий, найближчий до збитого. І так по черзі.',m:['ev']},
 {at:['join',1],s:'Постріли скінчились, і від рудих лишився один. Такий переходить до тебе. На полі нікого: це перемога!',m:['join']},
 {at:['win'],L:SECOND,s:'Тут у тебе лише один хід. Якщо поміняєшся з цим синім, хто вистрілить першим? Торкни того лицаря.',want:'quiz',u:1,x:4,m:[4],chips:1,cards:1,
  no:'Ні, цей стоїть далі. Першим стріляє найближчий до твого місця, хай якого він кольору. Спробуй ще.'},
 {s:'Правильно, він найближчий. А тепер сам: прибери всіх, тільки не лиши двох одного кольору.',want:'free',good:0,chips:1,cards:1,
  lost:'Лишилось двоє рудих, і сварити їх ні з ким. Поверни хід, притисни іншого й подивись угорі, скільки лишиться.'},
 {at:['win'],s:'Перемога! Рудий лишився один і перейшов до тебе. Застрягнеш на рівні, тисни лампу внизу.',go:'Грати'}];
const Sc={on:false,steps:[],i:0,cur:null,alt:null,wait:false,t:0,tries:0,kind:'',D,MAIN,TRICK};
const c=()=>Sc.alt||Sc.cur||{};
function show(q){Sc.cur=q;Sc.alt=null;Sc.t=0;Sc.wait=!!(q.at&&q.at[1]);Sc.a=0}
function load(q){Sc.n=(Sc.n||0)+1;P.losses0=0;P.start(q.L,9001+(Sc.n%5));Sc.ev=null;G.Scr.sheet=null}
function go(i){Sc.i=i;const q=Sc.steps[i];if(!q){finish();return}Sc.wait=false;if(q.L&&!q.at)load(q);if(!q.at)show(q);else{Sc.cur={...Sc.cur,want:'none',m:[]};Sc.alt=null}}
Sc.next=function(){if(!Sc.on||Sc.over)return;const q=Sc.cur;if(q&&q.key)seen(q.key);go(Sc.i+1)};
const seen=k=>{S.d.seen['i'+k]=1;S.save()};
function run(steps,then,kind){Sc.on=true;Sc.over=false;Sc.steps=steps;Sc.then=then;Sc.kind=kind;Sc.cur=null;Sc.tries=0;G.Scr.at='play';G.Scr.sheet=null;G.Scr.camp=null;G.Scr.title=null;G.Scr.teach=null;G.Learn.cur=null;go(0)}
function finish(){if(Sc.over)return;Sc.over=true;if(Sc.kind==='main'){S.d.seen.school=1;if(Sc.i>1)S.d.seen.hold=1}for(const q of Sc.steps)if(q.key)S.d.seen['i'+q.key]=1;S.save();G.Scr.sheet=null;G.Scr.go(()=>{Sc.on=false;Sc.cur=null;Sc.alt=null;Sc.then()},{x:V.w/2,y:V.h/2})}
Sc.finish=finish;Sc.run=run;Sc.demo=k=>demo(k);
// кому щойно показали історію, той уже знає, хто він
Sc.start=(then,told)=>run(told?[{...MAIN[0],h:undefined,s:'Притисни цього лицаря й тримай.'},...MAIN.slice(1)]:MAIN,then,'main');
const demo=k=>TRICK[k]?TRICK[k].map((q,i)=>({...q,key:i===TRICK[k].length-1?k:undefined})):[{L:D[k].L,h:D[k].h,s:D[k].s,auto:D[k].x,key:k,m:['piece'],go:'Зрозуміло'}];
Sc.demos=(ks,then)=>run(ks.flatMap(demo),then,'demo');
// яких фігур цього поля гравцеві ще не пояснили
const ORDER=['sorry','stray','w','B','K','S','H','F','M','love','Z','A'];
Sc.has=L=>ORDER.filter(k=>k==='sorry'||k==='stray'?false:k==='w'?(L.w||[]).length:k==='love'?L.u.some(u=>u.love):L.u.some(u=>u.k===k)).concat(L.trick?[L.trick]:[]);
Sc.need=L=>Sc.has(L).filter(k=>!S.d.seen['i'+k]);
// ---- відповіді грі ----
Sc.may=i=>{const q=c();return q.want==='free'||q.want==='quiz'||(q.want==='hold'||q.want==='release'||q.want==='tap'||q.want==='pick')&&q.u===i};
Sc.canPlay=()=>{const w=c().want;return w==='quiz'||w==='release'||w==='tap'||w==='free'||w==='pick'};
Sc.played=()=>{if(c().auto===undefined&&c().want!=='free')Sc.next()};
Sc.picked=()=>Sc.next();
Sc.tricked=()=>{if(c().want==='trick')Sc.next()};
// перед кожною подією ланцюга: чи спинитись і пояснити
Sc.gate=function(ev,i){const q=Sc.steps[Sc.i];if(!q||!q.at||Sc.cur===q)return null;const e=ev[i];if(e.t!==q.at[0]||ev.slice(0,i+1).filter(z=>z.t===e.t).length!==q.at[1])return null;Sc.ev=e;show(q);return()=>!Sc.on||!Sc.wait||Sc.over};
Sc.end=function(w){const q=Sc.steps[Sc.i];if(Sc.cur&&Sc.cur.auto!==undefined){Sc.a=3;Sc.t0=Sc.t;return}if(Sc.cur&&Sc.cur.want==='free'&&!q.at){if(w==='win'){go(Sc.i+1);Sc.end('win')}else{Sc.tries++;Sc.lost=(Sc.lost||0)+1;Sc.alt={...Sc.cur,s:Sc.cur.lost,want:'undo',m:['left'],undo:1};Sc.t=0}return}if(q&&q.at&&q.at[0]===w){if(q.L)load(q);show(q)}};
// питання «хто вистрілить першим»: торкаються відповіді, поле стоїть
Sc.quiz=function(i){const q=c();if(q.want!=='quiz')return false;if(i===q.x){A.touch();Sc.alt={...Sc.cur,s:'Це той, з ким ти міняєшся. Торкни того, хто в нього вистрілить.'};Sc.t=0;return true}if(i===q.u){A.star(2);Sc.next()}else{A.sorry();Sc.alt={...Sc.cur,s:Sc.cur.no,m:[Sc.cur.x]};Sc.t=0;Sc.tries++}return true};
Sc.asking=()=>Sc.on&&c().want==='quiz';
function undo(){P.back(0);if(Sc.alt){Sc.alt=null;Sc.t=0}else Sc.next()}
Sc.tapAny=()=>{const q=c();if(!q.want&&q.auto===undefined&&Sc.t>900&&!Sc.over){A.btn();Sc.next()}};
Sc.step=function(dt){if(!Sc.on||G.Scr.sheet||G.Scr.wipe)return;Sc.t+=dt;const q=c();
 if(q.want==='hold'&&P.down&&P.sel===q.u&&P.held>620)Sc.next();else if(q.want==='release'&&!P.down&&!P.busy&&Sc.steps[Sc.i-1]&&Sc.steps[Sc.i-1].want==='hold'){Sc.i--;show(Sc.steps[Sc.i])}
 if(q.auto!==undefined){const x=q.auto;if(Sc.a===0){if(!P.busy&&Sc.t>1500){Sc.a=1;Sc.t0=Sc.t}}else if(Sc.a===1){if(Sc.t-Sc.t0>520){P.down=true;P.held=0;P.choose(x,true);Sc.a=2;Sc.t0=Sc.t}}else if(Sc.a===2){if(Sc.t-Sc.t0>1500&&P.down){P.down=false;P.choose(-1,true);P.play(x);Sc.t0=Sc.t}else if(!P.down&&!P.busy&&Sc.t-Sc.t0>400){Sc.a=3;Sc.t0=Sc.t}}else if(Sc.t-Sc.t0>1900){P.start(q.L,P.id);Sc.a=0;Sc.t=600}}};
// ---- малюнок ----
const X=u=>V.X(u.x,u.y),Y=u=>V.Y(u.x,u.y);
function ring(x,u,col){const k=S.d.set.calm?1:1+Math.sin(G.ui.now*.007)*.06,r=V.c*.6*k;x.strokeStyle=INK;x.lineWidth=7;x.beginPath();x.arc(X(u),Y(u)-V.c*.05,r,0,TAU);x.stroke();x.strokeStyle=col;x.lineWidth=4;x.stroke()}
function marks(){const q=c(),m=q.m||[],e=Sc.ev,r=[];for(const k of m){if(typeof k==='number')r.push([P.u[k],q.want==='quiz'?'#fff':'#ffe07a']);else if(k==='hero')r.push([P.hero,'#ffe07a']);else if(k==='ev'&&e){r.push([P.u[e.v],'#fff']);r.push([P.u[e.i],'#ffe07a'])}else if(k==='shot'&&e)r.push([P.u[e.a],'#ffe07a']);else if(k==='join'&&e)e.ids.forEach(i=>r.push([P.u[i],'#ffe07a']));else if(k==='piece'&&!P.busy&&Sc.a<2){P.u.forEach(u=>{const z=q.key;if(u.st==='up'&&(z==='love'?u.love:z==='sorry'?u.i<2:z==='stray'?u.i===4:u.k===z))r.push([u,'#ffe07a'])});if(q.key==='w')P.walls.forEach(w=>r.push([w,'#ffe07a']))}else if(k==='left')P.u.forEach(u=>{if(u.st==='up')r.push([u,'#ffe07a'])})}return r}
// під бійцями: кільця й лінії прицілу
Sc.under=function(x){const q=c();if((q.m||[]).includes('aim')&&!P.busy){const h=P.hero;x.save();for(const u of P.u){if(u.st!=='up')continue;const a=Math.atan2(Y(h)-Y(u),X(h)-X(u)),l=Math.hypot(X(h)-X(u),Y(h)-Y(u))-V.c*.5;x.strokeStyle=INK;x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(X(u)+Math.cos(a)*V.c*.4,Y(u)+Math.sin(a)*V.c*.4);x.lineTo(X(u)+Math.cos(a)*l,Y(u)+Math.sin(a)*l);x.stroke();x.strokeStyle=Art.H(u.c).l;x.lineWidth=3.5;x.setLineDash([.1,9]);x.lineDashOffset=-G.ui.now*.03;x.stroke();x.setLineDash([])}x.restore()}if(!(q.want==='release'))for(const[u,col]of marks())ring(x,u,col)};
// рука там, де чекаємо дотику
Sc.hand=function(x){const q=c();let i=-1,hold=false;if(q.auto!==undefined){if(Sc.a===1)i=q.auto;else if(Sc.a===2&&P.down)i=q.auto,hold=true}else if(!P.busy&&!P.down&&(q.want==='hold'||q.want==='tap'||q.want==='pick'))i=q.u;else if(q.want==='free'&&!P.busy&&!P.down&&!P.over&&(Sc.tries>1||Sc.t>14000))i=q.good;else if(q.want==='quiz'&&!P.down&&Sc.tries>1)i=q.u;if(i<0||i===undefined)return;const u=P.u[i],z=(Sc.t%1400)/1400,dn=hold||q.auto===undefined&&z>.4&&z<.75;U.hand(x,X(u)+4,Y(u)+V.c*(dn?.16:.32),V.c*.82,dn?-1:0)};
const rect=k=>{const r=G.Scr.rects||{};if(r[k])return r[k];const id={undo:'undo',trick:'trick'}[k],h=U.hits().find(z=>z.id===id);return h&&[h.x,h.y,h.w,h.h]};
function glow(x,r){const k=S.d.set.calm?0:Math.sin(G.ui.now*.007)*2,p=5+k,round=Math.abs(r[2]-r[3])<8,R=round?(r[3]+2*p)/2:Math.min(22,(r[3]+2*p)/2);x.beginPath();rr(x,r[0]-p,r[1]-p,r[2]+2*p,r[3]+2*p,R);if(!round){x.strokeStyle=INK;x.lineWidth=7;x.stroke()}x.strokeStyle='#ffe07a';x.lineWidth=4;x.stroke()}
Sc.glow=glow;Sc.hud=()=>c();
Sc.draw=function(x){const q=c(),u=V.u,land=V.land;if(!Sc.cur)return;const b=46*u,w=V.pw,pct=Sc.kind==='main';
 // верх: пропустити й лік кроків
 x.font=G.font(15*u,700);const sk=!G.Menu.replay()&&(Sc.kind==='main'||q.auto===undefined)?'Пропустити':'';if(sk){const sw=x.measureText(sk).width;U.text(x,sk,V.px+w-4,V.headY,15,{al:'right',w:700,c:'#cfc3f0',st:'rgba(20,12,40,.6)',sw:.2});U.hit('skip',V.px+w-sw-14,V.headY-22,sw+18,44,()=>Sc.kind==='main'&&!Sc.brief()?G.Scr.open({k:'skip'}):finish())}
 if(pct){const n=Sc.steps.length;U.text(x,(Math.min(n,Sc.i+1))+' з '+n,land?V.px+4:G.Menu.edge(),V.headY,15,{al:'left',w:700,c:'#cfc3f0',st:'rgba(20,12,40,.6)',sw:.2})}
 // низ: кнопки, про які йдеться
 const fy=land?V.h-V.sa.b-14-b/2:V.footY,l=land?V.px+b/2+2:V.px+b/2+2;const lx=land?V.px+w-b/2-2:V.px+w-b/2-2,side=q.undo;
 if(q.undo)U.btn(x,'undo',V.px+w/2,fy,Math.min(230*u,w-8),50*u,{icon:'back',label:'Поверни хід',kind:'gold',pulse:1,dis:q.want!=='undo'||P.busy&&!P.over,f:undo});
 const tk=P.L&&P.L.trick;if(tk&&P.st&&P.st.tr&&(q.want==='trick'||q.want==='pick'||P.mode)){U.btn(x,'trick',land?lx:lx-b-10*u,fy,b,b,{icon:tk==='sv'?'whistle':'trade',kind:'pink',ring:!!P.mode,r:b/2,pulse:q.want==='trick',dis:P.busy,f:()=>{if(q.want==='trick'){P.useTrick();Sc.tricked()}}})}
 const canNext=!q.want;let bw=0;if(canNext){const cx=V.px+w/2+0,bh=50*u;bw=land?w-8:Math.min(210*u,w*.56);const by=land&&side?fy-b-16*u:fy;U.btn(x,'next',cx,by,bw,bh,{label:q.go||'Далі',icon:q.go?'play':undefined,kind:'gold',pulse:Sc.t>2500,fs:17.5,f:Sc.next})}
 for(const k of q.m||[])if(['chips','cards','undo','trick'].includes(k)){const r=rect(k);if(r)glow(x,r)}
 if(G.Chomu.mute&&G.Chomu.mute()){Sc.box=null;return}
 // текст: зверху над полем, боком у правому стовпчику
 const bot=land?(canNext?fy-(side?b+16*u:0)-34*u:fy-b/2-8*u):V.oy+V.c*1.5,top=q.chips?(land?(G.Scr.rects&&G.Scr.rects.chips?G.Scr.rects.chips[1]+G.Scr.rects.chips[3]:V.headY)+10*u:V.chipY+V.chips*.43+7*u):q.cards?V.headY+(land?64:26)*u:V.headY+(land?18:24)*u;
 let fz=land?16:18;const pad=land?9*u:14*u,hh=q.h?(land?24:28)*u:0;let h;for(;;){h=U.wrap(x,q.s,0,0,fz,w-2*pad,{dry:1,w:700});if(h+hh+pad*1.3<=bot-top||fz<=15)break;fz-=.5}
 const H=h+hh+pad*1.35,py=land?Math.max(top,(top+bot-H)/2):Math.max(top,bot-H),a=clamp(Sc.t/160,0,1);x.save();x.globalAlpha=.35+.65*a;x.fillStyle='#fff3dc';x.strokeStyle=INK;x.lineWidth=3.5;x.beginPath();rr(x,V.px,py,w,H,16*u);x.stroke();x.fill();if(q.h)U.text(x,q.h,V.px+w/2,py+pad*.7+11*u,land?17:20,{w:800,c:'#a3195a',max:w-20});U.wrap(x,q.s,V.px+w/2,py+pad*.65+hh,fz,w-2*pad,{c:INK,w:700});x.restore();Sc.box=[V.px,py,w,H,fz*u]};
// ---- «Як грати» ----
const RULES=['Ти блазень. Усі лицарі ціляться в тебе.','Притисни лицаря, подивись, що буде, і відпусти: ви поміняєтесь місцями.','Першим стріляє найближчий до місця, де був ти, хай якого кольору, якщо між ними нікого.','За збитого мстить лицар його кольору, найближчий до збитого. Стріляє в того, хто збив. І так по черзі.','Усе стихає, коли мстити нікому або коли свій збив свого.','Постріли скінчились, і від кольору лишився один: він переходить до тебе.','Поле порожнє: перемога. Скінчились ходи: програш. Де стоїть король, ходів без ліку, але треба збити короля.'];
const NM={sv:['Свисток','Раз за рівень сам вибираєш, хто вистрілить першим.'],ob:['Обмін','Раз за рівень міняєш місцями двох лицарів. Ходу не забирає.']};
Sc.known=()=>ORDER.concat('sv','ob','twant','tgate','twalk','tdawn').filter(k=>S.d.seen['i'+k]);
function pic(x,k,a,b,s){x.save();x.translate(a,b);if(k==='sv'||k==='ob'||k[1]&&k[0]==='t'){x.fillStyle=k[0]==='t'?'#5a3f9e':'#ff4f93';x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.arc(0,0,s*.42,0,TAU);x.stroke();x.fill();if(k==='twant'){x.scale(s*1.3,s*1.3);G.heart(x,.2)}else if(k==='tdawn')G.Druh.icon(x,'moon',0,0,s*.24,'#ffe07a');else U.icon(x,{sv:'whistle',ob:'trade',tgate:'lock',twalk:'next'}[k],0,0,s*.22)}else if(k==='w'){x.scale(s*.8,s*.8);Art.blit(x,Art.wall(0))}else if(k==='sorry'||k==='stray'){for(const d of[-1,1]){x.save();x.translate(d*s*.24,s*.05);x.scale(s*.6,s*.6);Art.blit(x,Art.unit('',k==='stray'&&d>0?1:0));Art.eyes(x,'',-d*.8,.1,k==='stray'&&d>0?'wide':'sorry',false);x.restore()}}else if(k==='F'){x.scale(s*.85,s*.85);Art.blit(x,Art.unit('F',0));x.translate(0,-.2);G.Oblychchya.head(x,3,0,{mood:'sad'})}else{const z={x:0,y:0};x.scale(s*.85,s*.85);x.translate(0,.1);Art.blit(x,Art.unit('SAZ'.includes(k)||k==='love'?'':k,k==='B'||k==='M'?-1:0));if(k!=='B'){x.save();if(k==='H'){x.translate(-.07,-.24);x.scale(.86,.86)}Art.eyes(x,k==='love'||'SAZ'.includes(k)?'':k,0,.2,'',k==='Z');x.restore()}if(k==='S'){x.translate(-.1,.15);Art.blit(x,Art.shield(0))}if(k==='Z')Art.blit(x,Art.cap());if(k==='A'){x.translate(0,.11);Art.xbow(x,.5,.3,0,true)}if(k==='love'){x.translate(.35,-.33);G.heart(x,.14)}}x.restore()}
Sc.help=function(x,s,w0,back){const u=V.u,land=V.land,t0=V.sa.t+(land?8:57*u),w=Math.min(V.w-(land?124*u:16),land?620*u:380*u),h=Math.min(V.h-t0-V.sa.b-10,land?430*u:600*u),cx=V.w/2,y=t0+(V.h-t0-V.sa.b-8-h)/2,L=cx-w/2;U.panel(x,L,y,w,h,22);U.hit('pan',L,y,w,h,()=>{},{quiet:1,exact:1});
 const ks=Sc.known(),bot=y+h-(land?58:118)*u,top=y+50*u,rowH=(land?56:84)*u,per=Math.max(1,Math.floor((bot-top)/rowH)),pages=1+Math.ceil(ks.length/per);s.pg=clamp(s.pg||0,0,pages-1);U.text(x,s.pg?'Хто є хто':'Як грати',L+20*u,y+28*u,21,{al:'left',w:800,c:'#ffe07a'});
 if(!s.pg){let f=16;const rw=(r,z,o)=>Math.max(land?19*u:22*u,U.wrap(x,r,0,0,z,w-66*u,{dry:1,w:600})),hh=z=>RULES.reduce((a,r)=>a+rw(r,z)+(land?3:7)*u,0);while(hh(f)>bot-top&&f>12)f-=.5;let b=top;RULES.forEach((r,i)=>{U.wrap(x,r,L+50*u,b,f,w-66*u,{al:'left',w:600});const q=rw(r,f);x.fillStyle='#ffd23e';x.beginPath();x.arc(L+28*u,b+f*u*.66,(land?8.5:11)*u,0,TAU);x.fill();U.text(x,String(i+1),L+28*u,b+f*u*.7,land?11:13,{w:800,c:INK});b+=q+(land?3:7)*u});s.fit=b<=bot+4}
 else ks.slice((s.pg-1)*per,s.pg*per).forEach((k,i)=>{const b=top+i*rowH,q=D[k]||{h:NM[k][0],s:NM[k][1]},tw=w-74*u;pic(x,k,L+34*u,b+rowH*.5,48*u);let f=land?14:15;const sb=q.b||q.s;while(U.wrap(x,sb,0,0,f,tw,{dry:1,w:600})>rowH-24*u&&f>11.5)f-=.5;U.text(x,q.h,L+62*u,b+11*u,15.5,{al:'left',w:800,c:'#ffb3d2'});U.wrap(x,sb,L+62*u,b+20*u,f,tw,{al:'left',w:600});U.hit('kn'+k,L+8,b,w-16,rowH,()=>Sc.demos([k],Sc.back()))});
 const fy=y+h-(land?32:34)*u,by=land?fy:fy-52*u;const bh=44*u,re=()=>Sc.start(Sc.back());
 if(land){U.btn(x,'h1',L+w*.3,fy,w*.44,38*u,{label:'Пройти навчання знову',icon:'again',kind:'dark',fs:14,f:re})}else U.btn(x,'h1',cx,by,w-32*u,bh,{label:'Пройти навчання знову',icon:'again',kind:'dark',fs:15.5,f:re});
 if(pages>1){const ax=land?L+w*.68:cx,g=land?64*u:92*u;if(s.pg>0)U.btn(x,'h2',land?ax:cx-w*.25,fy,land?80*u:w*.42,(land?38:40)*u,{label:s.pg>1?'Попередні':'Правила',fs:14.5,kind:'dark',f:()=>s.pg--});if(s.pg<pages-1)U.btn(x,'h3',land?ax+90*u:s.pg?cx+w*.25:cx,fy,land?80*u:s.pg?w*.42:w-32*u,(land?38:40)*u,{label:s.pg?'Наступні':'Фігури',fs:14.5,kind:'gold',f:()=>s.pg++})}};
// після перегляду вертаємось туди, де були; незакінчене поле лежить у збереженні
Sc.back=function(){const at=G.Scr.at,id=P.id,en=G.endless,g=S.d.game;if(Sc.on)return Sc.then;return()=>{if(at==='map'||at==='camp'){G.Scr.at='map';G.Scr.scroll=null}else if(en)G.Scr.road(g&&g.e?g:null);else G.Scr.play(id,g&&!g.e&&g.l===id?g:null)}};
G.School=Sc})(globalThis.PID=globalThis.PID||{});

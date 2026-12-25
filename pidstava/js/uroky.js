// Навчання: одне правило за раз. Кожен крок має своє маленьке поле, правило одним реченням і питання, на яке відповідають дотиком.
// Тут же «Як грати» з малюнками й одна пропозиція тим, хто вчився за старим навчанням. Слова про постріли бере з js/chomu.js.
(function(G){
'use strict';
const{V,E,A,R,U,P,S,Art,fx,clamp,Scr}=G,Ch=G.Chomu,Sc=G.School,T=G.clock,C=G.ui,TAU=Math.PI*2,INK=Art.INK,rr=Art.rr;
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const f=(s,w,o)=>({hero:[3,7],taps:0,min:1,w:w||[],u:s.map(q=>({x:q[0],y:q[1],c:q[2],k:q[3]||undefined})),...o});
// x з ким міняємось; ask питання (kind none: без нього): before ще до ходу, n перед котрим пострілом (0 перший), kind who хто стріляє | hit у кого влучить | join хто перейде
const UR=[
 {h:'Ти блазень',L:f([[1,3,1],[5,4,0]]),x:0,s:'Усі лицарі цілять у тебе. Торкни синього: ви поміняєтесь місцями.',ask:{kind:'none'},fin:'Стріла летіла в тебе, а влучила в синього. Рудий лишився один і перейшов до тебе. Перемога!'},
 {h:'Рахується старе місце',L:f([[1,3,0],[5,6,1],[3,2,3]]),x:0,s:'Першим стріляє найближчий до місця, де ти БУВ, хай якого він кольору. Торкни рудого.',ask:{n:0,kind:'who',s:'Рудий став на твоє старе місце. Хто до нього найближчий? Торкни його.'},
  no:{2:'Цей близько до місця, де ти тепер. А рахується старе, там зараз рудий. Хто найближчий до рудого?'},fin:'Рахується, де ти БУВ, а не де ти є. Стріляють на будь-яку відстань.'},
 {h:'Він має бачити',L:f([[0,3,0],[3,5,3],[6,5,1]],[[3,6]]),x:0,s:'Перший має ще й БАЧИТИ твоє старе місце. Стіна чи інший лицар на дорозі заважають. Коли поміняєшся з рудим, хто вистрілить першим? Торкни стрільця.',ask:{n:0,kind:'who',before:1},
  no:{1:'Він найближчий, але стіна не дає йому бачити це місце. Хто наступний?'},fin:'Зелений ближче, та не бачив. Заважає навіть край стіни, якщо вона на лінії. А стріла, що влучить у стіну, застрягне, і все стихне.'},
 {h:'Помста',L:f([[0,3,0],[4,6,1],[1,7,1],[1,5,0],[6,3,0]]),x:0,s:'За збитого мстить лицар його кольору, найближчий до збитого. Торкни цього рудого, щоб помінятись, і дивись.',ask:{n:1,kind:'who',s:'Рудого збито. Котрий рудий за нього помститься? Торкни його.'},
  no:{1:'Це той, хто збив. Мстити будуть йому. Торкни рудого, найближчого до збитого.',2:'Він близько, але синій. Мстить лише той, хто одного кольору зі збитим: рудий.',4:'Колір правильний, але він далеко. Є рудий, ближчий до збитого.'},fin:'І так по черзі: за кожного збитого мстить лицар його кольору, доки є кому.'},
 {h:'Хто на дорозі',L:f([[1,3,0],[4,6,1],[2,5,3],[0,4,0],[6,3,3]]),x:0,s:'Месник стріляє завжди, навіть коли хтось заважає. Тоді стріла влучає в того, хто на дорозі. Торкни цього рудого, щоб помінятись.',ask:{n:1,kind:'hit',s:'Цей рудий мстить і цілить у синього. У кого насправді влучить стріла? Торкни його.'},
  no:{1:'Він цілить сюди, але дорогою до синього хтось стоїть. Торкни того, хто на лінії.',4:'Він не на лінії. Подивись, хто стоїть між рудим і синім.'},fin:'Стріла влучила в зеленого, тож далі мстив зелений. А тебе стріли не чіпають ніколи.'},
 {h:'Останній переходить',L:f([[0,3,3],[4,5,0],[6,4,1],[1,5,1]]),x:0,s:'Хто лишився ОДИН свого кольору, той переходить до тебе. Торкни зеленого, щоб помінятись.',ask:{kind:'join',s:'Стрільба стихла: зелених більше нема. Хто з цих трьох перейде до тебе? Торкни його.'},u:1,
  no:{2:'Синіх двоє, тому вони лишаються на полі. Хто тут один свого кольору?',3:'Синіх двоє, тому вони лишаються на полі. Хто тут один свого кольору?'},fin:'Рудий перейшов, а двоє синіх лишились. Ходів на рівні небагато: скінчаться, а на полі ще хтось є, і це програш. Тому не лишай двох одного кольору.'}];
const say='Це той, з ким ти міняєшся. Торкни того, хто в нього вистрілить.';
const MAIN=Sc.MAIN,free=MAIN.find(q=>q.want==='free'),SEC=MAIN[MAIN.indexOf(free)-1].L,last=MAIN[MAIN.length-1];
const FREE={...free,L:SEC,h:undefined,s:''};
Object.defineProperty(FREE,'s',{enumerable:true,get:()=>'Тепер сам: один хід, і не лиши двох одного кольору. Притисни лицаря й тримай: гра покаже, що буде. Відпустиш, і хід зроблено. Передумаєш, відведи '+(G.mouse?'мишку вбік.':'палець убік.')});
last.s='Перемога! Гра й далі пояснює кожен постріл. Правила є в «Як грати», а застрягнеш, тисни лампу.';
const card=(q,k)=>({L:q.L,urok:q,s:q.s,want:'none',key:k}),FULL=UR.map(q=>card(q)).concat(FREE,last);
// Новачок перед першим рівнем проходить лише два уроки, решта стоїть перед рівнями, де вона вперше потрібна.
// Усі разом ідуть з «Як грати» й тоді, коли їх пропонуємо тому, хто вчився раніше
MAIN.splice(0,MAIN.length,card(UR[0]),card(UR[1]));
Sc.UR=UR;Sc.FULL=FULL;Sc.brief=()=>Sc.kind==='main'&&Sc.steps.length===MAIN.length;
const KEY={u4:3,u5:4,u6:5},AT=[[2,'u4'],[3,'u5'],[4,'u6']],newb=()=>S.d.seen.ur&&!S.d.seen.urs2;
{const st=Sc.start;Sc.start=function(then,told){if(!S.d.seen.school)return st(then,told);last.go=then===G.Menu.re&&then?'Готово':'Грати';Sc.run(FULL,then,'main')}}
{const o=Sc.need;Sc.need=function(L){const r=o(L);if(!newb()||!(L.id>=1&&L.id<1000))return r;const a=AT.find(([n,k])=>L.id>=n&&!S.d.seen['i'+k]);return a?[a[1]].concat(r):r}}
// урок стіни стоїть там, де раніше був показ стіни перед першим рівнем з нею
{const o=Sc.demos;Sc.demos=function(ks,then){if(!ks.some(k=>KEY[k]||k==='w'&&newb()&&!S.d.seen.iw))return o(ks,then);Sc.run(ks.flatMap(k=>KEY[k]?[card(UR[KEY[k]],k)]:k==='w'&&!S.d.seen.iw?[card(UR[2],'w')]:Sc.demo(k)),then,'demo')}}

// ---- хід уроку ----
const Ur={cur:null,ask:null,t:0,bad:0,wr:-1};Sc.Ur=Ur;
const lesson=()=>Sc.on&&!Sc.over&&Sc.cur&&Sc.cur.urok||null;
const put=o=>{Sc.alt={want:'none',m:[],...o};Sc.t=0};
const right=()=>{const q=Ur.cur,a=q.ask;if(a.kind==='join')return q.u;const z=Ur.M.steps[a.n];return a.kind==='hit'?z.v:z.a};
function begin(q){Ur.cur=q;Ur.ask=null;Ur.bad=0;Ur.wr=-1;Ur.done=false;Ur.go=false;Ch.cur=null;P.first=-1;const s0=R.init(q.L);Ur.M=Ch.tell(q.L,s0,R.act(q.L,s0,q.x)[1]);if(q.ask.before){Ur.ask=q.ask;put({h:q.h,s:q.s,want:'quiz',m:[q.x]})}else put({h:q.h,s:q.s,want:'tap',u:q.x,m:q===UR[0]?['aim',q.x]:[q.x]})}
// відповідь дотиком. Помилка: добре слово, коло до названого, і можна ще раз
function answer(i){const q=Ur.cur,u=P.u[i],ok=i===right();if(ok){A.star(2);Ur.wr=-1;const a=Ur.ask;Ur.ask=null;if(a.before){put({s:'Так!'});P.play(q.x)}else Ur.go=true;return}
 A.sorry();Ur.bad++;Ur.wr=q.ask.kind==='who'&&i!==q.x?i:-1;Ur.wt=C.now;const t=q.no&&q.no[i]||(i===q.x&&q.ask.kind==='who'?q.ask.n?'Це збитий. Торкни того, хто за нього мстить.':say:q.ask.kind==='who'?'Він далі. Подивись на коло: у ньому є хтось ближчий.':'Не він. Спробуй ще.');Sc.alt={...Sc.alt,h:undefined,s:t};Sc.t=0;if(u){T.tw(u,{z:.2},90);T.tw(u,{z:0},120,E.in,90)}}
{const o=Sc.quiz;Sc.quiz=function(i){if(!lesson())return o(i);if(!Ur.ask)return false;answer(i);return true}}
{const o=Sc.played;Sc.played=()=>{if(lesson()){Ur.play=true;return}o()}}
{const o=Sc.asking;Sc.asking=()=>o()||!!lesson()}
// посеред ланцюга поле «зайняте», тож дотики беремо самі. Нема питання: дотик прискорює
{const o=P.press;P.press=function(px,py){const q=lesson();if(!q||!P.busy)return o(px,py);if(!Ur.ask){T.rate=3;P.fast=true;return}let b=null,m=Math.max(40,V.c*.7);for(const u of P.u){if(u.st==='gone'||u.k==='B')continue;const d=Math.hypot(V.X(u.x,u.y)-px,V.Y(u.x,u.y)-V.c*.1-py);if(d<m){m=d;b=u}}if(b)answer(b.i)}}
const ms=s=>clamp(500+s.length*27,1100,Sc.brief()?1900:2600)*(P.fast?.35:1);
const pause=(t0,s)=>()=>!lesson()||T.now-t0>=ms(s);
{const o=Sc.gate;Sc.gate=function(ev,i){const L=lesson();if(!L)return o(ev,i);const M=Ur.M,q=M.steps.find(z=>z.i0===i),e=M.end.find(z=>z.i0===i),s2=M.steps.find(z=>z.i1===i-1&&z.s2),a=L.ask,n=M.steps.indexOf(q);if(i===0)return null;
 const tell=(z,s)=>{Ch.cur=z.a!==undefined?{q:z,s,M,t:T.now,ms:0,l1:null,l2:null}:null;put({s});return T.now};
 const quest=()=>{if(P.lit)P.u.forEach(u=>P.lit.add(u));T.rate=1;P.fast=false;Ch.cur=null;Ur.ask=a;Ur.go=false;Ur.bad=0;put({s:a.s,m:a.kind==='join'?['left']:a.kind==='hit'?[M.steps[a.n].a]:a.n?[M.steps[a.n].refI]:[]})};
 if(q&&!a.before&&a.kind==='who'&&a.n===n||e&&e.join&&a.kind==='join'){const z=q||e;quest();let t0=0;const s='Так! '+(z.s2&&0?'':Ch.words(z));return()=>{if(!lesson())return true;if(!Ur.go)return false;if(!t0){t0=tell(z,s);return false}return T.now-t0>=ms(s)}}
 if(q&&a.kind==='hit'&&a.n===n){let k=0,t0=tell(q,Ch.words(q));const s='Так! '+q.s2;return()=>{if(!lesson())return true;if(k===0){if(T.now-t0<ms(q.s))return false;quest();P.u[q.a].red=1;T.tw(P.u[q.a],{red:0},900);k=1}if(!Ur.go)return false;if(k===1){t0=tell(q,s);k=2}return T.now-t0>=ms(s)}}
 if(q){const s=Ch.words(q);return pause(tell(q,s),s)}
 if(s2&&!(a.kind==='hit'&&M.steps[a.n]===s2)){tell({},s2.s2);if(Ch.cur)Ch.cur=null;return pause(T.now,s2.s2)}
 // перед першим рівнем час дорогий: «усе стихає» окремо не кажемо
 if(e&&Sc.brief()&&!e.join)return null;
 if(e&&!(e.k==='end'&&a.kind==='join'&&!e.join)){return pause(tell({},e.s),e.s)}
 if(ev[i].t==='fall'&&Ch.cur)Ch.cur=null;return null}}
const fin=()=>{if(Ur.done||!lesson())return;Ur.done=true;Ur.ask=null;Ch.cur=null;T.rate=1;const i=UR.indexOf(Ur.cur);if(i>2)S.d.seen['iu'+(i+1)]=1;put({s:Ur.cur.fin,want:undefined,go:Sc.i<Sc.steps.length-1?undefined:Sc.kind==='main'?'Грати':'До рівня'})};
{const o=Sc.end;Sc.end=function(w){if(lesson()){fin();return}o(w)}}
{const o=Sc.step;Sc.step=function(dt){if(Sc.on&&Sc.over&&Sc.done!==Sc.steps){Sc.done=Sc.steps;Ch.cur=null;const d=S.d.seen,ur=Sc.steps.some(z=>z.urok);
 // двічі пропустив, то більше уроків не показуємо
 if(ur&&Sc.i<Sc.steps.length&&(Sc.brief()||Sc.kind==='demo')){if(d.urs1)d.urs2=1;d.urs1=1}if(Sc.kind==='main'){if(Sc.brief()&&!d.nauka)d.ur=1;d.nauka=1}S.save()}const q=lesson();if(!q)Ur.cur=null;else if(!Scr.wipe){if(Ur.cur!==q){Ur.play=false;begin(q)}else if(Ur.play&&!P.busy&&!Ur.done)fin();if(!P.busy&&P.first>=0)P.first=-1}o(dt)}}
// ---- малюнок уроку: куди стане той, з ким міняєшся, коло до названого, рука ----
const X=p=>V.X(p[0],p[1]),Y=p=>V.Y(p[0],p[1]);
{const o=Sc.under;Sc.under=function(x){o(x);const q=lesson();if(!q||!Ur.cur)return;const c=V.c;
 if(!P.busy&&!Ur.play){const u=P.u[q.x],h=P.hero;if(u&&u.st==='up'&&h){const a=[V.X(u.x,u.y),V.Y(u.x,u.y)],b=[V.X(h.x,h.y),V.Y(h.x,h.y)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l*c*.5,ny=-(b[0]-a[0])/l*c*.5,cut=c*.62/l,pt=[];for(let i=0;i<=24;i++){const t=cut+(1-2*cut)*i/24,v=1-t;pt.push([v*v*a[0]+2*v*t*((a[0]+b[0])/2+nx)+t*t*b[0],v*v*a[1]+2*v*t*((a[1]+b[1])/2+ny)+t*t*b[1]])}x.globalAlpha=.9;G.drawKit.lane(x,pt,1,'#ffe07a',4*Math.max(1,c/62));x.globalAlpha=1}}
 if(Ur.wr>=0&&Ur.ask){const a=Ur.ask,r=a.n&&a.kind==='who'?Ur.M.steps[a.n].ref:Ur.M.O;Ch.circle(x,{ref:r,refI:a.n?Ur.M.steps[a.n].refI:-1,a:Ur.wr},(C.now-Ur.wt)/420,Ur.M,1)}}}
{const o=Sc.hand;Sc.hand=function(x){o(x);if(lesson()&&Ur.ask&&Ur.bad>1){const p=Ur.M.pos[right()],z=(Sc.t%1400)/1400,dn=z>.4&&z<.75;U.hand(x,X(p)+4,Y(p)+V.c*(dn?.16:.32),V.c*.82,dn?-1:0)}}}

// ---- «Як грати»: ті самі правила з малюнками ----
// двоє однаково близько: на широкому екрані поле лежить на боці, тому й слова, і малюнок інші
const EQ={get 0(){return'Двоє однаково близько? Стріляє той, хто '+(V.land?'лівіше на екрані. Один над одним? Той, хто нижче.':'вище на екрані. На одній висоті? Той, хто лівіше.')},get 1(){return V.land?{u:[[2.2,1.6,0,'x'],[.5,1.6,1],[3.9,1.6,3]],o:[2.2,1.6],c:1.7,a:[[1,0,1]]}:{u:[[1.3,1.9,0,'x'],[1.3,.3,1],[2.9,1.9,3]],o:[1.3,1.9],c:1.6,a:[[1,0,1]]}}};
const RL=[
 ['Ти блазень, стріли тебе не чіпають. Торкни лицаря, і ви поміняєтесь місцями. Притисни й тримай: гра покаже все наперед.',{u:[[.6,.5,0]],j:[3.4,1.8],sw:1}],
 ['Першим стріляє найближчий до місця, де ти БУВ, хай якого він кольору. Де ти тепер, не важливо.',{u:[[2.6,1.7,0,'x'],[4.1,1,1],[1,1.1,3]],j:[0,.3],o:[2.6,1.7],c:1.66,a:[[1,0,1]]}],
 ['Перший має бачити це місце. Кому заважає стіна, бочка чи інший лицар, той не починає.',{u:[[2.6,1.7,0,'x'],[.3,1.7,3],[4.2,.2,1]],w:[1.45,1.7],o:[2.6,1.7],a:[[2,0,1]]}],
 EQ,
 ['За збитого мстить лицар його кольору, найближчий до збитого. Стріляє в того, хто збив. І так по черзі.',{u:[[2,1.8,0,'d'],[4.1,1.2,1],[.7,.4,0]],r:0,c:1.95,a:[[1,0,1,.35],[2,1,2]]}],
 ['Месник стріляє завжди, на будь-яку відстань. Хтось на дорозі? Стріла влучає в нього. Не певен, притисни й подивись.',{u:[[0,.4,0],[2.2,1.1,3],[4.2,1.75,1]],a:[[0,1,1]],g:[1,2]}],
 ['Свій збив свого, стріла застрягла в стіні або мстити нікому: усе стихає.',{u:[[.7,1,0,'s'],[3.5,1,0,'d']],a:[[0,1,1]]}],
 ['Хто лишився один свого кольору, той переходить до тебе.',{u:[[.4,1,0,'b'],[4.2,.4,1],[4.2,1.9,1]],j:[2.4,1.2],walk:1}],
 ['Поле порожнє: перемога. Ходи скінчились, а лицарі ще є: програш. Тому не лишай двох одного кольору.',{u:[[.8,1,1],[3.6,1,1]],q:1}],
 ['Де є король, ходів без ліку, але треба збити короля. Інші цілі написано вгорі на рівні.',{u:[[2.2,1.3,4,'K']]}]];
Sc.RL=RL;
// маленька сценка: 5 на 2,6 клітинки
function scene(x,q,a,b,w,h){const c=Math.min(w/5.3,h/3.05),x0=a+(w-c*5.2)/2+c*.5,y0=b+(h-c*3.05)/2+c*.72,PX=p=>x0+p[0]*c,PY=p=>y0+p[1]*c;x.save();x.beginPath();rr(x,a,b,w,h,Math.min(12*V.u,h*.16));x.fillStyle='#46675b';x.fill();x.clip();
 const tg=p=>{for(const[r,col]of[[.6,INK],[.55,'#ff4f6d'],[.4,'#fff3dc'],[.25,'#ff4f6d']]){x.fillStyle=col;x.beginPath();x.ellipse(PX(p),PY(p)+c*.3,c*r,c*r*.42,0,0,TAU);x.fill()}};
 const ref=q.o||(q.r!==undefined?q.u[q.r]:null);if(q.c&&ref){x.fillStyle='rgba(255,243,196,.16)';x.strokeStyle='#fff3c4';x.lineWidth=Math.max(1.5,c*.07);x.setLineDash([c*.2,c*.14]);x.beginPath();x.arc(PX(ref),PY(ref),q.c*c,0,TAU);x.fill();x.stroke();x.setLineDash([])}if(q.o)tg(q.o);
 const tip=(p,z,col,al=1,cut=.42)=>{const l=Math.hypot(PX(z)-PX(p),PY(z)-PY(p))||1,k=c*cut/l,p0=[PX(p)+(PX(z)-PX(p))*k,PY(p)+(PY(z)-PY(p))*k],p1=[PX(z)-(PX(z)-PX(p))*k,PY(z)-(PY(z)-PY(p))*k],an=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);x.globalAlpha=al;x.lineCap='round';for(const[cl,wd]of[[INK,c*.2],[col,c*.1]]){x.strokeStyle=cl;x.lineWidth=wd;x.beginPath();x.moveTo(...p0);x.lineTo(p1[0]-Math.cos(an)*c*.12,p1[1]-Math.sin(an)*c*.12);x.stroke()}x.save();x.translate(...p1);x.rotate(an);x.beginPath();x.moveTo(c*.08,0);x.lineTo(-c*.24,-c*.17);x.lineTo(-c*.24,c*.17);x.closePath();x.lineWidth=c*.08;x.strokeStyle=INK;x.stroke();x.fillStyle=col;x.fill();x.restore();x.globalAlpha=1};
 if(q.w){x.save();x.translate(PX(q.w),PY(q.w));x.scale(c,c);Art.blit(x,Art.wall(0));x.restore()}
 q.u.forEach((u,i)=>{const[ux,uy,cl,k]=u,aim=(q.a||[]).find(z=>z[0]===i),tp=aim?q.u[aim[1]]:q.j&&!q.o?q.j:q.o||[2.2,1],an=Math.atan2(PY(tp)-PY(u),PX(tp)-PX(u));x.save();x.translate(PX(u),PY(u));x.scale(c,c);Art.blit(x,Art.shadow());if(k==='d')Art.blit(x,Art.sit('',cl,i));else if(k==='b')Art.blit(x,Art.buddy(2,cl,'joy',1));else{Art.blit(x,Art.unit(k==='K'?'K':'',cl));Art.eyes(x,k==='K'?'K':'',Math.cos(an),Math.sin(an),k==='x'?'wide':k==='s'?'sorry':'',false);if(k!=='K'){x.translate(0,.11);Art.bow(x,an,aim?.8:.2,cl)}else for(const d of[-.14,.14]){x.save();x.translate(d,-.93);x.scale(.36,.36);Art.blit(x,Art.crown());x.restore()}}x.restore()});
 if(q.j){x.save();x.translate(PX(q.j),PY(q.j));x.scale(c*1.04,c*1.04);Art.blit(x,Art.shadow());Art.blit(x,Art.hero(0));Art.face(x,0,0,'joy');x.restore()}
 if(q.sw){tip([q.u[0][0],q.u[0][1]-.1],[q.j[0],q.j[1]-.35],'#ffe07a',1,.62);tip([q.j[0]-.1,q.j[1]+.2],[q.u[0][0]-.1,q.u[0][1]+.45],'#ffe07a',1,.62)}
 if(q.walk)tip(q.u[0],q.j,'#ffe07a');if(q.g)tip(q.u[q.g[0]],q.u[q.g[1]],'#d5cde6',.6);
 for(const[i,j,n,al]of q.a||[]){const col=Art.H(q.u[i][2]).l;tip(q.u[i],q.u[j],col,al||1);G.num(x,(PX(q.u[i])+PX(q.u[j]))/2,(PY(q.u[i])+PY(q.u[j]))/2-c*.05,n,col,Math.min(9,c*.25)/Math.max(V.u,V.c/62)*1)}
 if(q.w){const p=[q.w[0],q.w[1]+.05],s=c*.17;x.lineCap='round';for(const[cl,wd]of[[INK,c*.17],['#cfc6dc',c*.085]]){x.strokeStyle=cl;x.lineWidth=wd;x.beginPath();x.moveTo(PX(p)-s,PY(p)-s);x.lineTo(PX(p)+s,PY(p)+s);x.moveTo(PX(p)+s,PY(p)-s);x.lineTo(PX(p)-s,PY(p)+s);x.stroke()}}
 if(q.q)U.text(x,'?',PX([2.2,1]),PY([2.2,1]),c*.95,{raw:1,w:900,c:'#ffd23e',st:INK});x.restore()}
Sc.scene=scene;
// у списку фігур коротше, ніж на самому показі: щоб рядки були одного розміру
Object.assign(Sc.D.K,{b:'Не міняється місцями. Скільки корон, стільки треба влучань. Свої в нього не ціляться.'});if(Sc.D.tdawn)Sc.D.tdawn.b='Тепер навпаки: збивай якнайменше. Хто встоїть до світанку, той перейде до тебе.';
{const o=Sc.help;const page=function(x,s,w0,back){const u=V.u,land=V.land,t0=V.sa.t+(land?8:57*u),w=Math.min(V.w-(land?124*u:16),land?620*u:380*u),big=land&&V.h>=560,h=Math.min(V.h-t0-V.sa.b-10,land?(big?500:430)*u:600*u),cx=V.w/2,y=t0+(V.h-t0-V.sa.b-8-h)/2,L=cx-w/2,cols=land?2:1,foot=(land?58:66)*u,top=y+48*u,bot=y+h-foot,rmin=(land?big?70:74:84)*u,rows=Math.max(1,Math.floor((bot-top)/rmin)),per=rows*cols,n=Math.ceil(RL.length/per);
 if((s.pg||0)>=n){const p={k:s.k,from:s.from,get pg(){return s.pg-n+1},set pg(v){s.pg=v+n-1}};o(x,p,w0,back);if(s.pg<n)s.pg=n-1;return}
 s.pg=clamp(s.pg||0,0,n-1);const rh=(bot-top)/rows,cw=(w-16*u)/cols;U.panel(x,L,y,w,h,22);U.hit('pan',L,y,w,h,()=>{},{quiet:1,exact:1});U.text(x,'Як грати',L+20*u,y+27*u,21,{al:'left',w:800,c:'#ffe07a'});U.text(x,(s.pg+1)+' з '+n,L+w-20*u,y+28*u,14,{al:'right',w:700,c:'#a99ad6'});
 const L0=RL.slice(s.pg*per,s.pg*per+per),ph=Math.min(rh-8*u,86*u),pw=Math.min(ph*1.62,cw*.4),tw=cw-pw-22*u;let fz=land&&!big?13.5:15.5;while(fz>10.5&&L0.some(r=>U.wrap(x,r[0],0,0,fz,tw,{dry:1,w:600})>rh-4*u))fz-=.5;
 L0.forEach((r,i)=>{const col=i%cols,row=Math.floor(i/cols),a=L+8*u+col*cw,b=top+row*rh;scene(x,r[1],a+4*u,b+(rh-ph)/2,pw,ph);U.wrap(x,r[0],a+pw+13*u,b+rh/2,fz,tw,{al:'left',w:600,mid:1})});
 const known=Sc.known().length,fy=y+h-(land?32:34)*u,bh=(land?40:44)*u,more=s.pg<n-1||known,B=[];if(s.pg)B.push(['h2','Попередні','dark',()=>s.pg--]);else B.push(['h1','Навчання',"dark",()=>Sc.start(Sc.back())]);if(more)B.push(['h3',s.pg<n-1?'Наступні':'Фігури','gold',()=>s.pg++]);const bw=(w-24*u-(B.length-1)*8*u)/B.length;B.forEach(([id,l,k,fn],i)=>U.btn(x,id,L+12*u+bw/2+i*(bw+8*u),fy,bw,bh,{label:l,icon:id==='h1'?'again':undefined,kind:k,fs:15.5,f:fn}))};
 // на комп'ютері місця багато, тож уся довідка більша
 Sc.help=function(x,s,w0,back){const k=V.u,z=V.land&&V.h>=560?clamp(Math.min((V.h-24)/(520*k),(V.w-30)/(750*k)),1,1.35):1;V.u=k*z;try{return page(x,s,w0,back)}finally{V.u=k}}}

// ---- хто вчився за старим навчанням, тому раз пропонуємо нове ----
const due=()=>S.d.seen.school&&!S.d.seen.nauka&&!S.d.seen.nov&&!Ch.off;
{const o=Scr.step;Scr.step=function(dt){o(dt);if(Scr.at==='menu'&&!Scr.sheet&&!Scr.wipe&&G.Menu.t>700&&due())Scr.open({k:'nauka'})}}
{const M=G.Menu,sh=M.sheet;M.sheet=function(x){const s=Scr.sheet;if(!s||s.k!=='nauka')return sh(x);
 const u=V.u,q=M.gold(0),pad=14*u,w=V.land?Math.min(360*u,V.w*.5):Math.min(V.w-16,400*u),tx='Нове навчання пояснює, хто стріляє першим і чому. Шість коротких уроків, твої рівні лишаються на місці.',th=U.wrap(x,tx,0,0,15.5,w-40*u,{dry:1,w:600}),h=pad*2+36*u+th+14*u+44*u+8*u+54*u+4*u,cx=V.land?V.w-V.sa.r-22+pad-w/2:V.w/2,y=q.y+q.h/2+pad-h+(1-s.v)*60,b0=y+pad+36*u+th+14*u,bw=w-2*pad,ok=()=>{S.d.seen.nauka=1;S.save();Scr.close()};
 x.fillStyle='rgba(14,8,30,'+(.62*clamp(s.v,0,1)).toFixed(2)+')';x.fillRect(0,0,V.w,V.h);U.hit('veil',0,0,V.w,V.h,()=>{},{quiet:1,exact:1});x.save();x.globalAlpha=clamp(s.v*1.6,0,1);U.panel(x,cx-w/2,y,w,h,22*u);U.text(x,'Хто стріляє першим?',cx,y+pad+12*u,21,{w:800,c:'#ffe07a',max:w-30*u});U.wrap(x,tx,cx,y+pad+34*u,15.5,w-40*u,{c:'#e6dcff',w:600});
 U.btn(x,'nau0',cx,b0+22*u,bw,44*u,{label:'Не зараз. Воно є в «Як грати»',kind:'dark',fs:15,f:ok});U.btn(x,'nau1',cx,b0+44*u+8*u+27*u,bw,54*u,{label:'Пройти навчання',icon:'play',kind:'gold',fs:17.5,f:()=>{ok();Scr.go(()=>{M.leave&&M.leave();Scr.at='play';Sc.start(()=>{const t=M.target(),g=S.d.game;if(t.k==='lvl')Scr.play(t.id,g&&!g.e&&g.l===t.id?g:null);else{Scr.at='map';Scr.scroll=null}})},{x:cx,y:q.y})}});x.restore();return true}}
})(globalThis.PID=globalThis.PID||{});

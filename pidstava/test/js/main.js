// Запуск: полотно, пальці, цикл кадрів.
(function(G){
'use strict';
const{V,S,P,A,U,Scr,fx}=G;let cv,x,last=0,bad=0,lp=null,pid=null,hid=false;
function insets(){try{const s=getComputedStyle(document.documentElement),n=k=>parseFloat(s.getPropertyValue(k))||0;return{t:n('--st'),r:n('--sr'),b:n('--sb'),l:n('--sl')}}catch(e){return{t:0,r:0,b:0,l:0}}}
G.resize=function(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight,d=Math.min(G.slow?1.5:2.5,globalThis.devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);V.fit(w,h,d,insets());G.Art.setPx(V.c*1.06*d);G.Field.reset();if(Scr.at==='map')Scr.scroll=null};
G.frame=function(t){let dt=Math.min(33,Math.max(0,t-last));last=t;if(dt>0){const g=dt*(P.slowmo||1);if(!Scr.sheet||Scr.sheet.k==='lose'||Scr.sheet.k==='ad'){G.clock.step(g);P.step(g*Math.max(1,G.clock.rate*.6));fx.step(g)}G.ui.step(dt);U.step(dt);Scr.step(dt);if(!P.down)G.Solver.step(P.busy?3:7);A.tick()}Scr.draw(x,dt)};
G.down=function(px,py){A.wake();if(Scr.wipe)return;lp={x:px,y:py,t:G.time(),m:0};const h=U.find(px,py);if(Scr.sheet&&Scr.sheet.k!=='lose'){U.down(px,py);return}
 if(Scr.at==='play'){if(h){U.down(px,py);return}if(G.School.on)G.School.tapAny();P.press(px,py);return}U.down(px,py)};
G.move=function(px,py){if(!lp)return;const dy=py-lp.y,t=G.time();lp.m+=Math.abs(dy)+Math.abs(px-lp.x);if(Scr.at==='map'&&!Scr.sheet){if(lp.m>9){U.up(-99,-99,true);Scr.drag(dy,t-lp.t)}}else if(Scr.at==='play'&&!U.pressed())P.move(px,py);else U.move(px,py);lp.x=px;lp.y=py;lp.t=t};
// коліщатко й тачпад: мапа їде, у довідці гортаються сторінки
let wt=0;const flip=d=>{const h=Scr.sheet&&Scr.sheet.k==='help'&&U.hits().find(z=>z.id===(d>0?'h3':'h2'));if(h){h.f();return true}return false};
G.wheel=function(d){if(Scr.wipe||!d)return;if(Scr.sheet){const t=G.time();if(Math.abs(d)>3&&t-wt>380&&flip(d))wt=t;return}if(Scr.at==='map')G.Mapa.push(d)};
G.key=function(k){if(Scr.wipe)return false;if(Scr.sheet)return k==='ArrowRight'||k==='PageDown'||k==='ArrowDown'?flip(1):k==='ArrowLeft'||k==='PageUp'||k==='ArrowUp'?flip(-1):false;if(Scr.at!=='map')return false;const d={ArrowUp:-90,ArrowDown:90,PageUp:-V.h*.75,PageDown:V.h*.75,Home:-1e6,End:1e6}[k];if(!d)return false;G.Mapa.push(d);return true};
G.up=function(px,py,cancel){if(!lp)return;const m=lp.m;lp=null;if(U.pressed()){U.up(px,py,cancel||Scr.at==='map'&&!Scr.sheet&&m>9);return}if(Scr.at==='play')P.release(px,py,cancel);U.up(px,py,true)};
G.boot=function(c){cv=c;x=cv.getContext('2d',{alpha:false})||cv.getContext('2d');S.load();G.resize();const d=S.d,on=d.seen.school||d.seen.ist||d.open>1||d.done[1];if(on||d.seen.buv)G.Menu.boot(()=>d.seen.school?open():on?G.School.start(open):first());else{d.seen.buv=1;S.save();first()}};
// Найперше відкриття починається з історії. Далі гра завжди відкривається з головного меню, навіть коли сторінку оновили посеред навчання чи рівня
const first=()=>G.Poch?G.Poch.first():G.Istoria.start(()=>G.School.start(open,G.Istoria.t>6900),{flow:1});
function open(){const g=S.d.game,id=Math.min(S.d.cur,G.LEVELS.length);if(g&&!g.e&&g.l>=1&&g.l<=G.LEVELS.length&&g.l<=S.d.open)Scr.play(g.l,g);else if(g&&g.e&&S.d.end&&g.l===S.d.end.n&&S.d.end.k>=0){const it=G.Road.find(S.d.end.n,S.d.end.k);let r;do r=it.next();while(!r.done);Scr.at='map';Scr.scroll=null;P.start(G.LEVELS[0],1);S.d.game=g;if(r.value){G.Road.put(r.value);Scr.road(g)}}else if(S.d.done[G.LEVELS.length]){Scr.at='map';Scr.scroll=null;P.start(G.LEVELS[0],1);S.d.game=null;S.save()}else Scr.play(id)};
// кадр, який не вбиває гру: помилка кілька разів поспіль, то починаємо цей екран наново, не помогло, то на меню, а з меню на мапу
let row=0,tries=0,calm=0;
G.safe=function(t){try{G.frame(t);row=0;if(++calm>300)tries=0}catch(e){calm=0;G.err=(G.err||0)+1;if(G.err===1&&globalThis.console)console.error(e);if(++row>=20){row=0;try{rescue(++tries)}catch(q){}}}};
function rescue(n){G.clock.clear();fx.clear();P.busy=P.down=false;Scr.sheet=Scr.title=Scr.wipe=null;G.resize();if(Scr.at==='play'&&n===1&&P.L){P.start(P.L,P.id);return}Scr.camp=null;Scr.waitRoad=null;if(Scr.at==='menu'){G.Menu.who=[];if(n>2){Scr.at='map';Scr.scroll=null}}else{G.Menu.who=[];Scr.at='menu';G.Menu.t=0}}
// Слабкий телефон той, де сам кадр довгий або його чекаємо довше за 40 мс. Рівні 30 кадрів, як в ощадному режимі айфона, то не слабкість.
// Стало легко, вертаємо повний вигляд, але не більш як двічі, щоб картинка не блимала
let ms=0,ease=0,back=0;
G.pace=function(d,w){if(!(d>0&&d<200))return;ms+=(w-ms)*.08;if(ms>15||d>40){ease=0;if(++bad>70&&!G.slow){bad=0;G.slow=true;G.resize()}}else{if(bad>0)bad-=.5;if(G.slow&&ms<6&&d<=36){if(++ease>600&&back<2){back++;ease=0;bad=0;G.slow=false;G.resize()}}else ease=0}};
// Чи тримає перший палець хоч щось. Долоня на краю чи забутий дотик не мають заважати справжньому пальцеві
const idle=()=>!lp||lp.m<=9&&P.sel<0&&!U.pressed();
// Шрифт гри свій, щоб ширина слів була така, яку перевірено. Чекаємо на нього недовго, далі малюємо системним
let ready=false;
function shryft(){const f=globalThis.document&&document.fonts;G.FONT=G.FONT||'PidInter,ui-rounded,"SF Pro Rounded",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';if(!f||!f.load){ready=true;return}setTimeout(()=>ready=true,900);Promise.all([600,700,800,900].map(w=>f.load(w+' 20px PidInter','Аїw'))).then(()=>{const late=ready;ready=true;if(late)G.resize()},()=>{ready=true})}
G.start=function(){shryft();const c=document.getElementById('gra');G.boot(c);const at=(e,f,q)=>{const r=c.getBoundingClientRect();f(e.clientX-r.left,e.clientY-r.top,q)};
 c.addEventListener('pointerdown',e=>{G.mouse=e.pointerType==='mouse';e.preventDefault();if(pid!==null){if(!e.isPrimary&&!idle())return;G.up(-99,-99,true)}pid=e.pointerId;try{c.setPointerCapture(pid)}catch(q){}at(e,G.down)});
 c.addEventListener('pointermove',e=>{if(e.pointerId===pid)at(e,G.move)});
 const up=q=>e=>{if(e.pointerId!==pid)return;pid=null;A.wake();at(e,G.up,q)};c.addEventListener('pointerup',up(false));c.addEventListener('pointercancel',up(true));c.addEventListener('lostpointercapture',e=>{if(e.pointerId===pid){pid=null;G.up(-99,-99,true)}});
 for(const n of['touchstart','touchmove','gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 document.addEventListener('touchend',()=>A.wake(),{passive:true});
 const rs=()=>{G.resize()};addEventListener('resize',rs);addEventListener('orientationchange',()=>setTimeout(rs,250));if(globalThis.visualViewport)visualViewport.addEventListener('resize',rs);
 document.addEventListener('visibilitychange',()=>{hid=document.hidden;if(hid){if(pid!==null){pid=null;G.up(-99,-99,true)}A.sleep();S.save()}else{S.sync();last=performance.now();A.wake(1)}});addEventListener('storage',()=>S.sync());addEventListener('pagehide',()=>S.save());
 c.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();G.wheel(e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?V.h:1))},{passive:false});
 addEventListener('keydown',e=>{A.wake();if(G.key(e.key)){e.preventDefault();return}if(e.key==='Escape')G.Menu.back();else if((e.key==='z'||e.key==='я')&&Scr.at==='play'&&!G.School.on)Scr.undo()});
 let ft=0;const loop=t=>{requestAnimationFrame(loop);if(hid||!ready)return;const d=t-ft,a=performance.now();ft=t;G.safe(t);G.pace(d,performance.now()-a)};requestAnimationFrame(loop)};
})(globalThis.PID=globalThis.PID||{});

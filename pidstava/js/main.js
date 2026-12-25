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
G.up=function(px,py,cancel){if(!lp)return;const m=lp.m;lp=null;if(U.pressed()){U.up(px,py,cancel||Scr.at==='map'&&!Scr.sheet&&m>9);return}if(Scr.at==='play')P.release(px,py,cancel);U.up(px,py,true)};
G.boot=function(c){cv=c;x=cv.getContext('2d',{alpha:false})||cv.getContext('2d');S.load();G.resize();if(S.d.seen.school)open();else if(S.d.seen.ist||S.d.open>1||S.d.done[1])G.School.start(open);else G.Istoria.start(()=>G.School.start(open,G.Istoria.t>6900),{flow:1})};
function open(){const g=S.d.game,id=Math.min(S.d.cur,G.LEVELS.length);if(g&&!g.e&&g.l>=1&&g.l<=G.LEVELS.length&&g.l<=S.d.open)Scr.play(g.l,g);else if(g&&g.e&&S.d.end&&g.l===S.d.end.n&&S.d.end.k>=0){const it=G.Road.find(S.d.end.n,S.d.end.k);let r;do r=it.next();while(!r.done);Scr.at='map';Scr.scroll=null;P.start(G.LEVELS[0],1);S.d.game=g;if(r.value){G.Road.put(r.value);Scr.road(g)}}else if(S.d.done[G.LEVELS.length]){Scr.at='map';Scr.scroll=null;P.start(G.LEVELS[0],1);S.d.game=null;S.save()}else Scr.play(id)};
G.start=function(){const c=document.getElementById('gra');G.boot(c);const at=(e,f,q)=>{const r=c.getBoundingClientRect();f(e.clientX-r.left,e.clientY-r.top,q)};
 c.addEventListener('pointerdown',e=>{e.preventDefault();if(pid!==null)return;pid=e.pointerId;try{c.setPointerCapture(pid)}catch(q){}at(e,G.down)});
 c.addEventListener('pointermove',e=>{if(e.pointerId===pid)at(e,G.move)});
 const up=q=>e=>{if(e.pointerId!==pid)return;pid=null;A.wake();at(e,G.up,q)};c.addEventListener('pointerup',up(false));c.addEventListener('pointercancel',up(true));c.addEventListener('lostpointercapture',e=>{if(e.pointerId===pid){pid=null;G.up(-99,-99,true)}});
 for(const n of['touchstart','touchmove','gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 const rs=()=>{G.resize()};addEventListener('resize',rs);addEventListener('orientationchange',()=>setTimeout(rs,250));if(globalThis.visualViewport)visualViewport.addEventListener('resize',rs);
 document.addEventListener('visibilitychange',()=>{hid=document.hidden;if(hid){A.sleep();S.save()}else{last=performance.now();A.wake()}});addEventListener('pagehide',()=>S.save());
 addEventListener('keydown',e=>{if(e.key==='Escape'){if(Scr.sheet&&Scr.sheet.k!=='ad')Scr.close();else if(Scr.at==='ist')G.Istoria.skip();else if(!G.School.on) Scr.open({k:'menu'})}else if(e.key==='z'||e.key==='я')Scr.undo()});
 let ft=0;const loop=t=>{requestAnimationFrame(loop);if(hid)return;const d=t-ft;ft=t;if(d>24&&d<200){if(++bad>70&&!G.slow){G.slow=true;G.resize()}}else if(bad>0)bad-=.5;try{G.frame(t)}catch(e){G.err=(G.err||0)+1;if(G.err===1&&globalThis.console)console.error(e);if(G.err===30&&Scr.at==='play'){Scr.sheet=null;P.start(P.L,P.id)}}};requestAnimationFrame(loop)};
})(globalThis.PID=globalThis.PID||{});

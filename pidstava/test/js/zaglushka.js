// Заглушка: білі плашки там, де стане справжня реклама й оплата. Нічого не вантажить, нікуди не ходить, грошей не бере.
// У застосунку замість цього файла стає spravzhnia.js з тими самими іменами. Що має робити кожне, написано в HOOKS.md.
(function(G){
'use strict';
const{V,U,Art}=G,M=G.Menu,C=G.ui,rr=Art.rr,INK=Art.INK,KEY='pidstava-proba';
let up=null,own=false,big=null;
const net=()=>!(globalThis.navigator&&navigator.onLine===false);
const keep=v=>{own=v;try{v?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch(e){}};
const end=e=>{const q=up;up=null;q.cb(e)};
// блазень для плашки: одна готова картинка, щоб не чіпати картинок поля
function hero(){const D=V.dpr,s=Math.round(150*V.u*D);if(big&&big.width===s)return big;big=Art.make(s,s);const x=big.getContext('2d'),k=s/1.62;x.translate(s/2,s*.62);x.scale(k,k);x.lineJoin='round';const px=V.c*1.06*D;Art.setPx(k);Art.blit(x,Art.hero(0));Art.face(x,0,.1,'joy',false);Art.setPx(px);return big}
const T={video:G.T.list('zaglushka.t.video'),mizh:G.T.list('zaglushka.t.mizh'),kasa:G.T.list('zaglushka.t.kasa')};
const Z=G.T.o({id:'proba',note:'',
 start(){try{own=localStorage.getItem(KEY)==='1'}catch(e){}},
 ready:()=>net(),
 show(kind,cb){up={kind,cb,t:C.now};cb('open')},
 // справжня крамниця дає ціну вже словами; тут вона вигадана, тож кома чи крапка за мовою гри
 price:()=>G.T&&G.T.lang==='en'?'$2.99':'$2,99',
 buy(cb){if(!net()){cb('fail');return}up={kind:'kasa',cb,t:C.now}},
 restore(cb){cb(!net()?'fail':own?'ok':'none')},
 owned:()=>own,
 undo(){keep(false)},
 up:()=>!!up,
 back(){if(up)end(up.kind==='kasa'?'cancel':'closed')},
 // малює плашку поверх усього. Повертає true, коли екран зайнято
 draw(x){if(!up)return false;U.begin();const u=V.u,q=up,W=V.w,H=V.h,sa=V.sa,m=9*u,land=V.land,T0=T[q.kind],ok=f=>()=>{if(up===q&&C.now-q.t>350)f()};
  x.fillStyle='#1a1233';x.fillRect(0,0,W,H);const l=(land?0:sa.l)+m,t=sa.t+m,w=W-2*m-(land?0:sa.l+sa.r),h=H-t-Math.max(sa.b,m);x.fillStyle='#fff';x.beginPath();rr(x,l,t,w,h,22*u);x.fill();
  x.strokeStyle='#cfc8df';x.lineWidth=2.5*u;x.setLineDash([9*u,8*u]);x.beginPath();rr(x,l+9*u,t+9*u,w-18*u,h-18*u,15*u);x.stroke();x.setLineDash([]);
  const cx=W/2,tw=Math.min(w-56*u,430*u),bh=50*u,B=q.kind==='mizh'?[['zend',G.T('zaglushka.zakryty'),'gold',()=>end('closed')]]:q.kind==='kasa'?[['zno',G.T('zaglushka.ne-kupuvaty'),'dark',()=>end('cancel')],['zend',G.T('zaglushka.niby-kupyty'),'gold',()=>{keep(true);end('ok')}]]:[['zno',G.T('zaglushka.zakryty-ranishe'),'dark',()=>end('closed')],['zend',G.T('zaglushka.dodyvytys'),'gold',()=>end('done')]];
  const by=t+h-30*u-bh/2,g=10*u,bw=B.length>1?(tw-g)/2:Math.min(tw,240*u);B.forEach(([id,s,kind,f],i)=>U.btn(x,id,cx+(B.length>1?(i?1:-1)*(bw+g)/2:0),by,bw,bh,{label:s,kind,fs:16,f:ok(f)}));
  // напис, пояснення й блазень стоять посередині того, що лишилось над кнопками
  const top=t+22*u,bot=by-bh/2-18*u,sh=U.wrap(x,T0[1],0,0,16,tw,{dry:1}),joke=q.kind==='kasa'?G.T('zaglushka.blazen-rakhuie-uiavni-monety'):G.T('zaglushka.poky-shcho-blazen-trymaie'),jh=U.wrap(x,joke,0,0,15,tw,{dry:1}),hh=Math.max(0,Math.min(150*u,bot-top-46*u-sh-jh-14*u)),hs=hh>58*u?hh:0,all=46*u+sh+jh+8*u+hs;let y=top+Math.max(0,(bot-top-all)/2);
  if(hs){x.drawImage(hero(),cx-hs/2,y,hs,hs);y+=hs}U.text(x,T0[0],cx,y+22*u,28,{w:900,c:INK,max:tw});y+=46*u;U.wrap(x,T0[1],cx,y,16,tw,{c:'#4b4166',w:600});y+=sh+8*u;U.wrap(x,joke,cx,y,15,tw,{c:'#8b82a6',w:600});return true}},{note:'zaglushka.z.note'});
G.Zaglushka=Z;G.Reklama.use(Z)})(globalThis.PID=globalThis.PID||{});

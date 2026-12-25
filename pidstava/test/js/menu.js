// Головне меню й одна логіка кнопок на всю гру.
// Правило: лівий верхній кут завжди виводить на крок назад (на полі це пауза), золота кнопка на екрані одна й завжди внизу на тому самому місці.
// Поруч із кутом хатинка: з будь-якого місця одним натиском у головне меню.
// Рівень > пауза > мапа > меню. З паузи одразу і в меню, і в село; пауза є на полі, над вікном друзів, над програшем, над картинками історії й у тронній залі.
// Вихід нічого не коштує й нічого не питає: поле, друг, спроби, сторінка навчання й непрочитана картинка чекають. Esc і «назад» у браузері роблять те саме, що кут: G.Menu.back(). Нових полів у збереженні нема.
(function(G){
'use strict';
const{V,E,A,U,P,S,Art,fx,clamp,lerp,Scr}=G,Sc=G.School,Is=G.Istoria,C=G.ui,TAU=Math.PI*2,INK=Art.INK,rr=Art.rr,OUT='#170d2b';
const calm=()=>!!S.d.set.calm,N=()=>G.LEVELS.length;
// off: перевіркам, які чекають одразу на рівень
const M={off:false,t:0,who:[],vf:'map',re:null,ist:false,mouse:null,hov:null};

// ---- розкладка: справжні береги вікна (V.sa у широкому вікні вже з полями), кут і місце золотої кнопки ----
let s0={t:0,r:0,b:0,l:0};
const fit=V.fit;V.fit=function(w,h,dpr,sa){s0=sa||{t:0,r:0,b:0,l:0};fit(w,h,dpr,sa);
 // стоячи лічильники кольорів стоять під кнопками кута, а не під ними сховані
 if(!V.land){V.chipY=Math.max(V.chipY,s0.t+8+44*V.u+3+V.chips*.43);return}
 // боком кут стоїть ліворуч від поля: відсуваємо поле, а коли нема куди, трохи меншаємо
 const need=s0.l+8+44*V.u+V.c*.13+8,room=V.px-8;if(V.ox>=need)return;if(need+V.fw>room){V.c=Math.floor((room-need)/9);V.fw=V.c*9;V.fh=V.c*7;V.oy=V.sa.t+Math.max(V.c*.42,(h-V.sa.t-V.sa.b-V.fh)/2+V.c*.14)}V.ox=Math.max(V.ox,need);V.ox=Math.min(V.ox,Math.max(need,room-V.fw));V.cx=V.ox+V.fw/2;V.cy=V.oy+V.fh/2};
const corner=()=>[s0.l+8+22*V.u,s0.t+8+22*V.u];
// низ золотої: під нею ще лишається місце на край аркуша, щоб рамка було видно всю
M.low=()=>V.h-Math.max(14*V.u+9,V.sa.b+8);
// side: чи стоять обабіч ще круглі кнопки
M.gold=function(side,k=1){const u=V.u,h=54*u*k,b=M.low(),w=V.land?170*u*k:Math.min(V.w-(side?150*u:40),300*u);return{w,h,x:V.land?V.w-V.sa.r-22-w/2:V.w/2,y:b-h/2}};

// ---- що відкриє «Грати»: недогране поле, далі дорога після трону, інакше перший непройдений ----
const mineF=g=>{const f=S.d.druh&&S.d.druh.g;return f&&f.l===(g.e?1000+g.l:g.l)},alive=g=>g&&(g.t.length||g.x||g.h||mineF(g));
const savedFor=id=>{const g=S.d.game;return g&&!g.e&&g.l===id&&alive(g)?g:null};
M.target=function(){const d=S.d,g=d.game,n=N();if(!d.seen.school)return{k:'school',s:G.T('menu.navchannia')};if(g&&!g.e&&g.t.length&&g.l>=1&&g.l<=n&&g.l<=d.open&&!d.done[g.l])return{k:'lvl',id:g.l,s:G.T('menu.riven',{l:g.l}),on:1};
 if(d.done[n]){const e=d.end&&d.end.n||1;return{k:'road',s:G.T('menu.doroha-pole',{e:e}),on:g&&g.e&&g.l===e&&g.t.length?1:0,g:g&&g.e&&g.l===e?g:null}}
 const id=d.cur>=1&&d.cur<=Math.min(d.open,n)&&!d.done[d.cur]?d.cur:Math.min(d.open,n);return{k:'lvl',id,s:G.T('menu.riven-2',{id:id}),on:savedFor(id)&&d.game.t.length?1:0}};
M.play=function(p){if(Scr.wipe)return;const q=M.target();if(q.k==='lvl')return M.level(q.id,p);if(q.k==='school'){Scr.go(()=>{leave();if(!S.d.seen.ist&&!step0&&S.d.open<2&&!S.d.done[1])Is.start(learnOn,{flow:1});else learnOn()},p);return}
 if(G.Road.get(S.d.end?S.d.end.n:1)&&q.g)Scr.go(()=>Scr.road(q.g),p);else Scr.road(q.g)};
M.level=(id,p)=>Scr.go(()=>Scr.play(id,savedFor(id)),p);

// ---- що лишаємо на потім, коли виходимо ----
// keep: спроби й вибраний у вікні друг. Програне поле вертається таким, яким було перед останнім дотиком
let keep=null,step0=0;
function stash(){const s=Scr.sheet,h=M.held,d=S.d;if(Is.on&&!Is.over&&Is.mode==='ch'&&!M.ist&&d.seen['ist'+Is.id]){delete d.seen['ist'+Is.id];S.save()}
 if(Scr.at!=='play')return;if(Sc.on){if(Sc.kind==='main'&&!Sc.over&&!d.seen.school)step0=Sc.i;return}if(P.over==='win'){keep=null;return}
 const q=s&&s.k==='druh'?s:h&&h.k==='druh'?h:null;keep={id:P.id,n:P.losses,sel:q?q.sel:''};
 if(P.over==='lose'&&P.log.length){d.game={l:G.endless?P.id-1000:P.id,t:P.log.slice(),h:P.helps,x:P.extra,r:1,e:G.endless?1:0};S.save()}}
{const st=P.start;P.start=function(L,id,saved){st(L,id,saved);if(keep&&keep.id===id)P.losses=Math.max(P.losses,keep.n)}}
{const w=G.won;G.won=function(){keep=null;w()}}
// навчання: з того поля, до якого дійшли
const learnOn=()=>{let j=Math.min(step0,Sc.MAIN.length-1);while(j>0&&!Sc.MAIN[j].L)j--;const told=!j&&Is.t>6900;Sc.start(()=>Scr.play(1),told);if(j>0){Sc.steps=Sc.steps.map((q,i)=>i===j?{...q,at:undefined}:q);Sc.i=j-1;Sc.cur=null;Sc.next()}};

// ---- переходи ----
// ідемо геть із поля: ланцюг, навчання чи історія далі не йдуть самі, бо вже нема де. Хід записано ще до пострілів
function leave(){stash();G.clock.clear();G.clock.rate=1;fx.clear();P.busy=P.down=false;P.slowmo=1;P.ribbon=null;P.lift=0;Scr.sheet=Scr.title=Scr.camp=Scr.job=Scr.waitRoad=null;Scr.wantHint=Scr.waitBack=false;G.Learn.cur=null;A.duck(1);
 if(Sc.on){Sc.over=true;Sc.on=false;Sc.cur=Sc.alt=null}if(Is.on){Is.over=true;Is.on=false;Art.setPx(V.c*1.06*V.dpr)}M.re=M.held=null;M.ist=false}
const mid=()=>({x:V.w/2,y:V.h/2});
function enter(){leave();Scr.at='menu';M.t=0;const seen=new Set(),B=S.d.band.slice().reverse(),nm=Object.values(P.NAMED);M.who=B.filter(q=>nm.includes(q.p)).concat(B).filter(q=>!seen.has(q.p)&&seen.add(q.p)).slice(0,24).map(q=>({p:q.p,c:q.c}))}
M.menu=p=>Scr.go(enter,p||mid());
M.map=p=>Scr.go(()=>{leave();Scr.at='map';Scr.scroll=null;Scr.vel=0},p||mid());Scr.toMap=()=>M.map();
M.story=()=>{Is.all(enter);const st=Scr.wipe;if(st)M.ist=true};
// у село можна звідусіль: спершу складаємо все, що було на екрані
if(G.Selo){const o=G.Selo.open;G.Selo.open=p=>{if(Scr.wipe)return;M.vf=Scr.at==='menu'?'menu':'map';const go=Scr.go;Scr.go=(f,q)=>go(()=>{leave();f()},q);try{o(p||mid())}finally{Scr.go=go}}}
// поки поле дороги ще рахується, а гравець уже відкрив щось інше, дорога не вискакує сама
{const o=Scr.open;Scr.open=q=>{if(q.k==='menu')Scr.toast=null;if(Scr.at!=='play')Scr.waitRoad=null;if(q.k==='druh'&&!q.nw&&keep&&keep.id===P.id&&keep.sel)q.sel=keep.sel;o(q)}}
// тронна зала завмирає під паузою, як і все інше
{const st=G.Final.step;G.Final.step=dt=>{if(!Scr.sheet)st(dt)}}
// вхід у гру: хто вже вчився, той починає з меню
M.boot=open=>{if(M.off)open();else enter()};

// перегляд із «Як грати»: після нього вертаємось у ту саму сторінку довідки, а під нею те саме поле
const last=Sc.MAIN[Sc.MAIN.length-1];
Sc.back=function(){const at=Scr.at,h=Scr.sheet||{},pg=h.pg,from=h.from,id=P.id,en=G.endless,d=S.d;last.go=G.T('menu.hotovo');
 const then=()=>{last.go=G.T('menu.hraty');M.re=null;const g=d.game;if(at==='menu')enter();else if(at!=='play'){leave();Scr.at='map';Scr.scroll=null}
  else{const q=g&&(en?g.e&&g.l===id-1000:!g.e&&g.l===id)?g:{l:en?id-1000:id,t:[],h:0,x:0,r:0,e:en?1:0},t=d.set,sv=[t.snd,t.vib];t.snd=t.vib=0;if(en)Scr.road(q);else Scr.play(id,alive(q)?q:null);for(let i=0;i<80&&P.busy;i++)G.clock.step(33);[t.snd,t.vib]=sv;fx.clear()}
  Scr.open({k:'help',from,pg})};M.re=then;return then};
const replay=()=>Sc.on&&!!M.re&&Sc.then===M.re;M.replay=replay;
{const st=Sc.start;Sc.start=function(then,told){if(then!==M.re)last.go=G.T('menu.hraty');st(then,told)}}

// ---- один крок назад. Повертає false лише там, де виходити вже нікуди: на самому меню ----
M.root=()=>Scr.at==='menu'&&!Scr.sheet;
M.back=function(){const s=Scr.sheet,at=Scr.at;if(M.root())return false;if(Scr.wipe)return true;
 if(s){if(s.k==='set')return over(s);if(s.k==='wipe'){Scr.open({k:'set',from:s.from});return true}
  if(s.k==='help')return over(s);if(s.k==='ad'){Scr.sheet=s.back||null;return true}if(s.k==='lose'){M.held=s;Scr.open({k:'menu'});return true}if(s.k==='druh'){M.held=s;Scr.open({k:'menu'});Scr.picked=0;return true}
  if(s.k==='menu'){M.resume();return true}Scr.close();return true}
 if(at==='play'){if(replay())Sc.finish();else Scr.open({k:'menu'});return true}
 if(at==='camp'){if(Scr.camp&&Scr.camp.visit&&M.vf==='menu')M.menu();else M.map();return true}
 if(at==='map'){M.menu();return true}
 if(at==='ist'){if(M.ist)M.menu();else if(!Is.over)Scr.open({k:'menu'});return true}
 if(at==='final'){Scr.open({k:'menu'});return true}
 M.menu();return true};
// аркуш, відкритий з паузи, вертає в паузу, а відкритий з меню просто закривається
const over=s=>{if(s.from==='menu')Scr.open({k:'menu'});else Scr.close();return true};
// «Далі» в паузі: програш, якого ще не закрили, стоїть там, де стояв
M.resume=function(){const h=M.held;Scr.close();M.held=null;if(h&&h.k==='druh'){if(Scr.at==='play'&&!Sc.on&&!P.over){Scr.sheet=h;h.v=1;Scr.title=null}}else if(P.over==='lose'&&!Sc.on&&h&&Scr.at==='play'){Scr.sheet=h;h.v=1}};

// ---- значки, яких бракувало. Один значок усюди каже одне: стрілка ліворуч «Назад», закручена «Поверни хід», хатинка з прапорцем «Головне меню» ----
const icon=U.icon;U.icon=function(x,n,a,b,r,c='#fff'){if(!['left','home','gear','book'].includes(n))return icon(x,n,a,b,r,c);x.save();x.translate(a,b);x.scale(r,r);x.strokeStyle=x.fillStyle=c;x.lineCap=x.lineJoin='round';x.beginPath();
 if(n==='left'){x.lineWidth=.36;x.moveTo(.75,0);x.lineTo(-.6,0);x.moveTo(-.08,-.6);x.lineTo(-.7,0);x.lineTo(-.08,.6);x.stroke()}
 else if(n==='home'){x.lineWidth=.24;x.moveTo(-.95,-.02);x.lineTo(0,-.85);x.lineTo(.95,-.02);x.stroke();x.beginPath();x.moveTo(-.62,.05);x.lineTo(0,-.48);x.lineTo(.62,.05);x.lineTo(.62,.82);x.lineTo(.2,.82);x.lineTo(.2,.32);x.lineTo(-.2,.32);x.lineTo(-.2,.82);x.lineTo(-.62,.82);x.closePath();x.fill()}
 else if(n==='gear'){for(let i=0;i<16;i++){const a0=(i-.5)*TAU/16+TAU/32,q=i%2?.66:.95;for(const e of[-.13,.13])x.lineTo(Math.cos(a0+e)*q,Math.sin(a0+e)*q)}x.closePath();x.moveTo(.32,0);x.arc(0,0,.32,0,TAU,true);x.fill('evenodd')}
 else{x.lineWidth=.2;x.moveTo(0,-.5);x.quadraticCurveTo(-.45,-.85,-.95,-.65);x.lineTo(-.95,.55);x.quadraticCurveTo(-.45,.4,0,.72);x.quadraticCurveTo(.45,.4,.95,.55);x.lineTo(.95,-.65);x.quadraticCurveTo(.45,-.85,0,-.5);x.lineTo(0,.72);x.stroke()}
 x.restore()};
// боком аркуш стоїть там, де кнопки поля: поки він відкритий, вони з-під нього не визирають
const OURS=['menu','set','wipe','skip','ad','kod','kodc','kodv','kodp','kodd'];
// миша над кнопкою: кнопка світлішає. На дотик цього нема й не треба, усе видно й так
const btn=U.btn;U.btn=function(x,id,cx,cy,w,h,o={}){if(V.land&&Scr.at==='play'&&Scr.sheet&&OURS.includes(Scr.sheet.k)&&['hint','undo','trick'].includes(id))return;btn(x,id,cx,cy,w,h,o);if(M.hov!==id||o.dis)return;const k=U.k(id),lip=o.flat?2:4*V.u,s=1-k*.05,r=o.r===undefined?Math.min(h/2,18*V.u):o.r;x.save();x.translate(cx,cy+clamp(k,0,1)*lip*.9);x.scale(s,s);x.fillStyle='rgba(255,255,255,.16)';x.beginPath();rr(x,-w/2,-h/2,w,h,r);x.fill();x.restore()};

// ---- спільні кнопки ----
// значок над написом
function tile(x,id,cx,cy,w,h,ic,s,f,o={}){const u=V.u,k=U.k(id),dn=clamp(k,0,1)*3.6*u;U.btn(x,id,cx,cy,w,h,{kind:o.off?'ghost':o.kind||'dark',icon:'none',r:16*u,f});x.save();x.translate(cx,cy+dn);x.scale(1-k*.05,1-k*.05);const row=o.row;
 const ir=(row?.2:.17)*h,c=o.off?'#8d80b8':o.lit?'#ffe07a':'#fff';x.font=G.font(row?(o.fs||16)*u:12.5*u,800);const tw=Math.min(x.measureText(s).width,w-(row?ir*2+24*u:8*u)),ix=row?-(tw+ir*2+9*u)/2+ir:0,iy=row?0:-h*.15;
 if(ic==='hut'&&G.SeloArt){x.save();x.translate(ix,iy+ir*1.25);const q=ir*2.5;x.scale(q,q);x.lineJoin='round';G.SeloArt.hut(x,0,1);x.restore()}else U.icon(x,ic==='hut'?'home':ic,ix,iy,ir*1.08,c);
 if(o.off){x.strokeStyle='#ff6b8f';x.lineWidth=2.6*u;x.lineCap='round';x.beginPath();x.moveTo(ix-ir*1.1,iy+ir*1.1);x.lineTo(ix+ir*1.1,iy-ir*1.1);x.stroke()}
 U.text(x,s,row?ix+ir+9*u:0,row?1:h*.29,row?o.fs||16:12.5,{al:row?'left':'center',w:800,c:o.off?'#a99ad6':'#fff',max:row?w-ir*2-24*u:w-8*u});x.restore()}
const flip=k=>{const t=S.d.set;t[k]=t[k]?0:1;S.save();if(k==='calm'&&t.calm)fx.clear();A.vib(12)};
// кут. На полі пауза, деінде «Назад»; де є місце, ще й словом
M.kind=()=>{const s=Scr.sheet,at=Scr.at;if(M.root()||at==='ist'&&Is.over&&!s)return'';return(at==='play'&&!(replay()&&!s)||at==='final'||at==='ist'&&!M.ist)&&(!s||s.k==='lose'||s.k==='druh')?'pause':'back'};
// хатинка праворуч від кута, а боком, де до поля тісно, під ним. Над аркушем її нема: на паузі «Головне меню» є словами
const wideB=()=>V.land&&V.h>=560&&Scr.at!=='play'&&M.kind()==='back',hut=()=>{const s=Scr.sheet;return!!M.kind()&&(!s||s.k==='lose'||s.k==='druh'||Scr.at!=='menu'&&/^(set|wipe|kod)/.test(s.k))},
 under=()=>V.land&&Scr.at==='play'&&corner()[0]+(21+50)*V.u+V.c*.13+8>V.ox;
// правий край кнопок у куті разом із проміжком: далі вправо вільно
M.edge=()=>corner()[0]+(21+8+(wideB()?76:0)+(hut()&&!under()?50:0))*V.u;
M.corner=function(x){const k=G.Chomu&&G.Chomu.re?'':M.kind(),u=V.u;if(k){const[a,b]=corner(),w=42*u;if(hut()){const d=under();U.btn(x,'dim',d?a:M.edge()-29*u,d?b+50*u:b,w,w,{icon:'home',is:w*.25,kind:'ghost',flat:1,r:w/2,f:()=>M.menu()})}if(k==='pause')U.btn(x,'pause',a,b,w,w,{icon:'pause',kind:'ghost',flat:1,r:w/2,f:M.back});
  else{const wide=wideB(),ww=wide?118*u:w;U.btn(x,'back',a-w/2+ww/2,b,ww,w,{icon:'left',is:w*.25,label:wide?G.T('menu.nazad'):undefined,fs:15.5,kind:'ghost',flat:1,r:w/2,f:M.back})}}
 cursor()};

// смужка історії починається праворуч від кута
M.pad=X=>Math.max(0,M.edge()+2-X);

// ---- мапа: угорі лише кут і назва, унизу золота й обабіч неї село та недозабрані люди ----
M.mapHud=function(x){const u=V.u,wt=Scr.kit.waits(),q=M.gold(1),s=50*u,d=q.w/2+s/2+11*u,R=V.land?-d-s-11*u:d,H=V.h;
 if(wt){const nm=wt.u.find(z=>z.name).name,bx=q.x-d-(V.land?s+11*u:0),k=U.k('mback')*3*u;U.btn(x,'mback',bx,q.y,s,s,{icon:'none',kind:'pink',r:s/2,f:()=>{A.step();G.Mapa.to(Math.max(1,wt.id-(V.land?1:3)))}});x.save();x.translate(bx,q.y+3*u+k);x.scale(s*.86,s*.86);Art.blit(x,Art.face1(P.NAMED[nm],P.homeOf(nm),'sad'));x.restore();x.fillStyle='#ff4f93';x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.arc(bx+s*.36,q.y-s*.36+k,10*u,0,TAU);x.fill();x.stroke();U.icon(x,wt.later==='sv'?'whistle':'trade',bx+s*.36,q.y-s*.36+k,5.4*u)}
 if(G.Selo)G.Selo.mapBtn(x,V.land?q.x-d:q.x+d,q.y,s);const t=M.target();
 U.btn(x,'mplay',q.x,q.y,q.w,q.h,{label:Scr.waitRoad?G.T('menu.shukaiu-pole'):t.k==='school'?G.T('menu.hraty'):t.s,icon:'play',kind:'gold',f:()=>M.play({x:V.w/2,y:H*.6})})};
// ---- село: одна золота, а коли є по кого вернутись, ліворуч від неї рожева ----
M.campHud=function(x,puls,wt){const u=V.u,cs=Scr.camp,q=M.gold(0),p={x:V.w/2,y:V.h*.63};if(cs.visit){const t=M.target();U.btn(x,'next',q.x,q.y,q.w,q.h,{label:Scr.waitRoad?G.T('menu.shukaiu-pole'):t.k==='school'?G.T('menu.hraty'):t.s,icon:'play',kind:'gold',f:()=>M.play(p)});return}
 const lab=Scr.waitRoad?G.T('menu.shukaiu-pole'):cs.id===N()?G.T('menu.do-tronu'):G.T('menu.dali');if(!wt){U.btn(x,'next',q.x,q.y,q.w,q.h,{label:lab,icon:'play',kind:'gold',pulse:puls,f:Scr.next});return}
 const nm=wt.u.find(z=>z.name).name,fw=Math.min(V.w-28,380*u),w=V.land?q.w:(fw-10)/2,g=V.land?q.x:V.w/2+w/2+5;U.btn(x,'cback',V.land?V.sa.l+22+w/2:g-w-10,q.y,w,q.h,{fs:15.5,label:G.T('zabraty',{v:G.T.im(nm)}),icon:wt.later==='sv'?'whistle':'trade',kind:'pink',f:()=>{if(!Scr.wipe)M.level(wt.id,p)}});
 U.btn(x,'next',g,q.y,w,q.h,{label:lab,icon:'play',kind:'gold',f:Scr.next})};

// ---- аркуші: пауза, налаштування, «Стерти все». Стоять унизу (боком праворуч), золота там, де й усюди ----
// у широкому вікні поруч із полем досить місця: аркуш стає збоку, під лічильниками, і поля не затуляє. Коли бракує трохи, він трохи меншає
let side=null;
const say=(x,s)=>{const o={c:'#e6dcff',mid:1},u=V.u;return{h:side&&side.w<300?72*u:46*u,f:(cx,cy,w)=>U.wrap(x,s,cx,cy,15.5,w-10*u,o)}};
function box(x,s,rows,title){const u=V.u,w=side?side.w:V.land?Math.min(330*u,V.w*.5):Math.min(V.w-16,400*u),pad=14*u,gap=8*u,h=pad*2+(title?30*u:0)+rows.reduce((a,r)=>a+r.h+gap,0)-gap+4*u,v=calm()?Math.min(1,s.v):s.v,cx=side?side.x:V.land?V.w-V.sa.r-Math.max(22,pad+9)+pad-w/2:V.w/2,b=(side?side.b:M.low())+pad,y=b-h+(1-v)*60,c=x;
 c.fillStyle='rgba(14,8,30,'+(.62*clamp(v,0,1)).toFixed(2)+')';c.fillRect(0,0,V.w,V.h);U.hit('veil',0,0,V.w,V.h,M.back,{quiet:1,exact:1});c.save();c.globalAlpha=clamp(v*1.6,0,1);U.panel(c,cx-w/2,y,w,h,22*u);U.hit('pan',cx-w/2,y,w,h,()=>{},{quiet:1,exact:1});
 if(title)U.text(c,title,cx,y+pad+9*u,20,{w:800,c:'#ffe07a',max:w-30*u});let t=y+pad+(title?30*u:0);for(const r of rows){r.f(cx,t+r.h/2,w-2*pad,r.h);t+=r.h+gap}c.restore();M.pan=[cx-w/2,y,w,h]}
const row=(x,id,s,ic,f,kind='dark',h=44)=>({h:h*V.u,f:(cx,cy,w,hh)=>U.btn(x,id,cx,cy,w,hh,{label:s,icon:ic,kind,fs:16.5,f})});
// двоє дверей поруч. Хатинка села та сама, що на меню й мапі
const pair=(x,...L)=>({h:44*V.u,f:(cx,cy,w,h)=>{const g=8*V.u,q=(w-g)/2;L.forEach(([id,l,ic,f],i)=>tile(x,id,cx+(i?1:-1)*(q+g)/2,cy,q,h,ic,l,f,{row:1,fs:q<130*V.u?14.5:16}))}});
const grid=(x,L,h=56)=>({h:h*V.u,f:(cx,cy,w,hh)=>{const g=8*V.u,tw=(w-(L.length-1)*g)/L.length;L.forEach(([id,ic,s,f,o],i)=>tile(x,id,cx-w/2+tw/2+i*(tw+g),cy,tw,hh,ic,s,f,o))}});
const tg=(k,s)=>['t'+k,k,s,()=>flip(k),{off:!S.d.set[k],lit:1}];
M.side=function(f){const u=V.u,free=V.w-s0.r-10-V.px,k=clamp(free/330,Math.min(u,1.08),Math.min(u,1.25));if(!V.land||Scr.at!=='play'||free<240)return f();const w=Math.min(330*k,free);side={x:Math.max(V.px+w/2,V.px+V.pw/2),b:M.low(),w};V.u=k;try{return f()}finally{V.u=u;side=null}};
M.sheet=x=>M.side(()=>sheet(x));
M.kit={side:M.side,box,row,grid,pair,enter,geo,width:()=>(side?side.w:V.land?Math.min(330*V.u,V.w*.5):Math.min(V.w-16,400*V.u))-28*V.u,beside:()=>!!side,top:()=>s0.t+8,left:()=>M.edge(),at:(x,w,f)=>{const o=side;side={x,b:M.low(),w};try{return f()}finally{side=o}}};
function sheet(x){const s=Scr.sheet;if(!s)return false;const u=V.u;
 if(s.k==='menu'){const show=Scr.at!=='play',sch=Sc.on||show,R=[],T=[];if(!sch)T.push(['mhelp',G.T('menu.iak-hraty'),'ask',()=>Scr.open({k:'help',from:'menu'})]);T.push(['mset',G.T('menu.nalashtuvannia'),'gear',()=>Scr.open({k:'set',from:'menu'})]);if(T.length>1&&!(side&&side.w<300))R.push(pair(x,...T));else for(const t of T)R.push(row(x,...t));
  // на телефоні боком аркушеві тісно вгорі, тож «Спочатку» й «Пропустити» стають поруч
  const again=()=>{M.held=null;Scr.restart()},sk=!sch&&P.losses>=4&&(G.endless||!S.d.done[P.id]),skip=()=>{M.held=null;Scr.skip()};
  if(sk&&V.land&&V.h<480)R.push(pair(x,['m1',G.T('menu.spochatku'),'again',again],['mskip',G.T('menu.propustyty'),'next',skip]));
  else{if(!sch)R.push(row(x,'m1',G.T('menu.spochatku'),'again',again));if(sk)R.push(row(x,'mskip',G.T('menu.propustyty-riven'),'next',skip))}
  if(S.d.seen.school)R.push(pair(x,['mselo',G.Selo?G.Selo.name():G.T('menu.selo'),'hut',()=>G.Selo.open()],['m2',G.T('menu.mapa'),'map',()=>M.map()]));R.push(row(x,'mhome',G.T('menu.holovne-meniu'),'home',()=>M.menu()));R.push(row(x,'m0',G.T('menu.dali'),'play',M.resume,'gold',54));
  box(x,s,R,show?(Scr.at==='final'?G.T('menu.tronna-zala'):G.T('menu.istoriia')):sch?G.T('menu.navchannia'):G.endless?G.T('menu.pole',{a:P.id-1000}):G.T('menu.riven-2',{id:P.id}));return true}
 if(s.k==='set'){box(x,s,[grid(x,[tg('snd',G.T('menu.zvuk')),tg('mus',G.T('menu.muzyka'))],62),grid(x,[tg('vib',G.T('menu.vibratsiia')),tg('calm',G.T('menu.menshe-rukhu'))],62),grid(x,[['tpoj','ask',G.T('menu.poiasniuvaty-postrily'),G.Chomu.flip,{off:S.d.set.poj===0,lit:1,row:1}]],46),...G.Reklama.rows(x,s),...((mk,ml)=>ml&&mk&&V.land&&V.h<480?[pair(x,ml,mk)]:[ml,mk].filter(Boolean).map(q=>row(x,...q)))(s.from==='menu'?null:['mkod',G.T('menu.perenesty-hru'),'phones',()=>Scr.open({k:'kod',from:s.from})],G.T.langs().length>1?['mmova',G.T('mova.mova'),'hlobus',()=>{G.T.next();A.vib(12)}]:null),{h:34*u,f:(cx,cy)=>{const l=G.T('menu.sterty-vse'),f=14*u;x.font=G.font(f,700);const w=x.measureText(l).width;U.text(x,l,cx,cy+6*u,14,{c:'#a99ad6'});U.hit('kwipe',cx-w/2-10,cy-10*u,w+20,30*u,()=>Scr.open({k:'wipe',from:s.from}))}}],G.T('menu.nalashtuvannia'));return true}
 if(s.k==='wipe'){box(x,s,[say(x,G.T('menu.rivni-liudy-i-use')),row(x,'w2',G.T('menu.sterty'),undefined,()=>{if(Scr.sheet!==s||s.v<.9)return;S.wipe();Scr.go(()=>{leave();G.Poch.first()},mid())}),row(x,'w1',G.T('menu.lyshyty-vse-iak-ie'),undefined,M.back,'gold',54)],G.T('menu.sterty-ves-shliakh'));return true}
 if(s.k==='skip'){box(x,s,[say(x,G.T('menu.bez-noho-pravyla-neochevydni')),row(x,'kПропустити',G.T('menu.propustyty'),'next',()=>{Scr.close();Sc.finish()}),row(x,'s1',G.T('menu.vchytys-dali'),'play',M.back,'gold',54)],G.T('menu.propustyty-navchannia'));return true}
 if(s.k==='ad')return G.Reklama.sheet(x,s);
 return false}

// частини аркуша для reklama.js
M.rk={box,row,sa:()=>s0,width:()=>(side?side.w:V.land?Math.min(330*V.u,V.w*.5):Math.min(V.w-16,400*V.u))-28*V.u};

// ---- саме меню ----
// небо й обрій того розділу, до якого вже дійшли, село на пагорбі, ліс обабіч. Малюється раз на розмір
let bg=null,key='';
const id0=()=>clamp(S.d.open,1,N());
function geo(){const W=V.w,H=V.h,u=V.u,land=V.land,q=M.gold(0),th=land?54*u:114*u,tb=land?q.y+q.h/2:q.y-q.h/2-12*u,top=land?H*.2:s0.t+H*.235,bot=tb-th-(land?10:16)*u,s=land?clamp((bot-top)/2.75,34,132):clamp(Math.min(W/5.1,(bot-top)/3.5),44,128);return{W,H,u,land,th,tb,top,bot,s,cx:W/2,hz:lerp(top,bot,land?.3:.27),y:bot-s*.52}}
const shown=()=>{const n=G.Selo?G.Selo.count():0;return G.Selo&&G.SeloArt?G.Selo.buds().filter(b=>b.need<=n&&!(G.SeloArt.B[b.id]||{}).sky):[]};
function back(g){const B=shown(),k=[g.W,g.H,V.dpr,id0(),B.length,g.s,Math.min(M.who.length,spots(g).length)].join();if(k===key&&bg)return bg;key=k;const D=V.dpr,F=G.Field,L=F.look(id0()),{W,H,s,hz,land}=g;bg=Art.make(Math.ceil(W*D),Math.ceil(H*D));const x=bg.getContext('2d');x.scale(D,D);x.lineJoin='round';const r=G.rng(17);
 let q=x.createLinearGradient(0,0,0,hz+20);L.sky.forEach((c,i)=>q.addColorStop(i/2,c));x.fillStyle=q;x.fillRect(0,0,W,hz+40);x.fillStyle='#fff6d8';for(let i=0;i<Math.min(110,W/9);i++){x.globalAlpha=.15+r()*.5;const z=1+r()*1.1;x.fillRect(r()*W,r()*hz*.75,z,z)}x.globalAlpha=1;
 const cs=clamp(s*.42,20,52);F.castle(x,W*(land?.73:.8),hz-s*.18,cs,L);
 L.hill.forEach((c,i)=>{x.fillStyle=c;const y=hz-s*(.2-i*.17),st=Math.max(5,Math.round(W/170));x.beginPath();x.moveTo(-9,H);x.lineTo(-9,y);for(let a=0;a<st;a++)x.quadraticCurveTo(W*(a+.5)/st,y-s*(.14+((a*7+i*3)%4)*.07),W*(a+1)/st,y-((a+i)%2)*s*.06);x.lineTo(W+9,H);x.fill()});
 q=x.createLinearGradient(0,hz,0,H);q.addColorStop(0,L.ground);q.addColorStop(1,L.rim);x.fillStyle=q;x.beginPath();x.moveTo(-9,H);x.lineTo(-9,hz+s*.2);x.quadraticCurveTo(W*.5,hz+s*.02,W+9,hz+s*.2);x.lineTo(W+9,H);x.fill();
 for(let i=0;i<W*H/9000;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.09)';x.beginPath();x.ellipse(r()*W,hz+s*.35+r()*(H-hz),6+r()*22,2+r()*5,0,0,TAU);x.fill()}
 // дорога до замку
 x.fillStyle='rgba(222,190,130,.34)';x.beginPath();x.moveTo(W/2-s*1.5,H);x.bezierCurveTo(W/2-s*1.2,g.y,W/2+s*.1,hz+s*.9,W/2+s*.35,hz+s*.14);x.lineTo(W/2+s*.62,hz+s*.14);x.bezierCurveTo(W/2+s*.75,hz+s*.9,W/2+s*1.1,g.y,W/2+s*1.5,H);x.fill();
 // село: що далі, то менше; найновіші будівлі ближче до середини
 const A0=G.SeloArt,bk=s*(land?.6:.5),half=land?Math.min(W*.4,s*6.2):W*.5-bk*.8,mx=land?Math.min(8,Math.max(2,Math.floor(half*2/(bk*2.7)))):4,show=B.slice(-mx).reverse(),n=show.length;
 const list=[];show.forEach((b,i)=>{const sd=i%2?1:-1,c=(i>>1),sp=Math.max(1,Math.ceil(mx/2));list.push({x:W/2+sd*(half*(land?.27:.42)+c*(half*(land?.73:.58)/Math.max(1,sp-1||1))),y:hz+s*(.42+(c%2)*.12),b})});
 const tr=[];const cnt=land?Math.round(W/(s*1.5)):7;for(let i=0;i<cnt*2;i++){const a=(i+.5+r()*.5-.25)/(cnt*2)*W,y=hz+s*(.16+r()*.16);if(list.some(z=>Math.abs(z.x-a)<bk*1.25)||Math.abs(a-W/2-s*.4)<s*.55)continue;tr.push([a,y,s*(.55+r()*.25),i])}
 const sn=land?clamp(Math.round((W/2-s*4.2)/s*1.3),2,6):3;for(const sd of[0,1])for(let i=0;i<sn;i++){const y=lerp(hz+s*(land?.75:.6),H,(i+.4)/sn),d=(land?-.1+r()*clamp((W/2-s*4.6)/s,.35,3):.1+r()*.2)*s;tr.push([sd?W-d:d,y,s*(.9+i*.12),i*3+sd])}
 // ліс не лізе ні сам на себе, ні на людей: спершу лишаємо найближчі дерева й ліхтарі, далі ті, яким є місце. Кому тісно, той відступає до краю
 const taken=spots(g).slice(0,M.who.length).map(([a,b,k])=>[a-s*k*.4,b-s*k*.5,a+s*k*.4,b+s*k*.36]).concat(foes(g).map(([a,b])=>[a-s*.24,b-s*.34,a+s*.24,b+s*.18]),list.map(z=>[z.x-bk*.95,z.y-bk*1.2,z.x+bk*.95,z.y])),wd=L.deco==='lamp'?[-.12,.42]:[-.36,.36];
 const wood=tr.sort((a,b)=>b[1]-a[1]).filter(t=>{const[,b,k]=t,d=t[0]<W/2?-1:1;for(let a=t[0];a>-.2*k&&a<W+.2*k;a+=d*k*.2){const q=[a+wd[0]*k,b-1.12*k,a+wd[1]*k,b];if(!taken.some(z=>q[0]<z[2]&&q[2]>z[0]&&q[1]<z[3]&&q[3]>z[1])){t[0]=a;return taken.push(q)}}});
 wood.map(t=>({y:t[1],f:()=>F.tree(x,L.deco,t[0],t[1],t[2],t[3])})).concat(list.map(z=>({y:z.y,f:()=>{x.save();x.translate(z.x,z.y);x.scale(bk,bk);x.fillStyle='rgba(15,10,30,.25)';x.beginPath();x.ellipse(0,.02,(A0.B[z.b.id]||A0.B.any).w*1.02,.16,0,0,TAU);x.fill();const a=A0.B[z.b.id]||A0.B.any;a.f(x);if(a.over)a.over(x,400,0);x.restore()}}))).sort((a,b)=>a.y-b.y).forEach(o=>o.f());
 q=x.createRadialGradient(W/2,g.y,s*.3,W/2,g.y,s*(land?5:3.4));q.addColorStop(0,'rgba(255,196,96,.34)');q.addColorStop(1,'rgba(255,170,80,0)');x.fillStyle=q;x.fillRect(0,hz,W,H-hz);
 q=x.createLinearGradient(0,g.bot-20,0,H);q.addColorStop(0,'rgba(18,12,40,0)');q.addColorStop(.45,'rgba(18,12,40,.5)');q.addColorStop(1,'rgba(18,12,40,.72)');x.fillStyle=q;x.fillRect(0,g.bot-20,W,H-g.bot+20);return bg}
// картинки людей на меню більші, ніж на полі: M.px каже, що різкість треба вернути
// гурт: блазень попереду, свої двома рядами обабіч. Задній ряд стоїть між передніми й починається за крисами ковпака, щоб було видно всі обличчя
function spots(g){const{s,cx,y,land,W}=g,out=[],half=(land?Math.min(W*.36,s*4.6):W/2-s*.45),st=s*(land?.98:.86),c0=Math.max(1,Math.floor((half-s*.98)/st)+1),s1=s*(land?.98:.7),b1=s*(land?1.47:1.4),c1=Math.max(1,Math.floor((half-b1+1)/s1)+1);
 for(let c=0;c<c0;c++)for(const d of[-1,1])out.push([cx+d*(s*.98+c*st),y-s*(.06+(c%2)*.07),1]);for(let c=0;c<c1;c++)for(const d of[-1,1])out.push([cx+d*(b1+c*s1),y-s*(.72-(c%2)*.05),.92]);return out}
// лицарі з-за пагорба
function foes({W,H,land,s,cx,hz}){const n=land?H<480?0:Math.min(4,Math.floor(W/(s*4.4))+1):2,o=[];for(let i=0;i<n*2;i++){const d=i%2?1:-1,c=i>>1;o.push([cx+d*(land?s*2.3+Math.min(W*.44-s*2.3,s*4.4)*(c+.35)/n:W*(.2+.2*c)),hz+s*(land?.62:.72)+(c%2)*s*.13])}return o}
const hops={};const jump=k=>{const t=C.now-(hops[k]||-1e4);return t<420&&!calm()?Math.sin(t/420*Math.PI)*.3:0};
function doll(x,a,b,k,img,h=0){x.save();x.translate(a,b);x.save();x.translate(0,.34*k);x.scale(k,k);Art.blit(x,Art.shadow());x.restore();x.translate(0,-h*k);x.scale(k,k);img();x.restore()}
M.draw=function(x){const g=geo(),{W,H,u,land,s,cx,y}=g,T=C.now,cc=calm(),b=back(g);Art.setPx(M.px=Math.min(s*1.42*V.dpr,210));x.drawImage(b,0,0,b.width/V.dpr,b.height/V.dpr);G.Field.air(x,id0(),T,cc);
 // лицарі з-за пагорба ціляться в блазня, як завжди
 const kn=foes(g);for(let i=0;i<kn.length;i++){const d=i%2?1:-1,k=s*.56,[a,v]=kn[i],q=(i*2+(d>0?1:0))%5,an=Math.atan2(y-s*.3-v,cx-a);x.save();x.translate(a,v);x.scale(k,k);x.save();x.translate(0,.34);Art.blit(x,Art.shadow());x.restore();Art.blit(x,Art.unit('',q));Art.eyes(x,'',Math.cos(an),Math.sin(an),'',!cc&&(T+i*700)%3900<120);x.translate(0,.11);Art.bow(x,an,cc?.4:.35+Math.sin(T*.0016+i)*.25,q);x.restore()}
 // свої
 const P0=spots(g),L=M.who.slice(0,P0.length).map((w,i)=>({w,i,p:P0[i]}));L.sort((a,b)=>a.p[1]-b.p[1]||a.p[0]-b.p[0]);const turn=Math.floor(T/2300)%Math.max(1,L.length);
 for(const o of L){const[a,v,k0]=o.p,k=s*k0,e=E.out(clamp((M.t-60-o.i*35)/320,0,1)),up=o.i===turn&&!cc&&T%2300<760,bl=(T+o.i*733)%4300<130,h=jump('p'+o.i)+(up?Math.abs(Math.sin((T%2300)/380*Math.PI))*.14:cc?0:Math.sin(T*.003+o.i*1.7)*.012),j=h>.05;x.globalAlpha=e;doll(x,a,v,k,()=>Art.blit(x,Art.buddy(o.w.p,o.w.c,j?'joy':bl?'shut':'ok',j?1:0)),h);x.globalAlpha=1;U.hit('wp'+o.i,a-k*.4,v-k*.55,k*.8,k*.95,()=>{hops['p'+o.i]=T;A.join(o.i%5)},{quiet:1,exact:1})}
 // блазень
 {const k=s*1.42,h=jump('j')+(cc?0:Math.abs(Math.sin(T*.0021))*.03);doll(x,cx,y-s*.02,k,()=>{Art.blit(x,Art.hero(cc?0:Math.round(Math.sin(T*.003)*2)));Art.face(x,Math.sin(T*.0007)*.8,.1,'joy',T%3100<110)},h);U.hit('wj',cx-k*.36,y-k*.6,k*.72,k*.95,()=>{hops.j=T;A.poof()},{quiet:1,exact:1})}
 fx.draw(x);
 // назва
 {const ty=land?s0.t+Math.max(34*u,H*.085):s0.t+H*.135+8*u,f=land?46:58;x.save();x.translate(cx,ty);x.rotate(-.025);U.text(x,G.T.title,0,4*u,f,{w:900,c:INK,st:INK,sw:.24,max:W-40*u});U.text(x,G.T.title,0,0,f,{w:900,c:'#ffd23e',st:INK,sw:.24,max:W-40*u});x.restore()}
 // звук, музика й решта живуть у «Налаштуваннях», окремі двері внизу
 // унизу: чотири двері й золота «Грати»
 const q=M.gold(0,land?1.12:1.1),t=M.target(),D=[['nselo','hut',G.Selo?G.Selo.name():G.T('menu.selo'),()=>G.Selo.open({x:cx,y:g.y})],['nmap','map',G.T('menu.mapa'),()=>M.map()],['nhelp','ask',G.T('menu.iak-hraty'),()=>Scr.open({k:'help',from:'main'})],['nist','book',G.T('menu.istoriia'),()=>M.story()],['mset','gear',G.T('menu.nalashtuvannia'),()=>Scr.open({k:'set',from:'main'})]].filter(z=>z[0]!=='nselo'||G.Selo),gp=(land?9:8)*u;
 if(land){const r=q.x-q.w/2-14*u,l=Math.max(V.sa.l+22,r-D.length*175*u),q1=(r-l-(D.length-1)*gp)/(D.length+.5);let a=l;D.forEach(d=>{const w=d[0]==='mset'?q1*1.5:q1;tile(x,d[0],a+w/2,q.y,w,q.h,d[1],d[2],d[3],{row:q1>=108*u});a+=w+gp})}
 else{const full=Math.min(W-28,430*u),n=D.length-1,w=(full-(n-1)*gp)/n,h2=44*u,y2=q.y-q.h/2-12*u-h2/2,h1=g.th-h2-gp,ty=y2-h2/2-gp-h1/2;D.forEach((d,i)=>i<n?tile(x,d[0],cx-full/2+w/2+i*(w+gp),ty,w,h1,d[1],d[2],d[3]):tile(x,d[0],cx,y2,full,h2,d[1],d[2],d[3],{row:1}))}
 const qw=land?q.w:Math.min(W-28,430*u);U.btn(x,'play',q.x,q.y,qw,q.h,{icon:'none',kind:'gold',pulse:M.t>1200,f:()=>M.play({x:cx,y})});
 {const k=U.k('play'),dn=clamp(k,0,1)*3.6*u,s2=Scr.waitRoad?G.T('menu.shukaiu-pole'):t.on?G.T('menu.prodovzhyty',{s:t.s}):t.s;x.save();x.translate(q.x,q.y+dn);x.scale(1-k*.05,1-k*.05);const ir=q.h*.23;x.font=G.font(22*u,900);const w1=x.measureText(G.T('menu.hraty')).width;x.font=G.font(13*u,700);const w2=x.measureText(s2).width,tw=Math.min(Math.max(w1,w2),qw-ir*2-34*u),x0=-(tw+ir*2+12*u)/2;U.icon(x,'play',x0+ir,0,ir,INK);U.text(x,G.T('menu.hraty'),x0+ir*2+12*u,-q.h*.13,22,{al:'left',w:900,c:INK});U.text(x,s2,x0+ir*2+12*u,q.h*.22,13,{al:'left',w:700,c:'#5d3f12',max:tw});x.restore()}};
{const st=Scr.step;Scr.step=function(dt){st(dt);if(Scr.at==='menu')M.t+=dt;else if(M.px){M.px=0;Art.setPx(V.c*1.06*V.dpr)}if(M.owed&&!Scr.wipe){M.owed=false;M.back()}sync()}}

// ---- миша ----
const MUTE=['ground','pan','veil','ist','fin','ttl','box'];
function cursor(){const m=M.mouse;let c='default';M.hov=null;if(m&&!Scr.wipe){const h=U.find(m.x,m.y);if(h&&h.f&&!MUTE.includes(h.id)&&!(h.id==='next'&&h.quiet)){c='pointer';M.hov=h.id}else if(!h&&Scr.at==='play'&&!Scr.sheet&&!P.busy&&!P.over&&P.st&&P.u){const pk=P.picks(),L=P.level();for(const u of P.u)if((pk?pk.includes(u.i):G.R.canTap(L,P.st,u.i))&&(!Sc.on||Sc.may(u.i))&&Math.hypot(V.X(u.x,u.y)-m.x,V.Y(u.x,u.y)-V.c*.1-m.y)<V.c*.55){c='pointer';break}}}
 if(c!==M.cur){M.cur=c;if(M.cv&&M.cv.style)M.cv.style.cursor=c}}

// ---- «назад» браузера й телефона ----
// Браузер дозволяє додавати записи лише після дотику й забуває про дотик після кожного «назад». Тож запас із кількох записів
// кладемо, щойно гравець торкнувся чогось поза меню, а на меню забираємо, і там «назад» працює, як звичайно. Адреса та сама, з ?v=
const DEP=6,HI=()=>{try{return globalThis.history&&history.pushState?history:null}catch(e){return null}};let dep=0,wait=0,fresh=false,on=false;
function sync(){const h=HI();if(!on||!h||wait||Scr.wipe)return;try{if(M.root()){if(dep>0){wait=1;h.go(-dep)}}else if(fresh&&dep<DEP)while(dep<DEP)h.pushState({pid:++dep},'')}catch(e){on=false}}
M.pop=function(st){const p=st&&st.pid|0||0,was=dep;dep=p;fresh=false;if(wait){wait=0;return}if(M.root()||p>=was)return;if(Scr.wipe)M.owed=true;else M.back()};
M.touch=()=>{fresh=true};
{const st=G.start;G.start=function(){st();M.cv=document.getElementById('gra');const h=HI();if(h)try{dep=h.state&&h.state.pid|0||0;if(!dep)h.replaceState({...h.state,pid:0},'');on=true;addEventListener('popstate',e=>M.pop(e.state))}catch(e){}
 for(const n of['pointerdown','pointerup','keydown'])addEventListener(n,M.touch,true);
 const mv=e=>{if(e.pointerType&&e.pointerType!=='mouse'){M.mouse=null;return}const r=M.cv.getBoundingClientRect();M.mouse={x:e.clientX-r.left,y:e.clientY-r.top}};for(const n of['pointermove','pointerdown'])M.cv.addEventListener(n,mv);document.addEventListener('pointerleave',()=>M.mouse=null);M.cv.addEventListener('pointerleave',()=>M.mouse=null)}}
G.Menu=M})(globalThis.PID=globalThis.PID||{});

// Проба: чотири бої поспіль, і той самий бій можна зіграти стрілками або пальцем. Сусіди, поле й люди в обох однакові.
(function(G){
'use strict';
const KEY='kordon-strilky-proba',D=G.document,cl=(v,a,b)=>v<a?a:v>b?b:v;
const BOI=[
 {vd:'hospodar',sk:-.9,mis:'zyma',liudy:[130,104],hatky:['koni','koni'],seed:4021,lv:0,persh:1},
 {vd:'hariachyj',sk:0,mis:'osin',liudy:[130,124],hatky:['hata','koni'],seed:733,lv:1},
 {vd:'hytrun',sk:.9,mis:'speka',liudy:[130,134],hatky:['zuby','hata'],seed:1507,lv:2},
 {vd:'lavyna',sk:1.35,mis:'lid',liudy:[130,136],hatky:['koni','zuby'],seed:2290,lv:3}];
let st={r:'str',n:0,w:{str:0,pal:0}};try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q){if(q.r==='pal')st.r='pal';if(q.n>=0&&q.n<4)st.n=q.n|0;if(q.w)for(const k of['str','pal'])st.w[k]=q.w[k]&15}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
let el=null,kin=null;
function bii(n=st.n){st.n=cl(n,0,3);save();const b=BOI[st.n],pz=st.r==='str';if(kin){kin.remove();kin=null}
 // перша підказка-показ удару не темнить екран, коли хатку пускаєш сам
 if(pz)G.Hra.D.pz=63;
 G.Hra.zanovo({...b,persh:b.persh&&!(st.w[st.r]&1)?1:0,fix:1,ruka:pz?'str':'pal',zamok:Math.min(3,st.n+0),kl:[1,1],my:[],jogo:[],nag:0,done:r=>{if(r.won){st.w[st.r]|=1<<st.n;if(st.n===3){save();return kinec()}st.n++}bii()}});maly()}
function kinec(){bii(3);const o=st.r==='str'?'Палець':'Стрілки';kin=D.createElement('div');kin.className='kin';kin.innerHTML='<div><b>Усі чотири твої!</b><p>Тепер ті самі бої, але інакше</p><button class="g"></button><button class="z">Ще раз так само</button></div>';kin.querySelector('.g').textContent='Спробувати «'+o+'»';kin.querySelector('.g').onclick=()=>ruka(st.r==='str'?'pal':'str',0);kin.querySelector('.z').onclick=()=>bii(0);D.body.appendChild(kin);G.PAUZA=1}
function ruka(r,n=st.n){st.r=r;G.PAUZA=0;save();bii(n)}
function maly(){G.PAUZA=0;if(!el)return;el.querySelectorAll('.r button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===st.r));el.querySelectorAll('.b button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===st.n);b.classList.toggle('w',!!(st.w[st.r]>>i&1))})}
function panel(){el=D.createElement('div');el.className='pn';el.innerHTML='<div class="r"><button data-r="str">Стрілки</button><button data-r="pal">Палець</button></div><div class="b">'+[1,2,3,4].map(i=>'<button aria-label="Бій '+i+'">'+i+'</button>').join('')+'</div>';D.body.appendChild(el);el.querySelectorAll('.r button').forEach(b=>b.onclick=()=>{if(b.dataset.r!==st.r)ruka(b.dataset.r)});el.querySelectorAll('.b button').forEach((b,i)=>b.onclick=()=>{G.PAUZA=0;bii(i)});
 // у бою панель стискається, щоб не займати поле
 G.setInterval(()=>{const S=G.Hra.S,B=G.Hra.B;el.classList.toggle('m',!!(S&&B&&B.live&&!B.over&&S.bt>2.5))},250)}
if(G.Hra&&!G.Hra.B)G.Hra.J={...BOI[0],persh:0,fix:1,ruka:'str',my:[],jogo:[]};
// перевірка в браузері (?vezha): сусід стоїть, моя повна вежа на самій лінії; внизу пишеться, чим став останній рух
if(D&&/[?&]vezha/.test(G.location.search)){let el=null,L=[],bl=0;G.setInterval(()=>{const H=G.Hra,B=H.B;if(!B)return;if(!el){el=D.createElement('div');el.id='zvit';el.style.cssText='position:fixed;left:0;bottom:0;z-index:99;background:#000;color:#fff;font:12px monospace;padding:4px;pointer-events:none';D.body.appendChild(el);H.U.step=()=>{};const up=G.Ruch.up,mv=G.Ruch.move;let r='';G.Ruch.move=(...a)=>{const x=mv(...a);if(x)r=x;if(B.ar[0].some(q=>q.drag&&!q.nz))bl=1;return x};G.Ruch.up=(...a)=>{const x=up(...a)||r;r='';L.push((x||'нічого')+(bl?'(малювалась)':''));bl=0;return x}}const v=B.sela.slice().sort((p,q)=>Math.abs(p.y-B.H/2)-Math.abs(q.y-B.H/2))[0],p=B.at(B.L,B.near(B.L,v.x,v.y).u);if(v.o!==0){v.o=0}v.y=p.y+.3;v.x=p.x;v.hot=1;const b=G.Vyd;if(!el.r){el.r=['Вежа','Чужа','Лінія'].map(n=>{const q=D.createElement('button');q.textContent=n;q.setAttribute('aria-label','ручка '+n);q.style.cssText='position:fixed;z-index:98;width:20px;height:20px;margin:-10px;padding:0;opacity:.5;font-size:7px';q.onpointerdown=e=>{const o={clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId,pointerType:e.pointerType,bubbles:true,cancelable:true};q.style.pointerEvents='none';D.elementFromPoint(e.clientX,e.clientY).dispatchEvent(new PointerEvent('pointerdown',o));setTimeout(()=>q.style.pointerEvents='',1500)};D.body.appendChild(q);return q})}const X=v.x>20?v.x-9:v.x+9,o=B.at(B.L,B.near(B.L,X,v.y).u);[[v.x,v.y-3],[o.x,o.y-7],[o.x,o.y+1.8]].forEach((c,i)=>{if(el.r[i].style.pointerEvents!=='none'){el.r[i].style.left=b.X(...c)+'px';el.r[i].style.top=b.Y(...c)+'px'}});el.textContent='вежа '+Math.round(b.X(v.x,v.y))+','+Math.round(b.Y(v.x,v.y))+' стрілок '+B.ar[0].filter(a=>!a.end).length+' | '+L.slice(-4).join(' ')},100)}
G.Proba={bii,ruka,BOI,get st(){return st},pochaty(){if(D&&!G.BEZ_PANELI)panel();bii()}}})(typeof globalThis!=='undefined'?globalThis:window);

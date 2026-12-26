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
G.Proba={bii,ruka,BOI,get st(){return st},pochaty(){if(D&&!G.BEZ_PANELI)panel();bii()}}})(typeof globalThis!=='undefined'?globalThis:window);

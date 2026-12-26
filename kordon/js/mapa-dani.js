/*СТРІЛКИ*/// Мапа «Кордону»: світ, сусіди, сила, що взято. Жодного малювання, тож те саме рахує і сторінка, і перевірка в Node.
// Сусід це прості дані: {id,x,y,n ім'я,p людей,lv вміння бота,own [ремесла],vd вдача,v вигляд,kr корона}. Живий гравець стане на те саме місце через put(id,дані).
(function(G){
'use strict';
const KEY='kordon-mapa',DX=8,DY=7.6,SV=7,P0=130,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
// випадок без пам'яті: від місця на мапі, тож світ завжди той самий, скільки ним не їздь
const h2=(a,b,k=0)=>{let n=Math.imul((a|0)+7919*SV,374761393)^Math.imul((b|0)+104729,668265263)^Math.imul(k+31,1274126177);n=Math.imul(n^n>>>13,1103515245);n^=n>>>16;return(n>>>0)/4294967296};
const vn=(x,y,k=0)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return(h2(i,j,k)*(1-u)+h2(i+1,j,k)*u)*(1-v)+(h2(i,j+1,k)*(1-u)+h2(i+1,j+1,k)*u)*v};

// ---- де хто стоїть: сітка, збита випадком і розштовхана, щоб не рядами й не впритул ----
const raw=(i,j)=>{const k=ring(i,j)<1.1?.55:1;return i||j?[(i+(j&1)*.5)*DX+(h2(i,j,1)-.5)*4.6*k,j*DY+(h2(i,j,2)-.5)*4.2*k]:[0,0]};
const NB=j=>j&1?[[1,0],[-1,0],[0,1],[1,1],[0,-1],[1,-1]]:[[1,0],[-1,0],[0,1],[-1,1],[0,-1],[-1,-1]];
const pos=(i,j)=>{if(!i&&!j)return[0,0];let[x,y]=raw(i,j),a=0,b=0;for(const[u,v]of NB(j)){const[p,q]=raw(i+u,j+v),d=hyp(x-p,y-q)||1,m=7.4;if(d<m){a+=(x-p)/d*(m-d)*.6;b+=(y-q)/d*(m-d)*.6}}return[Math.round((x+a)*2)/2,Math.round((y+b)*2)/2]};
// подекуди замість замку гора чи озеро; земля там належить найближчому господарю
const ring=(i,j)=>{const q=Math.abs(j),k=i+(j&1)*.5;return Math.max(q,Math.abs(k)+q/2)};
const hole=(i,j)=>ring(i,j)>1.1&&h2(i,j,3)<.15&&!crown(i,j)&&!NB(j).some(([u,v])=>h2(i+u,j+v,3)<h2(i,j,3));
// корона: по одній на кожні три кола, велика ціль, яку видно здалеку
const CR0=[[2,-3],[-6,2],[3,8],[-9,-6]];const crown=(i,j)=>CR0.findIndex(c=>c[0]===i&&c[1]===j)+1;

const NAMES='Свирид,Панас,Палажка,Кіндрат,Онисько,Горпина,Гнат,Омелько,Пріська,Тиміш,Захар,Векла,Юхим,Мокрина,Карпо,Лукерка,Явтух,Хівря,Оверко,Солоха,Макар,Докія,Прокіп,Вустя,Самійло,Настя,Федір,Килина,Данило,Оришка,Харитон,Марко,Одарка,Грицько,Химка,Лаврін,Параска,Опанас,Зінька,Терешко'.split(','),
 PRIZ='Довгий,Рудий,Бублик,Кривий,Галушка,Тихий,Вареник,Лисиця,Голопуз,Цибуля,Гарбуз,Муха,Верба,Чуб,Гайда,Корж,Комар,Сорока,Дудка,Борщ,Качка,Перець,Кваша,Гупало,Вус,Реп\'ях,Барило,Сирник'.split(',');
// прикметники жіночим іменам не пасують, тож чоловічі лишаємо чоловікам
const ADJ=/ий$/,FEM=/[аяь]$/;
const name=(i,j)=>{const a=((i*7+j*13)%NAMES.length+NAMES.length)%NAMES.length,n=NAMES[a];let b=(h2(i,j,5)*PRIZ.length)|0;while(ADJ.test(PRIZ[b])&&FEM.test(n))b=(b+1)%PRIZ.length;return n+' '+PRIZ[b]};
// краї: довкола дому зима, далі земля інша, і бій там інший. Імена місць бере битва (Hra.start mis)
const KRAI=['zyma','osin','speka','tuman'];
const K1={'1_0':'osin','-1_0':'lid','0_1':'speka','-1_-1':'tuman'};let p1=null;// найближчі: другий бій уже на річці, далі лід, піски, туман
const bly=(x,y)=>{if(!p1)p1=[[0,0],...NB(0)].map(([u,v])=>[...pos(u,v),K1[u+'_'+v]]);let b=null,q=1e9;for(const e of p1){const d=hyp(x-e[0],y-e[1])*(e[0]||e[1]?1:1.25);if(d<q){q=d;b=e}}return b[2]&&b[2]!=='lid'?b[2]:'zyma'};
const krai=(x,y)=>{const n=(vn(x*.075,y*.075,90)-.5),r=hyp(x/DX,y/DY)+n*1.5;if(r<2.05)return bly(x+(vn(x*.3,y*.3,92)-.5)*2.4,y+(vn(x*.3,y*.3,93)-.5)*2.4);const k=Math.floor((r-2.05)/3.1),a=Math.atan2(y,x)/6.2832+.5+(vn(x*.06+7,y*.06,91)-.5)*.16+k*.21,i=((Math.floor(a*(3+k))%4)+4)%4;return k?KRAI[(i+k)%4]:KRAI[1+(((Math.floor(a*3))%3)+3)%3]};
const KD=['hata','zuby','koni'];
// норови ботів, імена з битви. Перші шестеро всі різні, від найслабшого: спершу гарячий, останнім мур
const VD=['hariachyj','hospodar','lavyna','hytrun','rybalka','mur'];let r1=null;
const R1=(i,j)=>{if(!r1){r1={};NB(0).map(([u,v])=>[h2(u,v,6)*.36+.62,u,v]).map(([o,u,v])=>[people(hyp(pos(u,v)[0]/DX,pos(u,v)[1]/DY),o),u+'_'+v]).sort((a,b)=>a[0]-b[0]).forEach((e,k)=>r1[e[1]]=VD[k])}return r1[i+'_'+j]||VD[0]};
const people=(r,q)=>Math.round((55+96*r*r)*q);

const mem=new Map(),live=new Map();// live: справжні гравці поверх вигаданих
function site(i,j){const id=i+'_'+j;let s=mem.get(id);if(s)return s;const[x,y]=pos(i,j),r=hyp(x/DX,y/DY),kr=crown(i,j),q=h2(i,j,6);s={id,i,j,x,y,r,mis:krai(x,y)};
 if(!i&&!j)s.me=1;else if(hole(i,j)){s.hole=h2(i,j,7)<.55?'hora':'ozero'}
 else{// найближчі шестеро слабші й різні, далі сила росте з відстанню
  const o=ring(i,j)<=1.1?.62+.36*q:.74+.42*q;s.n=name(i,j);s.p=people(r,kr?1.35:o);s.lv=Math.round(cl(-1.9+1.75*r+(h2(i,j,8)-.5)*1.2+(kr?1:0),-.6,6)*10)/10;s.own=[KD[(h2(i,j,9)*3)|0]];if(r>2.4&&h2(i,j,10)<.6){const k=KD[(h2(i,j,11)*3)|0];if(k!==s.own[0])s.own.push(k)}if(kr){s.own=['zuby','koni','hata'];s.kr=kr}
  s.v=1+((h2(i,j,12)*3)|0);s.vd=ring(i,j)<=1.1?R1(i,j):VD[(h2(i,j,41)*6)|0];if(K1[id])s.mis=K1[id];else if(ring(i,j)<=1.1)s.mis='zyma';if(s.mis==='zyma'&&ring(i,j)>1.1&&h2(i,j,42)<.65)s.mis='lid';s.sk=kr?2:s.lv<.9?0:s.lv<3.4?1:2}
 mem.set(id,s);return s}
const get=id=>{const q=live.get(id);if(q)return q;const[i,j]=id.split('_').map(Number);return site(i,j)};
const put=(id,d)=>{live.set(id,Object.assign({},get(id),d,{id,hole:0}));stamp++;return live.get(id)};
let stamp=0;
// усі, хто стоїть у прямокутнику
function inBox(x0,y0,x1,y1){const R=[];for(let j=Math.floor(y0/DY)-1;j<=Math.ceil(y1/DY)+1;j++)for(let i=Math.floor(x0/DX-1)-1;i<=Math.ceil(x1/DX)+1;i++){const s=get(i+'_'+j);if(s.x>=x0&&s.x<=x1&&s.y>=y0&&s.y<=y1)R.push(s)}return R}
// чия діра: гора чи озеро при найближчому замку
const lord=s=>{if(!s.hole)return s;if(s.lord)return get(s.lord);let b=null,q=1e9;for(const[u,v]of NB(s.j)){const o=site(s.i+u,s.j+v);if(o.hole)continue;const d=hyp(o.x-s.x,o.y-s.y);if(d<q){q=d;b=o}}s.lord=b?b.id:s.id;return b||s};

// ---- що взято ----
const fresh=()=>({v:1,p:P0,own:{},took:[],hurt:{},bite:{},pod:null,n:0,pom:0,kr:0});let S=fresh();const mine=new Set();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const own=s=>{const o=lord(s);return!!o.me||mine.has(o.id)};
const okId=id=>typeof id==='string'&&/^-?\d{1,3}_-?\d{1,3}$/.test(id);
function load(D){S=fresh();mine.clear();let q=null;const chyt=k=>{try{const q=JSON.parse(localStorage.getItem(k)||'null');return q&&q.v===1&&Array.isArray(q.took)?q:null}catch(e){return null}};q=chyt(KEY);try{const s=localStorage.getItem(KEY);if(q){if(q.took.length)localStorage.setItem('bak-'+KEY,s)}else if(s){localStorage.setItem('zlam-'+KEY,s);q=chyt('bak-'+KEY)}}catch(e){}
 if(q&&q.v===1){S.p=Number.isFinite(q.p)&&q.p>=P0?Math.round(q.p):P0;S.n=q.n|0;S.pom=cl(q.pom|0,0,1e4);S.kr=cl(q.kr|0,0,9);for(const k of KD)if(q.own&&q.own[k]>0)S.own[k]=Math.min(9,q.own[k]|0);if(Array.isArray(q.took))for(const id of q.took)if(okId(id)&&!mine.has(id)&&!get(id).hole&&!get(id).me){S.took.push(id);mine.add(id)}
  if(okId(q.ost))S.ost=q.ost;if(q.pislia==='lost'||q.pislia==='won')S.pislia=q.pislia;for(const f of['hurt','bite'])for(const id in q[f]||{})if(okId(id)&&!mine.has(id)&&Number.isFinite(q[f][id]))S[f][id]=q[f][id];const e=q.pod;if(e&&okId(e.id)&&(e.k==='won'?mine.has(e.id):e.k==='lost'))S.pod=e;const w=q.vtik;if(w&&okId(w.id)&&!S.pod&&!mine.has(w.id))lose(w.id,cl(+w.l||0,0,1))}
 else if(D&&(D.w|0)>0){// хто вже вигравав до мапи: найближчі сусіди вже його
  for(let i=0;i<Math.min(6,D.w);i++){const t=next();if(!t)break;take(t,true)}S.pod=null;for(const k of D.own||[])if(KD.includes(k)&&!S.own[k])S.own[k]=1;save()}
 return S}
const force=s=>Math.round(S.hurt[s.id]||s.p);// скільки в нього людей зараз
const gain=s=>Math.round(Math.min(40+S.p*.16,(34+s.p*.05)*(1+1.6*cl(s.p/S.p-.62,0,1.1))))*(s.kr?2:1);// слабший за тебе дає мало, рівний у півтора раза більше; стеля росте разом із тобою: шоста частина твоїх і ще сорок
const polon=n=>Math.round(Math.min((n||0)*.1,8+S.p*.05));// кожен десятий із полонених лишається назавжди
function take(id,quiet,pl){pl=polon(pl);const s=get(id);if(mine.has(id)||s.me||s.hole)return null;const g=gain(s),was={p:S.p,own:Object.assign({},S.own)};S.took.push(id);mine.add(id);S.p+=g+pl;S.n++;S.pom=0;if(s.kr)S.kr++;for(const k of s.own)S.own[k]=Math.min(9,(S.own[k]||0)+1);delete S.hurt[id];delete S.bite[id];S.pislia='won';S.ost=id;S.pod={k:'won',id,g,pl,p0:was.p};stamp++;if(!quiet)save();return S.pod}
// програв: своє лишається, він відкушує шматочок краю. Та й сам не цілий: побитих у нього вже нема
function lose(id,left){const s=get(id);if(mine.has(id)||s.me)return null;const a=force(s),b=Math.round(cl(a*(1-Math.max(0,.6-cl(left,0,1))*.4),s.p*.75,a));if(b<a)S.hurt[id]=b;S.bite[id]=1;S.n++;S.pom=0;S.pod={k:'lost',id,a,b};S.pislia='lost';S.ost=id;stamp++;save();return S.pod}

// ---- земля: додатне число моє, від'ємне чуже, кордон там, де нуль ----
const WZ=(x,y)=>Math.min(1,hyp(x,y)/9);const WX=(x,y)=>(vn(x*.24,y*.24,20)-.5)*1.7+(vn(x*.7,y*.7,22)-.5)*.7,WY=(x,y)=>(vn(x*.24+40,y*.24,21)-.5)*1.7+(vn(x*.7,y*.7+40,23)-.5)*.7;
function land(x,y,L,skip){const w=WZ(x,y),a=x+WX(x,y)*w,b=y+WY(x,y)*w;let m=1e9,f=1e9,fi=null;for(const s of L){const d=hyp(s.x-a,s.y-b);if(s.o&&s.id!==skip){if(d<m)m=d}else if(d<f){f=d;fi=s.l}}return[cl(f-m,-9,9),fi]}

// ---- з ким межуємо і де саме стикаємось: рахує той, хто веде лінію (mapa.js), і кладе сюди
let edge=new Map();const setEdge=m=>{edge=m};
// без малювання: сусід той, до кого від моєї землі менше кроку сітки
const near=s=>{if(edge.size)return edge.has(s.id);for(const[u,v]of NB(s.j)){const o=site(s.i+u,s.j+v);if(own(o))return true}return false};
function front(){const R=[],q=new Set();for(const id of['0_0',...S.took]){const s=get(id);for(const[u,v]of NB(s.j)){let o=site(s.i+u,s.j+v);if(o.hole)o=lord(o);if(!o.hole&&!own(o)&&!q.has(o.id)){q.add(o.id);R.push(get(o.id))}}}return R}
const next=()=>{let b=null,q=1e9;const z=S.ost&&okId(S.ost)?get(S.ost):{x:0,y:0},dal=s=>Math.max(0,hyp(s.x-z.x,s.y-z.y)-10)*(S.n>=6?2.2:0);for(const s of front()){if(edge.size&&!edge.has(s.id))continue;const o=force(s)/me(),f=S.n>=6?(S.pislia==='lost'?Math.abs(o-.6)*60:Math.abs(o-.85)*100)+hyp(s.x,s.y)*.4+dal(s):force(s)+hyp(s.x,s.y)*.4;if(f<q){q=f;b=s.id}}return b};
// ближчий сусід на шляху до далекого: щоб далекий замок теж кудись вів
const toward=s=>{let b=null,q=1e9;for(const o of front()){if(edge.size&&!edge.has(o.id))continue;const d=hyp(o.x-s.x,o.y-s.y);if(d<q){q=d;b=o.id}}return b};

// ---- бій: що віддати битві. Людей на мапі багато, у бою їх тримаємо в межах: одна голова стоїть за kl людей ----
const DIM=130;let cur=null;
// підмога на один бій: караван привів, у бою згоріла
const me=()=>S.p+S.pom;const dar=n=>{S.pom=Math.min(1e4,S.pom+Math.max(0,n|0));save();return S.pom};
const hatky=s=>{const m=s.own[0],o=KD.filter(k=>k!==m),b=s.own[1]||o[(h2(s.i,s.j,51)*o.length)|0];return S.took.length<1?['koni','koni']:S.took.length<2?['hata','koni']:S.took.length<3?['koni','zuby']:[b,m]};
const bii=id=>{const s=get(id||cur||next());if(!s||s.me)return null;const f=force(s),m=me(),r=f/m,q0=cl(r<1.4?r:1.4+(r-1.4)*.75,.45,2.6),q=q0<1?1-(1-q0)*(1-(G.SMQ===undefined?.55:G.SMQ)*cl((S.n-2)/6,0,1)):q0;return{id:s.id,n:s.n,lv:s.lv,hard:Math.max(0,Math.round(s.lv)),dim:[DIM,Math.round(DIM*q)],kl:[m/DIM,f/Math.round(DIM*q)],own:KD.filter(k=>S.own[k]),rivni:Object.assign({},S.own),hatky:hatky(s),ln:[1,1+.22*cl(r-1.15,0,1.4)],foe:s.own.slice(),vd:s.vd,sk:s.sk,mis:s.mis,v:s.v,seed:1+((h2(s.i,s.j,40)*1e6)|0)+S.n*97}};
G.MD={KEY,KD,VD,KRAI,krai,DX,DY,P0,h2,vn,site,get,put,inBox,lord,own,load,save,force,gain,take,lose,land,setEdge,near,front,next,toward,bii,me,dar,vtik(id,l){if(id?S.vtik&&S.vtik.id===id:!S.vtik)return;if(id)S.vtik={id,l};else delete S.vtik;save()},wipe(){S=fresh();mine.clear();stamp++},get S(){return S},get stamp(){return stamp},get edge(){return edge},get cur(){return cur},set cur(v){cur=v}}
})(typeof globalThis!=='undefined'?globalThis:window);

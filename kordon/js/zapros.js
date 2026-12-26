// Запрошення друга: 20 соняхів обом, коли друг увійшов, і ще 80, коли здобув перше диво. Вирішує все сервер, тут лише розмова з ним.
// Вимкнено, поки сторінка не поставить ZAPROS_ON=1. І тоді, поки сервер не скаже в /api/health "zapros":1 (і вхід через Google не ввімкнено), G.Zapros.on = false і гра про нагороду мовчить.
// Малює misto.js. Стоїть у index.html після dvoe.js, перед misto.js. Домова: kolory/zapros/DOHOVIR.md
(function(G){
'use strict';
const KEY='kordon-zapros',P=G.Kasa&&G.Kasa.TSINY?{vhid:20,dyvo:80}:{},SRV=()=>G.ZAPROS_SRV;
let z={},on=false,s=null,cb=()=>{},hra=()=>({lysh:0,dyvo:0,bij:0}),ost=-1e9,krT=-1e9,krK='',busy=0;
try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&typeof q==='object'&&!Array.isArray(q))z=q}catch(e){}
for(const a of['dod','bach'])if(!Array.isArray(z[a]))z[a]=[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(z))}catch(e){}},now=()=>Date.now(),
 kl=()=>{try{return(JSON.parse(localStorage.getItem('kordon-vhid')||'null')||{}).kl||''}catch(e){return''}},
 pr=()=>{try{return(JSON.parse(localStorage.getItem('kordon-ya')||'{}').id||'')}catch(e){return''}},
 nik=v=>!v?'':G.Nik&&G.Nik.chuzhi?G.Nik.chuzhi(v):String(v).slice(0,14);
async function api(p,b){if(SRV())return SRV()(p,b);const D=G.document,c=G.AbortController?new AbortController:null,t=setTimeout(()=>c&&c.abort(),8000);try{const r=await fetch(G.Dvoe.SRV+p,b?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b),signal:c&&c.signal}:{cache:'no-store',signal:c&&c.signal}),j=await r.json();return j&&typeof j==='object'?j:{ok:false}}catch(e){return{ok:false,w:'net'}}finally{clearTimeout(t)}}
// відповідь сервера: беремо лише те, що розуміємо
const int=(v,m)=>Number.isFinite(v)?Math.min(m,Math.max(0,Math.floor(v))):0,id=v=>/^[\w-]{1,40}$/.test(v||'')?v:'',lud=o=>o&&id(o.id)?{id:o.id,n:nik(o.n)||'Друг',kol:String(o.kol||''),dyvo:o.dyvo?1:0,lysh:int(o.lysh,99)}:null;
function pryimy(r){if(!r||!r.ok||!id(r.kod))return false;s={kod:r.kod,lyshylos:int(r.lyshylos,99),druzi:(Array.isArray(r.druzi)?r.druzi:[]).map(lud).filter(Boolean).slice(0,50),vid:lud(r.vid),dary:(Array.isArray(r.dary)?r.dary:[]).filter(d=>d&&id(d.id)&&P[d.za]).slice(0,50).map(d=>({id:d.id,za:d.za,n:int(d.n,100),khto:d.khto==='ya'?'ya':'druh',nk:nik(d.nk)||'Друг'}))};cb();return true}
const NOVYI=['ne-novyi','svij','povno','kvytok'];
async function onov(f){const k=kl();if(!on||!k||busy||!f&&now()-ost<20e3)return;busy=1;ost=now();try{
  if(z.kv&&!z.pr){const h=hra(),r=await api('/api/druh/pryviazaty',{kl:k,kv:z.kv,pr:pr(),lysh:h.lysh,dyvo:h.dyvo});if(r.ok)z.pr=1;else if(NOVYI.includes(r.w)){z.pr=2;z.w=r.w}save()}
  pryimy(await api('/api/druh/stan',{kl:k,n:G.Nik?G.Nik.v:'',kol:G.Kolir?G.Kolir.id:''}))}finally{busy=0;cb()}}
// друг, якого кликали: після кожного виграного бою кажемо серверові, скільки ще до дива
async function krok(){const k=kl();if(!on||!k||busy||!s||!s.vid||s.vid.dyvo)return;const h=hra(),q=h.bij+'|'+h.dyvo;if(q===krK&&!(h.dyvo&&now()-krT>30e3))return;krK=q;krT=now();pryimy(await api('/api/druh/krok',{kl:k,lysh:h.lysh,dyvo:h.dyvo}))}
async function start(o){cb=o.zmina||cb;hra=o.hra||hra;let k='';try{const u=new URL(location.href);k=(u.searchParams.get('vid')||'').toUpperCase();if(u.searchParams.has('vid')){u.searchParams.delete('vid');history.replaceState(history.state,'',u)}}catch(e){}
 if(!G.ZAPROS_ON&&!SRV())return;// вимикач: у веб-грі вимкнено, сервера для неї не буде
 // подарунок обіцяємо лише тому, хто тут іще не грав
 if(/^[A-Z2-9]{8}$/.test(k)&&!z.kv&&!hra().bij&&!kl()){z.k=k;save()}
  const h=await api('/api/health');on=!!(h&&h.google&&h.zapros===1);if(!on)return;
 if(z.k&&!z.kv){const r=await api('/api/druh/khto',{k:z.k,pr:pr()});if(r.ok){if(r.dar&&typeof r.kv==='string'){z.kv=r.kv;z.n=nik(r.n)||'Друг';z.kol=String(r.kol||'')}z.k='';save()}else if(r.w==='nema'){z.k='';save()}}
 cb();await onov(1);if(G.setInterval&&G.document&&G.document.body)setInterval(()=>{krok();if(!G.document.hidden&&now()-ost>60e3&&(s&&(s.druzi.some(d=>!d.dyvo)||s.vid&&!s.vid.dyvo)))onov()},3000)}
G.Zapros={P,RAZOM:100,start,onov,krok,get on(){return on},get vhid(){return!!kl()},
 // друга запрошено, а він іще не ввійшов: хто кличе
 get gist(){return on&&z.kv&&!z.pr?{n:z.n,kol:z.kol}:null},
 // сервер сказав, що подарунка не буде: кажемо раз
 get vidmova(){return on&&z.pr===2&&!z.kaz?z.w:''},kazav(){z.kaz=1;save()},
 // скільки ще друзів принесуть нагороду. Хто не ввійшов, тому обіцяємо, бо спершу запитаємо
 get lyshylos(){return!on?0:s?s.lyshylos:kl()?0:10},
 get dary(){return on&&s?s.dary:[]},get suma(){return on&&s?s.dary.reduce((a,d)=>a+d.n,0):0},
 // позначки біля друга в списку: {lysh, dyvo, ya}; ya: це мене кликали, а не я
 znak(o){if(!on)return null;if(s){const d=s.druzi.find(d=>d.id===o.i);if(d)return d.dyvo&&!s.dary.some(q=>q.nk===d.n)?null:{...d,vh:1};if(s.vid&&s.vid.id===o.i)return s.vid.dyvo?null:{...s.vid,...hra(),vh:1,ya:1}}else if(z.kv&&!z.pr&&o.n===z.n&&!kl())return{...hra(),vh:0,ya:1};return null},
 // хто мав би з'явитись у списку друзів: кожного додаємо раз, прибраного не вертаємо
 novi(){if(!on)return[];const L=[];if(z.kv&&!z.pr&&!z.dg){z.dg=1;L.push({n:z.n,kol:z.kol,i:''})}for(const d of s?[...s.druzi,...(s.vid?[s.vid]:[])]:[])if(!z.dod.includes(d.id)){z.dod.push(d.id);L.push({n:d.n,kol:d.kol,i:d.id})}if(L.length)save();return L},
 get liudy(){return s?[...s.druzi,...(s.vid?[s.vid]:[])]:[]},
 raz(k){if(z.bach.includes(k))return false;z.bach.push(k);z.bach=z.bach.slice(-80);save();return true},
 hvist(){return on&&s&&s.lyshylos>0?'&vid='+s.kod:''},
 riadok(){return on&&z.kv&&!z.pr&&!kl()?'Тобі подарунок від друга: 100 соняхів. Чекає в меню.':''},
 uviity(){if(SRV()&&SRV().uviity)return SRV().uviity();if(G.Dvoe&&G.Dvoe.vh)G.Dvoe.vh.start()},
 // забрати все, що чекає. Повертає, скільки додалось; -1, коли сервер не відповів
 async zabraty(){if(!s||busy)return 0;busy=1;let n=0,ne=0;try{for(const d of s.dary.slice()){const my=z.ch===d.id;z.ch=d.id;save();const r=await api('/api/druh/zabraty',{kl:kl(),id:d.id});if(r.ok){if(!r.bulo||my)n+=G.Kasa.dar('z:'+d.id,int(r.n,100));s.dary=s.dary.filter(q=>q!==d);z.ch='';save()}else if(r.w==='nema')s.dary=s.dary.filter(q=>q!==d);else{ne=1;break}}}finally{busy=0;cb()}return ne&&!n?-1:n}};
})(typeof globalThis!=='undefined'?globalThis:window);

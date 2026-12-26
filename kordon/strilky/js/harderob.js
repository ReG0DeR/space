// Гардероб: колір, земля, замок із людьми й набори. Лише вигляд, сили не дає. Тут списки, що вибрано й що твоє; малює екран misto.js.
// Нова річ: один рядок у списку. Для землі й замку ще картинки, їх роблять render/zemlia.py та render/vygliad.py, а render/menat.py каже грі, де вони.
// Стоїть у index.html після kolir.js, перед vyd.js. Опис стику: kolory/ZDACHA.md
(function(G){
'use strict';
const K=G.Kolir,KEY='kordon-strilky-harderob';
// za: '' одразу, 'kup' платне, решта за досягнення (див. UMOVY)
// ---- земля. mis: яку місцевість гри бере (земля, дороги, вода, хатні дерева), sh: свій аркуш дерев img/zm_<id>; g плитка; tr дерева для меню й мапи, «@» зі свого аркуша
const ZEM=[
 {id:'lito',nm:'Літо',za:'',mis:'',g:'g_lito',tr:['jas','jbs','dvs','dus','jas','kus','jbs','kas']},
 {id:'vesna',nm:'Вишневий сад',za:'kolek',mis:'',g:'g_lito',sh:1,tr:['@vy1','@vy2','@vy3','@vy1','dus','@tiu','@vy2','@tiu'],mapa:{tr:['@vy1','dus','@vy2','@vy3'],ku:'@tiu'}},
 {id:'zyma',nm:'Зима',za:'kup',mis:'zyma',g:'g_zyma',tr:['jaw','jbw','jaw','dvw','jbw','kuw','duw','kaw']},
 {id:'osin',nm:'Осінь',za:'kup',mis:'osin',g:'g_osin',ton:'rgba(238,186,38,.36)',mapa:{ton:'rgba(238,186,38,.36)',b:'#cfa24a'},tr:['do','dp','dq','jas','dq','do','kas','dp']},
 {id:'speka',nm:'Пустеля',za:'kup',mis:'speka',g:'g_speka',tr:['pa','kt','pa','kas','pa','kt','kas','pa']},
 {id:'novyi',nm:'Новий рік',kl:['@ny1','@dar','@ny2'],za:'kup',mis:'zyma',g:'g_zyma',sh:1,tr:['@ny1','@ny2','jaw','@ny1','@dar','jbw','@ny2','@ny1'],mapa:{tr:['@ny1','jaw','@ny2','@ny1'],ku:'@dar',odd:['sn','@ny1']}}];
// ---- замок разом із людьми. Полиця показує лише ті, для яких уже є картинки
const ZAM=[
 {id:'zvych',nm:'Замок',za:''},
 {id:'koty',nm:'Коти',za:'kup'},
 {id:'koroli',nm:'Королі',za:'kup'},
 {id:'sich',nm:'Січ',za:'kup'},
 {id:'prianyk',nm:'Пряниковий',za:'kup'}].filter(o=>o.id==='zvych'||G.ZAMATL&&G.ZAMATL[o.id]);
// ---- набори в один тон: дешевше разом
const NAB=[
 {id:'novyi',nm:'Новий рік',kolir:'malva',zemlia:'novyi',zamok:'prianyk'},
 {id:'kozaky',nm:'Козаки',kolir:'prapor',zemlia:'speka',zamok:'sich'},
 {id:'koty',nm:'Котяча осінь',kolir:'sazha',zemlia:'osin',zamok:'koty'},
 {id:'koroli',nm:'Двір короля',kolir:'slyva',zemlia:'zyma',zamok:'koroli'}].filter(o=>!o.zamok||ZAM.some(z=>z.id===o.zamok));
const L={kolir:K.PAL,zemlia:ZEM,zamok:ZAM},BY={};for(const k in L){BY[k]={};for(const o of L[k])BY[k][o.id]=o}
// ---- за що дарують
const sproba=(f,n)=>{try{return f()}catch(e){return n}};
const UMOVY={dyva:{nm:'Чотири дива',yak:'Нагорода за 4 дива',sh:'4 дива',dl:o=>!!o.cil,v:()=>[sproba(()=>G.Dyva.lv(),0),4]},
 kolek:{nm:'Колекція',yak:'Нагорода за 12 дивовиж',sh:'12 дивовиж',dl:o=>!o.cil,v:()=>{const A=sproba(()=>G.Dyva.ALL.filter(o=>!o.cil),[]);return[A.filter(o=>G.Dyva.has(o)).length,A.length||12]}}};
// ---- пам'ять. «Стерти все» куплене лишає
const TYP={kolir:'zhovt',zemlia:'lito',zamok:'zvych'};let st={...TYP,kup:[],ach:[],nove:''};const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({v:1,...st}))}catch(e){}};
try{const q=JSON.parse(localStorage.getItem(KEY)||'null'),ryad=a=>Array.isArray(a)?a.filter((s,i,b)=>typeof s==='string'&&/^[a-z]+:[a-z]+$/.test(s)&&b.indexOf(s)===i).slice(0,200):[];if(q&&typeof q==='object'){st.kup=ryad(q.kup);st.ach=ryad(q.ach);for(const k in TYP)if(BY[k][q[k]])st[k]=q[k];if(typeof q.nove==='string'&&q.nove.length<40)st.nove=q.nove}}catch(e){}
const maju=(k,id)=>{if(k==='nabir'){const n=NAB.find(o=>o.id===id);return!!n&&Object.keys(L).every(q=>!n[q]||maju(q,n[q]))}const o=BY[k][id];return!!o&&(!o.za||(o.za==='kup'?st.kup:st.ach).includes(k+':'+id))};
const vybrane=k=>maju(k,st[k])?st[k]:TYP[k],vybraty=(k,id)=>{if(!maju(k,id))return false;st[k]=id;save();return true};
const kup=(k,id)=>{if(k==='nabir'){const n=NAB.find(o=>o.id===id);for(const q in L)if(n[q])kup(q,n[q]);return}const s=k+':'+id;if(BY[k][id]&&BY[k][id].za==='kup'&&!st.kup.includes(s)){st.kup.push(s);save()}};
// щойно виконано умову: річ твоя назавжди, навіть якщо диво потім відберуть. Вертає її або null
const perevir=()=>{for(const k in L)for(const o of L[k]){const u=UMOVY[o.za];if(!u||maju(k,o.id))continue;const[a,b]=u.v();if(a>=b&&b){st.ach.push(k+':'+o.id);st.nove=k+':'+o.id;save();return o}}return null};

// ---- земля в бою, на мапі й у меню ----
const AR={},want={};let zm=ZEM[0],zf=null;const Zem=G.Zemlia={PAL:ZEM,BY:BY.zemlia,v:0,get m(){return zm},get f(){return zf},pen:'s'};
const arkush=(f,cb)=>{if(AR[f])return cb&&cb();if(want[f]){cb&&want[f].push(cb);return}want[f]=cb?[cb]:[];K.kartynka(f,i=>{const w=want[f];want[f]=0;if(i){AR[f]=i;for(const c of w)c()}})};
const potribne=z=>z.sh?['zm_'+z.id]:[];
// дерево зі свого аркуша: '@ny1'
Zem.dereva=n=>{for(const z of[zm,Zem.pr])if(z&&z.sh){const m=(G.ZEMATL[z.id]||{})[n],i=AR['zm_'+z.id];if(m&&i){m.sk=i;return m}}return null};
// у бою землю малює сам vyd.js за G.Zemlia.m.id. Мапа віддає свій опис літа, ми міняємо його на місці
const ZH={};const zastos=()=>{for(const q of['mapa']){const o=ZH[q];if(!o)continue;for(const k in o.L)delete o.L[k];Object.assign(o.L,o.L0,zm.mis&&o.T&&o.T[zm.mis]||{},zm[q]||{});if(q==='mapa'){o.L.z='s';delete o.L.e}}Zem.pen={zyma:'w',osin:'o',speka:'k'}[zm.mis]||'s'};
Zem.zhyva=(q,L)=>{ZH[q]={L,L0:{...L},T:null};return L};Zem.tablytsia=(q,T)=>{if(ZH[q])ZH[q].T=T;zastos();return T};
// котру місцевість показати на його боці в грі з другом
Zem.jogo=m=>zf&&zf.mis||m;
// моя й чужа земля однакові: чужу на мапі ледь притемнюємо, щоб межу було видно
Zem.TIN='rgba(48,34,104,.20)';
// stav: приміряти або вдягти; f коли картинки на місці
Zem.stav=(id,f)=>{const z=BY.zemlia[id]||ZEM[0],go=()=>{const N=potribne(z);if(N.every(n=>AR[n])){if(zm!==z){zm=z;Zem.v++;zastos();K.stor()}f&&f();return true}return false};Zem.pr=z;if(!go())for(const n of potribne(z))arkush(n,()=>{if(Zem.pr===z)go()})};
const zvilnyty=()=>{for(const n in AR)if(!potribne(zm).includes(n))delete AR[n]};

// ---- замок із людьми ----
const ZA=G.Zamok={PAL:ZAM,BY:BY.zamok,m:ZAM[0],get id(){return ZA.m.id},f:null};
const sheet=(id,cb)=>{const A=G.ZAMATL&&G.ZAMATL[id];if(!A||!A.n)return cb(null);K.kartynka('n_'+id,i=>cb(i?{id,A:A.n,i}:null))};
// m міняється одразу (меню показує місто окремою картинкою), а аркуш для бою й мапи їде лише тоді, коли вигляд вибрано
ZA.stav=(id,povnyi,f)=>{const z=BY.zamok[id]||ZAM[0];if(ZA.m!==z){ZA.m=z;K.stor()}if(!povnyi)return;const vy=K.VY;if(z.id==='zvych'){if(vy.mo){vy.mo=null;K.stor();f&&f()}return}if(vy.mo&&vy.mo.id===z.id)return;sheet(z.id,o=>{if(ZA.m!==z||!o)return;vy.mo=o;for(const n in o.A)delete o.A[n].sk;K.stor();f&&f()})};

// ---- усе разом ----
const onovy=()=>{K.onovy();if(G.Misto)G.Misto.brudno()};
// вдягти вибране: на старті й коли гардероб закрито. Приміряне й не взяте знімається, зайві картинки звільняються
const vdiahty=()=>{K.farba(vybrane('kolir'));Zem.stav(vybrane('zemlia'),()=>{zvilnyty();onovy()});ZA.stav(vybrane('zamok'),1,onovy);onovy()};
const prymir=(k,id,f)=>{if(k==='kolir')K.farba(id);else if(k==='zemlia')Zem.stav(id,f);else if(k==='zamok')ZA.stav(id,0);else{const n=NAB.find(o=>o.id===id);for(const q in L)prymir(q,n[q]||vybrane(q),f)}f&&f()};
// гра з другом: свій вигляд бачу своїм, його справжнім; схожий колір лишається червоним. null: бою з другом нема
const suprotyvnyk=v=>{const c=BY.kolir[vybrane('kolir')],p=v&&BY.kolir[v.kol];K.farba(c.id,p&&!K.skhozhi(c,p)?p:null);const z=v&&BY.zemlia[v.zem]&&v.zem!=='lito'?BY.zemlia[v.zem]:null;zf=z;
 const a=v&&BY.zamok[v.zam]&&v.zam!=='zvych'&&v.zam!==vybrane('zamok')?v.zam:'';K.VY.fo=null;ZA.f=a;if(a)sheet(a,o=>{if(ZA.f!==a||!o)return;K.VY.fo=o;K.stor();K.onovy()})};
G.Harderob={L,BY,NAB,UMOVY,TYP,maju,vybrane,vybraty,kup,perevir,vdiahty,prymir,suprotyvnyk,hi:()=>({kol:vybrane('kolir'),zem:vybrane('zemlia'),zam:vybrane('zamok')}),AR,
 nove(v){if(v===0&&st.nove){st.nove='';save()}return st.nove},wipe(){Object.assign(st,TYP,{ach:[],nove:''});save()}};
K.farba(vybrane('kolir'));Zem.stav(vybrane('zemlia'),()=>onovy());ZA.stav(vybrane('zamok'),1,()=>onovy());
})(typeof globalThis!=='undefined'?globalThis:window);

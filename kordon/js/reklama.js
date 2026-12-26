// Реклама «Кордону»: правила, де й коли. Саму рекламу й оплату приносить міст (поля ті самі, що в «Підставі», HOOKS.md там): зараз це біла заглушка внизу файла.
// Ніколи: під час бою, у навчанні, на весь екран після поразки, у грі з другом. «Ні» такого ж розміру, як «так». Закрив раніше: нічого не дало й нічого не забрало.
(function(G){
'use strict';
const D=G.document,P=G.PID||{};if(!D||!D.body)return;
// УСІ ЧИСЛА ТУТ
const ZA={pidmoha:3,    // підмога після поразки: скільки боїв має бути зіграно
 pidLiudy:.15,          // яку частку твоїх людей вона дає на той самий бій (кругле число, те саме на кнопці й під замком)
 karavan:5,karKoly:3,karLiudy:.1, // караван на мапі: з якого бою, раз на скільки боїв, яка частка твоїх людей
 mizh:8,mizhRaz:4,mizhPauza:180,  // на весь екран після перемоги: з якої перемоги, раз на скільки перемог, не частіше ніж раз на стільки секунд
 teplo:2,               // скільки боїв після відкриття гри без реклами на весь екран
 spokij:3,             // скільки секунд гравець мав не торкатись екрана, щоб реклама на весь екран не вискочила під палець
 chekaj:8};             // скільки секунд чекаємо, поки реклама відкриється
const KEY='kordon-reklama';let d={n:0,t:0,b:'',k:0,p:''};
try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&typeof q==='object'){for(const k of['n','t','k'])if(Number.isInteger(q[k])&&q[k]>=0)d[k]=q[k];for(const k of['b','p'])if(typeof q[k]==='string'&&q[k].length<40)d[k]=q[k]}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}},sec=()=>Math.floor(Date.now()/1000),ask=(f,no)=>{try{return f()}catch(e){return no}};
let br={id:'',ready:()=>false,show:(k,cb)=>cb('fail'),price:()=>'',buy:cb=>cb('fail'),restore:cb=>cb('fail'),owned:()=>null},live=null,ses=0;
const own=()=>{const o=ask(()=>br.owned(),null);if(o===true&&d.b!==br.id){d.b=br.id;save()}else if(o===false&&d.b){d.b='';save()}return!!d.b&&d.b===br.id};
// показ: бій і мапа завмирають, музика мовчить; end(додивився) кличеться рівно раз
function play(kind,end){if(live)return;const L=live={},fin=ok=>{if(L.e)return;L.e=1;clearTimeout(L.w);live=null;G.PAUZA=0;ask(()=>P.A&&P.A.wake(1));end(!!ok)};G.PAUZA=1;ask(()=>P.A&&P.A.sleep());L.w=setTimeout(()=>{if(!L.o)fin(false)},ZA.chekaj*1000);if(!ask(()=>{br.show(kind,e=>{if(e==='open')L.o=1;else fin(e==='done')});return 1},0))fin(false)}
const hr=()=>G.Hra&&G.Hra.D||{n:0,w:0,ls:0},drug=()=>!!(G.Dvoe&&G.Dvoe.on);
// --- підмога після поразки: кнопка під «Ще раз» ---
const kil=(n,ch)=>Math.max(10,Math.round(n*ch/5)*5);let kn=null;const zn=()=>{if(kn){kn.remove();kn=null}};
function pidmoha(){const H=G.Hra,S=H&&H.S,J=H&&H.J,M=G.Meniu;const id=J&&String(J.id===undefined?J.seed||0:J.id);
 const tr=S&&S.lost&&S.btn&&S.btn.k>.9&&!drug()&&hr().n>=ZA.pidmoha&&J&&J.liudy&&d.p!==id&&(!M||M.at==='play')&&!live&&ask(()=>br.ready('video'),false);
 if(!tr){zn();return}if(kn)return;const kl=J.kl?J.kl[0]:1,n=kil(J.liudy[0]*kl,ZA.pidLiudy);kn=D.createElement('button');kn.className='rk-pid';kn.innerHTML='<b>Підмога +'+n+'</b><i>за коротке відео</i>';kn.onclick=e=>{e.stopPropagation();zn();play('video',ok=>{if(!ok)return;d.p=id;save();J.liudy=[J.liudy[0]+n/kl,J.liudy[1]];H.zanovo(J)})};D.body.appendChild(kn)}
// --- мапа ---
// чи палець спокійний: не лежить на екрані, не торкався останні секунди, миша не рухається (отже, ніхто саме не цілиться в сусіда)
let dot=-1e9,mysh=-1e9;const pal=new Set(),zar=()=>performance.now(),tykho=()=>!pal.size&&zar()-dot>ZA.spokij*1000&&zar()-mysh>500;
if(G.addEventListener){const o={capture:true,passive:true},on=(k,f)=>G.addEventListener(k,f,o);on('pointerdown',e=>{pal.add(e.pointerId);dot=zar()});for(const k of['pointerup','pointercancel'])on(k,e=>{pal.delete(e.pointerId);dot=zar()});on('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons)mysh=zar();else dot=zar()});for(const k of['wheel','keydown'])on(k,()=>{dot=zar()});on('blur',()=>pal.clear())}
function mapa(){const M=G.Mapa;if(!M||mapa.r)return;mapa.r=1;
 M.pislia=()=>{ses++;d.n++;save();if(own()||hr().w<ZA.mizh||d.n<ZA.mizhRaz||sec()-d.t<ZA.mizhPauza||ses<=ZA.teplo||!ask(()=>br.ready('mizh'),false))return;if(M.at&&M.at()!=='map'||M.sel||!tykho())return;play('mizh',()=>{d.n=0;d.t=sec();save()})}}// рівно тоді, як нагороду дораховано й мапа ще не віддана гравцеві. Торкався недавно чи відкрив картку, цього разу реклами нема: чекає наступної перемоги
let kv=0;function karavan(){const M=G.Mapa;if(!M||!M.karavan||!M.at||M.at()!=='map'||kv||live)return;const n=hr().n;if(n<ZA.karavan||n-d.k<ZA.karKoly||!ask(()=>br.ready('video'),false))return;kv=1;const q=kil(G.MD?G.MD.me():130,ZA.karLiudy);M.karavan(q,()=>play('video',ok=>{kv=0;d.k=hr().n;save();if(ok)M.dar(q);else M.karavan(null)}))}
setInterval(()=>{mapa();pidmoha();karavan()},400);
const css=D.createElement('style');css.textContent=`.rk-pid{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);transform:translateX(-50%);z-index:5;border:0;border-radius:18px;background:#fff6e3;box-shadow:0 5px 0 #d8c39b,0 8px 0 rgba(30,28,60,.25);color:#2b1d3a;font:900 17px KorInter,Inter,system-ui,sans-serif;padding:10px 22px 9px;min-width:210px;touch-action:manipulation}.rk-pid i{display:block;font-style:normal;font-size:13px;opacity:.85;margin-top:1px}
.rk{position:fixed;inset:0;z-index:20;background:#2b1d3a;display:flex;padding:14px;box-sizing:border-box;font-family:KorInter,Inter,system-ui,sans-serif;touch-action:manipulation}.rk>div{flex:1;background:#fff;border-radius:22px;outline:2px dashed #cfc8df;outline-offset:-12px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px 28px;color:#2b1d3a}.rk h1{font-size:28px;font-weight:900;margin:0 0 8px}.rk p{margin:0 0 6px;font-size:16px;color:#4b4166;max-width:360px;font-weight:700}.rk nav{display:flex;gap:10px;margin-top:26px;width:100%;max-width:400px}.rk button{flex:1;min-height:50px;border:0;border-radius:16px;font:900 16px KorInter,Inter,system-ui,sans-serif;background:#ffcb30;box-shadow:0 5px 0 #dc9d1c;color:#2b1d3a}.rk button.t{background:#fff3dc;box-shadow:0 5px 0 #d8c39b}`;D.head.appendChild(css);
const R=G.Reklama={ZA,use(b){br=b;ask(()=>{if(b.start)b.start(()=>{});return 1})},owned:own,live:()=>!!live,play,state:()=>d,bridge:()=>br,
 kupyty(cb){br.buy(e=>{if(e==='ok'){d.b=br.id;save()}cb&&cb(e)})},vidnovyty(cb){br.restore(cb||(()=>{}))}};
// --- заглушка: біла плашка там, де стане справжня реклама. Нікуди не ходить, грошей не бере ---
const T={video:['Тут буде реклама','Коротке відео. Додивишся, і підмога твоя.'],mizh:['Тут буде реклама','На весь екран, між боями.'],kasa:['Тут буде оплата','Це проба: гроші не беруться.']};
function plaka(k,cb,B){const o=D.createElement('div');o.className='rk';o.innerHTML='<div><h1></h1><p></p><nav></nav></div>';o.querySelector('h1').textContent=T[k][0];o.querySelector('p').textContent=T[k][1];const t=Date.now();for(const[s,e,c]of B){const b=D.createElement('button');b.textContent=s;if(c)b.className=c;b.onclick=()=>{if(Date.now()-t<(k==='mizh'?700:350))return;o.remove();cb(e)};o.querySelector('nav').appendChild(b)}D.body.appendChild(o)}
const PK='kordon-proba';let mij=ask(()=>localStorage.getItem(PK)==='1',false);const net=()=>!(G.navigator&&navigator.onLine===false);
R.use({id:'proba',ready:net,show(k,cb){cb('open');plaka(k,cb,k==='mizh'?[['Закрити','closed']]:[['Закрити раніше','closed','t'],['Додивитись','done']])},price:()=>'$2,99',
 buy(cb){plaka('kasa',e=>{if(e==='ok'){mij=true;ask(()=>localStorage.setItem(PK,'1'))}cb(e)},[['Не купувати','cancel','t'],['Ніби купити','ok']])},restore:cb=>cb(mij?'ok':'none'),owned:()=>mij})
})(typeof globalThis!=='undefined'?globalThis:window);

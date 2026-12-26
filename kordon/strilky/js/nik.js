// Нік гравця: одне поле на всю гру. Поки людина не вписала свій, грається смішним вигаданим, і він теж не міняється сам.
// G.Nik.v рядок до 14 знаків, ніколи не порожній; G.Nik.svij чи вписаний людиною; G.Nik.stav(рядок); G.Nik.v змінився: G.Nik.r на одиницю більше
// Свій нік питаємо раз, після першої перемоги (G.Nik.pytaty). Далі зміна платна й не частіше ніж раз на 7 днів: G.Nik.chekaty каже, скільки днів лишилось. Що годиться, вирішує filtr.js
// Лежить у localStorage 'kordon-strilky-nik' {n, s, nov, t}: nov ще не питали, t коли востаннє міняли за соняхи; старий підпис із гри з другом ('kordon-strilky-ya'.nick) переїжджає сюди сам. Інших даних про людину нема.
(function(G){
'use strict';
const KEY='kordon-strilky-nik',MAX=14,chyst=s=>[...String(s==null?'':s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f<>]/g,'').replace(/\s+/g,' ').trim()].slice(0,MAX).join('').trim();
const PR=['Хитр','Лют','Сонн','Руд','Дик','Пишн','Горд','Метк','Тих','Сит','Гучн','Брав','Вперт','Весел','Мудр','Щедр'];
const VIN=['Гарбуз','Буряк','Кабачок','Часник','Борсук','Їжак','Бобер','Кабан','Індик','Цап','Гусак','Тхір','Горох','Хрін'],VONA=['Морква','Редька','Диня','Ріпа','Качка','Коза','Гуска','Сова','Білка','Жаба','Цибуля','Капуста','Лисиця'];
function vyhadaty(){const r=a=>a[Math.random()*a.length|0];for(let i=0;i<50;i++){const f=Math.random()<.5,s=r(PR)+(f?'а ':'ий ')+r(f?VONA:VIN);if(s.length<=MAX)return s}return'Хитрий Гарбуз'}
let n='',s=0,r=0,nov=null,t=0;const TYZH=7,DEN=864e5,save=()=>{try{localStorage.setItem(KEY,JSON.stringify({n,s,nov,t}))}catch(e){}},zle=v=>G.Filtr?G.Filtr.pravyl(v):'';
// чи тут уже вигравали: хто грав до цієї версії, того не питаємо
const hrav=()=>{try{const q=JSON.parse(localStorage.getItem('kordon-strilky-1')||'null');return!!(q&&((q.w|0)>0||(q.n|0)>0||Array.isArray(q.took)&&q.took.length))}catch(e){return false}};
try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&typeof q==='object'){n=chyst(q.n);s=n&&q.s?1:0;if(q.nov===0||q.nov===1)nov=q.nov;t=Number.isFinite(q.t)?q.t:0}if(!n){const y=JSON.parse(localStorage.getItem('kordon-strilky-ya')||'null');n=chyst(y&&y.nick);s=n?1:0}}catch(e){}
if(!n)n=vyhadaty();if(nov===null){nov=s||hrav()?0:1;save()}
// чуже ім'я з мережі: негарне міняємо на вигадане, завжди те саме для того самого
function chuzhi(v){v=chyst(v);if(!v)return'Друг';if(!G.Filtr||!G.Filtr.zlyi(v))return v;let h=7;for(const c of v)h=h*31+c.codePointAt(0)>>>0;const f=h>>4&1;const z=PR[h%PR.length]+(f?'а ':'ий ')+(f?VONA:VIN)[(h>>8)%(f?VONA:VIN).length];return z.length<=MAX?z:'Хитрий Гарбуз'}
G.Nik={MAX,chyst,vyhadaty,chuzhi,zle,TYZH,get v(){return n},get svij(){return!!s},get r(){return r},
 // новий гравець щойно виграв уперше, а ніка ще не питали
 get pytaty(){return nov===1&&!s},prystav(){s=1;nov=0;save()},
 stav(v){v=chyst(v);if(!v||v===n&&s||zle(v))return n;n=v;s=1;nov=0;r++;save();return n},
 get chekaty(){const d=Math.ceil((t+TYZH*DEN-Date.now())/DEN);return t?Math.min(TYZH,Math.max(0,d)):0},
 // платна зміна: гроші вже списано
 zmina(v){const b=n;if(G.Nik.stav(v)===b)return false;t=Date.now();save();return true},
 wipe(){n=vyhadaty();s=0;nov=1;r++;save()}};
})(typeof globalThis!=='undefined'?globalThis:window);

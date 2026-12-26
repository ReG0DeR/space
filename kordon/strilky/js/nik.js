// Нік гравця: одне поле на всю гру. Поки людина не вписала свій, грається смішним вигаданим, і він теж не міняється сам.
// G.Nik.v рядок до 14 знаків, ніколи не порожній; G.Nik.svij чи вписаний людиною; G.Nik.stav(рядок); G.Nik.v змінився: G.Nik.r на одиницю більше
// Лежить у localStorage 'kordon-strilky-nik' {n, s}; старий підпис із гри з другом ('kordon-strilky-ya'.nick) переїжджає сюди сам. Інших даних про людину нема.
(function(G){
'use strict';
const KEY='kordon-strilky-nik',MAX=14,chyst=s=>[...String(s==null?'':s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f<>]/g,'').replace(/\s+/g,' ').trim()].slice(0,MAX).join('').trim();
const PR=['Хитр','Лют','Сонн','Руд','Дик','Пишн','Горд','Метк','Тих','Сит','Гучн','Брав','Вперт','Весел','Мудр','Щедр'];
const VIN=['Гарбуз','Буряк','Кабачок','Часник','Борсук','Їжак','Бобер','Кабан','Індик','Цап','Гусак','Тхір','Горох','Хрін'],VONA=['Морква','Редька','Диня','Ріпа','Качка','Коза','Гуска','Сова','Білка','Жаба','Цибуля','Капуста','Лисиця'];
function vyhadaty(){const r=a=>a[Math.random()*a.length|0];for(let i=0;i<50;i++){const f=Math.random()<.5,s=r(PR)+(f?'а ':'ий ')+r(f?VONA:VIN);if(s.length<=MAX)return s}return'Хитрий Гарбуз'}
let n='',s=0,r=0;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({n,s}))}catch(e){}};
try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&typeof q==='object'){n=chyst(q.n);s=n&&q.s?1:0}if(!n){const y=JSON.parse(localStorage.getItem('kordon-strilky-ya')||'null');n=chyst(y&&y.nick);s=n?1:0}}catch(e){}
if(!n){n=vyhadaty();save()}
G.Nik={MAX,chyst,vyhadaty,get v(){return n},get svij(){return!!s},get r(){return r},stav(v){v=chyst(v);if(!v||v===n&&s)return n;n=v;s=1;r++;save();return n},prystav(){s=1;save()},wipe(){n=vyhadaty();s=0;r++;save()}};
})(typeof globalThis!=='undefined'?globalThis:window);

// Каса: соняхи, золоті соняшники, одна валюта на всю гру. Тут самі числа й правила, екрани малює misto.js.
// Дано: скільки соняхів, ціни, пакунки, за що дарують. Продається лише вигляд, сили не дає ніщо.
// Стоїть у index.html після harderob.js. Опис: kolory/ZDACHA.md
(function(G){
'use strict';
const H=G.Harderob,KEY='kordon-kasa';if(!H)return;
// 100 соняхів = $0,99. Усе кратне сотні, тож решти, якої нема куди подіти, не лишається
const TSINY={kolir:100,zemlia:200,zamok:500},ZNYZHKA=100,NIK=100;// набір дешевший за свої речі нарізно на сотню
// на кожну ціну свій пакунок, і більший завжди дешевший за сонях. zn: на скільки відсотків, пишемо на картці
const PAKY=[{id:'p100',n:100,usd:'0,99'},{id:'p200',n:200,usd:'1,89'},{id:'p500',n:500,usd:'4,49',zn:9},{id:'p700',n:700,usd:'5,99',zn:14}];
// раз за досягнення. Перші три даються за перші вечори, разом сотня: саме на перший колір
const NAHORODY={peremoha:20,nozhi:30,soniah:50,zdobych:20,sotnia:30,misto:30,druh:20};
let n=0,dano=[];const DAR=/^z:[\w-]{1,40}$/;// z:… це подарунки за запрошених друзів, їх називає сервер

try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&typeof q==='object'){n=Number.isFinite(q.n)?Math.min(1e7,Math.max(0,Math.floor(q.n))):0;if(Array.isArray(q.dano))dano=q.dano.filter((s,i,a)=>typeof s==='string'&&(Object.keys(NAHORODY).includes(s)||DAR.test(s))&&a.indexOf(s)===i)}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({v:1,n,dano}))}catch(e){}};
const rechi=(k,id)=>{if(k!=='nabir')return[[k,id]];const b=H.NAB.find(o=>o.id===id);return b?Object.keys(H.L).filter(q=>b[q]).map(q=>[q,b[q]]):[]};
// ціна того, чого ще нема. Набір, де щось уже твоє, коштує менше. 0, коли все твоє
const tsina=(k,id)=>{if(k==='nik')return NIK;const R=rechi(k,id).filter(([q,i])=>!H.maju(q,i)),s=R.reduce((a,[q])=>a+TSINY[q],0);return R.length>1?s-ZNYZHKA:s};
// купити: true, якщо вийшло. Двічі те саме не купиться, і в борг не піде
const kup=(k,id)=>{if(H.maju(k,id))return false;const c=tsina(k,id);if(!c||n<c)return false;H.kup(k,id);if(!H.maju(k,id))return false;n-=c;save();return true};
// зміна ніка: спершу перевірити нік, тоді списати
const spys=k=>{const c=k==='nik'?NIK:0;if(!c||n<c)return false;n-=c;save();return true};
const paka=id=>{const p=PAKY.find(p=>p.id===id);if(!p)return 0;n+=p.n;save();return p.n};// ТУТ стане справжня оплата: додавати лише після чека
// L: виконані досягнення. Що з них ще не забрано і скільки це
const chekaie=L=>L.filter(s=>NAHORODY[s]&&!dano.includes(s)),suma=L=>L.reduce((a,s)=>a+NAHORODY[s],0);
const zabraty=L=>{const q=chekaie(L),s=suma(q);if(s){dano.push(...q);n+=s;save()}return s};
// подарунок від сервера: кожен номер раз
const dar=(id,c)=>{if(!DAR.test(id)||dano.includes(id)||!(c>0&&c<=100))return 0;dano.push(id);n+=c;save();return c};
// скільки коштувало б нарізно
const okremo=(k,id)=>rechi(k,id).filter(([q,i])=>!H.maju(q,i)).reduce((a,[q])=>a+TSINY[q],0);
G.Kasa={get n(){return n},okremo,TSINY,PAKY,NAHORODY,NIK,tsina,kup,spys,paka,chekaie,suma,zabraty,dar,dano:s=>dano.includes(s)};
})(typeof globalThis!=='undefined'?globalThis:window);

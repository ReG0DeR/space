// Розділи: де починаються й кінчаються, як звуться, який вигляд мають. Усе рахується з рівнів (L.ch), номерів тут нема.
// Номери рівнів більше ніде не писати: питати G.Ch.
(function(G){
'use strict';
// ключ: [назва, вигляд поля 0-4 (G.Field.LOOK)]
const T={dvir:['Двір',0],stina:['Стіни',0],korol:['Королі',1],x1:['Замок',1],bochka:['Погреби',2],shchyt:['Щити',2],x2:['Облога',3],svyst:['Свисток',3],want:['Перемовини',3],kin:['Стайні',4],x3:['Табір',4],druh:['Полонені',0],gate:['Ворота',0],love:['Закохані',1],son:['Сонне поле',2],x4:['Довга дорога',2],dawn:['Ніч',3],obmin:['Обмін',3],walk:['Проводи',4],mon:['Монастир',4],arb:['Арбалети',4],fin:['Королівський двір',4]};
const A=[];G.LEVELS.forEach((L,i)=>{const t=T[L.ch]||['',0],q=A[A.length-1];if(q&&q.k===L.ch)q.last=i+1;else A.push({k:L.ch,n:t[0],look:t[1],first:i+1,last:i+1})});
const of=id=>A.find(c=>id>=c.first&&id<=c.last)||A[A.length-1],first=k=>(A.find(c=>c.k===k)||{first:1e9}).first;
// чотири картинки історії (ключі 11, 21, 31, 41 лишились старі): перед першим полем із новим виглядом
const PIC={};[11,21,31,41].forEach((k,i)=>{const c=A.find(c=>c.look===i+1);if(c)PIC[k]=c.first});
G.Ch={all:A,of,first,look:id=>of(id).look,
 // номер картинки, що стоїть перед рівнем id, або 0;  і навпаки
 pic:id=>+Object.keys(PIC).find(k=>PIC[k]===id)||0,picAt:k=>PIC[k]||1e9,
 // доки показуємо весь ланцюг наперед: до свистка;  доки внизу «Не лиши двох одного кольору»: до бочки
 full:Math.min(first('svyst'),first('want'),first('kin'))-1,goalTill:Math.min(first('bochka'),first('shchyt'))-1,
 // смуги одного вигляду для мапи: [{a,b,look}], a і b це номери рівнів
 segs:A.reduce((r,c)=>{const q=r[r.length-1];if(q&&q.look===c.look)q.b=c.last;else r.push({a:c.first,b:c.last,look:c.look});return r},[])}})(globalThis.PID=globalThis.PID||{});

// Розділи: де починаються й кінчаються, як звуться, який вигляд мають. Усе рахується з рівнів (L.ch), номерів тут нема.
// Номери рівнів більше ніде не писати: питати G.Ch.
(function(G){
'use strict';
// ключ: [назва, вигляд поля 0-4 (G.Field.LOOK)]
const T={dvir:G.T.a(['',0],{0:'rozdily.t.dvir.0'}),stina:G.T.a(['',0],{0:'rozdily.t.stina.0'}),korol:G.T.a(['',1],{0:'rozdily.t.korol.0'}),x1:G.T.a(['',1],{0:'rozdily.t.x1.0'}),bochka:G.T.a(['',2],{0:'rozdily.t.bochka.0'}),shchyt:G.T.a(['',2],{0:'rozdily.t.shchyt.0'}),x2:G.T.a(['',3],{0:'rozdily.t.x2.0'}),svyst:G.T.a(['',3],{0:'rozdily.t.svyst.0'}),want:G.T.a(['',3],{0:'rozdily.t.want.0'}),kin:G.T.a(['',4],{0:'rozdily.t.kin.0'}),x3:G.T.a(['',4],{0:'rozdily.t.x3.0'}),druh:G.T.a(['',0],{0:'rozdily.t.druh.0'}),gate:G.T.a(['',0],{0:'rozdily.t.gate.0'}),love:G.T.a(['',1],{0:'rozdily.t.love.0'}),son:G.T.a(['',2],{0:'rozdily.t.son.0'}),x4:G.T.a(['',2],{0:'rozdily.t.x4.0'}),dawn:G.T.a(['',3],{0:'rozdily.t.dawn.0'}),obmin:G.T.a(['',3],{0:'rozdily.t.obmin.0'}),walk:G.T.a(['',4],{0:'rozdily.t.walk.0'}),mon:G.T.a(['',4],{0:'rozdily.t.mon.0'}),arb:G.T.a(['',4],{0:'rozdily.t.arb.0'}),fin:G.T.a(['',4],{0:'rozdily.t.fin.0'})};
const A=[];G.LEVELS.forEach((L,i)=>{const t=T[L.ch]||['',0],q=A[A.length-1];if(q&&q.k===L.ch)q.last=i+1;else A.push({k:L.ch,get n(){return t[0]},look:t[1],first:i+1,last:i+1})});
const of=id=>A.find(c=>id>=c.first&&id<=c.last)||A[A.length-1],first=k=>(A.find(c=>c.k===k)||{first:1e9}).first;
// чотири картинки історії (ключі 11, 21, 31, 41 лишились старі): перед першим полем із новим виглядом
const PIC={};[11,21,31,41].forEach((k,i)=>{const c=A.find(c=>c.look===i+1);if(c)PIC[k]=c.first});
// ще дві між горою листів і троном: перед сонями й перед Гнатом, що йде під стрілами
for(const[k,ch]of[[51,'son'],[61,'walk']]){const c=A.find(c=>c.k===ch);if(c)PIC[k]=c.first}
G.Ch={all:A,of,first,look:id=>of(id).look,
 // номер картинки, що стоїть перед рівнем id, або 0;  і навпаки
 pic:id=>+Object.keys(PIC).find(k=>PIC[k]===id)||0,picAt:k=>PIC[k]||1e9,
 // доки показуємо весь ланцюг наперед: до свистка;  доки внизу «Не лиши двох одного кольору»: до бочки
 full:Math.min(first('svyst'),first('want'),first('kin'))-1,goalTill:Math.min(first('bochka'),first('shchyt'))-1,
 // смуги одного вигляду для мапи: [{a,b,look}], a і b це номери рівнів
 segs:A.reduce((r,c)=>{const q=r[r.length-1];if(q&&q.look===c.look)q.b=c.last;else r.push({a:c.first,b:c.last,look:c.look});return r},[])}})(globalThis.PID=globalThis.PID||{});
/* etap4 */

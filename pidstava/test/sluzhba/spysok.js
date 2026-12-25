// УСЕ, ЩО Є В ПАНЕЛЬЦІ. Нова вкладка: ще один T.list.push. Чого в збірці нема, те ховає is() або порожній рядок.
//  n: назва вкладки, is(): чи показувати, rows(число): рядки згори вниз
//  num:{k,min,max,def(),name(число)}: угорі число з клавішами; набране приходить у rows. Не треба числа, не пиши num
//  {b:[[напис, що робити, {sub, kind:'gold', main:1, keep:1}], …], per: скільки в ряд}: кнопки; keep: панелька лишається відкритою
//  {s: напис, head:1}: head тримається наступного рядка
(function(W){
'use strict';
const T=W.PIDTEST,G=W.PID,{S,P,Scr}=G,N=T.N,D=T.dani,lud=n=>{const a=n%10,b=n%100;return a===1&&b!==11?'людина':a>1&&a<5&&(b<12||b>14)?'людини':'людей'};

T.list.push({n:'Рівень',num:{k:'riv',min:1,max:999,def:()=>Scr.at==='play'&&P.id<=N&&!G.School.on?P.id:Scr.at==='camp'&&Scr.camp&&Scr.camp.id<=N?Scr.camp.id:T.lv(S.d.cur),name:v=>v>=1&&v<=N?G.LEVELS[v-1].name||'':'рівнів усього '+N},rows:v=>{const l=T.lv(v);return[
 {b:[['Відкрити рівень '+l,()=>T.riven(l),{kind:'gold',main:1}]],h:44,fs:16},
 {b:[['Ніби вперше',()=>T.first(l),{sub:'з уроками й людьми на ту мить'}],['Виграти за мене',()=>T.win(l),{sub:'гра сама зробить ходи'}]],h:46},
 {b:[['Вечір після нього',()=>T.evening(l),{sub:'хто прийшов, що збудували'}],G.Road&&['Поле дороги '+Math.max(1,v),()=>T.road(Math.max(1,v)),{sub:'те, що після трону'}]],h:46}]}});

T.list.push({n:'Село',is:()=>!!G.Selo,num:{k:'lud',min:0,max:3000,def:T.people,name:v=>lud(v)+(v===T.people()?', як зараз':'')},rows:v=>{const St=T.stages(),B=T.buds();return[
 {b:[['Показати село, де '+v+' '+lud(v),()=>T.setPeople(v),{kind:'gold',main:1}]],h:44,fs:16},
 St.length>1&&{b:St.map(s=>[s.name,()=>T.setPeople(s.n),{sub:'від '+s.n}])},
 {b:[['Повторити останній вечір',()=>T.evening(T.last()),{sub:'після рівня '+T.last()}]],h:42},
 {s:'Подивитись, як це будували:',fs:13,head:1},
 {b:B.map(b=>[b.bud,()=>T.build(b),{sub:b.need+' '+lud(b.need)}]),per:B.length>15?4:3,h:38,fs:13}]}});

T.list.push({n:'Гра',rows:()=>[
 {b:[['Усе пройдено',T.all,{kind:'gold',main:1,sub:'усі рівні, усі люди, головне меню'}]],h:48,fs:16},
 {b:[['Новий гравець',T.clean,{sub:'з нуля, з історією й навчанням'}]],h:46},
 {b:[['Фінал',T.finale,{sub:'тронна зала'}],['Сховати «Тест»',T.hide,{sub:'поки не оновиш сторінку'}]],h:46},
 G.Kraina&&{b:[['Країна',T.kraina,{sub:'мапа з краями дороги'}]],h:44},
 {s:'Тут окреме збереження. Твоя справжня гра й твій поступ у ній не міняються, хоч що тут натискай.',fs:13.5},
 {s:()=>'Зараз: '+T.where()+', відкрито '+Math.min(S.d.open,N)+' з '+N+', '+T.people()+' '+lud(T.people())+'.',fs:13.5},
 {s:'Версія гри '+D.v+', рівнів '+N+', сторінку зібрано '+D.when+'.',fs:13.5}]});
})(globalThis);

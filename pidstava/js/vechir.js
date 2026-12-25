// Вечір між рівнями: після села щонайбільше один екран, решта чекає наступного вечора.
// Черга: спершу навчання (без нього новий рівень не зрозуміти), далі картина розділу, далі картинка історії, і лише тоді реклама.
// Нічого не зберігає: чи картину вже бачили, знає S.d.nah.al, чи історію, знає S.d.seen.ist*.
(function(G){
'use strict';
const S=G.S,Scr=G.Scr,N=()=>G.LEVELS.length,Ve={used:false};
// рівень, який відкриє «Далі»
Ve.next=()=>{const c=Scr.camp;if(!c)return 0;let i=c.id+1;while(i<S.d.open&&i<=N()&&S.d.done[i])i++;return i};
// чи стане перед рівнем навчання
Ve.urok=id=>{const L=G.LEVELS[id-1];return!!L&&G.School.need({...L,trick:L.trick||L.later&&S.d.done[L.from]&&L.later}).length>0};
// картині розділу сьогодні є місце. Після останнього рівня вечорів уже не буде, там усе як було
Ve.free=()=>{const i=Ve.next();return i>N()||!Ve.urok(i)};
// історія: картинка, до якої щойно дійшли й ще не бачили. Далеко позаду (старе збереження) не показуємо, вона є в меню
const LATE=6;
Ve.ist=id=>G.Istoria.IDS.find(k=>G.Istoria.CH[k]&&G.Ch.picAt(k)<=id&&id-G.Ch.picAt(k)<=LATE&&!S.d.seen['ist'+k])||0;
// чи відкриється після «Далі» ще щось, крім рівня: реклама тоді мовчить
Ve.busy=()=>{const i=Ve.next();return i<=N()&&(Ve.urok(i)||i===S.d.open&&!S.d.done[i]&&!!Ve.ist(i))};
{const tc=Scr.toCamp;Scr.toCamp=function(){Ve.used=false;return tc.apply(this,arguments)}}
G.Vechir=Ve})(globalThis.PID=globalThis.PID||{});

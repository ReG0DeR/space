// УСІ МІСЦЯ ДЛЯ РЕКЛАМИ Й ПОКУПОК ТУТ. Зараз це лише позначки: нічого не вантажать і нічого не коштують.
(function(G){
'use strict';
const Ads={
 // ВИМИКАЧІ. hint: false — підказки без ліміту й без відео. true — перша на рівні вільна, кожна наступна за відео
 on:{hint:false},
 hint2:()=>Ads.on.hint&&G.P.helps>=1&&!G.P.L.must,
 // коли пропонувати ще один фокус: з 11-го рівня, після другого програшу, раз на поле, лише коли він справді рятує (saves рахує розв'язувач)
 // на рівні, де вчимо обмін (must), нічого не продаємо в обхід уроку
 extraTap:saves=>!G.P.L.must&&G.P.id>=11&&G.P.losses>=2&&!G.P.extra&&G.P.L.taps>0&&saves,
 // показати місце під відео й віддати нагороду
 show(place,reward){Ads.log.push(place);const back=G.Scr.sheet&&G.Scr.sheet.k==='lose'?G.Scr.sheet:null;G.Scr.open({k:'ad',place,reward,back})},
 log:[]};
G.Ads=Ads})(globalThis.PID=globalThis.PID||{});

// Підмога: програв чесно, і з твоїх сіл сам підходить віз людей на один наступний бій. Задарма, раз на кілька боїв, тиснути нічого не треба.
// Видно на кнопці «Ще раз, +45», у числі під замком у наступному бою й возом коло замку на мапі. Назавжди людей не додає: MD.S.pom живе до кінця наступного бою.
// Здався навмисно (не бився) чи виграв, підмоги нема: Hra.D.ls росте лише в того, хто бився.
(function(G){
'use strict';
const Z={boiv:3,raz:3,chastka:.1};// від якого бою; раз на скільки боїв; яка частка твоїх людей
const KEY='kordon-viz';let k=-99,on=0;
try{const q=+localStorage.getItem(KEY);if(Number.isInteger(q)&&q>0)k=q;for(const s of['kordon-reklama','kordon-proba'])localStorage.removeItem(s)}catch(e){}
const kil=n=>Math.max(10,Math.round(n*Z.chastka/5)*5);
G.Viz={Z,
 // мапа щойно записала поразку
 porazka(){const D=G.MD,d=G.Hra&&G.Hra.D,S=G.Hra&&G.Hra.S;if(!D||!d||!S)return 0;if(k>d.n)k=-99;if(!(d.ls>0)||d.n<Z.boiv||d.n-k<Z.raz)return 0;const q=kil(D.me());k=d.n;D.dar(q);D.save();S.pid=q;try{localStorage.setItem(KEY,String(k))}catch(e){}return q},
 // віз на мапі стоїть, поки люди чекають на бій
 krok(){const M=G.Mapa,D=G.MD;if(!M||!M.karavan||!M.at||!D||M.at()!=='map'||D.S.pod)return;const p=D.S.pom|0;if(p!==on){on=p;M.karavan(p||null,null)}},get on(){return on}};
if(G.document&&G.document.body&&G.setInterval)G.setInterval(()=>G.Viz.krok(),400)
})(typeof globalThis!=='undefined'?globalThis:window);

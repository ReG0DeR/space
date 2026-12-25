// Перші дванадцять рівнів: нові поля під тими самими ключами (uid), тож збереження не переїжджають. Стоїть одразу після levels.js.
// Кожне поле вчить одного; навмання виграють дедалі рідше. Добір і заміри: gra-novi/pochatok/test (gen.cjs, vyp.cjs).
(function(G){
'use strict';
// слова початку живуть у таблицях мов: levels.*.name, levels.*.ask, pochatok.*
const W={"uk":{}};
const T0=G.T&&G.T.add?G.T:null;if(T0)for(const l in W)T0.add(l,W[l]);
// доки в словнику нема нових ключів, беремо сусідні з тими самими словами
const AL={'pochatok.dali':'screens.dali','pochatok.shche-raz':'screens.spochatku'};
G.PW=(k,p)=>{const r=T0?T0(k,p):W.uk[k];return r&&r!==k?r:T0?T0(AL[k]||k,p):''};
const T={
 dvir1:{taps:0,min:1,hero:[3,6],sol:[1],u:[[1,3,1],[5,2,0]]},
 dvir2:{taps:1,min:1,hero:[3,6],sol:[0],u:[[2,1,0],[5,2,0],[1,4,1]]},
 dvir3:{taps:1,min:1,hero:[3,6],sol:[0],u:[[0,1,1],[5,1,1],[2,2,0],[0,4,4],[5,7,0]]},
 dvir4:{taps:1,min:1,hero:[3,6],sol:[0],u:[[1,1,0],[3,1,1],[6,1,0],[4,3,1],[1,6,1],[6,8,0]]},
 dvir5:{taps:1,min:1,hero:[3,6],sol:[0],u:[[1,1,0],[4,1,2],[6,1,0],[3,2,1],[0,4,0],[6,6,1],[3,8,1]]},
 dvir6:{taps:1,min:1,hero:[3,6],sol:[0],u:[[2,1,2],[6,2,2],[3,3,3],[6,4,3],[1,6,1],[6,8,1]]},
 dvir7:{taps:2,min:2,hero:[3,4],sol:[0,5],u:[[2,1,0],[6,1,1],[0,6,2],[2,6,1],[5,6,0],[1,8,0],[4,8,0]]},
 dvir8:{taps:1,min:1,hero:[3,7],sol:[2],u:[[2,1,1],[4,2,3],[1,3,0],[6,3,0],[2,4,0],[1,5,1],[1,7,1],[6,7,3]]},
 dvir9:{taps:2,min:2,hero:[3,7],sol:[0,1],u:[[6,1,4],[1,2,2],[5,2,3],[0,3,2],[4,4,4],[0,7,3],[6,7,2],[5,8,3]]},
 dvir10:{taps:1,min:1,hero:[3,7],sol:[2],u:[[5,4,0],[2,2,0],[4,2,0],[1,7,3],[4,0,3],[0,3,3],[3,1,2],[0,0,2]]},
 stina1:{taps:1,min:1,hero:[3,7],sol:[1],u:[[1,0,2],[6,0,1],[0,3,0],[5,3,1],[6,5,0]],w:[[4,6]]},
 stina2:{taps:1,min:1,hero:[3,7],sol:[3],u:[[2,0,3],[4,0,1],[6,0,2],[1,2,2],[3,2,3],[6,3,2],[5,4,1]],w:[[1,6],[4,6]]}};
G.LEVELS.forEach((L,i)=>{const t=T[L.uid];if(!t)return;const o=G.LEVELS[i]={...L,...t,type:'any',u:t.u.map(q=>({x:q[0],y:q[1],c:q[2]}))};delete o.info;const N={name:'levels.'+L.uid+'.name',ask:'levels.'+L.uid+'.ask'};if(T0)T0.o(o,N);else for(const k in N)o[k]=W.uk[N[k]];if(t.w)o.w=t.w;else delete o.w});
G.PERSHI=Object.keys(T).length})(globalThis.PID=globalThis.PID||{});

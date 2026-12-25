// Тестова сторінка живе на тому самому сайті, що й гра, а пам'ять браузера в них спільна. Тому тут уся пам'ять іде через шов:
// кожен ключ, який би код гри не назвав, лягає під «pidstava-test:», і до справжнього збереження звідси не дістатись ні читанням, ні записом.
// Стоїть найпершим у сторінці. Не вдалося підмінити, то гра не запускається зовсім.
(function(W){
'use strict';
const PRE='pidstava-test:';
const wrap=real=>{const keys=()=>{const r=[];for(let i=0;i<real.length;i++){const k=real.key(i);if(k.startsWith(PRE))r.push(k.slice(PRE.length))}return r};
 const s={lock:false,getItem:k=>real.getItem(PRE+k),setItem(k,v){if(!s.lock)real.setItem(PRE+k,String(v))},removeItem(k){if(!s.lock)real.removeItem(PRE+k)},clear(){if(!s.lock)for(const k of keys())real.removeItem(PRE+k)},key:i=>{const k=keys()[i];return k===undefined?null:k},get length(){return keys().length}};return s};
const T=W.PIDTEST={ok:false,PRE,list:[]};
try{for(const n of['localStorage','sessionStorage']){let real=null;try{real=W[n]}catch(e){}
  const mine=real?wrap(real):wrap({length:0,key(){return null},getItem(){throw Error('нема пам’яті')},setItem(){throw Error('нема пам’яті')},removeItem(){}});
  Object.defineProperty(W,n,{configurable:true,get:()=>mine});if(W[n]!==mine)throw Error(n)}
 // подія від справжньої гри в іншій вкладці сюди не доходить
 if(W.addEventListener)W.addEventListener('storage',e=>{if(!e.key||!e.key.startsWith(PRE))e.stopImmediatePropagation()},true);
 T.ok=true}catch(e){T.why=String(e);
 if(W.document){document.documentElement.innerHTML='<body style="background:#1a1233;color:#fff;font:18px system-ui;padding:30px">Цей браузер не дає відокремити тестову пам’ять, тому тестова сторінка тут не відкривається. Твоя гра не зачеплена.</body>';if(W.stop)W.stop()}throw e}
})(globalThis);

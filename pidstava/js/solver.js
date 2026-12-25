// Розв'язувач шматочками: рахує між кадрами, щоб телефон не завмирав. Питає правила, своїх не має.
(function(G){
'use strict';const R=G.R;const memo=new Map();let job=null;
function*bfs(L,s0,cap,tricks,dr){const depth=L.taps?L.taps-s0.taps:9,M={...L,taps:0};let fr=[[{...s0,over:null,tr:tricks?s0.tr:0,dr:dr?s0.dr:0},[]]],n=0;const seen=new Set();
 for(let d=0;d<depth;d++){const nx=[];if(dr)for(const[s,p]of fr.slice())if(s.dr)for(const m of R.friends(M,s)){const z=R.friend(M,s,m)[0];if(z.over==='win')return p.concat([m]);if(!z.over)fr.push([z,p.concat([m])]);if(fr.length%40===0)yield}
  if(tricks&&M.trick==='ob')for(const[s,p]of fr.slice())if(s.tr)for(const m of R.acts(M,s))if(Array.isArray(m)){const z=R.act(M,s,m)[0];if(z.over==='win')return p.concat([m]);if(!z.over)fr.push([z,p.concat([m])]);if(fr.length%40===0)yield}
  for(const[s,p]of fr)for(const m of tricks?R.acts(M,s):R.legal(M,s)){if(m[0]==='ob')continue;const[z]=R.act(M,s,m);if(z.over==='win')return p.concat([m]);n++;if(n%12===0)yield;if(z.over)continue;if(n>cap)return undefined;if(d<depth-1){const k=R.key(z);if(!seen.has(k)){seen.add(k);nx.push([z,p.concat([m])])}}}fr=nx;if(!fr.length)return null}return null}
// спершу шукаємо без фокусів героя, тоді з ними
function*find(L,s){let r=yield*bfs(L,s,45000,0);if(r===null&&s.tr&&L.trick)r=yield*bfs(L,s,45000,1);
 // друг останній: якщо можна й без нього, лампа веде без нього
 if(r===null&&s.dr&&L.dr){r=yield*bfs(L,s,45000,0,1);if(r===null&&s.tr&&L.trick)r=yield*bfs(L,s,45000,1,1)}return r}
const kk=(L,s)=>L.id+(L.trick||'')+(L.dr||'')+'|'+L.taps+'|'+s.taps+'|'+R.key(s);
const S={bfs,find,
 // відповідь у пам'яті: список дотиків, null нема, undefined не знаємо
 get:(L,s)=>memo.get(kk(L,s)),known:(L,s)=>memo.has(kk(L,s)),
 // відоме рішення веде далі саме: якщо пішли за ним, рахувати нічого
 ask(L,s,cb){if(s.over){job=null;return}const k=kk(L,s);if(memo.has(k)){job=null;S.done(L,s,memo.get(k),cb);return}job={L,s,k,g:find(L,s),cb}},
 done(L,s,r,cb){if(cb)cb(r);else if(G.P.st===s||G.P.st&&R.key(G.P.st)===R.key(s)){if(r===null)G.P.setDead()}},
 step(ms){if(!job)return;const t=G.time();do{const r=job.g.next();if(r.done){const j=job;job=null;memo.set(j.k,r.value);if(memo.size>400)memo.delete(memo.keys().next().value);if(r.value&&r.value.length>1){let s=j.s;const M=j.L;for(let i=0;i<r.value.length-1;i++){s=R.act(M,s,r.value[i])[0];if(s.over)break;memo.set(kk(M,s),r.value.slice(i+1))}}S.done(j.L,j.s,r.value,j.cb);return}}while(G.time()-t<ms)},
 wake(){},busy:()=>!!job,
 // останній стан, з якого ще можна виграти. Рахуємо з кінця, по одному
 // Спершу без друга: хто про нього не згадав, тому такий стан усе одно глухий кут
 *rescue(L,hist){if(L.dr&&hist.some(s=>s.dr)){const r=yield*S.back(L,hist.map(s=>({...s,dr:0})));if(r>=0)return r}const r=yield*S.back(L,hist);return r<0?0:r},
 *back(L,hist){for(let i=hist.length-1;i>=0;i--){const s={...hist[i],over:null};if(hist[i].over||L.taps&&s.taps>=L.taps)continue;let r;const k=kk(L,s);if(memo.has(k))r=memo.get(k);else{const g=find(L,s);for(;;){const q=g.next();if(q.done){r=q.value;break}yield}memo.set(k,r)}if(r!==null)return i}return -1}};
G.time=()=>globalThis.performance&&performance.now?performance.now():Date.now();
G.Solver=S})(globalThis.PID=globalThis.PID||{});

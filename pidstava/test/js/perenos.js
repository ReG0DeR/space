// Перенос збережень між наборами рівнів. Рівень має сталий ключ (uid), збереження пише номер набору (pk) і номери рівнів у ньому.
// G.PACKS: ключі рівнів кожного набору, що вже виходив (пише test/sync-levels.cjs). Нема pk у збереженні, то це перша гра на 50 рівнів.
(function(G){
'use strict';
// куди ставити людину, чийого рівня в новому наборі вже нема: на початок першого розділу з тим, чого вона ще не бачила
const TO=n=>n<=4?'dvir'+(2*n-1):n<=6?'stina1':n===7?'korol1':n<=10?'bochka1':n<=12?'shchyt1':n<=15?'svyst1':n===16?'want1':n===17?'kin1':n<=20?'druh1':n<=22?'gate1':n<=25?'love1':n<=27?'son1':n<=30?'dawn1':n<=32?'obmin1':n<=35?'walk1':n<=40?'mon1':n<=43?'arb1':'fin1';
const int=(v,a)=>Number.isInteger(v)&&v>=a;
G.Moves={
 up(q){ // міняє розібране збереження на місці; зіпсоване не чіпає, далі його перевірить S.load
  if(!q||typeof q!=='object'||Array.isArray(q))return q;const pk=q.pk|0,P=G.PACKS&&G.PACKS[pk],C=G.LEVELS.map(l=>l.uid),N=C.length;if(pk===G.PK||!P)return q;
  const at=u=>C.indexOf(u)+1,go=i=>{const u=P[i-1];if(!u)return 0;const k=at(u);if(k)return k;const t=/^a\d+$/.test(u)?at(TO(+u.slice(1))):0;if(t)return t;for(let j=i;j<P.length;j++){const z=at(P[j]);if(z)return z}return 1};
  const dn=q.done&&typeof q.done==='object'?q.done:{},won=!!dn[P.length],D={};for(const k in dn){const n=at(P[k-1]);if(n)D[n]=dn[k]}
  if(won)D[N]=1;const op=int(q.open,1)?q.open:1;q.open=won?N+1:Math.min(N,Math.max(1,go(Math.min(op,P.length))));
  const cu=int(q.cur,1)?at(P[q.cur-1]):0;q.cur=cu&&cu<=q.open?cu:Math.min(q.open,N);q.done=D;
  if(Array.isArray(q.band))q.band=q.band.map(b=>b&&typeof b==='object'?{...b,l:b.l>1000?b.l:at(P[(b.l|0)-1])}:b);
  if(q.game&&typeof q.game==='object'&&!q.game.e)q.game=null; // початий рівень почнеться наново: поле під тим самим ключем могло змінитись, і старі дотики на ньому не ті
  q.pk=G.PK;return q}}})(globalThis.PID=globalThis.PID||{});

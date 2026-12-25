// Чому звідси вже не виграти: одна правдива причина словами, порахована зі стану поля.
(function(G){
'use strict';const R=G.R;
const COL=['руді','сині','фіолетові','зелені','жовті'],GEN=['рудих','синіх','фіолетових','зелених','жовтих'],CNT=['','один','двоє','троє','четверо','п’ятеро','шестеро','семеро','восьмеро','дев’ятеро','десятеро'],NUM=['нуль','один','два','три','чотири','п’ять','шість'];
const foc=n=>n===1?'хід':n<5?'ходи':'ходів';
const W={
 text(L,s,friend){const U=R.who(L,s),al=U.map((_,i)=>i).filter(i=>s.live[i]);if(friend){const f=U.findIndex((u,i)=>u.k==='F'&&!s.live[i]&&!(s.jo||[]).includes(i));const n=f>=0&&U[f].name;return n?'Зачепили друга: на лінії '+n:'Зачепили друга'}
  if(L.must&&s.tr)return L.trick==='ob'?'Сам дотик не врятує. Спершу поміняй двох місцями':'Сам дотик не врятує. Спершу свисни';
  const arm=al.filter(i=>R.archer(U[i])),by={};arm.forEach(i=>by[U[i].c]=(by[U[i].c]||0)+1);const hs=Object.keys(by),king=al.some(i=>U[i].k==='K');
  if(arm.length&&arm.every(i=>s.zz[i])&&!(L.taps&&s.taps>=L.taps))return'Усі сплять, і стріляти нікому';
  if(king){if(!arm.length)return al.some(i=>U[i].k==='M')?'Стріляти в короля вже нікому':'Лишився сам король, і стріляти нікому';const kc=[...new Set(al.filter(i=>U[i].k==='K').map(i=>U[i].c))];if(hs.length===1&&kc.length===1&&+hs[0]===kc[0])return'Лишились самі лицарі короля, а вони в нього не ціляться';if(W.wall(L,s))return'Короля ховає стіна, звідси його не дістати';return'Короля звідси вже ніяк не дістати'}
  const out=L.taps&&s.taps>=L.taps;if(hs.length===1&&by[hs[0]]>1&&out)return'Ходи скінчились, а лишилось '+(CNT[by[hs[0]]]||by[hs[0]])+' '+GEN[hs[0]];if(out)return'Ходи скінчились, а на полі ще '+(CNT[arm.length]||arm.length);
  const wall=W.wall(L,s);
  // один колір: за хід свій збиває одного свого, та й усе
  if(hs.length===1&&by[hs[0]]>1){const n=by[hs[0]],h='Лишились самі '+COL[hs[0]]+', їх '+(CNT[n]||n);return wall?h+(n===2?', а між ними стіна':', а декого ховає стіна'):h+(al.some(i=>'BH'.includes(U[i].k||'-'))?'. Сварити їх ні з ким':'. За хід тепер падає лише один')}
  const left=L.taps?L.taps-s.taps:0,need=W.need(L,s);if(L.taps&&need&&need>left)return'Треба ще '+NUM[need]+' '+foc(need)+', а '+(left===1?'лишився один':'лишилось '+NUM[left]);return wall?'Стріли спиняє стіна, звідси вже ніяк':'Звідси вже ніяк, вернись трохи назад'},
 // чи винна стіна: без стін звідси ще можна було б виграти, а з ними ні
 wall(L,s){if(!L.w||!L.w.length)return false;const g=G.Solver.bfs({...L,w:[]},{...s,over:null},900,0),t=G.time();for(;;){const r=g.next();if(r.done)return!!r.value;if(G.time()-t>25)return false}},
 // скільки фокусів бракує насправді: короткий пошук без ліміту
 need(L,s){const g=G.Solver.bfs({...L,taps:0},{...s,over:null},900,0);const t=G.time();for(;;){const r=g.next();if(r.done)return r.value?r.value.length:0;if(G.time()-t>25)return 0}}};
G.Why=W})(globalThis.PID=globalThis.PID||{});

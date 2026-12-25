// Чому звідси вже не виграти: одна правдива причина словами, порахована зі стану поля.
(function(G){
'use strict';const R=G.R;
const CNT=G.T.list('why.cnt'),NUM=G.T.list('why.num');
const W={
 text(L,s,friend){const U=R.who(L,s),al=U.map((_,i)=>i).filter(i=>s.live[i]);if(friend){const f=U.findIndex((u,i)=>u.k==='F'&&!s.live[i]&&!(s.jo||[]).includes(i));const n=f>=0&&U[f].name;return n?G.T('why.druh-na-linii',{v:G.T.im(n)}):G.T('why.zachepyly-druha')}
  if(L.must&&s.tr)return L.trick==='ob'?G.T('why.sam-dotyk-ne-vriatuie'):G.T('why.sam-dotyk-ne-vriatuie-2');
  const arm=al.filter(i=>R.archer(U[i])),by={};arm.forEach(i=>by[U[i].c]=(by[U[i].c]||0)+1);const hs=Object.keys(by),king=al.some(i=>U[i].k==='K');
  if(arm.length&&arm.every(i=>s.zz[i])&&!(L.taps&&s.taps>=L.taps))return G.T('why.usi-spliat-i-striliaty');
  if(king){if(!arm.length)return al.some(i=>U[i].k==='M')?G.T('why.striliaty-v-korolia-vzhe'):G.T('why.lyshyvsia-sam-korol-i');const kc=[...new Set(al.filter(i=>U[i].k==='K').map(i=>U[i].c))];if(hs.length===1&&kc.length===1&&+hs[0]===kc[0])return G.T('why.lyshylys-sami-lytsari-korolia');if(W.wall(L,s))return G.T('why.korolia-khovaie-stina-zvidsy');return G.T('why.korolia-zvidsy-vzhe-niiak')}
  const out=L.taps&&s.taps>=L.taps;if(hs.length===1&&by[hs[0]]>1&&out)return G.T('why.khody-odyn-kolir',{n:by[hs[0]],a:CNT[by[hs[0]]]||by[hs[0]],c:G.T.kol(hs[0])});if(out)return G.T('why.khody',{n:arm.length,a:CNT[arm.length]||arm.length});
  const wall=W.wall(L,s);
  // один колір: за хід свій збиває одного свого, та й усе
  if(hs.length===1&&by[hs[0]]>1){const n=by[hs[0]],kd=wall?(n===2?'stina2':'stina'):al.some(i=>'BH'.includes(U[i].k||'-'))?'nikoho':'po-odnomu';return G.T('why.odni.'+kd,{c:G.T.kol(hs[0]),n,a:CNT[n]||n})}
  const left=L.taps?L.taps-s.taps:0,need=W.need(L,s);if(L.taps&&need&&need>left)return G.T('why.treba-shche',{n:need,a:NUM[need],l:left,b:NUM[left]});return wall?G.T('why.strily-spyniaie-stina-zvidsy'):G.T('why.zvidsy-vzhe-niiak-vernys')},
 // чи винна стіна: без стін звідси ще можна було б виграти, а з ними ні
 wall(L,s){if(!L.w||!L.w.length)return false;const g=G.Solver.bfs({...L,w:[]},{...s,over:null},900,0),t=G.time();for(;;){const r=g.next();if(r.done)return!!r.value;if(G.time()-t>25)return false}},
 // скільки фокусів бракує насправді: короткий пошук без ліміту
 need(L,s){const g=G.Solver.bfs({...L,taps:0},{...s,over:null},900,0);const t=G.time();for(;;){const r=g.next();if(r.done)return r.value?r.value.length:0;if(G.time()-t>25)return 0}}};
G.Why=W})(globalThis.PID=globalThis.PID||{});

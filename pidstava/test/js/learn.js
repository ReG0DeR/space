// Навчання без вікон: рука, що показує раз, і одне слово там, де картинки мало.
(function(G){
'use strict';
const{V,P,U,S,clamp}=G;const Le={cur:null,t:0};
const seen=k=>S.d.seen[k],mark=k=>{if(!seen(k)){S.d.seen[k]=1;S.save()}};
Le.pick=function(id){Le.cur=null;Le.t=0;const tk=P.trick();if(tk&&!seen(tk)){Le.cur={k:'btn',wait:500};return Le.cur}if(seen('skip'))return null;if(!seen('hold')&&id<=8)Le.cur={k:'hold',wait:1800};else if(id===1&&!S.d.done[1])Le.cur={k:'tap',wait:6000};else if(id===2&&!S.d.done[2])Le.cur={k:'tap2',wait:12000};return Le.cur};
Le.done=k=>mark(k);
// на кого показати: хід, що справді виграє, коли він відомий
function target(){const L=P.level(),r=G.Solver.get(L,P.st);const i=r&&r.length?r[0]:G.R.legal(L,P.st)[0];return P.u[i]}
Le.step=function(dt){if(!seen('tcalc16')&&P.id>G.Ch.full&&P.L&&!P.L.goal&&!G.School.on&&G.Scr.at==='play'&&!G.Scr.sheet&&!P.busy&&P.firstTap&&P.hero&&!P.ribbon){G.Scr.title=null;Le.tip('calc');mark('tcalc16')}if(P.down&&P.held>420&&P.sel>=0)mark('hold');const c=Le.cur;if(!c||G.Scr.at!=='play'||G.Scr.sheet)return;if(P.busy||P.over||P.down){Le.t=0;if(!P.firstTap&&c.k!=='tap2')Le.cur=null;if(P.down&&c.k==='tap')Le.t=-4000;return}Le.t+=dt};
Le.draw=function(x){Le.glow(x);const c=Le.cur;
 // одна рука за раз: спершу друг, якого ще не кликали
 if(c&&G.Druh&&G.Druh.on()&&G.Druh.has()&&!seen('du')&&!P.busy){Le.t=0;return}
 if(!c||P.busy||P.over||P.down||G.Scr.sheet||Le.t<c.wait||c.k==='hold'&&seen('hold'))return;if(c.k==='btn'){const q=G.Scr.trickAt;if(!q||P.mode){if(P.mode)Le.cur=null;return}const t=Le.t-c.wait,z=(t%1500)/1500,dn=z>.42&&z<.62;x.save();x.globalAlpha=clamp(t/250,0,1);U.hand(x,q[0]+3,q[1]+q[2]*(dn?.1:.3),q[2]*.95,dn?-1:0);x.restore();return}
 const u=target();if(!u||u.st!=='up')return;const t=Le.t-c.wait,hold=c.k==='hold',per=hold?2600:1500,q=(t%per)/per,a=clamp(t/250,0,1),px=V.X(u.x,u.y),py=V.Y(u.x,u.y),s=V.c*.82;
 const dn=hold?q>.22&&q<.86:q>.42&&q<.62,k=dn?-1:0;x.save();x.globalAlpha=a*(hold||t<per*6?1:.8);if(dn){x.strokeStyle='#fff';x.lineWidth=3;const e=hold?clamp((q-.22)/.5,0,1):(q-.42)/.2;x.globalAlpha=a*(hold?.95:1-e);x.beginPath();x.arc(px,py,hold?V.c*.5:V.c*(.3+e*.5),-Math.PI/2,-Math.PI/2+Math.PI*2*(hold?e:1));x.stroke();x.globalAlpha=a}
 U.hand(x,px+4,py+V.c*.16+(dn?0:V.c*.16),s,k);if(hold){G.Chomu.holdWord(x,px,py)}x.restore()};
// поради на місці: слід після першого довгого ланцюга, лампа після першого програшу. Кожна один раз
const TIP={sorry:['Лицар влучив у свого. За такого ніхто не мстить, тож стрілянина спинилась.'],stray:['Стріла влучає в першого, хто стоїть на дорозі. Далі мстить уже його колір.'],calc:['Пунктир тепер показує три перші постріли. А вгорі видно, скільки кого лишиться.'],lamp:['Застряг? Лампа покаже наступний хід. Тисни скільки завгодно.','hint']};
Le.tip=k=>{if(seen('t'+k)&&k!=='calc'||G.School.on||P.over||P.deadShown||P.dead)return;mark('t'+k);if(k==='sorry'||k==='stray')mark('i'+k);P.ribbon={s:TIP[k][0],t:200,k,tip:TIP[k][1]||'-'}};
Le.after=ev=>{if(ev.some(e=>e.t==='sorry')&&!seen('tsorry'))Le.tip('sorry');else if(!ev.some(e=>e.t==='sorry')&&ev.some((e,i)=>e.t==='shot'&&!e.wall&&!e.bolt&&e.v!==e.meant&&ev.slice(i).some(z=>z.t==='angry'&&z.v===e.v)))Le.tip('stray')};
Le.glow=x=>{const r=P.ribbon;if(!r||!r.tip||P.over)return;const h=U.hits().find(z=>z.id===r.tip);if(h)G.School.glow(x,[h.x,h.y,h.w,h.h])};
G.Learn=Le})(globalThis.PID=globalThis.PID||{});

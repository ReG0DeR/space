// Без читання й після 12-го рівня: кожна нова фігура, мета й фокус друга показані малим полем на один-два дотики, а слів навколо рівня лишилась жменька.
// Стоїть після pochatok.js. Подробиці для охочих лишаються в «Як грати». Докладно: gra-novi/pochatok/README.md
(function(G){
'use strict';
const{V,E,A,R,U,S,P,Art,fx,clamp,Scr}=G,T=G.clock,C=G.ui,TAU=Math.PI*2,INK=Art.INK,Sc=G.School,Dr=G.Druh,Le=G.Learn,Gu=G.Gurt;
const calm=()=>!!S.d.set.calm,seen=k=>S.d.seen[k],WORD=/\p{L}/u;
const Ti={fr:null};G.Tykho=Ti;

// ---- малі поля. u: [x,y,колір,фігура,корони,пара,ім'я]; go: кого торкнути по черзі, або 'trick' (рожева кнопка), {p:i} (вибрати для фокуса), {m:хід} (фокус друга) ----
const f=(u,o={})=>({hero:o.hero||[3,7],taps:o.taps||0,min:1,w:o.w||[],goal:o.goal,trick:o.trick,u:u.map(q=>({x:q[0],y:q[1],c:q[2],k:q[3]||undefined,hp:q[4]||undefined,love:q[5]||undefined,name:q[6]}))});
const fr=(u,m,x)=>({L:f(u,{taps:1}),go:[{no:x},{m},x]});
const F={
 sorry:{L:f([[1,5,0],[5,6,0],[2,2,1],[5,3,1]]),go:[0]},
 stray:{L:f([[0,2,0],[6,6,0],[3,3,1],[0,8,1],[0,5,2],[6,2,2]]),go:[1]},
 // ближчого затулила стіна, тож стріляє дальній
 w:{L:f([[6,1,1],[5,7,1],[4,4,0],[2,1,0]],{w:[[4,5]]}),go:[1]},
 B:{L:f([[3,2,0],[5,6,1],[1,3,1],[0,3,0],[1,4,-1,'B']]),go:[0]},
 S:{L:f([[3,5,0,'S'],[6,3,0],[0,7,1],[0,2,1]]),go:[0]},
 K:{L:f([[4,4,0,'K',2],[2,4,1],[0,1,1],[3,1,1],[6,5,0]]),go:[4]},
 // те саме поле, той самий дотик: без коня двоє позаду лишаються, з конем він збиває обох
 H:{L0:f([[5,2,0],[3,1,1],[3,8,1],[3,6,1]],{hero:[3,3],taps:1}),L:f([[5,2,0,'H'],[3,1,1],[3,8,1],[3,6,1]],{hero:[3,3],taps:1}),go:[{no:0},0],poky:1},
 // спершу друга стріла летить через ченця, і всі кидають стріляти. Тоді той самий загін без ченця на дорозі
 M:{L:f([[0,3,-1,'M'],[6,1,1],[5,4,0],[0,1,0],[0,5,1]],{taps:1}),go:[{no:2},4],poky:1},
 // чужий збив одного, і мститись нікому. З коханням мстить пара, хоч вона й з іншого дому
 love:{L0:f([[2,2,0],[3,3,1],[6,5,2],[1,7,2]],{hero:[3,6],taps:1}),L:f([[2,2,0,0,0,1],[3,3,1,0,0,1],[6,5,2],[1,7,2]],{hero:[3,6],taps:1}),go:[{no:0},0],poky:1},
 // найближчий не спить і збиває свого. Коли він спить, стріляє дальній, а соня прокидається, бо поруч упали
 Z:{L0:f([[4,5,0],[1,1,1],[1,7,1],[4,2,0]],{hero:[3,6],taps:1}),L:f([[4,5,0,'Z'],[1,1,1],[1,7,1],[4,2,0]],{hero:[3,6],taps:1}),go:[{no:3},3],poky:1},
 A:{L:f([[3,1,1,'A'],[3,3,0],[5,2,0],[3,5,0],[0,3,1]]),go:[4]},
 // спершу стріла летить через зв'язаного друга, тоді повз нього
 F:{L:f([[2,5,-2,'F',0,0,'Гнат'],[5,6,1],[0,4,0],[3,1,0]],{taps:1}),go:[{no:3},2],poky:1},
 twant:{L:f([[2,1,0,0,0,0,'Устим'],[2,3,0],[6,7,1]],{goal:{k:'want',i:0}}),go:[1]},
 tgate:{L:f([[3,2,0],[5,6,1],[6,1,0],[3,4,1]],{hero:[3,6],goal:{k:'gate',at:[3,-.6],r:2.3}}),go:[3,0]},
 twalk:{L:f([[4,4,-2,'F',0,0,'Гнат'],[4,2,0],[6,4,0],[5,7,1],[1,2,1]],{goal:{k:'walk',i:0,path:[[4,4],[5,4],[6,4]]}}),go:[4,1]},
 // спершу одним дотиком падають усі, а місяць іще світить. Тоді помалу, доки місяці не згаснуть
 tdawn:{L:f([[1,5,1],[6,2,0],[2,7,1],[0,4,0],[5,7,0]],{hero:[3,4],goal:{k:'dawn',n:2}}),go:[{no:1},2,1],poky:1},
 sv:{L:{...Sc.TRICK.sv[0].L},go:['trick',{p:2},3]},
 ob:{L:{...Sc.TRICK.ob[0].L},go:['trick',{p:3},{p:2},0]},
 // друзі: хід той самий, один на все поле. Без фокуса він програє (і жоден інший теж не виграє), з фокусом виграє. Добір: gra-novi/pochatok/test/druzi.cjs
 f_yush:fr([[0,2,1],[4,5,0],[2,3,1],[5,1,0],[0,6,0]],['yush',1],0),
 f_vizo:fr([[3,3,0],[1,4,1],[5,4,0],[5,1,1],[1,6,1]],['vizo',4,5],1),
 f_koly:fr([[4,4,0],[0,5,0],[4,2,1],[6,2,0],[1,1,1]],['koly',0],1),
 f_bary:fr([[6,5,1],[1,4,1],[0,5,0],[4,4,0],[4,5,0]],['bary',5,5],1),
 f_shch:fr([[0,5,1],[4,5,1],[2,3,0],[4,1,1],[6,3,0]],['shch',2],2),
 f_mlyn:fr([[2,5,0],[0,5,1],[4,4,0],[3,2,0],[1,1,1]],['mlyn',0],2),
 f_farb:fr([[5,1,0],[1,2,0],[4,5,0],[6,1,1]],['farb',0],3),
 // свій збив свого, і мститись нікому. З коханням мстить пара
 f_svat:{...fr([[2,3,0],[3,3,1],[0,5,0],[0,2,1],[1,7,0]],['svat',1,0],0),poky:1}};
Ti.F=F;
const steps=k=>{const q=F[k],o=[];q.go.forEach((g,i)=>{const b={s:'',ti:k,key:i?undefined:k,L:i&&o[o.length-1].lost===undefined?undefined:g.no!==undefined&&q.L0||q.L,m:i&&!q.L0||k[1]==='_'||g.no!==undefined?[]:['piece'],poky:q.poky};if(q.L0)b.key=g.no===undefined?k:undefined;if(g.no!==undefined){o.push({...b,want:'tap',u:g.no,no:1},{s:'',ti:k,end:1,lost:1,poky:q.poky});return}
 o.push({...b,...(typeof g==='number'?{want:'tap',u:g}:g==='trick'?{want:'trick',m:['trick']}:g.p!==undefined?{want:'pick',u:g.p}:{want:'friend',mv:g.m})})});return o.concat({s:'',ti:k,end:1,poky:q.poky})};
const mine=()=>Sc.on&&!!(Sc.cur&&Sc.cur.ti);
Ti.demo=mine;
Sc.demo=k=>F[k]?steps(k):[];
Sc.demos=(ks,then)=>{const q=ks.flatMap(Sc.demo);if(!q.length){then();return}Sc.run(q,()=>{Ti.fr=null;Dr.m=null;const d=ks.filter(k=>k[1]==='_').map(k=>k.slice(2));if(d.length)met(d[d.length-1]);then()},'demo')};

// ---- коли показувати: одна новина за раз, спершу фігури, тоді друг ----
{const h=Sc.has;Sc.has=L=>{const r=h(L).filter(k=>F[k]);if(!r.some(k=>!seen('i'+k))){const d=fresh(L);if(d)return r.concat('f_'+d)}return r}
 const n=Sc.need;Sc.need=L=>n(L).filter(k=>F[k]).slice(0,2)}
const total=()=>G.Selo&&G.Selo.count?G.Selo.count():S.d.band.length;
// новий друг: будівля стоїть, фокус іще не показували, і на цьому полі його є до кого застосувати
function fresh(L){const id=L.id,d=S.d.druh||{};if(!(id>=1&&id<=G.LEVELS.length)||Dr.off||L.must||S.d.done[id]||S.d.seen.poch&&id<16)return'';if(d.a&&Math.abs(id-d.a)<2)return'';
 const w=Dr.list().filter(b=>{if(seen('d_'+b.id)||!F['f_'+b.id])return false;const q=R.arm({...L,trick:undefined},b.id);return R.friends(q,R.init(q)).length>0});return w.length?w[0].id:''}
function met(id){const d=S.d.druh;if(!d)return;for(const k of['d_'+id,'du_'+id,'du'])S.d.seen[k]=1;d.k=id;d.a=S.d.cur||1;d.n=total();S.save()}
// вікно «Знайомся» більше не вискакує саме. Кого показати не вдалось, той просто чекає в списку друзів
{const st=P.start;P.start=function(L,id,saved){st(L,id,saved);Ti.fr=Ti.halt=Ti.rec=null;if(mine()||Sc.on)return arm();if(Dr.ask){Dr.ask=false;const k=(S.d.druh||{}).k;if(k&&seen('d_'+k)&&(!Dr.able||Dr.able[k]!==false))Dr.take(k,1)}if(Dr.of!==id)Dr.of=id;
 // рука на другові щонайбільше на трьох рівнях
 const z=S.d.seen;if(!z.du&&P.L&&P.L.dr&&!saved){z.du3=(+z.du3||0)+1;if(z.du3>3)z.du=1;S.save()}}}

// ---- фокус друга на малому полі ----
function arm(){const q=Sc.steps[Sc.i],k=q&&q.ti;Ti.fr=null;if(!k||k[1]!=='_'||!q.L||q.no)return;const id=k.slice(2),b=Gu.by(id),w=(Dr.list().find(z=>z.id===id))||{p:2,c:0};Ti.fr={...b,p:w.p,c:w.c};P.L=R.arm(P.L,id);P.L.u.forEach((q,i)=>{if(q.sp){const u=P.mk(q,i);u.st='gone';P.u.push(u)}});P.st=R.init(P.L);P.hist=[P.st];Dr.in=C.now}
{const w=Dr.who;Dr.who=()=>Ti.fr&&Sc.on?Ti.fr:w();const o=Dr.on;Dr.on=()=>Ti.fr&&Sc.on?!!(P.L&&P.L.dr&&P.st):o();
 const pl=P.play;P.play=function(m){if(mine()){const q=Sc.cur;if(q.want==='friend'&&String(m)!==String(q.mv)||Array.isArray(m)!==(q.want==='friend')&&q.want!=='pick'&&Array.isArray(m)&&Gu.by(m[0])){const t=aim();if(t){A.slide();fx.ring(V.X(t[0],t[1]),V.Y(t[0],t[1]),'#ffe07a',V.c*.3,V.c*.8,420,4)}return}}pl(m)}}
// куди веде рука, коли фокус чекає на ціль
const aim=()=>{const m=Sc.cur&&Sc.cur.mv;if(!m)return null;const b=Gu.by(m[0]);if(b.pick==='cell')return[m[1],m[2]];const i=b.pick==='two'&&Dr.m&&Dr.m.a===m[1]?m[2]:m[1],u=P.u[i];return u&&[u.x,u.y]};
// ---- поволі: перед тим, як кінь понесе чи пара помститься, поле завмирає й чекає дотику. Далі нічого не йде само ----
const poky=()=>mine()&&!!Sc.cur.poky;Ti.halt=Ti.rec=null;
const push=()=>{const h=Ti.halt;if(!h||h.go||h.t<450)return false;h.go=1;A.btn();return true};
// Enter на клавіатурі посеред ходу приходить сюди ж
{const pr=P.press;P.press=function(a,b){if(poky()&&Ti.halt){push();return}pr(a,b)}}
function*halt(e,ids){const u=P.u[e.i];Ti.halt={e,t:0,go:0,k:e.t};if(P.lit)(ids||[e.t==='heart'?e.v:e.i,e.i].concat(e.hit||[])).forEach(i=>P.lit.add(P.u[i]));
 if(e.t==='heart'){u.mood='wide';u.moodT=9e9}yield()=>!Ti.halt||Ti.halt.go;Ti.halt=null}
{const g=G.Chomu.gate;G.Chomu.gate=function(ev,i){const q=g(ev,i);if(q||!poky())return q;const e=ev[i],z=ev[i-1],at=j=>[P.u[j].x,P.u[j].y];
 if(e.t==='horse'&&e.hit.length){Ti.rec={k:'horse',i:e.i,from:at(e.i),d:e.d,hit:e.hit.map(j=>[j,at(j)])};return halt(e)}
 if(e.t==='heart'){const s=ev.slice(i).find(q=>q.t==='shot');Ti.rec={k:'heart',v:[e.v,at(e.v)],i:[e.i,at(e.i)],to:s&&[s.v,at(s.v)]};return halt(e)}
 // стріла от-от влучить у зв'язаного друга
 if(e.t==='shot'&&P.u[e.v].k==='F'){Ti.rec={k:'friend',i:[e.a,at(e.a)],v:[e.v,at(e.v)],to:[e.meant,at(e.meant)]};return halt(e,[e.a,e.v])}
 // влучили в ченця: усі, хто стоїть, більше не стріляють
 if(e.t==='shame'){const s=ev.slice(0,i).filter(q=>q.t==='shot').pop(),up=P.u.filter(u=>u.st==='up').map(u=>u.i);Ti.rec={k:'shame',i:[s.a,at(s.a)],v:[s.v,at(s.v)],up};return halt(e,up)}
 // поруч із сонею хтось упав
 if(e.t==='wake'){const v=ev.slice(0,i).filter(q=>q.t==='fall').pop().i,s=ev.slice(i).find(q=>q.t==='shot'&&q.a===e.i);Ti.rec={k:'wake',v:[v,at(v)],i:[e.i,at(e.i)],to:s&&[s.v,at(s.v)]};return halt(e,[v,e.i])}
 // нікого не лишилось, а місяць іще світить
 if(e.t==='lose'&&P.L.goal&&P.L.goal.k==='dawn'){Ti.rec={k:'moon',n:P.L.goal.n,left:P.L.goal.n-P.st.taps};return halt(e,[])}
 // досиділи: усі місяці згасли, і хто вцілів, той іде до тебе
 if(e.t==='join'&&e.dawn){Ti.rec={k:'moon',n:P.L.goal.n,left:0,up:e.ids.map(at)};return halt(e,e.ids)}
 // розібралось, хто впав: ще мить на роздивитись
 if(z&&z.t==='fall'&&e.t!=='fall'&&ev.slice(0,i).some(q=>q.t==='horse'))return(function*(){yield 700})();return q}}
// куди мчить кінь: пунктир до краю поля
const far=r=>{let k=0;while(k<12&&P.inField(V.X(r.from[0]+r.d[0]*(k+.25),r.from[1]+r.d[1]*(k+.25)),V.Y(r.from[0]+r.d[0]*(k+.25),r.from[1]+r.d[1]*(k+.25))))k+=.25;return k};
function road(x,a,b,col,k,o={}){const c=V.c,A0=[V.X(...a),V.Y(...a)],B0=[V.X(...b),V.Y(...b)],l=Math.hypot(B0[0]-A0[0],B0[1]-A0[1])||1,ux=(B0[0]-A0[0])/l,uy=(B0[1]-A0[1])/l,s=c*(o.s===undefined?.5:o.s),e=l-c*(o.e===undefined?.55:o.e);if(e<=s)return;x.save();x.globalAlpha*=k;x.lineCap='round';for(const[z,w]of[[INK,.15],[col,.085]]){x.strokeStyle=z;x.lineWidth=w*c;x.setLineDash(o.solid?[]:[.01,c*.24]);x.lineDashOffset=calm()||o.solid?0:-C.now*.04;x.beginPath();x.moveTo(A0[0]+ux*s,A0[1]+uy*s);x.lineTo(A0[0]+ux*e,A0[1]+uy*e);x.stroke()}x.setLineDash([]);
 if(!o.solid){const r=c*.2;x.translate(A0[0]+ux*(e+r*.8),A0[1]+uy*(e+r*.8));x.rotate(Math.atan2(uy,ux));x.beginPath();x.moveTo(0,0);x.lineTo(-r*1.6,-r);x.lineTo(-r*1.6,r);x.closePath();x.lineJoin='round';x.lineWidth=c*.08;x.strokeStyle=INK;x.stroke();x.fillStyle=col;x.fill()}x.restore()}
function love(x,a,b,k){road(x,a,b,'#ff6b9d',k,{solid:1,s:.35,e:.35});const p=(V.X(...a)+V.X(...b))/2,y=(V.Y(...a)+V.Y(...b))/2;x.save();x.globalAlpha*=k;x.translate(p,y);x.scale(V.c,V.c);G.heart(x,.3*(1+(calm()?0:Math.sin(C.now*.008)*.12)));x.restore()}
const ringAt=(x,p,col,k)=>{x.save();x.globalAlpha*=k;for(const[c,w]of[[INK,.12],[col,.065]]){x.strokeStyle=c;x.lineWidth=w*V.c;x.beginPath();x.arc(V.X(...p),V.Y(...p)-V.c*.06,V.c*.58,0,TAU);x.stroke()}x.restore()};
const lies=(x,i,p,k)=>{const q=P.L.u[i],c=V.c;x.save();x.globalAlpha*=k*.95;x.translate(V.X(...p),V.Y(...p)+c*.12);x.rotate(-.5);x.scale(c,c);Art.blit(x,Art.helm('',q.c));x.restore()};
// цей більше не стріляє: лук у перекресленому колі над головою
function mute(x,i,k){const u=P.u[i],c=V.c;if(!u||u.st!=='up')return;x.save();x.globalAlpha*=k;x.translate(V.X(u.x,u.y)+(V.X(u.x,u.y)>V.cx?-1:1)*c*.52,V.Y(u.x,u.y)-c*.5);x.scale(c*.3*k,c*.3*k);x.beginPath();x.arc(0,0,1,0,TAU);x.fillStyle='#fff6df';x.fill();x.lineWidth=.42;x.strokeStyle=INK;x.stroke();x.save();x.translate(-.42,.02);x.scale(1.75,1.75);Art.bow(x,0,0,Math.max(0,P.L.u[i].c),false);x.restore();x.lineWidth=.24;x.strokeStyle='#ff4d5e';x.beginPath();x.arc(0,0,1,0,TAU);x.moveTo(-.68,-.68);x.lineTo(.68,.68);x.stroke();x.restore()}
const monk=(x,r,k)=>{x.save();x.globalAlpha*=k*.8;G.drawUnit(x,{...P.u[r.v[0]],x:r.v[1][0],y:r.v[1][1],z:0,rot:0,sx:1,sy:1,a:1,st:'up',mood:'sorry',moodT:9e9,helm:null,red:0,bow:0});x.restore()};
// гуркіт розходиться від того, хто впав: хто спить усередині кола, той прокидається
function noise(x,p,k,on){const c=V.c,X=V.X(...p),Y=V.Y(...p),r=1.5;x.save();x.globalAlpha*=k;x.beginPath();x.arc(X,Y,r*c,0,TAU);x.fillStyle='rgba(255,224,122,.16)';x.fill();for(const[z,w]of[[INK,.12],['#ffe07a',.06]]){x.strokeStyle=z;x.lineWidth=w*c;x.setLineDash([c*.2,c*.16]);x.stroke()}x.setLineDash([]);
 if(on)for(let j=0;j<2;j++){const t=calm()?.45+j*.3:(C.now/1300+j*.5)%1;x.globalAlpha=k*(1-t);x.strokeStyle='#ffe07a';x.lineWidth=c*.07;x.beginPath();x.arc(X,Y,t*r*c,0,TAU);x.stroke()}x.restore()}
// посеред поля: місяці, а за ними сонце. Місяць іще світить і поле порожнє, то сонце не зійшло; згасли всі, і воно сходить
function sky(x,r,k){const c=V.c,up=!r.left,d=c*1.35,n=r.n+1,p=calm()?0:Math.sin(C.now*.006),at=i=>V.X(3,4)+(i-(n-1)/2)*d,y=V.Y(3,4)+c*1.35;x.save();x.globalAlpha*=k;
 for(let i=0;i<r.n;i++){const on=i<r.left;x.save();x.globalAlpha*=on?1:.3;x.translate(at(i),y);if(on)x.scale(1+p*.06,1+p*.06);x.fillStyle='#2a1f55';x.strokeStyle=INK;x.lineWidth=c*.06;x.beginPath();x.arc(0,0,c*.5,0,TAU);x.fill();x.stroke();Dr.icon(x,'moon',0,0,c*.33,'#ffe07a');if(on){x.strokeStyle='#ff4d5e';x.lineWidth=c*.08;x.beginPath();x.arc(0,0,c*.6,0,TAU);x.stroke()}x.restore()}
 x.translate(at(r.n),y);if(up)x.scale(1.25+p*.06,1.25+p*.06);else x.globalAlpha*=.3;x.lineCap='round';
 for(const[z,w]of[[INK,.2],[up?'#ffc53a':'#b9b2c9',.1]]){x.strokeStyle=z;x.lineWidth=w*c;x.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8+(calm()||!up?0:C.now*.0004);x.moveTo(Math.cos(a)*c*.46,Math.sin(a)*c*.46);x.lineTo(Math.cos(a)*c*.6,Math.sin(a)*c*.6)}x.stroke()}
 x.beginPath();x.arc(0,0,c*.33,0,TAU);x.fillStyle=up?'#ffe07a':'#b9b2c9';x.fill();x.strokeStyle=INK;x.lineWidth=c*.06;x.stroke();x.restore()}
// завмерло: видно, що зараз буде. Руки на коні чи парі нема, щоб ніхто не чекав дотику по них на рівні: далі веде кнопка
function still(x){const h=Ti.halt,r=Ti.rec;if(!h||!r)return;const k=clamp(h.t/260,0,1);let p;
 if(r.k==='horse'){const f=far(r);road(x,r.from,[r.from[0]+r.d[0]*f,r.from[1]+r.d[1]*f],'#ffe07a',k,{e:.1,s:.62});r.hit.forEach(q=>ringAt(x,q[1],'#ff4d5e',k));p=r.from;const b=calm()?0:Math.abs(Math.sin(C.now*.007))*.16;x.save();x.translate(V.X(...p),V.Y(...p)-V.c*b);x.scale((V.dx(r.d[0],r.d[1])<0?-1:1)*V.c*1.15,V.c*1.15);x.rotate(-b*.9);Art.blit(x,Art.pony(P.L.u[r.i].c));x.restore()}
 else if(r.k==='friend'){road(x,r.v[1],r.to[1],'#fff6df',k*.55,{s:.6});road(x,r.i[1],r.v[1],'#ff4d5e',k,{e:.75});ringAt(x,r.v[1],'#ff4d5e',k)}
 else if(r.k==='shame'){ringAt(x,r.v[1],'#ff4d5e',k);r.up.forEach(i=>mute(x,i,k))}
 else if(r.k==='wake'){noise(x,r.v[1],k,1);ringAt(x,r.i[1],'#ffe07a',k)}
 else if(r.k==='moon'){sky(x,r,k);(r.up||[]).forEach(p=>ringAt(x,p,'#ffe07a',k))}
 else{love(x,r.v[1],r.i[1],k);ringAt(x,r.i[1],'#ff6b9d',k)}
}
// після перемоги те саме лишається намальованим на полі, доки не натиснуть «Далі»
function memo(x){const r=Ti.rec;if(!r||!poky()||!Sc.cur.end)return;const k=clamp((quiet-150)/300,0,1);if(k<=0)return;
 // програш: видно, через кого
 if(Sc.cur.lost){if(r.k==='friend'){road(x,r.i[1],r.v[1],'#ff4d5e',k,{e:.75});ringAt(x,r.v[1],'#ff4d5e',k)}else if(r.k==='shame'){ringAt(x,r.v[1],'#ff4d5e',k);monk(x,r,k);r.up.forEach(i=>mute(x,i,k))}else if(r.k==='moon')sky(x,r,k);return}
 if(P.over!=='win')return;if(r.k==='moon'){sky(x,r,k);return}if(r.k==='friend'||r.k==='shame')return;
 if(r.k==='horse'){const f=Math.hypot(r.hit[0][1][0]-r.from[0],r.hit[0][1][1]-r.from[1])/2,z=far(r)-.1,e=[r.from[0]+r.d[0]*f,r.from[1]+r.d[1]*f];road(x,r.from,[r.from[0]+r.d[0]*z,r.from[1]+r.d[1]*z],'#ffe07a',k,{s:.45,e:.25});lies(x,r.i,r.from,k);r.hit.forEach(q=>lies(x,q[0],q[1],k));x.save();x.globalAlpha*=k;x.translate(V.X(...e),V.Y(...e));x.scale((V.dx(r.d[0],r.d[1])<0?-1:1)*V.c,V.c);Art.blit(x,Art.pony(P.L.u[r.i].c));x.restore()}
 else{if(r.k==='wake')noise(x,r.v[1],k);else love(x,r.v[1],r.i[1],k);lies(x,r.v[0],r.v[1],k);if(r.to){road(x,r.i[1],r.to[1],Art.H(P.L.u[r.i[0]].c).l,k);lies(x,r.to[0],r.to[1],k)}lies(x,r.i[0],r.i[1],k*.9)}}
{const u=Dr.under;Dr.under=function(x){u(x);memo(x)}}
{const g=Sc.glow;void g;const t=Sc.tapAny;Sc.tapAny=()=>{if(mine()){if(push())return;if(Sc.cur.end&&ready()&&!Sc.over){A.btn();Sc.next()}return}t()}}
// кінець показу: усі постріли долетіли, минула мить, щоб роздивитись
let quiet=0;const ready=()=>quiet>(P.over==='win'?900:600);
{const st=Sc.step;Sc.step=function(dt){st(dt);if(!mine()){quiet=0;return}const run=P.busy&&!P.over||P.over&&P.u.some(u=>u.st==='air');quiet=Sc.cur.end&&!run&&!Scr.wipe?quiet+dt:0;if(Sc.cur.lost&&quiet>BYE&&!Sc.over){Sc.next();return}if(Sc.cur.no&&!P.busy&&!P.over&&!Scr.wipe&&!Scr.sheet&&Sc.t>SEE)tryIt();if(Ti.halt&&alone()&&Ti.halt.t>HALT)Ti.halt.go=1;
 if(poky()){if(Ti.halt)Ti.halt.t+=dt;P.fast=false;if(P.busy&&!P.over&&!Scr.wipe)T.rate=Ti.halt?1:P.pony?.3:!Ti.rec?/^(H|f_svat)$/.test(Sc.cur.ti)?1:.75:Ti.rec.k==='heart'||Ti.rec.k==='wake'?P.chain<2?.62:1.35:1;
  // після пострілу пари на полі лишається тільки остання стріла, щоб не губилось головне
  if(P.busy&&Ti.rec&&(Ti.rec.k==='heart'||Ti.rec.k==='wake')&&P.trail.length>2)for(const L of[P.trail,P.mark])L.forEach((t,i)=>{if(i<L.length-1&&!t.fade)t.fade=T.now});
  // вершник виїхав на поле: кінь ірже й підстрибує
  const q=Sc.cur;if(q.key==='H'&&!P.busy&&!Scr.wipe&&!q.hi&&Sc.t>300){q.hi=1;const u=P.u[q.u];A.horse();if(!calm())for(let i=0;i<3;i++){T.tw(u,{z:.3},130,E.out,i*280);T.tw(u,{z:0},150,E.in,i*280+130)}}}}}
// перша спроба не порада: руки нема, над лицарем знак питання, унизу слова «Що буде?», і це не кнопка
function what(x,u){if(!u||u.st!=='up')return;const c=V.c,k=clamp((Sc.t-650)/250,0,1),b=calm()?0:Math.sin(C.now*.005)*c*.05,a=V.X(u.x,u.y),y=V.Y(u.x,u.y);x.save();x.globalAlpha*=k;for(const[z,w]of[[INK,.13],['#fff',.065]]){x.strokeStyle=z;x.lineWidth=w*c;x.setLineDash([c*.22,c*.18]);x.lineDashOffset=calm()?0:-C.now*.02;x.beginPath();x.arc(a,y-c*.06,c*.62,0,TAU);x.stroke()}x.setLineDash([]);const up=y-c*1.25<V.oy-c*.6,qx=a+(up?(a>V.ox+V.fw/2?-1:1)*c*1.05:0),qy=up?y-c*.1:y-c*1.12+b;x.beginPath();x.arc(qx,qy,c*.36,0,TAU);x.fillStyle='#fff3dc';x.strokeStyle=INK;x.lineWidth=c*.08;x.stroke();x.fill();U.icon(x,'ask',qx,qy,c*.2,INK);x.restore()}
// тож і дотику тут не ждемо: гра сама робить цей хід, сама програє й повертає поле. Торкає гравець уже той хід, що виграє
const SEE=2300,HALT=2800,BYE=2600,alone=()=>!!(mine()&&Sc.cur&&(Sc.cur.no||Sc.cur.lost));let own=0;
const tryIt=()=>{const q=Sc.cur;if(q&&q.no&&!P.busy&&!Scr.wipe){own=1;try{P.play(q.u)}finally{own=0}}};
{const pr=P.press;P.press=function(a,b){if(mine()&&Sc.cur.no&&!P.busy&&!P.over)return;pr(a,b)};const pl=P.play;P.play=function(m){if(mine()&&Sc.cur.no&&!own)return;pl(m)}}
const hand=(x,a,b,dn,s=.95)=>U.hand(x,a+4,b+V.c*(dn?.16:.34),V.c*s,dn?-1:0);
{const h=Sc.hand;Sc.hand=function(x){if(!mine()){h(x);return}still(x);const q=Sc.cur;if(P.busy||P.down||Scr.wipe||Sc.t<650)return;if(q.no){what(x,P.u[q.u]);return}const z=(C.now%1400)/1400,dn=z>.42&&z<.7;
 if(q.want==='tap'||q.want==='pick'){const u=P.u[q.u];if(u&&u.st==='up')hand(x,V.X(u.x,u.y),V.Y(u.x,u.y),dn)}
 else if(q.want==='friend'&&Dr.m&&!Dr.m.dn){const t=aim();if(t)hand(x,V.X(t[0],t[1]),V.Y(t[0],t[1]),dn)}}}
{const o=Dr.draw;Dr.draw=function(x){if(mine()){Dr.over(x);return}o(x)}}
{const d=Sc.draw;Sc.draw=function(x){if(!mine()){d(x);return}const q=Sc.cur,u=V.u,land=V.land,w=V.pw,b=52*u,z=(C.now%1400)/1400,dn=z>.42&&z<.7;Sc.box=null;
 // уже знаєш, то проминай
 if(!q.end)U.btn(x,'skip',V.px+w-20*u,V.headY,40*u,40*u,{icon:'next',kind:'ghost',flat:1,r:20*u,f:Sc.finish});
 if(P.L&&P.L.taps)G.Poch.pips(x,land?V.px+w/2:V.w/2,V.headY+(land?46*u:0),P.L.taps,P.L.taps-P.st.taps,150*u);
 const g=P.L&&P.L.goal;if(g&&g.k==='dawn')moons(x,land?V.px+w/2:V.w/2,V.headY+(land?46*u:0),g.n,g.n-P.st.taps,150*u);
 const fy=land?V.h-V.sa.b-16-b/2:V.footY,cx=V.px+w/2,tk=P.L&&P.L.trick;
 if(tk&&P.st&&P.st.tr&&(q.want==='trick'||q.want==='pick'||P.mode)){U.btn(x,'trick',cx,fy,b,b,{icon:tk==='sv'?'whistle':'trade',kind:'pink',ring:!!P.mode,r:b/2,pulse:q.want==='trick',dis:P.busy,f:()=>{if(q.want==='trick'){P.useTrick();Sc.tricked()}}});if(q.want==='trick'&&Sc.t>650)U.hand(x,cx+3,fy+b*(dn?.05:.25),b*.95,dn?-1:0)}
 if(Ti.fr&&!q.end){Dr.btn(x,cx,fy,b);if(q.want==='friend'&&!Dr.m&&!P.busy&&Sc.t>650)U.hand(x,cx+3,fy+b*(dn?.05:.25),b*.95,dn?-1:0)}
 if((q.no&&Sc.t>650||q.lost)&&!Scr.wipe){const m=G.Menu.gold(0);x.save();x.globalAlpha*=q.lost?1:clamp((Sc.t-650)/200,0,1);U.text(x,G.PW('pochatok.shcho-bude'),land?cx:V.w/2,m.y,28,{w:900,c:'#fff',st:INK,sw:.24,max:w});x.restore()}
 if(Ti.halt&&!alone()&&Ti.halt.t>450){const m=G.Menu.gold(0);x.save();x.globalAlpha*=clamp((Ti.halt.t-450)/200,0,1);U.btn(x,'next',land?cx:m.x,m.y,land?Math.min(m.w,w):m.w*.78,m.h,{icon:'play',label:G.PW('pochatok.dali'),kind:'gold',fs:19,pulse:1,f:push});x.restore()}
 if(q.end&&!q.lost&&ready()){const k=clamp((quiet-600)/200,0,1),m=G.Menu.gold(0);x.save();x.globalAlpha*=k;U.btn(x,'next',land?cx:m.x,m.y,land?Math.min(m.w,w):m.w*.78,m.h,{icon:'play',label:G.PW('pochatok.dali'),kind:'gold',fs:19,pulse:1,f:Sc.next});x.restore()}}}

// ---- лік ходів без слів: голівки блазня, до світанку місяці, на королівських полях корони ----
function moons(x,cx,y,n,left,mx){const u=V.u,s=Math.min(30*u,mx/n),nl=P.nich();for(let i=0;i<n;i++){x.save();x.globalAlpha*=i<left?1:.22;x.translate(cx+(i-(n-1)/2)*s,y);if(nl&&i<left&&!calm()){const z=1+.13*Math.max(0,Math.sin(C.now*.007-i*.7));x.scale(z,z)}x.fillStyle='#2a1f55';x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.arc(0,0,s*.42,0,TAU);x.fill();x.stroke();Dr.icon(x,'moon',0,0,s*.27,'#ffe07a');x.restore()}}
Ti.hod=function(x,n,L,mx){const u=V.u,g=L.goal;if(g&&g.k==='dawn'){moons(x,0,1,g.n,Math.max(0,g.n-P.st.taps),mx);return true}
 if(L.taps){const all=P.L.taps+P.extra;G.Poch.pips(x,0,1,Math.max(all,n),n,mx);return true}
 const kk=L.u.map((q,i)=>i).filter(i=>L.u[i].k==='K'),up=kk.filter(i=>P.u[i]&&P.u[i].st==='up').length,ks=kk.length;if(!ks)return true;for(let i=0;i<ks;i++){x.save();if(i>=up)x.globalAlpha*=.22;x.translate((i-(ks-1)/2)*30*u,3*u);x.scale(34*u,34*u);Art.blit(x,Art.crown());x.restore()}return true};

// ---- картки, стрічки й вигуки ----
{const st=Scr.step;Scr.step=function(dt){st(dt);const z=S.d.seen;
 // пояснення словами під час пострілів лишаються вимикачем у «Налаштуваннях», а самі вже не вмикаються
 if(!z.tykho){z.tykho=1;S.d.set.poj=0;S.save()}
 if(Scr.at!=='play')return;if(Scr.title&&!(P.L&&P.L.again))Scr.title=null;const r=P.ribbon;if(r&&r.k==='sw'&&!z.sw){z.sw=1;S.save()}if(r&&r.s){if(r.tip||r.k==='dm'||r.k==='m'||r.k==='sw'||r.k==='why')r.s='';else P.ribbon=null}}
 // причина програшу лишається в даних, але на аркуші її не пишемо: на полі вже видно мотузку
 const d=Scr.draw;Scr.draw=function(x,dt){const q=Scr.sheet;if(!q||q.k!=="lose")return d(x,dt);const w=q.why;if(!P.nich())q.why="";try{d(x,dt)}finally{q.why=w}}}
{const m=Le.tip;Le.tip=k=>{const z='t'+k;if(k==='lamp'){m(k);return}if(!seen(z)||k==='sorry'||k==='stray'&&!seen('istray')){S.d.seen[z]=1;if(k==='sorry'||k==='stray')S.d.seen['i'+k]=1}}}
// за один хід говорить хтось один, решта обходиться знаками. Поради між ходами показує рука й світло, а не слова
let said=null;
{const b=fx.bubble;fx.bubble=function(s,u,o={}){if(!o.say&&WORD.test(s)&&!(G.Poch&&G.Poch.on())){if(!P.busy&&!P.over){if((o.ms||0)>=1100&&!(u&&u.k==='K'))return;s=/…$/.test(s)?'…':'!'}else if(!Sc.on&&said!==P.last&&!P.over){said=P.last}else if(P.over){if(P.over==='lose'||said===P.last)return;said=P.last}else s=u&&u.mood==='sorry'?'…':'!'}b(s,u,o)};
 const w=fx.word;fx.word=function(s,x,y,o){if(o&&o.id==='pr')return;w(s,x,y,o)}}

// ---- програш: мотузка між тими, хто лишився, замість речення ----
{const d=G.drawField;G.drawField=function(x){d(x);if(mine()&&Sc.cur.lost&&P.over==='lose'&&!Scr.wipe){G.Poch.stay(x,P.u.filter(u=>u.st==='up'),clamp((quiet-150)/260,0,1),1);return}if(Sc.on||!G.Poch||G.Poch.on()||!P.L||Scr.at!=='play')return;const l=P.over==='lose'||P.deadShown&&!P.busy;if(!l){Ti.l0=0;return}if(P.hurt)return;Ti.l0=Ti.l0||C.now;const k=clamp((C.now-Ti.l0-300)/260,0,1),up=P.u.filter(u=>u.st==='up'),g=P.L.goal,K=up.find(u=>u.k==='K');
 // на полях із королем чи метою світиться той, до кого вже не дістатись, і свої, що в нього не вистрелять
 if(g){const u=(g.k==='want'||g.k==='walk')&&P.u[g.i];if(u&&u.st==='up')mark(x,u,k)}else if(K&&!P.L.taps){const own=up.filter(u=>u===K||u.c===K.c&&u.k!=='F');mark(x,K,k);if(own.length>1)G.Poch.stay(x,own.map(u=>u===K?Object.create(u,{k:{value:''}}):u),k,1)}else G.Poch.stay(x,up,k,1)}}
function mark(x,u,k){x.save();x.globalAlpha*=k;for(const[c,w]of[[INK,.1],['#ff4d5e',.055]]){x.strokeStyle=c;x.lineWidth=w*V.c;x.beginPath();x.arc(V.X(u.x,u.y),V.Y(u.x,u.y)-V.c*.12,V.c*.56,0,TAU);x.stroke()}x.restore()}

// ---- село: дивимось, а не читаємо. Заголовок лише коли щось збудували; говорить хтось один, раз на три рівні, і чекає на «Далі» ----
Ti.head=(h,s,big)=>[big?h:'',''];
{const l=G.Story.line;G.Story.line=function(id,...a){const n=id>1000?id-1000:id,c=id<=1000&&G.Ch.of(id);if(n%3&&!(c&&c.last===id)&&!(Scr.newbies&&!Scr.newbies.length))return null;const r=l(id,...a);if(r&&r.t&&r.t.length>2)r.t=r.t.slice(0,2);return r}}
})(globalThis.PID=globalThis.PID||{});

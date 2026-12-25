// Цілі рівнів, інші ніж «прибери всіх»: ворота, друг іде до краю, перемани людину, протримайся до світанку.
// Правила рахує rules.js (розділ МЕТИ), тут лише вигляд, слова й показ. Нема L.goal, і файл нічого не робить.
(function(G){
'use strict';
const{V,E,A,P,fx,Art,clamp}=G,T=G.clock,TAU=Math.PI*2,INK=Art.INK;
const X=(a,b)=>V.X(a,b),Y=(a,b)=>V.Y(a,b),calm=()=>G.S.d.set.calm,goal=()=>P.L&&P.L.goal||null;
const left=()=>{const g=goal();return Math.max(0,g.n-P.st.taps)};
const word=n=>n===1?'хід':n<5?'ходи':'ходів';
const Go={goal,
 // що писати замість «Ходів: N»; null, якщо звичайний рівень
 hud(){const g=goal();return g&&g.k==='dawn'?'До світанку: '+left():null},
 // чи далеко той, кого торкнули (рівень із ворітьми)
 far(px,py){const g=goal();if(!g||g.k!=='gate')return false;const u=P.u.find(u=>u.st==='up'&&G.R.isFoe(P.L.u[u.i])&&Math.hypot(X(u.x,u.y)-px,Y(u.x,u.y)-py)<V.c*.6);if(!u)return false;fx.bubble('Задалеко',u,{ms:900});Go.flash=T.now;return true},
 // під бійцями
 under(x){const g=goal();if(!g)return;const c=V.c,h=P.hero;
  if(g.k==='dawn'){const a=.3*left()/g.n;Go.night=Go.night===undefined||P.st.taps===0?a:Go.night+(a-Go.night)*.06;x.fillStyle='rgba(16,14,58,'+Go.night.toFixed(3)+')';x.fillRect(-20,-20,V.w+40,V.h+40)}
  if(g.k==='gate'){gate(x,g);if(P.over!=='win'){const f=clamp(1-(T.now-(Go.flash||-1e4))/500,0,1),r=(g.r+.32)*c,a=h.a*clamp(1-h.z,0,1);x.save();x.beginPath();x.rect(V.ox-c*.3,V.oy-c*.3,V.fw+c*.6,V.fh+c*.6);x.clip();x.globalAlpha=a;x.fillStyle='rgba(255,224,122,'+(.1+f*.16)+')';x.beginPath();x.arc(X(h.x,h.y),Y(h.x,h.y),r,0,TAU);x.fill();x.setLineDash([2,9]);x.lineCap='round';x.lineDashOffset=calm()?0:-T.now*.012;x.strokeStyle='#ffe07a';x.lineWidth=3.5+f*2;x.stroke();x.setLineDash([]);
    if(!P.busy)for(const u of P.u)if(u.st==='up'&&G.R.canTap(P.L,P.st,u.i)){x.fillStyle='rgba(255,240,190,.55)';x.beginPath();x.ellipse(X(u.x,u.y),Y(u.x,u.y)+c*.33,c*.38,c*.17,0,0,TAU);x.fill()}x.restore()}}
  if(g.k==='walk'){const u=P.u[g.i],k=g.path.findIndex(p=>p[0]===P.st.pos[g.i][0]&&p[1]===P.st.pos[g.i][1]),e=g.path[g.path.length-1],b=g.path[g.path.length-2];x.fillStyle='#ffe07a';for(let i=Math.max(0,k)+1;i<g.path.length;i++){const p=g.path[i],q=calm()?1:1+.18*Math.sin(T.now*.006-i*.9),busy=P.u.some(z=>z.st==='up'&&z.i!==g.i&&z.x===p[0]&&z.y===p[1])||h.x===p[0]&&h.y===p[1];x.globalAlpha=busy?.35:.85;foot(x,X(p[0],p[1]),Y(p[0],p[1])+c*.12,c*.12*q,Math.atan2(V.dy(e[0]-b[0],e[1]-b[1]),V.dx(e[0]-b[0],e[1]-b[1])))}x.globalAlpha=1;sign(x,X(e[0],e[1]),Y(e[0],e[1]),V.dx(e[0]-b[0],e[1]-b[1]),V.dy(e[0]-b[0],e[1]-b[1]));if(u&&u.st==='up')halo(x,u,'#ffe07a')}
  if(g.k==='want'){const u=P.u[g.i];if(u&&u.st==='up')halo(x,u,'#ff7eb0')}},
 // подія правил на полі
 *play(e){const c=V.c;if(e.t==='walk'){const u=P.u[e.i];if(calm())T.tw(u,{x:e.to[0],y:e.to[1]},220);else{T.tw(u,{x:e.to[0],y:e.to[1]},300,E.io);T.tw(u,{z:.34},150,E.out);T.tw(u,{z:0},150,E.in,150)}A.step?A.step():A.touch();yield 330;fx.part(X(e.to[0],e.to[1]),Y(e.to[0],e.to[1])+c*.3,4,{k:'puff',c:'rgba(255,255,255,.5)',v:60,g:-10,s:5,l:280})}
  else if(e.t==='stay'){fx.bubble('Дорогу!',P.u[e.i],{ms:900});yield 420}
  else if(e.t==='gate'){const h=P.hero;if(e.clear&&(h.x!==e.to[0]||h.y!==e.to[1])){fx.bubble('Шлях вільний!',h,{ms:900});yield 380;const d=calm()?240:Math.min(900,260+110*Math.hypot(h.x-e.to[0],h.y-e.to[1]));T.tw(h,{x:e.to[0],y:e.to[1]},d,E.io);A.step?A.step():A.touch();yield d+40}Go.open=T.now;A.star(2);h.mood='joy';h.moodT=9e9;fx.ring(X(3,-.1),Y(3,-.1),'#ffe07a',c*.3,c*1.6,520,5);yield 420}},
 has:e=>e.t==='walk'||e.t==='stay'||e.t==='gate',
 // чому програно або вже ніяк; null, якщо хай каже звичайний текст
 why(L,s,friend){const g=L.goal;if(!g||friend)return null;const nm=g.i!==undefined?L.u[g.i].name:'',out=L.taps&&s.taps>=L.taps,none=!G.R.legal(L,{...s,over:null}).length;
  if(g.k==='want'){if(!s.live[g.i]&&!s.jo.includes(g.i))return'Влучили не в того. '+nm+' має вціліти';return out?'Ходи скінчились, а цього кольору на полі ще багато':'Звідси '+nm+' уже не перейде'}
  if(g.k==='gate')return none?'Поруч нікого, далі не ступити':out?'Ходи скінчились, а до воріт ще йти':'Звідси до воріт уже не дійти';
  if(g.k==='walk')return out?'Ходи скінчились, а до краю ще йти':'Звідси '+nm+' уже не дійде';
  if(g.k==='dawn'){const k=g.n-s.taps;return men(L,s)?'До світанку людей уже не вистачить':'Нема з ким мінятись, а до світанку ще '+k+' '+word(k)}return null},
 win:{want:'Перейшов!',gate:'Пройшли!',walk:'Дійшли!',dawn:'Світанок!'}};
Go.win.want='Є!';
const men=(L,s)=>G.R.men(L,s);
// мету внизу малює screens.js, там, де знає про сусідні кнопки
const short=g=>{const n=g.i!==undefined?P.L.u[g.i].name:'';return{want:'Перемани: '+n,gate:'Дійди до воріт',walk:'Доведи до краю: '+n,dawn:'Протримайся до світанку'}[g.k]};
Go.short=()=>goal()?short(goal()):null;
function halo(x,u,col){const c=V.c,s=calm()?1:1+.07*Math.sin(T.now*.005);x.save();x.globalAlpha=u.a*.9;x.strokeStyle=INK;x.lineWidth=6;x.beginPath();x.ellipse(X(u.x,u.y),Y(u.x,u.y)+c*.32,c*.44*s,c*.2*s,0,0,TAU);x.stroke();x.strokeStyle=col;x.lineWidth=3.5;x.stroke();x.restore()}
function foot(x,a,b,r,an){x.save();x.translate(a,b);x.rotate(an);x.beginPath();x.moveTo(r,0);x.lineTo(-r*.7,-r);x.lineTo(-r*.2,0);x.lineTo(-r*.7,r);x.closePath();x.strokeStyle=INK;x.lineWidth=3;x.lineJoin='round';x.stroke();x.fill();x.restore()}
// дороговказ на краю поля
function sign(x,a,b,dx,dy){const c=V.c;x.save();x.translate(a+dx*c*.2,b+dy*c*.2-(dy?0:c*.1));x.scale(c,c);x.fillStyle=INK;x.fillRect(-.05,-.05,.1,.5);x.fillStyle='#8a5a34';x.fillRect(-.025,-.03,.05,.45);if(dx<0)x.scale(-1,1);if(dy)x.rotate(dy<0?-Math.PI/2:Math.PI/2);x.beginPath();x.moveTo(-.26,-.17);x.lineTo(.12,-.17);x.lineTo(.3,0);x.lineTo(.12,.17);x.lineTo(-.26,.17);x.closePath();x.strokeStyle=INK;x.lineWidth=.08;x.lineJoin='round';x.stroke();x.fillStyle='#ffd23e';x.fill();x.restore()}
// ворота на верхньому краю поля (боком на лівому)
function gate(x,g){const c=V.c,o=P.over==='win'?clamp((T.now-(Go.open||T.now))/350,0,1):0,gx=V.land?Math.max(X(3,g.at[1])+c*.08,c*.62+6):X(3,0),gy=V.land?Y(3,0)+c*.2:Y(3,g.at[1])+c*.42;x.save();x.translate(gx,gy);x.scale(c,c);
 const arch=(w,h)=>{x.beginPath();x.moveTo(-w,0);x.lineTo(-w,-h*.5);x.bezierCurveTo(-w,-h*1.12,w,-h*1.12,w,-h*.5);x.lineTo(w,0);x.closePath()};
 x.lineJoin='round';arch(.62,.98);x.strokeStyle=INK;x.lineWidth=.1;x.stroke();x.fillStyle='#a79bc4';x.fill();x.fillStyle='rgba(30,18,46,.25)';for(const[a,b]of[[-.54,-.2],[-.54,-.45],[.44,-.32],[.44,-.08]])x.fillRect(a,b,.1,.05);
 arch(.44,.8);x.strokeStyle=INK;x.lineWidth=.06;x.stroke();x.fillStyle='#ffd98a';x.fill();x.save();arch(.44,.8);x.clip();for(const d of[-1,1]){const w=.44*(1-o*.82);x.fillStyle='#95592f';x.fillRect(d<0?-.44:.44-w,-.8,w,.8);x.strokeStyle=INK;x.lineWidth=.035;x.strokeRect(d<0?-.44:.44-w,-.8,w,.8);x.fillStyle='#ffd23e';x.beginPath();x.arc(d<0?-.44+w-.08:.44-w+.08,-.32,.035,0,TAU);x.fill()}x.restore();
 if(V.land||gy-1.2*c>V.headY+57*V.u){x.strokeStyle=INK;x.lineWidth=.05;x.beginPath();x.moveTo(0,-.93);x.lineTo(0,-1.2);x.stroke();x.fillStyle='#ff4f93';x.beginPath();x.moveTo(.01,-1.2);x.lineTo(.26+(calm()?0:Math.sin(T.now*.006)*.03),-1.11);x.lineTo(.01,-1.02);x.closePath();x.fill()}x.restore()}
// ---- показ кожної мети перед першим рівнем із нею: ті самі картки, що й для нових фігур ----
const f=(s,goal,hero)=>({hero:hero||[3,7],taps:0,min:1,w:[],goal,u:s.map(q=>({x:q[0],y:q[1],c:q[2],k:q[3]||undefined,hp:q[4]||undefined,love:q[5]||undefined,name:q[6]}))});
const Sc=G.School;if(Sc&&Sc.D){Object.assign(Sc.D,DEMO());const h=Sc.has;Sc.has=L=>h(L).concat(L.goal?['t'+L.goal.k]:[])}
function DEMO(){return{
 twant:{L:f([[2,6,0,0,0,0,'Устим'],[3,3,0],[5,5,1],[5,3,1],[0,5,1]],{k:'want',i:0}),x:1,h:'Перемани людину',s:'Тут не треба прибирати всіх. Збий решту її кольору, а сама людина хай вціліє. Лишиться без своїх, і перейде до тебе.'},
 tgate:{L:f([[3,3,0],[5,6,0],[6,8,1],[5,8,1]],{k:'gate',at:[3,2.4],r:2.3},[3,5]),x:0,h:'Дійди до воріт',s:'Мінятись можна лише з тими, хто в колі. Так, від одного до другого, дійди до воріт. Хто стоятиме поруч, той піде з тобою.'},
 twalk:{L:f([[6,4,0],[1,2,0],[1,5,1],[0,8,1],[4,6,1],[1,6,-2,'F',0,0,'Гнат']],{k:'walk',i:5,path:[[1,6],[0,6]]}),x:0,h:'Виведи друга',s:'За кожен твій хід друг робить один крок до краю. Стріли мають летіти повз нього. Дійшов, і ти переміг.'},
 tdawn:{L:f([[3,3,0],[4,4,0],[1,8,0],[6,4,1],[6,5,1]],{k:'dawn',n:1}),x:0,h:'До світанку',s:'Тепер навпаки: збивай якнайменше. Протримайся стільки ходів, скільки написано вгорі. Хто встоїть до світанку, той перейде до тебе.'}}}
// причина програшу: спершу своя мета, далі як завжди
if(G.Why){const w=G.Why.text;G.Why.text=function(L,s,f){return Go.why(L,s,f)||w.call(this,L,s,f)}}
G.Goal=Go})(globalThis.PID=globalThis.PID||{});

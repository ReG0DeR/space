// Кого не можна зачепити і кого бачить той, кому свиснули. Малюнком, без нових слів. Ставити після pokaz.js.
(function(G){
'use strict';
const{V,E,P,S,R,U,Art,clamp}=G,T=G.clock,TAU=Math.PI*2,INK=Art.INK;
const X=(a,b)=>V.X(a,b),Y=(a,b)=>V.Y(a,b),calm=()=>S.d.set.calm;
const want=()=>{const g=P.L&&P.L.goal;return g&&g.k==='want'?P.u[g.i]:null};
const Be={
 is:u=>!!u&&u===want(),
 lost:ev=>{const w=want();return!!w&&ev.some(e=>e.t==='fall'&&e.i===w.i)}};
// знак «не стріляй»: кругла табличка, на ній перекреслена стріла
function sign(x,a,b,r,bad){x.save();x.translate(a,b);x.fillStyle=INK;x.beginPath();x.arc(0,0,r*1.16,0,TAU);x.fill();x.fillStyle=bad?'#ff4f6d':'#fff';x.beginPath();x.arc(0,0,r,0,TAU);x.fill();
 x.lineCap='round';x.lineJoin='round';x.save();x.rotate(-.78);x.strokeStyle=x.fillStyle=bad?'#fff':INK;x.lineWidth=r*.2;x.beginPath();x.moveTo(-r*.62,0);x.lineTo(r*.3,0);x.stroke();x.beginPath();x.moveTo(r*.72,0);x.lineTo(r*.18,-r*.32);x.lineTo(r*.18,r*.32);x.closePath();x.fill();x.restore();
 if(!bad){x.strokeStyle='#ff2f55';x.lineWidth=r*.24;x.beginPath();x.arc(0,0,r*.84,0,TAU);x.moveTo(-r*.58,-r*.58);x.lineTo(r*.58,r*.58);x.stroke()}x.restore()}
function red(x,a,b,k){const c=V.c,s=k*(1+(calm()?0:Math.sin(G.ui.now*.008)*.06));x.fillStyle='rgba(255,79,109,.34)';x.strokeStyle=INK;x.lineWidth=7;x.beginPath();x.arc(a,b-c*.05,c*.62*s,0,TAU);x.fill();x.stroke();x.strokeStyle='#ff4f6d';x.lineWidth=4;x.stroke()}
// де стоїть табличка: коло голови, з того боку, де вона не вилазить за поле
const at=(a,b)=>{const c=V.c,l=(V.land?V.ox:0)+c*.2;return[a-c*.46<l?a+c*.44:a-c*.44,b-c*.42]};
function keep(x){const c=V.c,pv=P.sel>=0&&P.prev&&!P.busy&&!P.over?P.prev:null,k=pv?E.back(clamp((P.held-90)/160,0,1)):0;
 if(k>0){const sw=pv.find(e=>e.t==='swap'),w=want();for(const e of pv){if(e.t!=='fall')continue;const u=P.u[e.i];if(u!==w&&u.k!=='F')continue;
   const p=sw&&sw.x===u.i?[P.hero.x,P.hero.y]:[u.x,u.y],a=X(p[0],p[1]),b=Y(p[0],p[1]);x.save();G.drawUnit(x,{...u,x:p[0],y:p[1],mood:'wide',moodT:9e9,bow:0});red(x,a,b,k);sign(x,...at(a,b),c*.27*k,true);x.restore();return}}
 const w=want();if(!w)return;const a=X(w.x,w.y),b=Y(w.x,w.y);
 if(P.hurt===w&&w.st!=='gone'){if(w.st==='sit')sign(x,...at(a,b),c*.27,true);return}
 if(w.st!=='up'||P.over||pv&&P.sel===w.i)return;sign(x,...at(a,b),c*.23)}
// свисток: коли стрільця вибрано, видно, кого тепер торкнути. Як блазня хтось заступив, погляд уривається на ньому
let no=-1e9;
function whistle(x){const m=P.mode;if(!m||m.k!=='sv'||m.F<0||P.busy||P.over||P.down)return;const c=V.c,F=P.u[m.F],h=P.hero,L=P.level?P.level():P.L,can=R.legal(L,P.st).filter(i=>P.canAim(i)),t=T.now-no,hot=t<1500,s=calm()?1:1+Math.sin(G.ui.now*.008)*(hot?.09:.05);
 if(!can.length)return;const a0=X(F.x,F.y),b0=Y(F.x,F.y),bl=R.block(L,P.st,P.st.pos[m.F],P.st.hero,[m.F]),q=bl&&bl.i!==undefined?P.u[bl.i]:null,e=q?[X(q.x,q.y),Y(q.x,q.y)]:[X(h.x,h.y),Y(h.x,h.y)],l=Math.hypot(e[0]-a0,e[1]-b0)||1,ux=(e[0]-a0)/l,uy=(e[1]-b0)/l,z=l-c*(q?.42:.5);
 x.save();x.lineCap='round';if(z>c*.45)for(const[col,w]of[[INK,7],['#ff9cc4',4]]){x.strokeStyle=col;x.lineWidth=w;x.setLineDash([.1,c*.2]);x.lineDashOffset=calm()?0:-T.now*.03;x.beginPath();x.moveTo(a0+ux*c*.45,b0+uy*c*.45);x.lineTo(a0+ux*z,b0+uy*z);x.stroke()}x.setLineDash([]);
 for(const i of can){const u=P.u[i],a=X(u.x,u.y),b=Y(u.x,u.y);x.globalAlpha=hot||q?1:.75;for(const[col,w]of[[INK,6.5],['#ffe07a',3.5]]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.ellipse(a,b+c*.32,c*.46*s,c*.21*s,0,0,TAU);x.stroke()}}
 x.globalAlpha=1;if(can.length===1||hot){const u=P.u[can.length===1?can[0]:can.slice().sort((i,j)=>Math.hypot(P.u[i].x-h.x,P.u[i].y-h.y)-Math.hypot(P.u[j].x-h.x,P.u[j].y-h.y))[0]],a=X(u.x,u.y),b=Y(u.x,u.y);Be.mine=1;U.hand(x,a+c*.12,b+c*.18,c*.75,calm()?0:Math.sin(G.ui.now*.008));Be.mine=0}
 x.restore()}
{const d=G.drawField;G.drawField=function(x){d(x);if(G.School.on||P.peek||!P.L)return;whistle(x);keep(x)}}
// дотик по тому, кого він не бачить: свисток підскакує, і рука показує, кого торкнути
Be.no=()=>{no=T.now};Be.hot=()=>T.now-no<450?1-(T.now-no)/450:0;
G.Berezhy=Be})(globalThis.PID=globalThis.PID||{});

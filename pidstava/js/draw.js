// Малювання поля щокадру: бійці, луки, сліди ланцюга, підказка під пальцем.
(function(G){
'use strict';
const{V,E,A,R,fx,Art,P,clamp}=G,T=G.clock,TAU=Math.PI*2,INK=Art.INK;
const X=(a,b)=>V.X(a,b),Y=(a,b)=>V.Y(a,b),SC=1.02;
function eyesMood(u){if(u.zz)return['',true];if(u.mood)return[u.mood,false];return['',u.blink<110]}
function unit(x,u,o={}){const c=V.c*SC,px=X(u.x,u.y),py=Y(u.x,u.y);
 if(u.a<=0)return;x.save();x.globalAlpha*=u.a*(o.a===undefined?1:o.a);
 const sq=clamp(1-u.z*.35,.4,1);x.save();x.translate(px,py+c*.33);x.scale(c*sq*(u.k==='H'&&u.st==='up'?1.35:1),c*sq);Art.blit(x,Art.shadow());x.restore();
 x.translate(px,py-u.z*c);x.translate(0,c*.34);x.scale(u.sx,u.sy);x.translate(0,-c*.34);
 const br=u.st==='up'&&!G.S.d.set.calm?Math.sin(T.now*.0032+u.ph)*.012:0;x.translate(0,c*.34);x.scale(1-br,1+br*1.6);x.translate(0,-c*.34);
 if(u.rot){x.translate(0,-c*.05);x.rotate(u.rot);x.translate(0,c*.05)}x.scale(c,c);
 if(u.st==='up'||u.k==='F'&&u.st!=='pal'){const[m,bl]=eyesMood(u);let a=u.aim;const armed=!'BMKF'.includes(u.k||'-')&&!u.zz&&u.bow>.05;
  const tremble=P.first===u.i&&!P.busy&&!P.over&&u.pull>.4&&!G.S.d.set.calm?Math.sin(T.now*.07)*.02:0,rec=u.rec||0;
  const bow=()=>{if(!armed)return;x.save();x.globalAlpha*=u.bow;x.translate(-Math.cos(a)*rec*.09,.11-Math.sin(a)*rec*.09+(u.k==='H'?-.14:0));(u.k==='A'?Art.xbow:Art.bow)(x,a+tremble,u.pull,u.c,rec<.35);x.restore()};
  if(armed&&P.first===u.i&&!P.busy&&!P.over&&!P.down&&!G.S.d.set.calm){const q=(T.now%1200)/420;if(q<1)u.spark=q;else u.spark=0}else u.spark=0;
  const back=Math.sin(a)<-.25;if(back)bow();
  if(u.k==='B'){Art.blit(x,Art.unit('B',-1));if(!G.S.d.set.calm){x.fillStyle=Math.sin(T.now*.02+u.ph)>0?'#ffd84a':'#ff8d3a';x.beginPath();x.arc(.14,-.41,.035+.012*Math.sin(T.now*.03),0,TAU);x.fill()}}
  else{Art.blit(x,Art.unit(u.k==='S'||u.k==='A'||u.k==='Z'?'':u.k,u.c));
   if(u.red>.02){x.globalAlpha*=1;x.fillStyle='rgba(255,60,40,'+(u.red*.32).toFixed(2)+')';x.beginPath();x.ellipse(0,u.k==='H'?-.4:-.22,.29,.27,0,0,TAU);x.fill()}
   x.save();if(u.k==='H'){x.translate(-.07,-.24);x.scale(.86,.86)}if(u.k==='F'){Art.blit(x,Art.sprite('fr'+u.name,1.2,z=>{z.translate(0,-.2);G.Oblychchya.head(z,3,P.NAMED[u.name]??5,{mood:'sad'})}))}else if(u.k==='K'&&m==='joy'){Art.eyes(x,'K',u.lx,u.ly,m==='joy'?'':'wide',false)}else Art.eyes(x,u.k,u.lx,u.ly,m,bl);x.restore();
   if(u.k==='Z'&&u.zz){Art.blit(x,Art.cap());if(!G.S.d.set.calm){const q=(T.now*.0006+u.ph)%1;x.globalAlpha*=1-q;x.fillStyle='#fff';x.font=G.font(1,800).replace(/[\d.]+px/,'1px');x.save();x.translate(.25+q*.12,-.55-q*.35);x.scale(.2+q*.12,.2+q*.12);x.fillText('z',0,0);x.restore();x.globalAlpha=1}}
   if(!back)bow();if(u.sh)x.save(),x.translate(-.1,.15),Art.blit(x,Art.shield(u.c)),x.restore();
   if(u.spark){const q=u.spark,r=.13*Math.sin(q*Math.PI);x.save();x.translate(Math.cos(a)*.58,.11+Math.sin(a)*.58);x.rotate(q*1.6);x.fillStyle='#fff7c8';x.beginPath();for(let i=0;i<8;i++){const w=i*Math.PI/4,k=i%2?r*.28:r*1.5;x[i?'lineTo':'moveTo'](Math.cos(w)*k,Math.sin(w)*k)}x.closePath();x.fill();x.restore()}
   if(u.name&&u.k!=='F'){const k=P.L.later||'';x.save();x.translate(0,.17);Art.blit(x,Art.sprite('sign'+k,.6,z=>{Art.sh(z,'#fff3dc',Art.el(0,0,.15),.035);z.save();if(k)G.U.icon(z,k==='sv'?'whistle':'trade',0,0,.09,'#d1246a');else{z.fillStyle='#d1246a';fx.star(z,.1)}z.restore()}));x.restore()}
   if(u.love){x.save();const s=1+.12*Math.sin(T.now*.006);x.translate(.35,-.33);x.scale(s,s);heart(x,.135);x.restore()}
   if(u.k==='K')for(let i=0;i<u.hp;i++){x.save();x.translate((i-(u.hp-1)/2)*.27,-.93);x.scale(.36,.36);Art.blit(x,Art.crown());x.restore()}}}
 else if(u.st==='air'){Art.blit(x,u.k==='B'?Art.unit('B',-1):u.k==='F'?Art.unit(u.k,u.c):Art.sit(u.k==='M'?'M':u.k==='K'?'K':'',u.c,u.v))}
 else if(u.st==='sit'){x.translate(0,.05);x.scale(.92,.92);x.globalAlpha*=.92;Art.blit(x,Art.sit(u.k==='M'?'M':'',u.c,u.v));
  if(u.stars){for(let i=0;i<3;i++){const a=T.now*.005+i*TAU/3,s=Math.sin(a);x.fillStyle='#ffe07a';x.save();x.translate(Math.cos(a)*.3,-.42+s*.09);fx.star(x,.075+s*.015);x.restore()}}
  if(u.hank){const w=Math.sin(T.now*.03)*.3;x.save();x.translate(.2,-.05);x.rotate(-.6+w);x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=.035;x.beginPath();x.moveTo(0,0);x.lineTo(.03,-.4);x.lineTo(.3,-.36);x.lineTo(.26,-.16);x.lineTo(.02,-.18);x.fill();x.stroke();x.restore()}}
 else if(u.st==='pal')Art.blit(x,Art.buddy(u.who||0,Math.max(0,u.c),u.face||'wide',u.arms||0));
 if(u.k==='K'&&u.crown&&u.st!=='up'){const q=clamp((T.now-u.crown)/900,0,1);if(q>=1){x.save();if(u.st==='air')x.rotate(-u.rot);x.translate(0,-.36);x.scale(.86,.86);Art.blit(x,Art.crown());x.restore()}}
 else if(u.helm&&u.st!=='up'){const m=u.helm;if(m.t<1500||u.st==='sit'){x.save();x.globalAlpha*=u.st==='pal'?clamp((900-m.t)/300,0,1):1;x.translate(m.x,m.y+(m.z<=0?.5:.0)-m.z*.6+(m.z>0?.0:0));x.rotate(m.r);x.scale(.72,.72);Art.blit(x,Art.helm(u.k==='K'?'K':'',u.c));x.restore()}}
 x.restore()}
// корона в польоті йде поверх усього, навіть лічильників: це головна мить королівського рівня
G.drawCrowns=function(x){for(const u of P.u)if(u.k==='K'&&u.crown&&u.st!=='up'&&u.st!=='gone'){const q=clamp((T.now-u.crown)/900,0,1);if(q>=1)continue;const c=V.c*SC,px=X(u.x,u.y),py=Y(u.x,u.y)-u.z*c,z=Math.sin(q*Math.PI)*Math.min(1.25,Math.max(.2,(py-V.sa.t)/c-.75));x.save();x.translate(px,py-(.36+z)*c);x.scale(c,c);x.rotate(Math.sin(q*Math.PI*2)*.5*(1-q));x.scale(Math.max(.12,Math.abs(Math.cos(q*Math.PI*3)))*.86,.86);Art.blit(x,Art.crown());x.restore()}};
function heart(x,r){x.fillStyle='#ff4f7d';x.strokeStyle=INK;x.lineWidth=.035;x.beginPath();x.moveTo(0,r*1.1);x.bezierCurveTo(-r*1.7,-r*.1,-r*.9,-r*1.4,0,-r*.45);x.bezierCurveTo(r*.9,-r*1.4,r*1.7,-r*.1,0,r*1.1);x.closePath();x.fill();x.stroke()}
function hero(x,o={}){const h=P.hero,c=V.c*SC*1.04;if(h.a<=0)return;const px=X(h.x,h.y),py=Y(h.x,h.y);x.save();x.globalAlpha*=h.a*(o.a===undefined?1:o.a);if(!o.ghost){x.save();x.translate(px,py+c*.33);x.scale(c,c);Art.blit(x,Art.shadow());x.restore()}
 x.translate(px,py-h.z*c+c*.34);const br=G.S.d.set.calm?0:Math.sin(T.now*.004)*.014;x.scale(h.sx*(1-br),h.sy*(1+br*1.5));x.translate(0,-c*.34);if(h.rot)x.rotate(h.rot);x.scale(c,c);Art.blit(x,Art.hero(clamp(Math.round(h.hat),-4,4)));Art.face(x,h.lx,h.ly,h.mood,h.blink<120);x.restore()}
function spot(x){const h=P.hero,c=V.c,px=X(h.x,h.y),py=Y(h.x,h.y)+c*.28,s=1+(G.S.d.set.calm?0:Math.sin(T.now*.004)*.05);x.save();x.globalAlpha=h.a*clamp(1-h.z*.4,.2,1);x.translate(px,py-c*.3);x.scale(c*s,c*s);Art.blit(x,Art.sprite('glow',5,x=>{const g=x.createRadialGradient(0,.1,.1,0,.1,1.75);for(let i=0;i<=10;i++){const t=i/10;g.addColorStop(t,'rgba(255,208,110,'+(.5*Math.pow(1-t,2.2)).toFixed(3)+')')};x.fillStyle=g;x.fillRect(-2.5,-2.5,5,5)}));x.restore()}
function num(x,a,b,n,col,r=9.5){r*=V.u;x.fillStyle='#fff';x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.strokeStyle=INK;x.lineWidth=r*.55;x.stroke();x.strokeStyle=col;x.lineWidth=r*.32;x.stroke();x.fillStyle=INK;x.font=G.font(r*1.45,800);x.textAlign='center';x.textBaseline='middle';x.fillText(n,a,b+r*.08)}
function lineTo(x,a,b,c,d,col,w,dash,off){x.lineCap='round';if(dash)x.setLineDash(dash),x.lineDashOffset=off||0;x.strokeStyle='rgba(30,18,46,.75)';x.lineWidth=w+3;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();if(dash)x.setLineDash([])}
function head(x,a,b,ang,col,s=8){s*=V.u;x.save();x.translate(a,b);x.rotate(ang);x.beginPath();x.moveTo(0,0);x.lineTo(-s*1.5,-s*.85);x.lineTo(-s*1.5,s*.85);x.closePath();x.lineWidth=3.5;x.strokeStyle='rgba(30,18,46,.85)';x.lineJoin='round';x.stroke();x.fillStyle=col;x.fill();x.restore()}
function trail(x){const n=P.trail.length;P.trail.forEach((t,i)=>{let a=i>=n-2?.95:.4;if(t.fade)a*=clamp(1-(T.now-t.fade)/300,0,1);if(a<=0)return;x.globalAlpha=a;const col=Art.H(t.c).l,x0=X(t.x0,t.y0),y0=Y(t.x0,t.y0),x1=X(t.x1,t.y1),y1=Y(t.x1,t.y1);lineTo(x,x0,y0,x1,y1,col,3);
  if(t.g&&!t.fade&&T.now-t.o<420){x.globalAlpha=1-(T.now-t.o)/420;lineTo(x,x1,y1,X(t.g.x,t.g.y),Y(t.g.x,t.g.y),'#fff',2,[4,7])}});x.globalAlpha=1}
function marks(x){const n=P.mark.length;P.mark.forEach((m,i)=>{let a=i>=n-3?1:.55;if(m.fade)a*=clamp(1-(T.now-m.fade)/300,0,1);if(a<=0||m.u.hank)return;x.globalAlpha=a;num(x,X(m.u.x,m.u.y)+V.c*.34,Y(m.u.x,m.u.y)-V.c*.12,m.n,m.c||'#fff',9)});x.globalAlpha=1}
// список пострілів із подій: [{a,b(де)}]
function shotsOf(ev){const pos=P.u.map(u=>({x:u.x,y:u.y})),s=[];const sw=ev[0];pos[sw.x]={x:sw.to[0],y:sw.to[1]};for(const e of ev)if(e.t==='shot'){s.push({a:pos[e.a],ai:e.a,b:e.wall?{x:e.at[0],y:e.at[1]}:pos[e.v],bi:e.wall?-1:e.v,c:P.u[e.a].c,wall:e.wall})}else if(e.t==='own')s.push({own:1,a:pos[e.i],b:pos[e.i],c:P.u[e.i].c});return s}
function preview(x){const u=P.u[P.sel],h=P.hero;if(!u||!P.prev)return;const t=P.held;const k=clamp((t-70)/110,0,1),e=E.out(k);if(k<=0)return;
 // двійники: боєць на місці блазня, блазень у бульбашці над пальцем
 const gx=u.x+(h.x-u.x)*e,gy=u.y+(h.y-u.y)*e;unit(x,{...u,x:gx,y:gy,z:.0,sx:1,sy:1,mood:'wide',bow:.0,helm:null},{a:.88});
 const c=V.c,ux=X(u.x,u.y),uy=Y(u.x,u.y);if(P.bubAt!==u.i+'|'+P.log.length){P.bubAt=u.i+'|'+P.log.length;let bs=1e9;const sh=shotsOf(P.prev).slice(0,3);for(const[a,b]of[[0,-1.42],[1.35,-.1],[-1.35,-.1],[0,1.5],[1.1,-1.15],[-1.1,-1.15]]){const px=ux+a*c,py=uy+b*c;let n=(a?1:0)*.3+(b>0?1.4:0);if(px<c*.5||px>V.w-c*.5)n+=9;if(py<V.oy-c*.2||py>V.oy+V.fh-c*.2)n+=5;for(const q of P.u)if(q.st==='up'&&q!==u){const d=Math.hypot(X(q.x,q.y)-px,Y(q.x,q.y)-c*.1-py)/c;if(d<1)n+=(1-d)*4*(sh.some(s=>s.ai===q.i||s.bi===q.i)?3:1)}for(const s of sh){const ax=X(s.a.x,s.a.y),ay=Y(s.a.x,s.a.y),dx=X(s.b.x,s.b.y)-ax,dy=Y(s.b.x,s.b.y)-ay,l=dx*dx+dy*dy||1,t=clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1),d=Math.hypot(ax+dx*t-px,ay+dy*t-py)/c;if(d<.6)n+=(.6-d)*4}if(n<bs){bs=n;P.bub=[a,b]}}}
 const bx=ux+P.bub[0]*c,by=uy+P.bub[1]*c;x.save();x.translate(bx,by);x.scale(e,e);x.fillStyle='#fff3dc';x.strokeStyle=INK;x.lineWidth=3;x.beginPath();const da=Math.atan2(uy-c*.1-by,ux-bx);x.arc(0,0,c*.46,0,TAU);x.stroke();x.save();x.rotate(da);x.beginPath();x.moveTo(c*.4,-7);x.lineTo(c*.62,0);x.lineTo(c*.4,7);x.stroke();x.fill();x.restore();x.beginPath();x.arc(0,0,c*.46,0,TAU);x.fill();x.scale(c*.62,c*.62);x.translate(0,.08);Art.blit(x,Art.hero(0));Art.face(x,0,0,'joy');x.restore();
 const s=shotsOf(P.prev),show=G.T.previewAll&&P.id<=2?s.length:3;
 for(let i=0;i<Math.min(s.length,show);i++){const q=clamp((t-120-i*90)/110,0,1);if(q<=0)break;const z=s[i],x0=X(z.a.x,z.a.y),y0=Y(z.a.x,z.a.y),x1=X(z.b.x,z.b.y),y1=Y(z.b.x,z.b.y),col=Art.H(z.c).l;
  if(z.own){x.strokeStyle=col;x.lineWidth=3.5;x.setLineDash([6,6]);x.beginPath();x.arc(x0,y0-c*.1,c*.62,-2.6,-2.6+TAU*.85*q);x.stroke();x.setLineDash([]);head(x,x0-c*.5,y0+c*.26,2.3,col);num(x,x0+c*.6,y0,1,col);continue}
  const a=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0),s0=c*.34,s1=l-c*.36,m=s0+(s1-s0)*q;if(s1>s0){lineTo(x,x0+Math.cos(a)*s0,y0+Math.sin(a)*s0,x0+Math.cos(a)*(m-6),y0+Math.sin(a)*(m-6),col,5,[.1,10],-T.now*.02);head(x,x0+Math.cos(a)*m,y0+Math.sin(a)*m,a,col)}
  if(q>=1)num(x,x1+c*.34,y1-c*.34,i+1,col)}
 if(t>120+Math.min(s.length,show)*90+60){const z=s[Math.min(s.length,show)-1];const nx=s[show];if(nx&&z)num(x,X(nx.a.x,nx.a.y)+c*.3,Y(nx.a.x,nx.a.y)-c*.42,'?','#ffe07a',9.5);if(!s.length)num(x,X(h.x,h.y)+c*.4,Y(h.x,h.y)-c*.5,'?','#fff',10)}}
// останній ланцюг нерухомо: «як так вийшло?»
function peek(x){const h=P.hist.length>1?P.hist[P.hist.length-2]:null;if(!h||!P.last)return;x.fillStyle='rgba(20,12,36,.55)';x.fillRect(0,0,V.w,V.h);const pos=h.pos.map(p=>({x:p[0],y:p[1]})),sw=P.last[0];pos[sw.x]={x:sw.to[0],y:sw.to[1]};
 P.walls.forEach(w=>wall(x,w));P.u.forEach((u,i)=>{if(h.live[i])unit(x,{...u,x:pos[i].x,y:pos[i].y,z:0,rot:0,sx:1,sy:1,a:1,st:'up',mood:'',helm:null,sh:h.sh[i],zz:h.zz[i],hp:h.hp[i],bow:0,red:0},{a:.9})});let n=0;
 for(const e of P.last)if(e.t==='shot'){n++;const a=pos[e.a],b=e.wall?{x:e.at[0],y:e.at[1]}:pos[e.v],x0=X(a.x,a.y),y0=Y(a.x,a.y),x1=X(b.x,b.y),y1=Y(b.x,b.y),an=Math.atan2(y1-y0,x1-x0),col=Art.H(P.u[e.a].c).l,l=Math.hypot(x1-x0,y1-y0)-V.c*.3;lineTo(x,x0,y0,x0+Math.cos(an)*(l-6),y0+Math.sin(an)*(l-6),col,3);head(x,x0+Math.cos(an)*l,y0+Math.sin(an)*l,an,col);num(x,x0+(x1-x0)*.42,y0+(y1-y0)*.42,n,col,8)}}
function wall(x,w){const c=V.c;x.save();x.translate(X(w.x,w.y)+Math.sin(T.now*.09)*w.sh*3,Y(w.x,w.y));x.scale(c,c);Art.blit(x,Art.wall(w.v));x.restore()}
function net(x){const h=P.hero,c=V.c,k=P.net;if(k<=0)return;const px=X(h.x,h.y),py=Y(h.x,h.y)-(1-k)*c*3;x.save();x.translate(px,py);x.globalAlpha=Math.min(1,k*2);const p=()=>{x.beginPath();x.moveTo(-c*.55,c*.38);x.quadraticCurveTo(-c*.5,-c*.75,0,-c*.8);x.quadraticCurveTo(c*.5,-c*.75,c*.55,c*.38);x.quadraticCurveTo(0,c*.52,-c*.55,c*.38);x.closePath()};p();x.fillStyle='rgba(240,225,190,.14)';x.fill();x.save();p();x.clip();for(const[q,w]of[[INK,4.5],['#e9d7a6',2]]){x.strokeStyle=q;x.lineWidth=w;x.beginPath();for(let i=-6;i<7;i++){x.moveTo(i*c*.19,-c);x.lineTo(i*c*.19+c*.7,c*.6);x.moveTo(i*c*.19,-c);x.lineTo(i*c*.19-c*.7,c*.6)}x.stroke()}x.restore();p();x.strokeStyle=INK;x.lineWidth=6;x.stroke();x.strokeStyle='#e9d7a6';x.lineWidth=3;x.stroke();x.restore()}
// кого можна вибрати для фокусу, і хто вже вибраний
function modeMarks(x){const m=P.mode;if(!m||P.busy)return;const q=P.picks(),c=V.c,hm=P.hintM;for(const u of P.u){if(u.st!=='up')continue;const px=X(u.x,u.y),py=Y(u.x,u.y),on=u.i===m.F||u.i===m.a,can=q&&q.includes(u.i),tip=hm&&(hm[0]==='sv'?(m.F<0?u.i===hm[2]:u.i===hm[1]):m.a<0?u.i===hm[1]:u.i===hm[2]);if(!on&&!can&&!tip)continue;const s=1+(G.S.d.set.calm?0:Math.sin(G.ui.now*.007+u.ph)*.04);x.strokeStyle=on?'#ff7eb0':tip?'#ffe07a':'#fff';x.globalAlpha=on||tip?1:.65;x.lineWidth=on||tip?4:2.5;x.setLineDash(on?[]:[6,6]);x.beginPath();x.arc(px,py-c*.05,c*.58*s,0,TAU);x.stroke();x.setLineDash([]);x.globalAlpha=1;if(on&&m.k==='sv'){x.fillStyle='#ff4f93';x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.arc(px+c*.36,py-c*.5,c*.2,0,TAU);x.fill();x.stroke();G.U.icon(x,'whistle',px+c*.36,py-c*.5,c*.11)}}}
G.drawField=function(x){const t=T.now,c=V.c;
 for(const w of P.walls)w.d=0;const lit=P.lit,dim=P.dimv;
 const pv=P.sel>=0&&P.prev?new Set([P.sel,...shotsOf(P.prev).slice(0,3).flatMap(s=>[s.ai,s.bi])]):null;
 spot(x);if(!lit)fx.drawHot(x);fx.drawRings(x);modeMarks(x);
 if(P.hint>=0&&P.u[P.hint].st==='up'){const u=P.u[P.hint],s=1+Math.sin(G.ui.now*.008)*.08,px=X(u.x,u.y),py=Y(u.x,u.y);x.strokeStyle='#ffe07a';x.lineWidth=4;x.beginPath();x.arc(px,py-c*.05,c*.62*s,0,TAU);x.stroke();x.fillStyle='rgba(255,224,122,.25)';x.fill()}
 if(P.hurt&&P.hurt.st!=='gone'){const u=P.hurt,px=X(u.x,u.y),py=Y(u.x,u.y)-c*.05,s=1+(G.S.d.set.calm?0:Math.sin(G.ui.now*.008)*.06);x.fillStyle='rgba(255,79,109,.28)';x.strokeStyle=INK;x.lineWidth=7;x.beginPath();x.arc(px,py,c*.62*s,0,TAU);x.fill();x.stroke();x.strokeStyle='#ff4f6d';x.lineWidth=4;x.stroke()}
 const list=[];for(const u of P.u)if(u.st!=='gone')list.push([u.y,u.x,u,0]);for(const w of P.walls)list.push([w.y,w.x,w,1]);list.push([P.hero.y,P.hero.x,P.hero,2]);
 const key=V.land?q=>-q[1]:q=>q[0];list.sort((a,b)=>key(a)-key(b)||(a[3]===2?1:0));
 const one=q=>q[3]===1?wall(x,q[2]):q[3]===2?hero(x,pv?{a:.45}:{}):unit(x,q[2],pv&&q[2].i===P.sel?{a:.55}:{});
 const bright=q=>lit?lit.has(q[2]):pv?q[3]===2||q[3]===0&&pv.has(q[2].i):true;
 for(const q of list)if(dim<.02||!bright(q))one(q);
 if(dim>.02){x.fillStyle='rgba(18,10,34,'+(dim*(pv?.26:.17)).toFixed(3)+')';x.fillRect(-20,-20,V.w+40,V.h+40);fx.drawHot(x);trail(x);for(const q of list)if(bright(q))one(q)}else trail(x);
 if(P.cord){const q=(t-P.cord.t)/420;if(q>1)P.cord=null;else{x.globalAlpha=1-q;lineTo(x,X(P.cord.a.x,P.cord.a.y),Y(P.cord.a.x,P.cord.a.y),X(P.cord.b.x,P.cord.b.y),Y(P.cord.b.x,P.cord.b.y),'#ff6b9d',3,[8,6]);x.globalAlpha=1}}
 if(P.pony){const p=P.pony;x.save();x.translate(X(p.x,p.y),Y(p.x,p.y)-Math.abs(Math.sin(t*.025))*c*.14);x.scale((p.flip?-1:1)*c*1.1,c*1.1);x.rotate(Math.sin(t*.025)*.1);Art.blit(x,Art.pony(p.c));x.restore();if(!G.S.d.set.calm)fx.part(X(p.x,p.y),Y(p.x,p.y)+c*.3,1,{k:'puff',c:'rgba(255,240,210,.7)',v:40,g:-20,s:7,l:300})}
 marks(x);
 for(const a of P.arrows){const col=a.c;x.save();if(a.loop){const an=-1.2+a.u*TAU*1.12,r=c*(1.1-a.u*.95);x.translate(X(a.x0,a.y0)+Math.cos(an)*r,Y(a.x0,a.y0)-c*.1+Math.sin(an)*r);x.rotate(an+Math.PI/2+.4)}
  else{const x0=X(a.x0,a.y0),y0=Y(a.x0,a.y0),x1=X(a.x1,a.y1),y1=Y(a.x1,a.y1),an=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0),d=c*.4+(l-c*.55)*a.u;const td=Math.min(d,c*2.2);x.strokeStyle=Art.H(col).l;x.globalAlpha=.55;x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(x0+Math.cos(an)*(d-td),y0+Math.sin(an)*(d-td));x.lineTo(x0+Math.cos(an)*d,y0+Math.sin(an)*d);x.stroke();x.globalAlpha=1;x.translate(x0+Math.cos(an)*d,y0+Math.sin(an)*d);x.rotate(an)}
  x.scale(c*.95,c*.95);Art.blit(x,a.bolt?Art.bolt(col):Art.arrow(col));x.restore()}
 if(P.stuck){const s=P.stuck,q=t-s.t;if(q>1300)P.stuck=null;else{x.save();x.globalAlpha=clamp((1300-q)/300,0,1);x.translate(X(s.x,s.y)-Math.cos(s.a)*c*.32,Y(s.x,s.y)-Math.sin(s.a)*c*.32);x.rotate(s.a+Math.sin(q*.06)*Math.exp(-q/160)*.25);x.scale(c*.95,c*.95);Art.blit(x,Art.arrow(s.c));x.restore()}}
 for(const g of P.gone){x.save();x.globalAlpha=clamp((750-g.t)/250,0,1);x.translate(g.x,g.y);x.rotate(g.r);x.scale(c,c);if(g.k==='shield')Art.blit(x,Art.shield(g.c));else if(g.k==='crown'){x.scale(.5,.5);Art.blit(x,Art.crown())}else{x.translate(-.25,0);Art.bow(x,0,0,g.c,false)}x.restore()}
 net(x);if(pv)preview(x);if(P.peek)peek(x)};
G.num=num;G.drawUnit=unit;G.heart=heart})(globalThis.PID=globalThis.PID||{});

// Після п'ятдесятого: тронна зала. Майже без слів, дотик пропускає.
(function(G){
'use strict';
const{V,E,A,U,S,P,Art,fx,clamp,lerp}=G,TAU=Math.PI*2,INK=Art.INK,rr=Art.rr;
// мілісекунди сцени: блазень на троні, підстрибує, трон падає, за ним дорога
const SIT=2300,UP=4000,J2=4450,FALL=5050,OPEN=5250,CROWN=6500,GO=8000,END=10900;
const F={t:0,who:[],i:0};
F.start=function(){const seen=new Set(),B=S.d.band.slice().reverse(),named=Object.values(P.NAMED);F.who=B.filter(q=>named.includes(q.p)).concat(B).filter(q=>!seen.has(q.p)&&seen.add(q.p)).slice(0,V.land?14:12).map(q=>({p:q.p,c:q.c}));F.t=0;F.i=0;F.over=false;fx.clear();G.Scr.at='final';A.duck(.35)};
const geo=()=>{const W=V.w,H=V.h,s=Math.min(W/6.2,H/8.4,96),ts=s*(V.land?1.75:1.95);return{W,H,s,ts,x:W/2,y:V.land?H*.57:H*.47}};
const seat=g=>g.y-.12*g.ts-.34*g.s;
function spot(g,i){const sd=i%2?1:-1,k=i>>1,cols=V.land?4:2,c=k%cols,r=Math.floor(k/cols);const out=Math.min(g.W/2-g.s*.55,g.ts*.72+(cols-.5)*g.s*1.02);return[g.x+sd*(out-(cols-1-c)*g.s*1.02-(r%2)*g.s*.16),g.y+(V.land?.42:.75)*g.s+r*g.s*(V.land?.78:1.12)+c*g.s*.12]}
// де лежить викинутий трон: перед людьми, ліворуч на килимі. FLY скільки летить, третє число наскільки менший лежачи
const FLY=620,lie=g=>[g.x-g.s*(V.land?3:1.95),Math.min(g.y+g.s*(V.land?2.95:5.2),g.H-V.sa.b-g.s*(V.land?.85:.82)),V.land?.62:.5];
const CW=0; // корона падає на того, хто стоїть найближче
const cues=[
 [300,()=>A.step()],[SIT,()=>{A.bounce();A.duck(.1)}],[3150,()=>A.sorry()],[UP+430,()=>A.bounce()],[FALL,()=>{const g=geo();A.boom();A.vib([30,20,60]);fx.kick(7);fx.part(g.x,g.y,26,{k:'puff',c:['#cdb9e6','#8d7ab8','#fff1cf'],v:230,g:-30,s:12,l:800,dr:3,r:g.ts})}],
 [FALL+FLY,()=>{const g=geo(),[a,b]=lie(g);A.wall();A.vib(15);fx.kick(3);fx.part(a,b+g.s*.5,14,{k:'puff',c:['#cdb9e6','#8d7ab8','#fff1cf'],v:140,g:-30,s:9,l:600,dr:3,r:g.s*.6})}],
 [OPEN+150,()=>{A.duck(1);A.star(2)}],[CROWN,()=>{const g=geo(),q=spot(g,CW);A.clang();fx.part(q[0],q[1]-g.s*.6,10,{k:'star',c:['#ffe07a','#fff'],v:120,s:6,l:600})}],
 [CROWN+550,()=>{A.win(6);const g=geo();for(const d of[-1,1])fx.part(g.x+d*g.W*.42,g.H*.3,30,{k:'conf',c:Art.HOUSES.map(h=>h.c).concat('#fff'),v:400,a:-Math.PI/2-d*.5,w:1.1,g:380,l:1500,s:5,dr:.8})}],
 [GO,()=>A.horse&&A.whistle()]];
F.step=function(dt){F.t+=dt;while(F.i<cues.length&&F.t>=cues[F.i][0]){try{cues[F.i][1]()}catch(e){}F.i++}fx.step(dt);if(F.t>END)F.done()};
F.done=function(){if(F.over||G.Scr.wipe)return;F.over=true;const g=geo();A.duck(1);G.Scr.go(()=>{fx.clear();G.Scr.at='map';G.Scr.scroll=null;G.Scr.vel=0},{x:g.x,y:g.y-g.ts*.4})};
const jump=(t,a,ms,h)=>t<a||t>a+ms?0:Math.sin((t-a)/ms*Math.PI)*h;
function hero(g){const t=F.t,x0=g.x,yf=g.y+.55*g.s;if(t<1700){const q=clamp(t/1600,0,1);return{x:lerp(-g.s,x0,E.out(q)),y:lerp(g.y+1.3*g.s,yf,q)-Math.abs(Math.sin(t*.014))*g.s*.12*(1-q),m:'ok',lx:.6}}
 if(t<SIT){const q=(t-1700)/(SIT-1700);return{x:x0,y:lerp(yf,seat(g),q)-Math.sin(q*Math.PI)*g.s*.9,m:'joy'}}
 if(t<UP){const q=t-SIT;return{x:x0+Math.sin(q*.02)*(q>850&&q<1500?g.s*.035:0),y:seat(g),sit:1,m:q<700?'joy':q<1500?'':'sad',lx:q<700?0:q<1050?-.9:q<1400?.9:0,ly:q>1500?.8:0}}
 if(t<FALL)return{x:x0,y:seat(g)-jump(t,UP,430,g.s*.6)-jump(t,J2,600,g.s*1.5),m:'joy'};
 if(t<FALL+600){const q=(t-FALL)/600;return{x:x0,y:lerp(seat(g),yf,q)-Math.sin(q*Math.PI)*g.s*.8,rot:q*TAU,m:'wide'}}
 if(t<GO)return{x:x0,y:yf-jump((t-CROWN-600)%700,0,350,t>CROWN+600?g.s*.25:0),m:t<OPEN+900?'wide':'joy',lx:t<CROWN?0:t<CROWN+700?-.9:0,ly:t<OPEN+900?-.8:0,back:0};
 return away(g,x0,yf,t-GO)}
// бігти в отвір: меншає й зникає у світлі
function away(g,a,b,t){const q=clamp(t/900,0,1),e=q*q*(3-2*q);return{x:lerp(a,g.x,e),y:lerp(b,g.y-g.ts*.42,e)-Math.abs(Math.sin(t*.018))*g.s*.1*(1-q),k:lerp(1,.3,e),al:q>.82?(1-q)/.18:1,m:'joy'}}
function hall(x,g){const{W,H}=g,hz=g.y-g.s*.05;let c=x.createLinearGradient(0,0,0,hz);c.addColorStop(0,'#1c1438');c.addColorStop(1,'#4a3a78');x.fillStyle=c;x.fillRect(-9,-9,W+18,hz+9);
 x.strokeStyle='rgba(20,12,40,.28)';x.lineWidth=2;x.beginPath();const bh=g.s*.42;for(let r=0,y=hz;y>-bh;y-=bh,r++){x.moveTo(-9,y);x.lineTo(W+9,y);for(let a=(r%2)*g.s*.5-9;a<W+9;a+=g.s){x.moveTo(a,y);x.lineTo(a,y-bh)}}x.stroke();
 c=x.createLinearGradient(0,hz,0,H);c.addColorStop(0,'#5a4a86');c.addColorStop(1,'#2a1f4a');x.fillStyle=c;x.fillRect(-9,hz,W+18,H-hz+9);
 // килим
 x.fillStyle='#a3195a';x.beginPath();x.moveTo(g.x-g.ts*.5,hz);x.lineTo(g.x+g.ts*.5,hz);x.lineTo(g.x+g.ts*.95,H+9);x.lineTo(g.x-g.ts*.95,H+9);x.fill();x.strokeStyle='#ffd23e';x.lineWidth=3;x.beginPath();x.moveTo(g.x-g.ts*.44,hz);x.lineTo(g.x-g.ts*.86,H+9);x.moveTo(g.x+g.ts*.44,hz);x.lineTo(g.x+g.ts*.86,H+9);x.stroke();
 // прапори п'яти домів, старі й у павутинні
 const n=V.land?6:4;for(let i=0;i<n;i++){const sd=i%2?1:-1,k=i>>1,a=g.x+sd*(g.ts*.95+k*g.s*1.25+g.s*.35),w=g.s*.72,b=V.sa.t+Math.max(g.s*.35,g.x-(g.ts*.95+k*g.s*1.25+g.s*.35)-w/2<G.Menu.edge()?60*V.u:0),h=g.s*1.7,H1=Art.HOUSES[i%5];x.fillStyle=INK;x.beginPath();x.moveTo(a-w/2-3,b-3);x.lineTo(a+w/2+3,b-3);x.lineTo(a+w/2+3,b+h+4);x.lineTo(a,b+h*.78+4);x.lineTo(a-w/2-3,b+h+4);x.fill();x.fillStyle=H1.c;x.beginPath();x.moveTo(a-w/2,b);x.lineTo(a+w/2,b);x.lineTo(a+w/2,b+h-2);x.lineTo(a,b+h*.78);x.lineTo(a-w/2,b+h-2);x.fill();x.save();x.translate(a,b+h*.38);x.scale(g.s*.62,g.s*.62);Art.blit(x,Art.crest(i%5));x.restore()}
 x.fillStyle='rgba(16,10,36,.28)';x.fillRect(-9,-9,W+18,hz+9)}
function gate(x,g,k){if(k<=0)return;const w=g.ts*.92,h=g.ts*1.42,a=g.x-w/2,b=g.y-h,p=()=>{x.beginPath();x.moveTo(a,g.y);x.lineTo(a,b+w/2);x.arc(g.x,b+w/2,w/2,Math.PI,0);x.lineTo(a+w,g.y);x.closePath()};
 x.save();x.globalAlpha=k*.5;let c=x.createRadialGradient(g.x,g.y-h*.4,4,g.x,g.y-h*.4,g.ts*2.6);c.addColorStop(0,'rgba(255,214,140,.95)');c.addColorStop(1,'rgba(255,190,110,0)');x.fillStyle=c;x.fillRect(0,0,g.W,g.H);x.globalAlpha=1;
 p();x.lineWidth=12;x.strokeStyle=INK;x.stroke();x.lineWidth=7;x.strokeStyle='#8d7ab8';x.stroke();p();x.clip();c=x.createLinearGradient(0,b,0,g.y);c.addColorStop(0,'#7ec3ea');c.addColorStop(.5,'#ffe3a8');c.addColorStop(.62,'#ffc27a');x.fillStyle=c;x.fillRect(a,b,w,h);
 x.fillStyle='#fff6cf';x.beginPath();x.arc(g.x+w*.2,b+h*.5,w*.13,0,TAU);x.fill();x.fillStyle='#7fae72';x.beginPath();x.moveTo(a,g.y);x.lineTo(a,b+h*.6);x.quadraticCurveTo(g.x-w*.1,b+h*.5,a+w,b+h*.64);x.lineTo(a+w,g.y);x.fill();x.fillStyle='#5f955f';x.beginPath();x.moveTo(a,g.y);x.lineTo(a,b+h*.74);x.quadraticCurveTo(g.x+w*.2,b+h*.62,a+w,b+h*.76);x.lineTo(a+w,g.y);x.fill();
 x.fillStyle='#e6cb94';x.beginPath();x.moveTo(g.x-w*.3,g.y);x.quadraticCurveTo(g.x-w*.28,b+h*.8,g.x+w*.02,b+h*.67);x.lineTo(g.x+w*.07,b+h*.67);x.quadraticCurveTo(g.x+w*.02,b+h*.84,g.x+w*.32,g.y);x.fill();if(k<1){x.fillStyle='rgba(28,20,56,'+(1-k)+')';x.fillRect(a,b,w,h)}x.restore()}
function man(x,q,s,img,hop=0){x.save();x.globalAlpha=q.al===undefined?1:q.al;const k=s*(q.k||1);x.translate(q.x,q.y);if(!q.sit){x.save();x.translate(0,(hop||0)+.34*k);x.scale(k,k);Art.blit(x,Art.shadow());x.restore()}if(q.rot)x.rotate(q.rot);x.scale(k,k);img();x.restore()}
F.draw=function(x){const g=geo(),t=F.t,calm=S.d.set.calm;x.save();x.translate(fx.sx,fx.sy);hall(x,g);gate(x,g,clamp((t-OPEN)/500,0,1));
 // трон: стоїть, хитається від стрибків, падає навзнак
 const wob=t>UP&&t<FALL?Math.sin(t*.03)*.03*clamp((t-UP)/600,0,1):0;
 if(t<FALL){x.save();x.translate(g.x,g.y);x.rotate(wob);G.throneArt(x,0,-g.ts*.42,g.ts);x.restore()}
 const L=[];F.who.forEach((w,i)=>{const[a,b]=spot(g,i),e=clamp((t-200-i*110)/900,0,1),sd=i%2?1:-1;let m='ok',arms=0,hop=0;if(t<1200+i*110&&e<1)hop=Math.abs(Math.sin(t*.016+i))*g.s*.1;else if(t>3050&&t<FALL)m='shut'===m?m:(t%2600>2450&&i%3===0?'shut':'ok');if(t>FALL&&t<OPEN+700)m='wide';if(t>CROWN&&i!==CW||t>CROWN+600){m='joy';arms=t>CROWN+500?1:0;if(t>CROWN+500&&!calm)hop=Math.abs(Math.sin(t*.011+i*1.1))*g.s*.16}
  let o={x:lerp(g.x+sd*(g.W/2+g.s*(1+(i>>1)*.3)),a,E.out(e)),y:b-hop};const st=GO+260+i*120;if(t>st)o={...away(g,a,b,t-st)};L.push({y:o.y+hop,f:()=>{man(x,o,g.s,()=>Art.blit(x,Art.buddy(w.p,w.c,m,arms)),hop);if(i===CW&&t>CROWN){x.save();x.globalAlpha=o.al===undefined?1:o.al;const k=g.s*(o.k||1);x.translate(o.x,o.y-.62*k);x.rotate(-.18);x.scale(k*.7,k*.7);Art.blit(x,Art.crown());x.restore()}}})});
 const h=hero(g);L.push({y:h.sit||t>1700&&t<FALL?g.y:h.y+1,f:()=>man(x,h,g.s*1.1,()=>{Art.blit(x,Art.hero(calm?0:Math.round(Math.sin(t*.006)*1.6)));Art.face(x,h.lx||0,h.ly||0,h.m==='ok'?'':h.m,t%2900<110)})});
 L.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
 // трон перекидається через голови й лягає спереду, де його ніхто не затуляє
 if(t>=FALL){const q=clamp((t-FALL)/FLY,0,1),[a,b,z1]=lie(g),z=lerp(1,z1,q),k=g.ts*z;x.save();x.translate(lerp(g.x,a,q),lerp(g.y-.77*g.ts,b,q*q)-Math.sin(q*Math.PI)*g.s*.9);if(q>=1){x.fillStyle='rgba(16,10,34,.35)';x.beginPath();x.ellipse(0,.5*k,.82*k,.13*k,0,0,TAU);x.fill()}x.rotate(-1.35*q);G.throneArt(x,0,.35*k,k);x.restore()}
 // корона злітає з трону й знаходить собі голову
 if(t<=CROWN){const c0=[g.x,g.y-g.ts*1.62],c1=spot(g,CW),k=clamp((t-FALL)/(CROWN-FALL),0,1),a=lerp(c0[0],c1[0],k),b=lerp(c0[1],c1[1]-.62*g.s,k)-Math.sin(k*Math.PI)*g.s*1.4;x.save();x.translate(a,Math.max(V.sa.t+g.s*.3,b)-(t>UP&&t<FALL?Math.abs(Math.sin(t*.02))*3:0));x.rotate(k>0?k*TAU*2-.18*k:wob);x.scale(g.s*.7,g.s*.7);Art.blit(x,Art.crown());x.restore()}
 fx.draw(x);x.restore();
 const a=clamp((t-GO-300)/300,0,1)*clamp((END-t)/200,0,1);if(a>0){x.save();x.globalAlpha=a;x.translate(g.x,Math.min(g.y+(V.land?2.75:4.1)*g.s,g.H-Math.max(8,V.sa.b+6)-(V.land?24:30)*V.u));x.rotate(-.03);U.text(x,G.T('final.dodomu'),0,0,V.land?34:42,{w:900,c:'#ffd23e',st:INK,sw:.26});x.restore()}
 U.hit('fin',0,0,g.W,g.H,F.done,{quiet:1,exact:1})};
G.Final=F})(globalThis.PID=globalThis.PID||{});

// Ефекти: іскри, дим, кільця, вигуки, бульбашки, тряска. Пул сталий, нові об'єкти не створюються.
(function(G){
'use strict';
const{V,E,clamp}=G,TAU=Math.PI*2,N=130,P=[];for(let i=0;i<N;i++)P.push({on:false});let head=0;
const pops=[],rings=[];
const X={shake:0,sx:0,sy:0,flash:0,flashC:'#fff',dim:0,
 clear(){P.forEach(p=>p.on=false);pops.length=0;rings.length=0;X.shake=0;X.flash=0;X.dim=0},
 // часточки в пікселях екрана
 part(x,y,n,o={}){if(G.S.d.set.calm)n=Math.ceil(n*.4);if(G.slow)n=Math.ceil(n*.5);for(let i=0;i<n;i++){const p=P[head];head=(head+1)%N;const a=o.a!==undefined?o.a+(Math.random()-.5)*(o.w||1):Math.random()*TAU,s=(o.v||120)*(.35+Math.random()*.65);
  p.on=true;p.k=o.k||'dot';p.x=x+(Math.random()-.5)*(o.r||0);p.y=y+(Math.random()-.5)*(o.r||0);p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s-(o.up||0);p.g=o.g===undefined?300:o.g;p.dr=o.dr||0;p.l=p.l0=(o.l||500)*(.6+Math.random()*.6);p.s=(o.s||4)*(.6+Math.random()*.7);p.c=Array.isArray(o.c)?o.c[i%o.c.length]:o.c||'#fff';p.r=Math.random()*TAU;p.vr=(Math.random()-.5)*12;p.d=o.d?Math.random()*o.d:0}},
 ring(x,y,c,r0,r1,ms,w=3,o){rings.push({x,y,c,r0,r1,ms,w,t:0,...o})},
 // вигук над полем
 word(s,x,y,o={}){pops.push({s,x,y,t:0,ms:o.ms||900,size:o.size||34,c:o.c||'#fff',c2:o.c2||G.Art.INK,k:'w',rot:o.rot||0,id:o.id});if(o.id)for(let i=pops.length-2;i>=0;i--)if(pops[i].id===o.id)pops.splice(i,1)},
 bubble(s,u,o={}){if(G.School.on)return;if(G.P.busy&&!o.many)for(let i=pops.length-1;i>=0;i--)if(pops[i].k==='b')pops.splice(i,1);for(let i=pops.length-1;i>=0;i--)if(pops[i].k==='b'&&(pops[i].u===u||pops.filter(p=>p.k==='b').length>2))pops.splice(i,1);pops.push({s,u,t:0,ms:o.ms||900,size:o.size||14,k:'b',c:o.c||'#fff'})},
 kick(n){if(!G.S.d.set.calm)X.shake=Math.max(X.shake,n)},
 white(a,c='#fff'){if(!G.S.d.set.calm)X.flash=Math.max(X.flash,Math.min(.3,a)),X.flashC=c},
 step(dt){const s=dt/1000;for(const p of P)if(p.on){if(p.d>0){p.d-=dt;continue}p.l-=dt;if(p.l<=0){p.on=false;continue}p.vy+=p.g*s;if(p.dr){const k=Math.exp(-p.dr*s);p.vx*=k;p.vy*=k}p.x+=p.vx*s;p.y+=p.vy*s;p.r+=p.vr*s}
  for(let i=rings.length-1;i>=0;i--)if((rings[i].t+=dt)>rings[i].ms)rings.splice(i,1);for(let i=pops.length-1;i>=0;i--)if((pops[i].t+=dt)>pops[i].ms)pops.splice(i,1);
  if(X.shake>.05){X.shake*=Math.exp(-dt/85);X.sx=(Math.random()-.5)*2*X.shake;X.sy=(Math.random()-.5)*2*X.shake}else X.sx=X.sy=X.shake=0;if(X.flash>0)X.flash=Math.max(0,X.flash-dt/420)},
 // кільце помсти: поверх затемнення, яскраве до самого родича, на ньому лопає
 drawHot(x){for(const r of rings)if(r.hot){const q=Math.min(1,r.t/r.go),e=E.out(q),R=r.r0+(r.r1-r.r0)*e,a=r.t>r.go?1-(r.t-r.go)/(r.ms-r.go):1;x.globalAlpha=a*.15;x.fillStyle=r.c;x.beginPath();x.arc(r.x,r.y,R,0,TAU);x.fill();x.globalAlpha=a*.6;x.strokeStyle=G.Art.INK;x.lineWidth=9;x.beginPath();x.arc(r.x,r.y,R,0,TAU);x.stroke();x.globalAlpha=a;x.strokeStyle=r.c;x.lineWidth=5;x.stroke()}x.globalAlpha=1},
 drawRings(x){for(const r of rings){if(r.hot)continue;const u=r.t/r.ms;x.globalAlpha=1-u*u;x.strokeStyle=r.c;x.lineWidth=r.w*(1-u*.6);x.beginPath();x.arc(r.x,r.y,r.r0+(r.r1-r.r0)*E.out(u),0,TAU);x.stroke()}x.globalAlpha=1},
 draw(x){for(const p of P)if(p.on&&p.d<=0){const u=p.l/p.l0;x.globalAlpha=Math.min(1,u*1.8);x.fillStyle=p.c;
   if(p.k==='conf'){x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.r*1.7));x.fillRect(-p.s,-p.s*.55,p.s*2,p.s*1.1);x.restore()}
   else if(p.k==='star'){x.save();x.translate(p.x,p.y);x.rotate(p.r*.4);G.fx.star(x,p.s*(.4+u*.6));x.restore()}
   else if(p.k==='puff'){x.globalAlpha=Math.min(.85,u*1.3);x.beginPath();x.arc(p.x,p.y,p.s*(1.7-u*.8),0,TAU);x.fill()}
   else{x.beginPath();x.arc(p.x,p.y,p.s*(.3+u*.7),0,TAU);x.fill()}}x.globalAlpha=1},
 star(x,r){x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}x.closePath();x.fill()},
 drawPops(x){for(const p of pops){const u=p.t/p.ms;if(p.k==='w'){const s=p.t<150?E.back(p.t/150):1+u*.04,al=u>.75?(1-u)*4:1;x.save();x.globalAlpha=al;const f=p.size*V.u;x.font=G.font(f,800);x.textAlign='center';x.textBaseline='middle';const w=x.measureText(p.s).width+f*.4,k=Math.min(1,(V.w-20)/w);
    const px=clamp(p.x,w*k/2+6,V.w-w*k/2-6);x.translate(px,p.y-u*10);x.rotate(p.rot);x.scale(s*k,s*k);x.lineJoin='round';x.lineWidth=f*.24;x.strokeStyle=p.c2;x.strokeText(p.s,0,f*.05);x.fillStyle=p.c;x.fillText(p.s,0,0);x.restore()}}},
 drawBubbles(x){for(const p of pops)if(p.k==='b'){const u=p.t/p.ms,s=p.t<130?E.back(p.t/130):1,al=u>.85?(1-u)*6.6:1,c=V.c;const a=V.X(p.u.x,p.u.y),b=V.Y(p.u.x,p.u.y)-(p.u.z||0)*c-c*.78;x.save();x.globalAlpha=al;const f=Math.max(14,p.size*V.u);x.font=G.font(f,700);const w=x.measureText(p.s).width+f*1.1,h=f*1.7,px=clamp(a,w/2+9,V.w-w/2-9),py=Math.max(V.sa.t+h/2+4,b-h/2);
   x.translate(px,py+h/2);x.scale(s,s);x.translate(0,-h/2);x.fillStyle=p.c;x.strokeStyle=G.Art.INK;x.lineWidth=2.4;x.lineJoin='round';const q=clamp(a-px,-w/2+10,w/2-10);x.beginPath();G.Art.rr(x,-w/2,-h/2,w,h,h*.42);x.stroke();x.beginPath();x.moveTo(q-6,h/2-2);x.lineTo(q,h/2+7);x.lineTo(q+6,h/2-2);x.stroke();x.beginPath();G.Art.rr(x,-w/2,-h/2,w,h,h*.42);x.fill();x.beginPath();x.moveTo(q-6,h/2-2);x.lineTo(q,h/2+7);x.lineTo(q+6,h/2-2);x.fill();
   x.fillStyle=G.Art.INK;x.textAlign='center';x.textBaseline='middle';x.fillText(p.s,0,f*.06);x.restore()}},
 busy:()=>pops.length||rings.length||P.some(p=>p.on)
};
G.font=(px,w=700)=>w+' '+Math.round(px*10)/10+'px '+(G.FONT||'ui-rounded,"SF Pro Rounded",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif');
G.fx=X})(globalThis.PID=globalThis.PID||{});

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
 word(s,x,y,o={}){pops.push({s,x:x/V.w,y:y/V.h,t:0,ms:o.ms||900,size:o.size||34,c:o.c||'#fff',c2:o.c2||G.Art.INK,k:'w',rot:o.rot||0,id:o.id});if(o.id)for(let i=pops.length-2;i>=0;i--)if(pops[i].id===o.id)pops.splice(i,1)},
 bubble(s,u,o={}){if(G.School.on)return;if(G.P.busy&&!o.many)for(let i=pops.length-1;i>=0;i--)if(pops[i].k==='b')pops.splice(i,1);for(let i=pops.length-1;i>=0;i--)if(pops[i].k==='b'&&(pops[i].u===u||pops.filter(p=>p.k==='b').length>2))pops.splice(i,1);pops.push({s,u,t:0,ms:o.ms||900,size:o.size||14,k:'b',c:o.c||'#fff'})},
 kick(n){if(!G.S.d.set.calm)X.shake=Math.max(X.shake,n)},
 white(a,c='#fff'){if(!G.S.d.set.calm)X.flash=Math.max(X.flash,Math.min(.3,a)),X.flashC=c},
 step(dt){const s=dt/1000;if(X.vw!==V.w+V.h/1e4){X.vw=V.w+V.h/1e4;P.forEach(p=>p.on=false);rings.length=0}for(const p of P)if(p.on){if(p.d>0){p.d-=dt;continue}p.l-=dt;if(p.l<=0){p.on=false;continue}p.vy+=p.g*s;if(p.dr){const k=Math.exp(-p.dr*s);p.vx*=k;p.vy*=k}p.x+=p.vx*s;p.y+=p.vy*s;p.r+=p.vr*s}
  for(let i=rings.length-1;i>=0;i--)if((rings[i].t+=dt)>rings[i].ms)rings.splice(i,1);for(let i=pops.length-1;i>=0;i--)if((pops[i].t+=dt)>pops[i].ms)pops.splice(i,1);
  if(X.shake>.05){X.shake*=Math.exp(-dt/85);X.sx=(Math.random()-.5)*2*X.shake;X.sy=(Math.random()-.5)*2*X.shake}else X.sx=X.sy=X.shake=0;if(X.flash>0)X.flash=Math.max(0,X.flash-dt/420)},
 // кільце помсти: поверх затемнення, яскраве до самого родича, на ньому лопає
 drawHot(x){if(!rings.some(r=>r.hot))return;const V=G.V,c=V.c;x.save();x.beginPath();x.rect(V.ox-c*.15,V.oy-c*.4,V.fw+c*.3,V.fh+c*.55);x.clip();for(const r of rings)if(r.hot){const q=Math.min(1,r.t/r.go),e=E.out(q),R=r.r0+(r.r1-r.r0)*e,a=r.t>r.go?1-(r.t-r.go)/(r.ms-r.go):1;x.globalAlpha=a*.15;x.fillStyle=r.c;x.beginPath();x.arc(r.x,r.y,R,0,TAU);x.fill();x.globalAlpha=a*.6;x.strokeStyle=G.Art.INK;x.lineWidth=9;x.beginPath();x.arc(r.x,r.y,R,0,TAU);x.stroke();x.globalAlpha=a;x.strokeStyle=r.c;x.lineWidth=5;x.stroke()}x.restore();x.globalAlpha=1},
 drawRings(x){if(!rings.length)return;const V=G.V,c=V.c;x.save();x.beginPath();x.rect(V.ox-c*.15,V.oy-c*.4,V.fw+c*.3,V.fh+c*.55);x.clip();for(const r of rings){if(r.hot)continue;const u=r.t/r.ms;x.globalAlpha=1-u*u;x.strokeStyle=r.c;x.lineWidth=r.w*(1-u*.6);x.beginPath();x.arc(r.x,r.y,r.r0+(r.r1-r.r0)*E.out(u),0,TAU);x.stroke()}x.restore();x.globalAlpha=1},
 draw(x){for(const p of P)if(p.on&&p.d<=0){const u=p.l/p.l0;x.globalAlpha=Math.min(1,u*1.8);x.fillStyle=p.c;
   if(p.k==='conf'){x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.r*1.7));x.fillRect(-p.s,-p.s*.55,p.s*2,p.s*1.1);x.restore()}
   else if(p.k==='star'){x.save();x.translate(p.x,p.y);x.rotate(p.r*.4);G.fx.star(x,p.s*(.4+u*.6));x.restore()}
   else if(p.k==='puff'){x.globalAlpha=Math.min(.85,u*1.3);x.beginPath();x.arc(p.x,p.y,p.s*(1.7-u*.8),0,TAU);x.fill()}
   else{x.beginPath();x.arc(p.x,p.y,p.s*(.3+u*.7),0,TAU);x.fill()}}x.globalAlpha=1},
 star(x,r){x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}x.closePath();x.fill()},
 drawPops(x){for(const p of pops){const u=p.t/p.ms;if(p.k==='w'){const s=p.t<150?E.back(p.t/150):1+u*.04,al=u>.75?(1-u)*4:1;x.save();x.globalAlpha=al;const f=p.size*V.u;x.font=G.font(f,800);x.textAlign='center';x.textBaseline='middle';const w=x.measureText(p.s).width+f*.4,k=Math.min(1,(V.w-20)/w);
    const px=clamp(p.x*V.w,w*k/2+6,V.w-w*k/2-6);x.translate(px,p.y*V.h-u*10);x.rotate(p.rot);x.scale(s*k,s*k);x.lineJoin='round';x.lineWidth=f*.24;x.strokeStyle=p.c2;x.strokeText(p.s,0,f*.05);x.fillStyle=p.c;x.fillText(p.s,0,0);x.restore()}}},
 // місце хмаринки: над головою, збоку чи під ногами, де вона закриває найменше чужих облич. Обираємо раз, щоб не стрибала
 place(p,a,b,w,h){const c=V.c,B=[V.ox-c*.2,V.oy-c*.12,V.ox+V.fw+c*.2,V.oy+V.fh+c*.1],ov=(X,Y,l,t,r,d)=>Math.max(0,Math.min(X+w/2,r)-Math.max(X-w/2,l))*Math.max(0,Math.min(Y+h/2,d)-Math.max(Y-h/2,t));
  const up=b-c*.78-h/2,sx=w/2+c*.52,C=[[a,up,0],[a+w*.38,up,.05],[a-w*.38,up,.05],[a+sx,b-c*.3,.12],[a-sx,b-c*.3,.12],[a,b+c*.62+h/2,.16],[a+w*.38,b+c*.62+h/2,.2],[a-w*.38,b+c*.62+h/2,.2],[a,up-c*.5,.22]];let best=null,m=1e9;
  for(const q of C){const X=w>B[2]-B[0]-8?(B[0]+B[2])/2:clamp(q[0],B[0]+w/2+4,B[2]-w/2-4),Y=clamp(q[1],B[1]+h/2,B[3]-h/2);let n=q[2]*c*c*.4+(Math.abs(X-q[0])+Math.abs(Y-q[1]))*c*.02;
   for(const u of G.P.u){if(u.st==='gone')continue;const k=u===p.u?2.5:1,x=V.X(u.x,u.y),y=V.Y(u.x,u.y);n+=k*ov(X,Y,x-c*.34,y-c*.8,x+c*.34,y+c*.06)+.2*ov(X,Y,x-c*.3,y+c*.06,x+c*.3,y+c*.34)}
   if(p.u!==G.P.hero){const h=G.P.hero,x=V.X(h.x,h.y),y=V.Y(h.x,h.y);n+=2.5*ov(X,Y,x-c*.42,y-c*.95,x+c*.42,y+c*.1)}
   if(!G.P.u.includes(p.u))n+=2.5*ov(X,Y,a-c*.34,b-c*.74,a+c*.34,b+c*.06);
   for(const o of pops)if(o!==p&&o.k==='b'&&o.at)n+=2*ov(X,Y,o.at[4]-o.at[2]/2-4,o.at[5]-h/2-4,o.at[4]+o.at[2]/2+4,o.at[5]+h/2+4);
   if(n<m){m=n;best=[X-a,Y-b,w,V.c,X,Y]}}
  return p.at=best},
 drawBubbles(x){for(const p of pops)if(p.k==='b'&&p.u.st!=='gone'&&!p.u.hank){const u=p.t/p.ms,s=p.t<130?E.back(p.t/130):1,al=(u>.85?(1-u)*6.6:1)*(G.P.over==='lose'?clamp(1-G.P.net*1.2,0,1):1),c=V.c;if(al<=0)continue;const a=V.X(p.u.x,p.u.y),b=V.Y(p.u.x,p.u.y)-(p.u.z||0)*c;x.save();x.globalAlpha=al;const f=Math.max(14,p.size*V.u);x.font=G.font(f,700);const w=x.measureText(p.s).width+f*1.1,h=f*1.7,at=p.at&&p.at[3]===c?p.at:X.place(p,a,b,w,h);
   const px=clamp(a+at[0],w/2+4,V.w-w/2-4),py=Math.max(V.sa.t+h/2+4,b+at[1]),dx=a-px,dy=b-c*.3-py,side=Math.abs(dx)>w/2+4&&Math.abs(dy)<h,below=!side&&dy<0; // хвостик до того, хто говорить
   const tail=()=>{x.beginPath();if(side){const g=Math.sign(dx),e=g*w/2,y=clamp(dy,-h*.18,h*.18);x.moveTo(e-g*2,y-6);x.lineTo(e+g*7,y);x.lineTo(e-g*2,y+6)}else{const q=clamp(dx,-w/2+13,w/2-13),g=below?-1:1;x.moveTo(q-6,g*(h/2-2));x.lineTo(q,g*(h/2+7));x.lineTo(q+6,g*(h/2-2))}};
   const oy=side?0:below?-h/2:h/2,ox=side?Math.sign(dx)*w/2:0;x.translate(px+ox,py+oy);x.scale(s,s);x.translate(-ox,-oy);x.fillStyle=p.c;x.strokeStyle=G.Art.INK;x.lineWidth=2.4;x.lineJoin='round';x.beginPath();G.Art.rr(x,-w/2,-h/2,w,h,h*.42);x.stroke();tail();x.stroke();x.beginPath();G.Art.rr(x,-w/2,-h/2,w,h,h*.42);x.fill();tail();x.fill();
   x.fillStyle=G.Art.INK;x.textAlign='center';x.textBaseline='middle';x.fillText(p.s,0,f*.06);x.restore()}},
 busy:()=>pops.length||rings.length||P.some(p=>p.on)
};
G.font=(px,w=700)=>w+' '+Math.round(px*10)/10+'px '+(G.FONT||'ui-rounded,"SF Pro Rounded",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif');
G.fx=X})(globalThis.PID=globalThis.PID||{});

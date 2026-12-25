// Меню після фіналу: гірлянди з прапорцями, тихий салют і корона на назві. Малюється між краєвидом і людьми, кнопок не чіпає.
(function(G){
'use strict';
const{V,U,S,Art,clamp}=G,M=G.Menu,C=G.ui,TAU=Math.PI*2,INK=Art.INK;
const won=()=>!!S.d.done[G.LEVELS.length],COL=['#ffd23e','#ff4f93','#4c9bff','#2fc79a','#f2692a'];
// провислий шнур із прапорцями від a до b
function rope(x,a,b,sag,n,k,sh,sway){const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+sag*4*t*(1-t)];x.strokeStyle=INK;x.lineWidth=2.2*V.u;x.lineCap='round';x.beginPath();for(let i=0;i<=24;i++){const q=p(i/24);x.lineTo(q[0],q[1])}x.stroke();
 for(let i=0;i<n;i++){const t=(i+.5)/n,[X,Y]=p(t),[X1,Y1]=p(t+.01);x.save();x.translate(X,Y);x.rotate(Math.atan2(Y1-Y,X1-X)+(sway?Math.sin(C.now*.0016+i*.9)*.07:0));x.fillStyle=COL[(i+sh)%5];x.strokeStyle=INK;x.lineWidth=2*V.u;x.lineJoin='round';x.beginPath();x.moveTo(-k*.42,0);x.lineTo(k*.42,0);x.lineTo(0,k);x.closePath();x.fill();x.stroke();x.restore()}}
// спалах: усе рахується з часу, тож нічого не накопичується
function burst(x,X,Y,R,q,c,n){const e=1-(1-q)*(1-q),a=clamp((1-q)*2.2,0,1);x.globalAlpha=a;x.strokeStyle=x.fillStyle=c;x.lineCap='round';x.lineWidth=2.4*V.u*(1-q*.6);for(let i=0;i<n;i++){const t=i/n*TAU+.3,r1=R*e,r0=R*Math.max(0,e-.28),g=R*.28*q*q,cx=Math.cos(t),sy=Math.sin(t);x.beginPath();x.moveTo(X+cx*r0,Y+sy*r0+g);x.lineTo(X+cx*r1,Y+sy*r1+g);x.stroke()}x.globalAlpha=1}
function party(x){const g=M.kit.geo(),{W,H,land,s,hz}=g,cc=!!S.d.set.calm,u=V.u,sky=hz-s*.35;
 // салют
 const P=2100;for(let j=0;j<(land?3:2);j++){const T=C.now+j*P*.45,i=Math.floor(T/P),q=cc?.5:(T%P)/P,r=G.rng((cc?j*3+1:i*7+j*131)+5),X=W*(.1+r()*.8),Y=sky*(.3+r()*.5),R=s*(.38+r()*.3);r();burst(x,X,Y,R,q,COL[Math.floor(r()*5)],12)}
 // гірлянди: від країв до середини, повз назву
 const y=land?H*.05:H*.2,k=(land?15:14)*u,n=Math.max(5,Math.round(W*.5/(k*1.25)));rope(x,[-8,y],[W/2,sky-(land?s*.05:s*.1)],s*(land?.1:.12),n,k,0,!cc);rope(x,[W/2,sky-(land?s*.05:s*.1)],[W+8,y],s*(land?.1:.12),n,k,2,!cc)}
{const d=M.draw;M.draw=function(x){if(!won())return d(x);const F=G.Field,air=F.air;F.air=function(...a){air.apply(F,a);F.air=air;x.save();party(x);x.restore()};try{d(x)}finally{F.air=air}
 // корона набакир на першій літері назви
 const{W,H,u,land}=M.kit.geo(),f=(land?46:58)*u;x.font=G.font(f,900);const m=x.measureText(G.T.title).width,w=Math.min(m,W-40*u),ty=(V.sa.t||0)+(land?Math.max(34*u,H*.085):H*.135+8*u),z=f*(w/m);x.save();x.translate(W/2-w/2+z*.36,ty-z*(land?.36:.5)+w*.0125);x.rotate(-.2);x.scale(z*.62,z*.62);Art.blit(x,Art.crown());x.restore()}}
})(globalThis.PID=globalThis.PID||{});

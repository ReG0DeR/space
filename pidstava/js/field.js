// Тло: п'ять розділів, кожен зі своїм небом, краєм поля й погодою. Малюється раз на розмір екрана.
(function(G){
'use strict';
const{sh,el,poly,rr,make,INK}=G.Art,{V,rng,clamp}=G,TAU=Math.PI*2;
const LOOK=[
 {n:'Вечір ліхтарів',sky:['#2c2a5e','#6a4a8c','#f08a6a'],hill:['#3b3a6b','#33475f'],ground:'#39584f',a:'#557a6b',b:'#507467',rim:'#2c463f',edge:'#8d7a5e',deco:'lamp',air:'fly'},
 {n:'Заграва',sky:['#5a2f63','#d6566a','#ffb45e'],hill:['#7a3d63','#5d3f5c'],ground:'#5c5146',a:'#7d7259',b:'#776c54',rim:'#463b33',edge:'#a86f4a',deco:'tree',air:'leaf'},
 {n:'Дощ',sky:['#25344b','#3f5a72','#7f9aa6'],hill:['#2f4658','#2a3d4b'],ground:'#334b52',a:'#4d6a6c',b:'#496567',rim:'#263a40',edge:'#6b7884',deco:'pine',air:'rain'},
 {n:'Ярмарок',sky:['#2a5fa8','#63a6da','#d8efe6'],hill:['#4b8a7a','#3e7566'],ground:'#4a6b4c',a:'#6b8a60',b:'#66845b',rim:'#37523a',edge:'#b06a4a',deco:'tent',air:'conf'},
 {n:'Сніг і світанок',sky:['#4a5a96','#b79ac4','#ffd9c0'],hill:['#8c96c0','#7480ab'],ground:'#8c9abb',a:'#a3b0cb',b:'#9caac6',rim:'#66749b',edge:'#7a6a86',deco:'snowpine',air:'snow'}];
// темніший низ рамки поля: одна чітка губа замість прозорої тіні
const dark=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.5+[13,8,24][(i-1)/2]).toString(16).padStart(2,'0')).join('');
const look=l=>LOOK[l>1000?Math.floor((l-1001)/5)%5:G.Ch.look(l)];
// силует одним контуром: шматки напівпрозорі, і де вони накладались, було темніше
function castle(x,cx,y,s,L){x.fillStyle='rgba(30,22,52,.55)';const Q=(a,b,w,h)=>x.rect(cx+a*s,y+b*s,w*s,h*s),R=(a,b,w,h)=>x.fillRect(cx+a*s,y+b*s,w*s,h*s);x.beginPath();Q(-1.2,-1,2.4,1);Q(-1.6,-1.7,.55,1.7);Q(1.05,-1.7,.55,1.7);Q(-.4,-2,.8,2);for(let i=0;i<6;i++)Q(-1.1+i*.4,-1.15,.2,.2);
 for(const[a,h,w]of[[-1.32,-1.7,.4],[1.32,-1.7,.4],[0,-2,.55]]){x.moveTo(cx+(a-w)*s,y+h*s);x.lineTo(cx+a*s,y+(h-.8)*s);x.lineTo(cx+(a+w)*s,y+h*s);x.closePath()}x.fill();
 x.fillStyle='#ffd87a';for(const[a,b]of[[-1.38,-1.25],[1.26,-1.25],[-.06,-1.5],[-.06,-.9]])R(a,b,.13,.22)}
// sd: номер намету. Колір лише від нього, а не від місця на екрані, бо мапа гортається
function tree(x,k,a,b,s,sd=0){x.save();x.translate(a,b);x.scale(s,s);x.fillStyle='rgba(15,10,30,.25)';x.beginPath();x.ellipse(0,.02,.42,.13,0,0,TAU);x.fill();const lw=.045;
 if(k==='lamp'){sh(x,'#5b4636',x=>rr(x,-.04,-1.15,.08,1.17,.03),lw);sh(x,'#5b4636',x=>rr(x,-.04,-1.15,.3,.07,.03),lw);x.fillStyle='rgba(255,205,100,.22)';x.beginPath();x.arc(.2,-.85,.42,0,TAU);x.fill();sh(x,'#ffd267',el(.2,-.85,.13,.17),lw);x.fillStyle='#fff3c4';x.beginPath();x.ellipse(.17,-.87,.05,.09,0,0,TAU);x.fill()}
 else if(k==='tree'){sh(x,'#5a3a2c',x=>rr(x,-.07,-.55,.14,.57,.04),lw);sh(x,'#c85a34',el(-.2,-.7,.3),lw);sh(x,'#d9713a',el(.2,-.75,.28),lw);sh(x,'#eb8a42',el(0,-.95,.32),lw);x.fillStyle='#ffb565';x.beginPath();x.ellipse(-.1,-1.05,.12,.08,-.4,0,TAU);x.fill()}
 else if(k==='pine'||k==='snowpine'){const w=k==='snowpine';sh(x,'#4a3428',x=>rr(x,-.06,-.25,.12,.27,.03),lw);for(let i=0;i<3;i++){const y=-.2-i*.33,q=.42-i*.1;sh(x,w?'#4f7d86':'#2f5f57',poly(-q,y,q,y,0,y-.5),lw);if(w){x.fillStyle='#fff';x.beginPath();x.moveTo(0,y-.47);x.lineTo(q*.55,y-.2);x.quadraticCurveTo(q*.2,y-.12,0,y-.2);x.quadraticCurveTo(-q*.3,y-.1,-q*.55,y-.2);x.closePath();x.fill()}}}
 else if(k==='tent'){const c=G.Art.HOUSES[Math.abs(sd|0)%5].c;sh(x,'#fff3dc',poly(-.42,0,-.36,-.5,.36,-.5,.42,0),lw);x.fillStyle=c;for(const q of[-.3,0,.3]){x.beginPath();poly(q-.07,0,q-.06,-.5,q+.06,-.5,q+.07,0)(x);x.fill()}sh(x,c,poly(-.46,-.46,0,-.98,.46,-.46),lw);sh(x,'#ffd23e',poly(0,-.98,0,-1.22,.22,-1.12),lw*.8)}
 x.restore()}
let bg=null,key='';
function build(lvl){const L=look(lvl),D=V.dpr,k=[V.w,V.h,D,L.n,V.c].join();if(k===key&&bg)return bg;key=k;
 bg=make(Math.ceil(V.w*D),Math.ceil(V.h*D));const x=bg.getContext('2d');x.scale(D,D);const W=V.w,H=V.h,r=rng(7+LOOK.indexOf(L));
 const hor=V.land?H*.2:Math.max(V.sa.t+44,V.oy-V.c*.75);let g=x.createLinearGradient(0,0,0,Math.max(60,hor+30));L.sky.forEach((c,i)=>g.addColorStop(i/2,c));x.fillStyle=g;x.fillRect(0,0,W,H);
 if(L.air==='fly'||L.air==='snow'){x.fillStyle='rgba(255,250,220,.7)';for(let i=0;i<40;i++){x.globalAlpha=.2+r()*.6;x.fillRect(r()*W,r()*hor*.7,1.4,1.4)}x.globalAlpha=1}
 // замок стоїть на обрії й росте з кожним розділом
 const cs=Math.min(hor*.2,24)*(1+LOOK.indexOf(L)*.09);if(!V.land)castle(x,W*.22,hor-4,cs,L);
 L.hill.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,H);const y=hor-12+i*12;x.lineTo(0,y);for(let a=0;a<=8;a++)x.quadraticCurveTo(W*(a-.5)/8,y-(a+i)%3*9-3,W*a/8,y-(a+i+1)%2*6);x.lineTo(W,H);x.fill()});
 g=x.createLinearGradient(0,hor,0,H);g.addColorStop(0,L.ground);g.addColorStop(1,L.rim);x.fillStyle=g;x.fillRect(0,hor+12,W,H);
 for(let i=0;i<70;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.09)';x.beginPath();x.ellipse(r()*W,hor+16+r()*(H-hor),6+r()*22,2+r()*5,0,0,TAU);x.fill()}
 // дерева й ліхтарі обабіч поля
 const ds=V.c*1.05,x0=V.ox,x1=V.ox+V.fw,list=[];
 if(!V.land){for(let i=0;i<9;i++){const y=V.oy+V.c*(.75+i*1.1);const gap=x0;if(gap>V.c*.55){for(let q=0;q<Math.floor(gap/(V.c*1.1))+1;q++){list.push([x0-V.c*(.75+q*1.15)-r()*8,y+r()*18]);list.push([x1+V.c*(.75+q*1.15)+r()*8,y+r()*18])}}}}

 const ft=V.land?1e9:V.footY-28*V.u;list.filter(q=>q[1]<ft).sort((a,b)=>a[1]-b[1]).forEach((q,i)=>tree(x,L.deco,q[0],q[1],ds*(q[2]||1),i*7+(i>>2)));
 // під полем чиста земля: дерево стоїть лише там, де влазить цілком, від краю дошки до кнопок. Не влазить, то низенькі кущі
 if(!V.land){const y0=V.oy+V.fh+V.c*.32,tall={lamp:1.3,tree:1.32,pine:1.4,snowpine:1.4,tent:1.27}[L.deco]||1.4,room=ft-y0,s=Math.min(ds,room/tall/1.08);
  if(s>ds*.6)for(let i=0;i<5;i++)tree(x,L.deco,W*(i+.5+(r()-.5)*.34)/5,y0+s*tall+r()*Math.max(0,room-s*tall),s,i*7);
  else if(room>V.c*.35)for(let i=0;i<6;i++){const a=W*(i+.5+(r()-.5)*.5)/6,b=y0+V.c*.28+r()*Math.max(0,room-V.c*.3),q=V.c*.2;x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.ellipse(a,b,q*1.5,q*.4,0,0,TAU);x.fill();x.fillStyle=L.b;for(const[p,m]of[[-.7,.7],[.7,.65],[0,1]]){x.beginPath();x.arc(a+p*q,b-q*m*.7,q*m,0,TAU);x.fill()}}}
 // двір: шахівниця з товстим краєм
 const m=V.c*.13,X=V.ox-m,Y=V.oy-m,WW=V.fw+2*m,HH=V.fh+2*m,rad=V.c*.34;
 x.fillStyle=dark(L.edge);x.beginPath();rr(x,X-2,Y-2,WW+4,HH+2+V.c*.11,rad);x.fill();x.fillStyle=L.edge;x.beginPath();rr(x,X-2,Y-2,WW+4,HH+2,rad);x.fill();
 x.save();x.beginPath();rr(x,V.ox-1,V.oy-1,V.fw+2,V.fh+2,rad*.75);x.clip();x.fillStyle=L.a;x.fillRect(V.ox-2,V.oy-2,V.fw+4,V.fh+4);const nx=Math.round(V.fw/V.c),ny=Math.round(V.fh/V.c);
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){if((i+j)&1){x.fillStyle=L.b;x.fillRect(V.ox+i*V.c,V.oy+j*V.c,V.c,V.c)}
  if(r()<.5){x.strokeStyle=r()<.5?'rgba(255,255,255,.10)':'rgba(0,0,0,.12)';x.lineWidth=1.5;x.lineCap='round';const a=V.ox+(i+.15+r()*.7)*V.c,b=V.oy+(j+.2+r()*.7)*V.c;x.beginPath();x.moveTo(a-3,b-4);x.lineTo(a,b);x.lineTo(a+3,b-5);x.stroke()}}
 g=x.createLinearGradient(0,V.oy,0,V.oy+V.c*.5);g.addColorStop(0,'rgba(10,8,30,.22)');g.addColorStop(1,'rgba(10,8,30,0)');x.fillStyle=g;x.fillRect(V.ox,V.oy,V.fw,V.c*.5);x.restore();
 // м'яка тінь під верхньою й нижньою смугою, щоб написи читались
 if(!V.land){g=x.createLinearGradient(0,0,0,V.sa.t+60);g.addColorStop(0,'rgba(18,12,40,.5)');g.addColorStop(1,'rgba(18,12,40,0)');x.fillStyle=g;x.fillRect(0,0,W,V.sa.t+60);}
 return bg}
// погода поверх тла, рахується від часу, без жодного стану
function air(x,lvl,t,calm){const L=look(lvl),W=V.w,H=V.h;if(calm||G.slow)return;const n=L.air==='rain'?46:16,
 // три шари, у кожного своя швидкість і свій візерунок: ні смуг, ні грон за будь-якої ширини. Частки ширини й висоти
 fa=i=>((i-i%3)/3*[.618034,.754878,.414214][i%3]+i%3*.37)%1,fb=i=>((i-i%3)/3+.2+i%3*.31)/Math.ceil(n/3)%1;
 if(L.air==='rain'){x.strokeStyle='rgba(200,225,245,.28)';x.lineWidth=1.3;x.beginPath();for(let i=0;i<n;i++){const s=.78+(i%3)*.2,a=(fa(i)*(W+60)+t*.05*s)%(W+60)-30,b=(fb(i)*(H+40)+t*.62*s)%(H+40)-20;x.moveTo(a,b);x.lineTo(a+2,b+15)}x.stroke();return}
 for(let i=0;i<n;i++){const s=.65+(i%3)*.25;
  if(L.air==='fly'){const a=(fa(i)*W+Math.sin(t*.0006*s+i)*40+W)%W,b=V.oy*.4+fb(i)*(H-V.oy*.4)+Math.sin(t*.0011*s+i*2)*18,o=.35+.35*Math.sin(t*.004*s+i*1.7);x.fillStyle='rgba(255,224,120,'+Math.max(0,o).toFixed(2)+')';x.beginPath();x.arc(a,b,1.9,0,TAU);x.fill()}
  else if(L.air==='snow'){const a=(fa(i)*(W+20)+t*.012*s+Math.sin(t*.001+i)*14+W)%(W+20)-10,b=(fb(i)*(H+20)+t*.036*s)%(H+20)-10;x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.arc(a,b,1.2+s,0,TAU);x.fill()}
  else{const a=(fa(i)*(W+30)+t*.02*s)%(W+30)-15,b=(fb(i)*(H+30)+t*.03*s)%(H+30)-15;x.save();x.translate(a,b+Math.sin(t*.002+i)*6);x.rotate(t*.0018*s+i);x.fillStyle=L.air==='leaf'?['#e88a3c','#d9603a','#f3b04f'][i%3]:G.Art.HOUSES[i%5].c;x.globalAlpha=.7;x.fillRect(-3,-1.8,6,3.6);x.restore()}}}
G.Field={LOOK,look,build,air,tree,castle,reset(){key=''}}})(globalThis.PID=globalThis.PID||{});

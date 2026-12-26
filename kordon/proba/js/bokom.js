// Гра лише сторч. Телефон лежачи: бій завмирає, а поверх усього картинка, що просить повернути. Комп'ютер і планшет не чіпаємо.
// Лежачи це сам пристрій, а не форма вікна: клавіатура під полем ніка чи половина розділеного екрана теж бувають ширші, ніж вищі.
(function(G){
'use strict';
const D=G.document;if(!D||!D.body||!D.createElement||!G.addEventListener)return;
const mm=q=>!!(G.matchMedia&&G.matchMedia(q).matches),SP=/[?&]bok/.test(G.location&&G.location.search||'');// ?bok вдає телефон у вікні комп'ютера
const tel=()=>SP||mm('(pointer:coarse)')&&!mm('(any-pointer:fine)')&&Math.min(G.screen&&G.screen.width||9e3,G.screen&&G.screen.height||9e3)<600;
const lezhyt=()=>{if(G.innerWidth<=G.innerHeight)return false;if(SP)return true;const o=G.screen&&G.screen.orientation;return o&&o.type?/^land/.test(o.type):Math.abs(+G.orientation||0)===90};
// у який бік його поклали, у той картинка й повертає назад
const znak=()=>{const o=G.screen&&G.screen.orientation,a=G.orientation!==undefined?+G.orientation:o?+o.angle:90;return a===-90||a===270?-1:1};
const bok=()=>tel()&&lezhyt();
const zhyvyi=()=>!!(G.Dvoe&&G.Dvoe.on);// з другом паузи нема
let el=null,on=false,t0=0,w=0,h=0,d=1;
const cl=(v,a,b)=>v<a?a:v>b?b:v,ez=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,kol=(s,o)=>{const c=G.Kolir&&G.Kolir.m;return s?{c:'#e0432f',l:'#ff8a72'}:{c:c&&c.c||'#ffcb30',l:'#fff'}};
function rich(x,n,a,b,H){try{const i=G.Meniu.kit.img(),m=G.Kolir&&G.Kolir.a?G.Kolir.a(n,G.ATLAS,i):G.ATLAS[n];if(!m||!i)return;const k=H/m[3];x.drawImage(m.sk||i,m[0],m[1],m[2],m[3],a-m[2]*k/2,b-H,m[2]*k,H)}catch(e){}}
const rr=(x,a,b,c,e,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+c,b,a+c,b+e,r);x.arcTo(a+c,b+e,a,b+e,r);x.arcTo(a,b+e,a,b,r);x.arcTo(a,b,a+c,b,r);x.closePath()};
// телефон із маленьким боєм на екрані: лежачи бій лежить на боці, сторч усе стає на місце
function telefon(x,z){const a=z*.5,m=kol(0);rr(x,-a/2,-z/2+z*.03,a,z,z*.085);x.fillStyle='rgba(0,0,0,.28)';x.fill();rr(x,-a/2,-z/2,a,z,z*.085);x.fillStyle='#fff6e0';x.fill();const p=z*.032,u=-a/2+p,v=-z/2+p,W=a-2*p,H=z-2*p;x.save();rr(x,u,v,W,H,z*.06);x.clip();x.fillStyle='#e9f1fb';x.fillRect(u,v,W,H);x.fillStyle='#8fbf55';x.beginPath();x.moveTo(u,v+H);const y=q=>Math.sin(q*7+.6)*z*.018+z*.0;for(let q=0;q<=1.001;q+=.05)x.lineTo(u+W*q,y(q));x.lineTo(u+W,v+H);x.fill();
 rich(x,'z1s',0,-z*.2,z*.24);rich(x,'z1',0,z*.44,z*.24);for(let i=0;i<7;i++){const q=(i+.5)/7,X=u+W*q;rich(x,'m10l0',X+z*.012,y(q)+z*.004,z*.078);rich(x,'m00l0',X,y(q)+z*.098,z*.078)}
 const L=()=>{x.beginPath();for(let q=-.02;q<=1.03;q+=.05)x.lineTo(u+W*q,y(q)+z*.012)};x.lineWidth=z*.02;x.strokeStyle='#33233f';L();x.stroke();x.lineWidth=z*.012;x.strokeStyle=m.c;x.stroke();x.setLineDash([z*.02,z*.02]);x.strokeStyle='#e0432f';x.stroke();x.setLineDash([]);x.restore()}
function kadr(t){if(!on)return;G.requestAnimationFrame(kadr);if(!t0)t0=t;const W=G.innerWidth,H=G.innerHeight,q=Math.min(2,G.devicePixelRatio||1);if(W!==w||H!==h||q!==d){w=W;h=H;d=q;el.width=Math.round(w*d);el.height=Math.round(h*d)}
 const x=el.getContext('2d');x.setTransform(d,0,0,d,0,0);x.fillStyle='#2b1d3a';x.fillRect(0,0,w,h);const e=((t-t0)/1000)%3.4,k=ez(cl((e-.55)/.75,0,1)),al=cl(e/.25,0,1)*cl((3.4-e)/.25,0,1),z=Math.min(h*.6,w*.5),sg=znak();
 x.save();x.globalAlpha=al;x.translate(w/2,h*.41);x.rotate(-Math.PI/2*(1-k)*sg);x.scale(1+.04*Math.sin(k*Math.PI),1+.04*Math.sin(k*Math.PI));telefon(x,z);x.restore();
 // дві дужки зі стрілками довкола: куди крутити
 x.lineCap=x.lineJoin='round';x.strokeStyle='#ffcb30';x.lineWidth=z*.035;const r=z*.68;x.globalAlpha=al*.95*(1-k*.75);x.save();if(sg<0){x.translate(w,0);x.scale(-1,1)}for(const s of[0,Math.PI]){const a=-.42+s,b=.42+s;x.beginPath();x.arc(w/2,h*.41,r,a,b);x.stroke();const X=w/2+Math.cos(b)*r,Y=h*.41+Math.sin(b)*r,g=b+Math.PI/2,c=z*.085;x.beginPath();x.moveTo(X-Math.cos(g-.65)*c,Y-Math.sin(g-.65)*c);x.lineTo(X,Y);x.lineTo(X-Math.cos(g+.65)*c,Y-Math.sin(g+.65)*c);x.stroke()}x.restore();
 x.globalAlpha=1;x.font='900 '+cl(h*.075,20,40)+'px KorInter,Inter,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff6e0';x.fillText('Поверни телефон',w/2,h*.87)}
function dyv(){const b=bok();if(b&&!zhyvyi()&&!G.PAUZA&&G.Hra&&G.Hra.zupyn){G.Hra.zupyn();G.PAUZA=1;mij=1}else if(mij&&(!b||zhyvyi())){G.PAUZA=0;mij=0}
 if(b===on)return;on=b;if(b){if(!el){el=D.createElement('canvas');el.setAttribute('role','img');el.setAttribute('aria-label','Поверни телефон');el.style.zIndex=60;el.style.touchAction='none'}t0=0;D.body.appendChild(el);const a=D.activeElement;if(a&&a.blur&&a!==D.body)a.blur();G.requestAnimationFrame(kadr)}else if(el&&el.parentNode)el.parentNode.removeChild(el)}
let mij=0;
// розміри вікна й сам поворот приходять у різні миті, тож ще раз дивимось трохи згодом
const shche=()=>{dyv();for(const q of[60,250,600])setTimeout(dyv,q)};
for(const e of['resize','orientationchange','pageshow'])G.addEventListener(e,shche);if(G.screen&&G.screen.orientation&&G.screen.orientation.addEventListener)G.screen.orientation.addEventListener('change',shche);D.addEventListener('visibilitychange',shche);G.setInterval(dyv,700);shche();
G.Bokom={bok,dyv,get on(){return on}}})(typeof globalThis!=='undefined'?globalThis:window);

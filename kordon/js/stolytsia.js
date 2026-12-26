// Столиця: площа довкола й стрічка з ніком під числом. Моя зараз, чужі тоді, коли стануть на мапу живі гравці: досить дати нік і колір.
// G.Stol.stricka(x, a, b, c, {nik, c колір, t літери, druh}) малює стрічку з серединою в a, верхом у b; повертає висоту. Картинка робиться раз на нік, колір і розмір.
(function(G){
'use strict';
const TAU=Math.PI*2,mk=(w,h)=>{const c=G.mkCanvas?G.mkCanvas(w,h):document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c},cl=(v,a,b)=>v<a?a:v>b?b:v;
const mem=new Map(),INK='#33233f';
const korotko=s=>{const a=[...String(s||'').trim()];return a.length>14?a.slice(0,13).join('')+'…':a.join('')};
// тінь від кольору: той самий, темніший
const temn=(h,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
function kart(o,z,d){const n=korotko(o.nik),key=[n,o.c,o.t,o.druh?1:0,z,d].join('|');let r=mem.get(key);if(r)return r;if(mem.size>60)mem.clear();
 const t=mk(4,4).getContext('2d'),F='900 '+z+'px KorInter,Inter,system-ui,sans-serif';t.font=F;const ic=z*1.15,tw=t.measureText(n).width,w=tw+ic+z*1.5,h=z*1.6,e=z*.95,W=w+e*2+4,H=h*1.32+4,c=mk(W*d,H*d),x=c.getContext('2d');x.scale(d,d);x.translate(2,2);x.lineJoin='round';
 const dk=temn(o.c,.68);// хвости позаду, з вирізом
 for(const s of[0,1]){x.save();if(s){x.translate(w+e*2,0);x.scale(-1,1)}x.beginPath();x.moveTo(0,h*.3);x.lineTo(e*1.7,h*.3);x.lineTo(e*1.7,h*1.28);x.lineTo(0,h*1.28);x.lineTo(e*.5,h*.79);x.closePath();x.lineWidth=z*.2;x.strokeStyle=INK;x.stroke();x.fillStyle=dk;x.fill();x.beginPath();x.moveTo(e,h);x.lineTo(e*1.7,h);x.lineTo(e*1.7,h*1.28);x.closePath();x.fillStyle=temn(o.c,.42);x.fill();x.restore()}
 x.beginPath();x.rect(e,0,w,h);x.lineWidth=z*.2;x.strokeStyle=INK;x.stroke();x.fillStyle=o.c;x.fill();x.fillStyle='rgba(255,255,255,.28)';x.fillRect(e,0,w,h*.16);
 // корона своєму й чужим, серце другові
 const a=e+z*.62+ic*.4,b=h*.52;x.save();x.translate(a,b);x.scale(z*.44,z*.44);x.beginPath();if(o.druh){x.moveTo(0,.95);x.bezierCurveTo(-1.5,-.1,-.85,-1.15,0,-.4);x.bezierCurveTo(.85,-1.15,1.5,-.1,0,.95)}else{x.moveTo(-.9,.75);x.lineTo(-1,-.55);x.lineTo(-.42,0);x.lineTo(0,-.9);x.lineTo(.42,0);x.lineTo(1,-.55);x.lineTo(.9,.75)}x.closePath();x.fillStyle=o.druh?(o.c==='#e0432f'?'#fff':'#e0432f'):o.t;x.fill();x.restore();
 x.font=F;x.textAlign='left';x.textBaseline='middle';x.fillStyle=o.t;x.fillText(n,e+z*.62+ic,h*.54);r={c,w:W,h:H};mem.set(key,r);return r}
function stricka(x,a,b,c,o,d){const Z=cl(c*.42,11,16),z=Math.round(Z),r=kart(o,z,d),e=Math.abs(Z-z)<.02?1:Z/z;x.drawImage(r.c,a-r.w*e/2,b,r.w*e,r.h*e);return r.h*e}
const moja=()=>{const k=G.Kolir&&G.Kolir.m;return{nik:G.Nik&&G.Nik.v||'',c:k?k.c:'#ffcb30',t:k&&k.t||INK}};
// площа: бруківка під замком, запечена в землю, тож столицю видно здалеку й у кадрі вона нічого не коштує
function plocha(q,s,R){const x=s.x,y=s.y+.25,E=(r,f,w)=>{q.beginPath();q.ellipse(x,y,r,r*.68,0,0,TAU);if(w){q.lineWidth=w;q.strokeStyle=f;q.stroke()}else{q.fillStyle=f;q.fill()}};q.save();E(R+.34,'rgba(70,50,40,.18)');E(R+.2,'#b89468');E(R+.1,'#f0dfba');E(R-.22,'#d9c096');E(R-.3,'#ead6ab');
 // камінці рядами
 for(let i=1;i<=3;i++)E(R*(.38+i*.16),'rgba(150,118,80,.35)',.05);for(let i=0;i<24;i++){const t=i/24*TAU,a=Math.cos(t),b=Math.sin(t)*.68;q.beginPath();q.moveTo(x+a*R*.55,y+b*R*.55);q.lineTo(x+a*(R-.25),y+b*(R-.25));q.lineWidth=.05;q.strokeStyle='rgba(150,118,80,.35)';q.stroke()}
 for(let i=0;i<24;i++){const t=(i+.5)/24*TAU;q.beginPath();q.ellipse(x+Math.cos(t)*(R-.06),y+Math.sin(t)*.68*(R-.06),.12,.09,0,0,TAU);q.fillStyle='#fffaf0';q.fill()}q.restore()}
G.Stol={stricka,moja,plocha,korotko};
})(typeof globalThis!=='undefined'?globalThis:window);

// Уздовж кордону: просіка з пеньками, на глибокій воді люди в човнах, біля берега по коліна. Ліс вертається, коли межа пішла далі.
// Дерева печуться в землю, а люди готуються раз на розмір, тож у кадрі не додається жодної картинки.
(function(G){
'use strict';
const D=G.MD,TAU=Math.PI*2,hyp=Math.hypot;let E=null;
// ---- просіка: дерево лишається, коли все воно (стовбур, крона, тінь) по один бік і не під людьми ----
const VYM=[[0,.25],[-.7,-.8],[.7,-.9],[0,-1.6],[1.2,0],[1.7,-.2]];
let kr=null,ks='';// дорога до кожного сусіда: туди випинається лінія, коли його вибрано
const dorohy=()=>{const k=D.stamp+'_'+D.edge.size;if(k===ks)return kr;ks=k;kr=[];for(const[id,e]of D.edge){const s=D.get(id),l=hyp(s.x-e.x,s.y-e.y)||1,t=Math.max(.6,Math.min(l-2.7,2.7))+.6;kr.push([e.x,e.y,(s.x-e.x)/l,(s.y-e.y)/l,t])}return kr};
function riz(o,v){// v: одне чи два поля землі (під час хвилі ще й старе)
 if(o.k==='h')return 0;const big=o.k==='t'||o.k==='o',z=o.s||1;for(const f of v){if(big){let a=0;for(const p of VYM){const q=f(o.a+p[0]*z,o.b+p[1]*z),n=q>1?1:q<-1?-1:0;if(!n||a&&n!==a)return 1;a=n}}else if(Math.abs(f(o.a,o.b-.2))<1.15)return 1}
 for(const e of dorohy()){const a=o.a-e[0],b=o.b-(big?.6:.2)-e[1];if(Math.abs(a)>5||Math.abs(b)>5)continue;const q=Math.max(-.3,Math.min(e[4],a*e[2]+b*e[3]));if(hyp(a-e[2]*q,b-e[3]*q)<(big?1.75:1.2))return 1}return 0}
// котрі зрубано в цьому шматку: рядок, щоб знати, чи треба пекти наново
const pidpys=(O,v)=>{let s='';for(let i=0;i<O.length;i++)if(riz(O[i],v))s+=i+',';return s};
const pen=o=>o.k==='t'&&D.h2(Math.round(o.a*9),Math.round(o.b*9),77)<.5;
function penok(q,o,w){const a=o.a,b=o.b,r=.2*(o.s||1);q.fillStyle='rgba(40,40,50,.2)';q.beginPath();q.ellipse(a+.17,b+.06,r*1.5,r*.62,0,0,TAU);q.fill();q.fillStyle=w?'#6d4a3d':'#7d5238';q.beginPath();q.ellipse(a,b+.03,r*1.08,r*.62,0,0,Math.PI);q.lineTo(a-r,b-r*.85);q.lineTo(a+r,b-r*.85);q.closePath();q.fill();q.fillStyle='#e9c48c';q.beginPath();q.ellipse(a,b-r*.85,r,r*.56,0,0,TAU);q.fill();q.strokeStyle='#b98a57';q.lineWidth=r*.16;q.beginPath();q.ellipse(a,b-r*.85,r*.52,r*.28,0,0,TAU);q.stroke()}

// ---- глибина: 0 суха земля, 1 мілко, 2 глибоко. Рахується раз на пів клітинки ----
const hm=new Map();
function hlyb(x,y,s){const i=Math.round(x*2),j=Math.round(y*2),k=(i+4096)*8192+j+4096;let v=hm.get(k);if(v===undefined){if(hm.size>9000)hm.clear();const a=i/2,b=j/2,L=D.inBox(a-5,b-5,a+5,b+5),r=Math.abs(E.riv(a,b,L));v=r<E.RW*.66?2:r<E.RW*1.04?1:0;for(const o of L)if(o.hole==='ozero'){const p=a-o.x,q=(b-o.y)/.7,t=Math.atan2(q,p),R=2.1+D.vn(Math.cos(t)*1.4+o.x,Math.sin(t)*1.4+o.y,80)*1.1,z=hyp(p,q)/R;v=Math.max(v,z<.84?2:z<1?1:0)}
  const m=D.krai(a,b);if(v&&(m==='zyma'||m==='lid'))v+=4;hm.set(k,v)}if(!s){const z=G.Zemlia&&G.Zemlia.m&&G.Zemlia.m.id;if(z==='zyma'||z==='novyi')return 0}return v>3?s?0:v-4:v}// зима тримає воду під кригою, їхня й моя, коли я таку вибрав: там стоять

// ---- чоловічок у воді: готова картинка замість звичайної, опора та сама ----
function uvodi(c,ax,ay,r,v,s,mk){const w=c.width,h=c.height,p=Math.ceil(r*1.1),n=mk(w+p*2,h+p),q=n.getContext('2d'),x=ax+p,y=ay;const el=(a,b,rx,ry,f)=>{q.fillStyle=f;q.beginPath();q.ellipse(a,b,rx,ry,0,0,TAU);q.fill()};
 if(v===1){const d=h*.13,l=y-h*.02;el(x,l,r*1.25,r*.5,'rgba(255,255,255,.42)');el(x,l,r*.95,r*.34,'rgba(70,140,170,.45)');q.save();q.beginPath();q.rect(0,0,n.width,l);q.ellipse(x,l,r*1.2,r*.16,0,0,Math.PI);q.clip();q.drawImage(c,p,d);q.restore();q.strokeStyle='rgba(255,255,255,.8)';q.lineWidth=Math.max(1,r*.12);q.beginPath();q.ellipse(x,l,r*.98,r*.3,0,.15,Math.PI-.15);q.stroke()}
 else{const R=r*1.5,l=y-r*.62,b=y+r*.42;el(x,y+r*.2,R*1.16,r*.52,'rgba(255,255,255,.45)');el(x,l,R,r*.4,'#5b3524');q.save();q.beginPath();q.rect(0,0,n.width,l+r*.12);q.clip();q.drawImage(c,p,h*.06);q.restore();
  const g=q.createLinearGradient(x-R,0,x+R,0);g.addColorStop(0,'#c98a4f');g.addColorStop(.45,'#a86a3a');g.addColorStop(1,'#7a482c');q.fillStyle=g;q.beginPath();q.moveTo(x-R,l);q.quadraticCurveTo(x,l+r*.62,x+R,l);q.quadraticCurveTo(x+R*.78,b,x,b);q.quadraticCurveTo(x-R*.78,b,x-R,l);q.closePath();q.fill();q.strokeStyle=s?'#d8402c':'#ffcb30';q.lineWidth=Math.max(1.2,r*.2);q.lineCap='round';q.beginPath();q.moveTo(x-R,l);q.quadraticCurveTo(x,l+r*.62,x+R,l);q.stroke()}
 return[n,x/n.width,y/n.height]}
G.Mezha={env:e=>E=e,riz,pidpys,pen,penok,hlyb,uvodi};
})(typeof globalThis!=='undefined'?globalThis:window);

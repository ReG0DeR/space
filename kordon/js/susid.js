// Сусід. Гарячий: лізе вперед довгими язиками, забуває про боки. Тисне «пальцем» за тими самими правилами, що й гравець.
(function(G){
'use strict';
const W=G.BW,H2=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
// lv: 0 перший бій, далі злішає
class Susid{constructor(b,s=1,lv=0){this.b=b;this.s=s;this.lv=lv;this.st='zhde';this.w=2.2;this.t=0;this.tg=null;this.seen=0;this.mad=0;this.r=(b.seed%9973)/9973}
 rnd(){this.r=(this.r*9301+.49297)%1;return this.r}
 step(dt){const b=this.b,s=this.s,I=b.inp[s],k=s?-1:1,o=1-s;if(b.over){I.on=false;return}this.t+=dt;this.w-=dt;
  const lv=this.lv+Math.min(3,b.t/45),mz=b.z[s],oz=b.z[o];
  // бачить мою тонку шийку, але не одразу
  const nk=b.neck[o];if(nk&&nk.area>55&&nk.n>=7&&nk.d<8.5)this.seen+=dt;else this.seen=Math.max(0,this.seen-dt*2);
  if(this.seen>(this.lv<0?3.8:Math.max(.5,1.5-lv*.2))&&this.st!=='rizhe'&&nk){this.st='rizhe';this.w=2.6;I.on=true;I.nw=1;
   // з того боку шийки, де ближче його військо
   const f=(this.rnd()<.5);this.a=f?[nk.ax,nk.ay]:[nk.bx,nk.by];this.c=f?[nk.bx,nk.by]:[nk.ax,nk.ay];const l=H2(this.c[0]-this.a[0],this.c[1]-this.a[1])||1,dx=(this.c[0]-this.a[0])/l,dy=(this.c[1]-this.a[1])/l;I.x=cl(this.a[0]-dx,0,W);I.y=this.a[1]-dy;this.tg=[cl(this.c[0]+dx*1.5,0,W),this.c[1]+dy*1.5];this.sp=9}
  // під мурами схаменувся: або рве мій язик збоку, або тисне в лоба
  if(mz.sg&&this.st!=='rizhe'&&this.st!=='oboro'&&(this.dz=(this.dz||0)+dt)>(this.lv<0?2.2:1.1-lv*.1)){this.dz=0;this.st='oboro';this.w=2.4;const F=b.foc[o];if(F){I.on=true;I.nw=1;const q=this.rnd()<.5?-1:1,d=5.5;I.x=cl(F.x+q*d,0,W);I.y=F.y-(s?1:-1)*1;this.tg=[cl(F.x-q*3,0,W),F.y+(s?1:-1)*7];this.sp=8}}
  if(this.st==='zhde'){I.on=false;if(this.w<=0)this.pick()}
  else if(this.st==='pre'){I.on=true;if(this.w<=0){this.st='lize';this.w=4.2+this.rnd()*2.2}}
  else{I.on=true;const d=H2(this.tg[0]-I.x,this.tg[1]-I.y),v=(this.sp||7)*dt;if(d>v){I.x+=(this.tg[0]-I.x)/d*v;I.y+=(this.tg[1]-I.y)/d*v}
   // палець не тікає далеко від лінії: інакше язик звивається
   const F=b.foc[s];if(F&&this.st==='lize'&&F.d>7){I.x+=(F.x-I.x)*dt*3;I.y+=(F.y-I.y)*dt*3}
   if(F){const m=H2(F.x-(this.lx||0),F.y-(this.ly||0));this.lx=F.x;this.ly=F.y;this.stu=m<dt*.8?(this.stu||0)+dt:0}
   const come=b.val(this.tg[0],this.tg[1])*k>.5;
   if(this.w<=0||come&&this.st==='lize'||this.st==='rizhe'&&!b.neck[o]&&this.w<1.2||this.stu>2.2){
    // узяв село й тут-таки пхається далі: гарячий
    this.stu=0;if(come&&this.st==='lize'&&this.rnd()<.65){this.pick(true)}else{this.st='zhde';this.w=Math.max(.5,1.7-lv*.18)*(0.7+this.rnd()*.6)*(this.lv<0?1.6:1);this.seen=0}}}}
 pick(on){const b=this.b,s=this.s,o=1-s,k=s?-1:1,I=b.inp[s],c=[];
  for(const v of b.sela)if(v.on&&v.o!==s)c.push([v.x,v.y+(o?-1:1)*1.5,2.2]);
  const oz=b.z[o];c.push([oz.x+(this.rnd()-.5)*4,oz.y,1.5]);
  // найтонше місце мого кордону
  let bx=0,q=1e9;for(let u=4;u<b.L.len-4;u+=3){const p=b.at(b.L,u);let d=0;for(const m of b.m[o])if(!m.run&&H2(m.px-p.x,m.py-p.y)<4)d++;d+=this.rnd()*2.5;if(d<q){q=d;bx=p}}
  if(bx)c.push([cl(bx.x,3,W-3),bx.y+(o?-1:1)*13,1.6]);
  let S=0;for(const q of c)S+=q[2];let r=this.rnd()*S,t=c[0];if(this.lv<0&&!this.np)r=-1,this.np=1,c.unshift([oz.x+(this.rnd()<.5?-6:6),oz.y-3,1]);for(const q of c){r-=q[2];if(r<=0){t=q;break}}
  this.tg=[t[0],t[1]];this.sp=6.5+this.lv*.3;if(!on){const n=b.near(b.L,t[0],t[1]),p=b.at(b.L,n.u);I.x=p.x;I.y=p.y;I.nw=1;I.on=true;this.st='pre';this.w=.7}else{this.st='lize';this.w=3.6}}
}
G.Susid=Susid})(typeof globalThis!=='undefined'?globalThis:window);

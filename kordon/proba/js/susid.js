// Сусід, гарячий. Думає вголос: спершу ватажок їде туди, куди вдарить, тоді тисне.
// Наміри: lize (довгий язик), rizhe (рве мій язик), riatuje (затикає свою шийку), vabank (останнє: усі на мій замок)
(function(G){
'use strict';
const W=G.BW,H2=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
class Susid{constructor(b,s=1,lv=0){this.b=b;this.s=s;this.lv=lv;this.st='zhde';this.w=1.4;this.t=0;this.seen=0;this.r=(b.seed%9973)/9973;this.lose=0;this.n=0;this.way=[];this.plan='';this.last=''}
 rnd(){this.r=(this.r*9301+.49297)%1;return this.r}
 // ватажок стає за лінією біля точки x,y, трохи в глиб своєї землі
 post(x,y,d=2.6){const b=this.b,g=b.gen,n=b.near(b.L,x,y),p=b.at(b.L,n.u),e=b.grad(p.x,p.y);g.tx=cl(p.x-e[0]*d,1.5,W-1.5);g.ty=cl(p.y-e[1]*d,1.5,b.H-1.5);return p}
 step(dt){const b=this.b;b.bk[1]=.22;const I=b.inp[1],g=b.gen,lv=this.lv,ez=lv<0;if(b.over){I.on=false;return}this.t+=dt;this.w-=dt;const hot=lv+Math.min(3,b.t/40);
  if(g.cap>0){I.on=false;g.all=0;this.st='zhde';this.w=.35;this.seen=0;g.mad=1;return}
  // що глибше заліз, то більше люду за собою тягне: чекати вигідно, але страшно
  if(this.st==='lize')b.shb=Math.min(.82,b.shb+dt*.08);else b.shb=this.st==='vabank'?.86:this.st==='zustrich'?.74:this.st==='zhde'?.3:.6;
  b.guard[1]=this.st==='lize'?Math.min(.55,this.lv<0?0:b.lost[1]*.16+this.lv*.05):0;
  b.sig[1]+=((this.st==='lize'&&this.wide?7.6:4.4)-b.sig[1])*Math.min(1,dt*3);
  const mz=b.z[1],oz=b.z[0],my=b.neck[0],his=b.neck[1],F0=b.foc[0],I0=b.inp[0];g.st=this.st;
  // --- бачить мою шийку: їде туди й рве
  if(my&&my.area>60&&my.n>=7&&my.d<9)this.seen+=dt;else this.seen=Math.max(0,this.seen-dt*2);
  if(my&&this.seen>(ez?3.4:cl(1.25-hot*.12,.55,2))&&this.st!=='rizhe'&&this.st!=='vabank'&&!(his&&his.n>9&&this.st==='lize'&&this.rnd()<.5)){this.seen=-1.2;
   const near=H2(g.x-my.ax,g.y-my.ay)<H2(g.x-my.bx,g.y-my.by);this.c=near?[my.ax,my.ay,my.bx,my.by]:[my.bx,my.by,my.ax,my.ay];this.st='jide';this.nx='rizhe';I.on=false;this.w=2.2;this.post(this.c[0],this.c[1],2)}
  // --- його шийку душать: гаряча голова помічає пізно
  if(this.st==='lize'&&his&&F0&&I0.on&&Math.min(H2(F0.x-his.ax,F0.y-his.ay),H2(F0.x-his.bx,F0.y-his.by))<4&&his.n>6)this.dus=(this.dus||0)+dt;else this.dus=Math.max(0,(this.dus||0)-dt);
  if(F0&&his&&this.dus>(ez?9:cl(1.9-hot*.13-b.lost[1]*.35,.6,2))&&!g.all){this.dus=0;const a=H2(F0.x-his.ax,F0.y-his.ay)<H2(F0.x-his.bx,F0.y-his.by);this.st='riatuje';this.w=1.5;I.nw=1;I.on=true;const p=a?[his.ax,his.ay]:[his.bx,his.by],q=a?[his.bx,his.by]:[his.ax,his.ay],l=his.d||1;I.x=p[0];I.y=p[1];this.way=[[cl(p[0]+(p[0]-q[0])/l*4,0,W),p[1]+(p[1]-q[1])/l*4]];this.sp=9;g.tx=(p[0]*2+q[0])/3;g.ty=(p[1]*2+q[1])/3-2}
  // --- бачить, що я збираю купу: їде назустріч і б'є в лоба. Гарячий, тож кидає туди забагато: другий бік у нього голий
  const mh=F0&&I0.on&&F0.go>.4?b.m[0].reduce((a,m)=>a+(!m.run&&H2(m.px-F0.x,m.py-F0.y)<6?1:0),0):0;if(mh>=9)this.baczu=(this.baczu||0)+dt;else this.baczu=Math.max(0,(this.baczu||0)-dt*1.5);
  if(F0&&this.baczu>(ez?2.6:cl(1.35-hot*.1,.6,2))&&(this.st==='zhde'||this.st==='jide'&&this.nx==='lize')&&this.rnd()<.8){this.baczu=-1.5;this.st='jide';this.nx='zustrich';this.w=1.6;I.on=false;this.stop=0;this.c=[F0.x,F0.y];this.post(F0.x,F0.y,3)}
  // --- останнє: мури тріщать, він кидає всіх на мій замок
  if(!g.all&&(mz.n<42||b.t>90)&&!['vabank','rizhe','jide'].includes(this.st)&&!(this.vb>b.t)){this.vb=b.t+11;g.all=1;g.mad=1;I.on=false;this.st='jide';this.nx='vabank';this.w=2.4;let bx=null,q=1e9;for(let u=3;u<b.L.len-3;u+=2){const p=b.at(b.L,u),d=H2(p.x-oz.x,p.y-oz.y)+(F0&&I0.on?Math.max(0,14-H2(p.x-F0.x,p.y-F0.y))*1.5:0)+this.rnd()*3;if(d<q){q=d;bx=p}}this.c=[bx.x,bx.y,oz.x,oz.y];this.post(bx.x,bx.y);b.ev.push({k:'vabank'})}
  if(this.st==='zhde'){I.on=false;if(this.w<=0)this.pick()}
  else if(this.st==='jide'){I.on=false;if(g.far<1.2)this.stop=(this.stop||0)+dt;if(this.stop>(this.nx==='rizhe'?.12:ez?.6:.32)||this.w<=0){this.stop=0;const c=this.c;this.st=this.nx;I.on=true;I.nw=1;I.x=c[0];I.y=c[1];
     if(this.nx==='rizhe'){const l=H2(c[2]-c[0],c[3]-c[1])||1;this.way=[[cl(c[2]+(c[2]-c[0])/l*2,0,W),c[3]+(c[3]-c[1])/l*2]];this.w=2.3;this.sp=9}
     else if(this.nx==='zustrich'){const F=F0||{x:c[0],y:c[1]};I.x=F.x;I.y=F.y-1;this.way=[[F.x,F.y+9]];this.w=2.4;this.sp=5}
     else if(this.nx==='vabank'){this.way=[[c[2],c[3]]];this.w=8;this.sp=8}
     else{this.way=this.path.slice();this.w=this.len;this.sp=(g.mad?8.2:6.6)+hot*.2}}}
  else{I.on=true;
   // б'ється лобом у юрбу й лише губить людей: відходить і шукає інше місце, а не до останнього
   {const F=b.foc[1];if(F&&this.st!=='rizhe'){let a=0,d=0;for(const m of b.m[0])if(!m.run&&H2(m.px-F.x,m.py-F.y)<5)a++;for(const m of b.m[1])if(!m.run&&H2(m.px-F.x,m.py-F.y)<5)d++;this.lob=a>=8&&a>d*.7?(this.lob||0)+dt:Math.max(0,(this.lob||0)-dt);
     if(this.lob>(ez?2.6:Math.max(.7,1.5-hot*.15))){this.lob=0;this.minaj=b.t+9;this.mx=F.x;this.w=0;this.more=1;g.all=0;if(this.st==='vabank')this.vb=b.t+16}}}
   const T=this.way[0],d=H2(T[0]-I.x,T[1]-I.y),v=this.sp*dt;if(d>v){I.x+=(T[0]-I.x)/d*v;I.y+=(T[1]-I.y)/d*v}else if(this.way.length>1)this.way.shift();
   const F=b.foc[1];if(F&&this.st!=='rizhe'&&F.d>6.5){I.x+=(F.x-I.x)*dt*3.5;I.y+=(F.y-I.y)*dt*3.5}
   if(F&&this.st!=='riatuje'){const e=b.grad(F.x,F.y);g.tx=F.x-e[0]*2.8;g.ty=F.y-e[1]*2.8}
   if(F){const m=H2(F.x-(this.lx||0),F.y-(this.ly||0));this.lx=F.x;this.ly=F.y;this.stu=m<dt*.7?(this.stu||0)+dt:Math.max(0,(this.stu||0)-dt)}
   const E=this.way[this.way.length-1],come=this.way.length<2&&b.val(E[0],E[1])<-.4;
   if(this.w<=0||come&&this.st==='lize'||this.stu>(this.st==='lize'?1.6:3.5)||this.st==='rizhe'&&!my&&this.w<1.4){this.stu=0;
    // гарячий: узяв і одразу хоче ще, далі від дому
    if(come&&this.st==='lize'&&!this.more&&this.rnd()<.7){this.more=1;const o=b.z[0];this.way=[[cl(I.x+(o.x-I.x)*.6+(this.rnd()-.5)*10,3,W-3),I.y+(o.y-I.y)*.75]];this.w=2.6}
    else{if(this.st==='vabank')g.all=0;this.more=0;this.st='zhde';g.mad=0;I.on=false;this.w=(ez?1.7:cl(1.25-hot*.13,.4,2))*(.6+this.rnd()*.8);this.home()}}}
 }
 // перепочинок: ватажок вертається за середину лінії
 home(){const b=this.b,p=b.at(b.L,b.L.len*(.35+this.rnd()*.3));this.post(p.x,p.y,6)}
 pick(){const b=this.b,oz=b.z[0],L=b.L,c=[],R=()=>this.rnd(),g=b.gen;this.n++;
  // 1. до замку, гаком; 2. по село; 3. де в мене рідко; 4. у вм'ятину, яку я сам відкрив
  const sd=R()<.5?-1:1;c.push({k:'zamok',w:2.4,p:[[cl(20+sd*(5+R()*9),4,W-4),b.H*.5+9],[oz.x+sd*3,oz.y-1]],t:5});
  for(const v of b.sela)if(v.on&&v.o!==1)c.push({k:'selo'+v.x.toFixed(0),w:1.8,p:[[v.x,v.y+1.5]],t:4});
  let bp=null,q=1e9,dn=null,dy=0;for(let u=3;u<L.len-3;u+=2){const p=b.at(L,u);let d=0;for(const m of b.m[0])if(!m.run&&H2(m.px-p.x,m.py-p.y)<4)d++;if(d+R()*1.5<q){q=d;bp=p}if(p.y>dy){dy=p.y;dn=p}}
  if(bp)c.push({k:'dira',w:2,p:[[cl(bp.x+(R()-.5)*8,3,W-3),bp.y+8],[cl(bp.x+(R()-.5)*16,3,W-3),bp.y+15]],t:4.6});
  let av=0;for(let u=2;u<L.len;u+=2)av+=b.at(L,u).y;av/=L.len/2;if(dn&&dy>av+4)c.push({k:'vmyatyna',w:Math.min(9,(dy-av)*1.1)*(1+b.lost[1]*.4),p:[[dn.x,dy+7],[oz.x+(dn.x-oz.x)*.4,oz.y-2]],t:5});
  for(const o of c){if(this.minaj>b.t){if(o.k==='zamok')o.w*=.1;if(Math.abs(o.p[0][0]-this.mx)<11)o.w*=.12;if(o.k==='dira')o.w*=2.5}if(o.k===this.last)o.w*=.25;if(b.lost[1]&&Math.abs(o.p[0][0]-b.lx[1])<8)o.w*=.35}
  // відрізали: наступного разу лізе ширше, шийку вже так просто не візьмеш
  this.wide=this.lv>=0&&R()<Math.min(.7,.12+b.lost[1]*.22+this.lv*.05);if(this.lv<0&&this.n===1)c.unshift({k:'zamok',w:99,p:[[oz.x+sd*7,b.H*.5+8],[oz.x+sd*5,oz.y-3]],t:7});
  let S=0;for(const o of c)S+=o.w;let r=R()*S,o=c[0];for(const z of c){r-=z.w;if(r<=0){o=z;break}}this.last=this.plan=o.k;this.path=o.p;this.len=o.t+R()*1.4;
  // обпікся: лізе потроху, язиків не лишає. Виманити його можна лише вм'ятиною
  const ob=this.lv<0?0:Math.min(.8,b.lost[1]*.2+Math.max(0,this.lv)*.07);
  if(o.k!=='vmyatyna'&&R()<ob){const x=o.k==='dira'&&bp?bp.x:o.p[0][0],q=b.at(L,b.near(L,x,b.H*.5).u);this.path=[[cl(q.x+(R()-.5)*3,2,W-2),q.y+5.5]];this.len=1.1;this.wide=1;this.plan='potrochu'}
  const p=b.at(L,b.near(L,this.path[0][0],this.path[0][1]-5).u);this.c=[p.x,p.y];this.st='jide';this.nx='lize';this.w=2.2;this.stop=0;this.post(p.x,p.y)}
}
G.Susid=Susid})(typeof globalThis!=='undefined'?globalThis:window);

/*СТРІЛКИ*/// Боти: грають тим самим пальцем, що й людина, з будь-якого боку. Складність у голові: як швидко бачить, як влучає, як вибирає мить.
// Людей і сили в них стільки ж. Характер = набір звичок (P), складність = GOLOVA.
(function(G){
'use strict';
const W=G.BW,H2=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
// re: за скільки секунд помічає; mim: на скільки клітинок маже; pau: пауза між рухами; hv: швидкість пальця, клітинок за секунду; duma: наскільки добре вибирає (0 навмання); znak: скільки ватажок стоїть, поки вдарить; oko: чи помітить шийку; zhad: наскільки жадібно чекає більшого; stoj: у скільки разів легше помічає, коли твій палець не рухається
const GOLOVA=[{re:1.5,mim:3,pau:2.4,hv:11,duma:.1,znak:1,oko:.22,zhad:1.8,stoj:4,zamah:.95},{re:.7,mim:1.5,pau:.95,hv:18,duma:.6,znak:.55,oko:.6,zhad:1.25,stoj:1.6,zamah:.65},{re:.27,mim:.5,pau:.3,hv:28,duma:1,znak:.25,oko:1,zhad:1,zamah:.4},{re:.16,mim:.35,pau:.06,hv:40,duma:1,znak:.12,oko:1,zhad:.8,zamah:.3}];
// звички: [найменше, найбільше]
const MEZHI={riz:[5,24],   // скільки людей має бути в язику, щоб різати
 tysk:[0,1],trym:[0,1],inde:[0,1], // коли той тисне: чекати, відбивати на місці чи бити в інший кінець
 hata:[0,3],zam:[0,3],tonk:[0,3],zmin:[0,3], // куди лізти: хатка, замок, де рідко, будь-де поряд
 vab:[0,3], // чи ведеться на вм'ятину
 vym:[0,3],obm:[0,3],     // вм'ятина-приманка, обманний рух
 dal:[3,16],tryv:[.6,2.6],// як далеко й як довго лізе
 vidv:[0,1],riat:[0,1],   // відводить, коли його душать; рятує шийку
 dob:[10,90],terp:[0,1.6]};// коли йде добивати замок; терпіння між ударами
const KEYS=Object.keys(MEZHI);
// між простою головою й розумною є проміжні: 0, .3, 1.5 …
// нижче нуля: сонний, для того, хто програє поспіль
const SON={re:2.4,mim:3.6,pau:4,hv:8,duma:0,znak:1.3,oko:.08,zhad:2.4,stoj:6,zamah:1.2};
const rozum=g=>{if(g<0){const a=GOLOVA[0],k=Math.min(1,-g),o={};for(const n in SON)o[n]=a[n]+(SON[n]-a[n])*k;return o}const i=Math.max(0,Math.min(GOLOVA.length-1,Math.floor(g))),a=GOLOVA[i],b=GOLOVA[Math.min(GOLOVA.length-1,i+1)],k=Math.min(1,Math.max(0,g-i)),o={};for(const n in a)o[n]=a[n]+(b[n]-a[n])*k;return o};
class Bot{
 constructor(b,s,P,g=1){this.b=b;this.s=s;this.P=P;this.g=typeof g==='number'?rozum(g):g;this.buf=[];this.w=1+this.g.pau*.5;this.a=null;this.vt=0;let q=(b.seed*7+s*131+11)%2147483647;this.R=()=>{q=q*16807%2147483647;return(q-1)/2147483646};this.st='zhde'}
 // поле очима цього боку: своє внизу
 look(){const b=this.b,s=this.s,H=b.H,fy=s?y=>H-y:y=>y,L=b.L,nk=q=>{const k=b.neck[q];return k&&{ax:k.ax,ay:fy(k.ay),bx:k.bx,by:fy(k.by),d:k.d,n:k.n,area:k.area}},P=[];for(let u=1.5;u<L.len-1;u+=2.5){const p=b.at(L,u);P.push({x:p.x,y:fy(p.y),d:0})}
  for(const m of b.m[1-s])if(!m.run)for(const p of P)if(Math.abs(m.px-p.x)<4&&Math.abs(fy(m.py)-p.y)<4)p.d++;const f=b.foc[1-s],z=b.z[s],o=b.z[1-s];
  return{t:b.t,H,P,mine:nk(s),his:nk(1-s),hf:f&&b.inp[1-s].on?{x:f.x,y:fy(f.y),go:f.go>.3}:null,mz:{x:z.x,y:fy(z.y),n:z.n},hz:{x:o.x,y:fy(o.y),n:o.n},ha:b.sela.map(v=>({x:v.x,y:fy(v.y),me:v.o===s,hot:v.hot,k:v.k})),rdy:b.sela.some(v=>v.o===s&&v.hot>=1),near:b.m[1-s].some(m=>H2(m.px-z.x,m.py-z.y)<13)}}
 np(v,x,y){let q=1e9,r=v.P[0]||{x:20,y:v.H/2};for(const p of v.P){const d=H2(p.x-x,p.y-y);if(d<q){q=d;r=p}}return r}
 inshyi(v){const x=v.hf?v.hf.x:this.x;return x<20?29+this.R()*7:4+this.R()*7}
 mm(){return(this.R()+this.R()-1)*this.g.mim}
 // рух: точки, крізь які веде палець, і скільки тримати в кінці
 do(k,pts,hold){this.vdacha(k);this.a={k,p:pts.map((q,i)=>[cl(q[0]+(i?this.mm():this.mm()*.5),0,W),q[1]+(i?this.mm():this.mm()*.5)]),i:1,h:hold};const p=this.a.p[0],I=this.b.inp[this.s];this.st=k;this.x=p[0];this.y=p[1];I.on=true;I.nw=1;this.put();this.str(k)}
 // удар лишає на землі стрілку, як і в людини; решту (різати, стояти, відводити) робить рукою
 str(k){const b=this.b,A=b.ar&&b.ar[this.s];if(!A)return;if(k==='lize'||k==='dobyv'||k==='obm'){const f=y=>this.s?b.H-y:y,m=this.P.mur?b.H/2-.5:0;b.nova(this.s,this.a.p.map(q=>[q[0],f(Math.max(m,q[1]))]),{w:k==='dobyv'?2:1});const Z=b.zhyvi(this.s),n=k==='obm'||this.g.duma>.8?this.g.pau<.2?3:2:1;while(Z.length>n)b.kinec(Z.shift(),'zmina');
  // стрілка веде людей сама, тож рука вільна раніше: розумніший сусід одразу береться до іншого
  this.a.h*=1-(G.STRH===undefined?.6:G.STRH)*this.g.duma}else if(k!=='riz'&&k!=='riat')A.length=0}
 // споруди: той самий наказ, що й у людини. Простіша голова довше не помічає, що готово, і гірше цілить
 nakS(dt){const b=this.b,s=this.s;if(!b.nk||!b.ar[s])return;this.nt=(this.nt===undefined?1.5:this.nt)-dt;if(this.nt>0)return;this.nt=.25;for(const h of b.sela){if(h.o!==s||!(h.hot>=1)){if(h.o===s)h.gt=0;continue}h.gt=(h.gt||0)+.25;if(h.gt<this.g.re*1.6+.2)continue;let q=null,m=0;const E=b.m[1-s].filter(p=>!p.run);for(const p of E){if(H2(p.px-h.x,p.py-h.y)>24)continue;let c=0;for(const o of E)if(H2(o.px-p.px,o.py-p.py)<5)c++;c*=1-.5*(1-this.g.duma)*this.R();if(c>m){m=c;q=p}}if(!q||m<(h.gt>6?3:4+3*this.g.duma))continue;const z=this.g.mim*1.2;if(b.bij(s,h,cl(q.px+(this.R()-.5)*2*z,1,W-1),cl(q.py+(this.R()-.5)*2*z,1,b.H-1))){h.gt=0;this.nt=.6+this.g.pau*.4;return}}}
 // чужий удар уже намічено, а я там товплюсь: розумніший устигає відвести
 uhyl(){const b=this.b,s=this.s,A=b.ar&&b.ar[s];if(!A||!A.length)return false;for(const c of b.pryk){if(c.s===s||!(c.zm>0)||c.bk||c.zT-c.zm<this.g.re)continue;c.bk=1;if(this.R()>.55*this.g.duma)continue;const x=c.fix[0],y=c.fix[1];for(const a of b.zhyvi(s))if(H2(a.x-x,a.y-y)<c.r+1){b.kinec(a,'nazad');const g=s?-1:1;this.do('dodomu',[[a.x,s?b.H-a.y:a.y],[a.x,(s?b.H-a.y:a.y)+9]],.4);return true}}return false}
 // стрілка завела людей у язик, і його вже душать: кличе додому, як і людина
 varta(v,dt){const b=this.b,A=b.ar&&b.ar[this.s];if(!A||!A.length)return false;this.vr=(this.vr||0)-dt;if(this.vr>0||!v.mine||v.mine.n<8||v.mine.d>5.4+1.1*this.g.duma+(this.g.pau<.2?1.4:0)||v.hz.n<10)return false;this.vr=.5;if(this.R()>(this.P.riat*.6+.35)*this.g.duma)return false;const x=(v.mine.ax+v.mine.bx)/2,y=(v.mine.ay+v.mine.by)/2;for(const a of b.zhyvi(this.s))if(Math.abs(a.x-x)<9)b.kinec(a,'nazad');this.do('dodomu',[[x,y-4],[x,y+9]],.45);return true}
 put(){if(this.P.mur&&this.a&&this.a.k!=='riz'&&this.y<this.b.H/2-.5)this.y=this.b.H/2-.5;// Мур далі середини не йде ніколи
  const I=this.b.inp[this.s];I.x=cl(this.x,0,W);I.y=cl(this.s?this.b.H-this.y:this.y,0,this.b.H)}
 // намір: ватажок рушає, тоді удар
 namir(...a){const b=this.b,p=a[1][0];this.pl={a,t:this.g.znak*(this.s?1.6:1),m:this.g.znak*(this.s?1.6:1)};if(this.s===1){const g=b.gen,y=b.H-p[1],n=b.near(b.L,p[0],y),q=b.at(b.L,n.u),e=b.grad(q.x,q.y);g.tx=cl(q.x-e[0]*2.6,1.5,W-1.5);g.ty=cl(q.y-e[1]*2.6,1.5,b.H-1.5);g.st='jide'}}
 off(w){this.b.inp[this.s].on=false;this.a=null;this.st='zhde';this.w=w===undefined?this.g.pau*(.6+this.R()*.8)+this.P.terp*this.R():w}
 step(dt){const b=this.b,g=this.g,P=this.P;if(b.over){b.inp[this.s].on=false;return}
  // ватажок сусіда: спершу їде туди, куди вдарить. Узяли його в котел, і бот якийсь час без голови
  const gen=this.s===1?b.gen:null;if(gen&&gen.cap>0){if(this.a)this.off(.3);this.pl=null;this.zr=b.zamah=null;gen.st='zhde';return}
  this.vt-=dt;if(this.vt<=0){this.vt=.1;this.buf.push(this.look());{const f=b.foc[1-this.s],on=b.inp[1-this.s].on;if(f&&on&&this.lf&&H2(b.inp[1-this.s].x-this.lf[0],b.inp[1-this.s].y-this.lf[1])<3)this.ne=(this.ne||0)+.1;else{this.ne=0;this.lf=on?[b.inp[1-this.s].x,b.inp[1-this.s].y]:null}}while(this.buf.length>1&&b.t-this.buf[1].t>=g.re)this.buf.shift()}const v=this.buf[0];this.w-=dt;if(!v)return;
  // замахнувся різати: мить, щоб утекти. Шийки вже нема, то й різати нема чого
  if(this.zr){const z=this.zr,k=b.neck[1-this.s];z.t-=dt;if(!k||k.d>10||k.n<4){this.zr=b.zamah=null;this.w=.3;return}if(z.t<=0){this.zr=b.zamah=null;this.rizh({ax:k.ax,ay:this.s?b.H-k.ay:k.ay,bx:k.bx,by:this.s?b.H-k.by:k.by,d:k.d})}return}
  if(this.pl){const p=this.pl;p.t-=dt;if(this.cut(v)){this.pl=null;return}if(p.t<=0||gen&&p.t<p.m*.5&&gen.far<1.5){this.pl=null;this.do(...p.a);if(p.nx)this.a.nx=p.nx}return}
  if(gen&&this.a&&this.a.k!=='riz'){const F=b.foc[1];if(F){const e=b.grad(F.x,F.y);gen.tx=cl(F.x-e[0]*2.8,1.5,W-1.5);gen.ty=F.y-e[1]*2.8}gen.st=this.a.k==='lize'||this.a.k==='dobyv'?'lize':'zhde';gen.all=this.a.k==='dobyv'?1:0}
  if(this.a){const a=this.a,q=a.p[a.i];
   // тримаючи палець, теж дивиться
   // Хитрун: притис його пальцем, і він уже б'є з іншого боку; шийка тоншає, і він тікає додому
   if(P.ober&&a.k==='lize'&&v.mine&&v.mine.n>6&&v.mine.d<7.8&&!a.ob){a.ob=1;if(this.R()<P.ober*(.35+.65*g.duma)){const x=this.x,y=this.y;this.do('dodomu',[[x,y+1],[x,y+13]],.35);return}}// обережний: шийка тоншає, і він кличе своїх додому
   if(P.hyt&&a.k==='lize'){if(v.hf&&v.hf.go&&H2(v.hf.x-this.x,0)<11&&!a.vt){this.off(.05);this.nx=[this.inshyi(v)];return}if(v.mine&&v.mine.n>5&&v.mine.d<7.8&&this.R()<.5+.5*g.duma){const x=this.x,y=this.y;this.do('dodomu',[[x,y+1],[x,y+13]],.35);this.a.nx=[this.inshyi(v)];return}}
   if(a.k!=='riz'&&a.k!=='riat'&&this.cut(v))return;
   if((a.k==='lize'||a.k==='dobyv')&&v.mine&&v.mine.n>7&&v.mine.d<7.5&&v.hf&&!a.vd){a.vd=1;if(this.R()<P.riat*g.duma&&this.save(v))return;if(this.R()<P.vidv*g.duma){this.off();return}}
   if(q){const d=H2(q[0]-this.x,q[1]-this.y),m=g.hv*(a.k==='riz'?1:.75)*dt;if(d<=m){this.x=q[0];this.y=q[1];a.i++}else{this.x+=(q[0]-this.x)/d*m;this.y+=(q[1]-this.y)/d*m}this.put()}
   else{a.h-=dt;if(a.h<=0){if(a.nx){const n=a.nx;this.off(.12);this.nx=n}else this.off()}}return}
  this.nakS(dt);if(this.uhyl()||this.varta(v,dt))return;if(this.w>0&&!this.nx){if(v.his&&v.his.n>=P.riz&&this.w<g.pau*.5+P.terp)this.cut(v);return}
  this.pick(v)}
 cut(v){const k=v.his,g=this.g;if(!k||k.d>9||k.area<30||this.b.t<(this.sl||0))return false;if(k.n<P0(this.P.riz,v)*g.zhad&&!(k.n>3&&v.near))return false;
  // не кожну шийку помічає
  // палець, що просто стоїть на одному місці, врешті бачить і найповільніший
  if(this.R()>g.oko*(this.ne>1.5?g.stoj||1:1)){this.sl=this.b.t+1.1;return false}if(this.b.zm&&!this.zr){this.off(.2);this.zr=this.b.zamah={s:this.s,t:g.zamah,T:g.zamah};return true}return this.rizh(k)}
 rizh(k){const l=k.d||1,f=this.R()<.5,A=f?[k.ax,k.ay]:[k.bx,k.by],B=f?[k.bx,k.by]:[k.ax,k.ay],x=(B[0]-A[0])/l,y=(B[1]-A[1])/l;this.do('riz',[[A[0]-x*1.5,A[1]-y*1.5],[B[0]+x*2,B[1]+y*2]],.15+.3*this.R());return true}
 save(v){const k=v.mine,h=v.hf;if(!k||!h)return false;const a=H2(h.x-k.ax,h.y-k.ay)<H2(h.x-k.bx,h.y-k.by),p=a?[k.ax,k.ay]:[k.bx,k.by],q=a?[k.bx,k.by]:[k.ax,k.ay],l=k.d||1;if(H2(h.x-p[0],h.y-p[1])>5)return false;this.do('riat',[p,[p[0]+(p[0]-q[0])/l*4,p[1]+(p[1]-q[1])/l*4]],.6);return true}
 pick(v){const P=this.P,R=this.R,g=this.g;
  if(P.poch&&!this.poch){this.poch=1;if(this.pochatok(v))return}
  // Мур: далі середини не йде. Ріже довгі язики й відтискає назад лише своє
  if(P.mur&&!this.nx){if(this.cut(v))return;let q=null;for(const p of v.P)if(p.y>v.H/2+1.5&&(!q||p.y>q.y))q=p;if(!q||v.his&&v.his.n>2){this.w=.2;return}if(v.hf&&v.hf.go&&R()<.6)return this.do('stoit',[[v.hf.x,v.hf.y+3],[v.hf.x,v.hf.y+2.2]],.45);return this.namir('lize',[[q.x,q.y],[q.x,v.H/2-.5]],1.2)}
  if(this.nx){const n=this.nx;this.nx=null;const p=this.np(v,n[0],v.H/2);return this.do('lize',[[p.x,p.y],[n[0],p.y-P.dal]],P.tryv)}
  if(this.cut(v))return;
  if(P.poch==='hospodar'&&g.duma>.05){const h=v.ha.find(h=>!h.me&&h.y>v.H/2-3&&h.hot>.4);if(h&&!(v.his&&v.his.n>5)&&R()<.25+.3*g.duma){this.zhest('moie',.7);return this.namir(...this.na(v,h,1.6))}}
  if(v.mine&&v.hf&&R()<P.riat*g.duma&&this.save(v))return;
  // той тисне: чекати, відбивати чи бити в інший кінець
  if(v.hf&&v.hf.go){const a=P.tysk+P.trym+P.inde+.01,r=R()*a;if(r<P.trym)return this.do('stoit',[[v.hf.x,v.hf.y+3],[v.hf.x,v.hf.y+2.2]],.45);if(r<P.trym+P.inde){const x=v.hf.x<20?28+R()*8:4+R()*8,p=this.np(v,x,v.H/2);return this.do('lize',[[p.x,p.y],[p.x+(20-p.x)*.2,p.y-P.dal*.8]],P.tryv*.7)}this.w=.2;return}
  if(v.his&&v.his.n>2&&R()<.7){this.w=.2;return}// росте язик: хай лізе
  const C=[],ad=(k,w,f)=>w>0&&C.push([k,w*(.4+.6*R()),f]);
  if(v.hz.n<P.dob)ad('dobyv',4,()=>this.namir('dobyv',[this.pt(this.np(v,v.hz.x+(R()-.5)*8,v.hz.y+8)),[v.hz.x+(R()-.5)*7,v.hz.y+1]],2));
  for(const h of v.ha)if(!h.me)ad('hata',(P.hata+.5*g.duma)*(1+.7*g.duma)*(h.hot>.75?1:.3)*(P.hyt&&v.hf&&Math.abs(v.hf.x-h.x)<11?.1:1)*(1+(h.y-v.H/2)/v.H),()=>this.namir('lize',[this.pt(this.np(v,h.x,h.y+3)),[h.x,h.y-2.2]],1.2));
  ad('zamok',P.zam,()=>{const x=20+(R()-.5)*22,p=this.np(v,x,v.H/2);this.namir('lize',[[p.x,p.y],[p.x+(20-p.x)*.35,p.y-P.dal]],P.tryv)});
  if(v.P.length>5)ad('tonk',P.tonk,()=>{const Q=v.P.slice(1,-1);let q=Q[0],m=1e9;for(const p of Q){const e=p.d+R()*(1.5+4*(1-g.duma));if(e<m){m=e;q=p}}this.namir('lize',[[q.x,q.y],[q.x+(R()-.5)*4,q.y-P.dal]],P.tryv)});
  {let y=0,q=null,s=0;for(const p of v.P){s+=p.y;if(p.y<(q?q.y:1e9))q=p}s/=v.P.length||1;y=q?s-q.y:0;if(y>4&&P.vab)ad('vab',P.vab*Math.min(2,y*.2),()=>this.namir('lize',[[q.x,q.y],[q.x+(20-q.x)*.3,q.y-P.dal]],P.tryv))}
  ad('zmin',P.zmin,()=>{this.sx=((this.sx===undefined?R()*36:this.sx)+11)%36;const p=this.np(v,2+this.sx,v.H/2);this.namir('lize',[[p.x,p.y],[p.x,p.y-Math.min(P.dal,6)]],Math.min(P.tryv,.8))});
  ad('vym',P.vym*(v.t-(this.lv||-9)>7?1:0),()=>{this.lv=v.t;const p=this.np(v,8+R()*24,v.H/2);this.do('vym',[[p.x,p.y+.5],[p.x,p.y+10]],1);this.a.zh=1});
  ad('obm',P.obm,()=>{const l=R()<.5,x=l?7:33,p=this.np(v,x,v.H/2);this.namir('obm',[[p.x,p.y],[p.x,p.y-6]],.55);this.pl.nx=[l?31:9]});
  if(!C.length){this.w=.3;return}let q=C[0];for(const c of C)if(c[1]>q[1])q=c;q[2]();if(q[0]==='vym')this.w=1.2}
 pt(p){return[p.x,p.y]}
 // вдачу видно весь бій, а не лише на початку: перед своїм коронним ходом ватажок робить свій жест
 vdacha(k){if(this.s!==1||!this.poch||this.b.t<(this.vtm||0))return;const p=this.P.poch,z=p==='hariachyj'&&k==='lize'?'rev':p==='hospodar'&&k==='lize'?'moie':p==='hytrun'&&k==='obm'?'hop':p==='rybalka'&&k==='vym'?'maniu':p==='lavyna'&&k==='lize'?'bum':p==='mur'&&(k==='stoit'||k==='lize')?'stoiu':0;if(!z)return;this.vtm=this.b.t+8;this.zhest(z,p==='rybalka'?1.6:1)}
 zhest(n,t=1.1){if(this.s!==1)return;const g=this.b.gen;g.zn=n;g.zh=t;this.b.ev.push({k:'zhest',n,t})}
 // хатка, по яку варто йти: чужа чи нічия, ближча до мене й готова до приколу
 hatka(v){let q=null,m=-1e9;for(const h of v.ha)if(!h.me){const e=h.y-v.H/2+(h.hot>.75?6:0);if(e>m){m=e;q=h}}return q}
 na(v,h,t=1.4){return['lize',[this.pt(this.np(v,h.x,h.y+3)),[h.x,h.y-2.4]],t]}
 // перші секунди в кожного свої: за ними його й упізнають
 pochatok(v){const n=this.P.poch,R=this.R,h=this.hatka(v);
  if(n==='hariachyj'){this.zhest('rev',.8);if(!h)return false;this.do(...this.na(v,h,.5));this.a.p.push([cl(h.x+(20-h.x)*.5,2,W-2),h.y-this.P.dal]);return true}// мчить крізь хатку далі, не спиняється
  if(n==='hospodar'){this.zhest('moie');if(!h)return false;this.namir(...this.na(v,h,2.2));return true}
  if(n==='hytrun'){const l=h?h.x>20:R()<.5,x=l?7:33,p=this.np(v,x,v.H/2);this.zhest('hop');this.do('obm',[[p.x,p.y],[p.x,p.y-5]],.7);this.a.nx=[h?h.x:40-x];return true}
  if(n==='rybalka'){this.zhest('maniu',1.6);const x=h?h.x:20,p=this.np(v,x,v.H/2);this.do('vym',[[p.x,p.y+.5],[p.x,p.y+11]],2);this.lv=v.t;return true}
  if(n==='lavyna'){this.zhest('bum',1.4);const a=[];for(let i=0;i<6;i++){const x=4+i*6.4,p=this.np(v,x,v.H/2);a.push([p.x,p.y-3.4])}const p=this.np(v,3,v.H/2);this.do('lize',[[p.x,p.y],...a],.5);return true}
  if(n==='mur'){this.zhest('stoiu',1.6);this.w=1;return true}return false}
}
const P0=(n,v)=>v.t>50?n*.75:n;
// звички добрано у змаганні (test/haraktery.cjs), руками не правити
/*NOROV*/G.NOROV={"hariachyj":{"n":"Гарячий","P":{"riz":5,"tysk":0,"trym":0.01,"inde":0.93,"hata":1.12,"zam":2.42,"tonk":2.84,"zmin":0.26,"vab":2.5,"vym":0,"obm":0,"dal":13,"tryv":2.08,"vidv":0,"riat":0.88,"dob":31.23,"terp":0.19,"poch":"hariachyj"}},"hospodar":{"n":"Господар","P":{"riz":11,"tysk":0.82,"trym":0.26,"inde":0.02,"hata":2.4,"zam":0,"tonk":0.2,"zmin":0,"vab":0.2,"vym":0.15,"obm":0,"dal":6.4,"tryv":1.21,"vidv":0.37,"riat":0.52,"dob":36.41,"terp":1.03,"ober":0.9,"poch":"hospodar"},"o":{"hz":[1,1.05]}},"hytrun":{"n":"Хитрун","P":{"riz":10,"tysk":0,"trym":0,"inde":1,"hata":0.5,"zam":0.14,"tonk":2,"zmin":0.02,"vab":0.5,"vym":0.06,"obm":2,"dal":11,"tryv":1.5,"vidv":0.55,"riat":0.62,"dob":17.65,"terp":0.3,"hyt":1,"poch":"hytrun"}},"rybalka":{"n":"Рибалка","P":{"riz":15.26,"tysk":0.59,"trym":0.43,"inde":0.74,"hata":1.19,"zam":0.58,"tonk":0.95,"zmin":0.06,"vab":0.68,"vym":3,"obm":0.01,"dal":8.64,"tryv":1.28,"vidv":0.12,"riat":0.47,"dob":89.13,"terp":0.53,"ober":0.6,"poch":"rybalka"}},"lavyna":{"n":"Лавина","P":{"riz":16.74,"tysk":0.55,"trym":0.53,"inde":0.75,"hata":0.64,"zam":0,"tonk":0.8,"zmin":3,"vab":1.29,"vym":0,"obm":0,"dal":5.32,"tryv":1.19,"vidv":0.31,"riat":0.7,"dob":10.71,"terp":0.38,"ober":0.7,"poch":"lavyna"}},"mur":{"n":"Мур","P":{"riz":8,"tysk":0.03,"trym":1,"inde":0.14,"hata":3,"zam":0.41,"tonk":1.63,"zmin":0.33,"vab":0.5,"vym":0,"obm":0,"dal":3.35,"tryv":2.27,"vidv":0.47,"riat":0.5,"dob":13.62,"terp":1.3,"mur":1,"poch":"mur"},"o":{"ter":14}}};/*END*/
G.Bot=Bot;G.BotK={GOLOVA,MEZHI,KEYS}})(typeof globalThis!=='undefined'?globalThis:window);

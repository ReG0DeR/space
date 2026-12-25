// Навчання: одне правило за раз. Кожен крок має своє маленьке поле, правило одним реченням і питання, на яке відповідають дотиком.
// Тут же «Як грати» з малюнками й одна пропозиція тим, хто вчився за старим навчанням. Слова про постріли бере з js/chomu.js.
(function(G){
'use strict';
const{V,E,A,R,U,P,S,Art,fx,clamp,Scr}=G,Ch=G.Chomu,Sc=G.School,T=G.clock,C=G.ui,TAU=Math.PI*2,INK=Art.INK,rr=Art.rr;
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const f=(s,w,o)=>({hero:[3,7],taps:0,min:1,w:w||[],u:s.map(q=>({x:q[0],y:q[1],c:q[2],k:q[3]||undefined})),...o});
// x з ким міняємось; ask питання (kind none: без нього): before ще до ходу, n перед котрим пострілом (0 перший), kind who хто стріляє | hit у кого влучить | join хто перейде
const UR=[
 G.T.o({h:'',L:f([[1,3,1],[5,4,0]]),x:0,s:'',ask:{kind:'none'},fin:''},{h:'uroky.ur.0.h',s:'uroky.ur.0.s',fin:'uroky.ur.0.fin'}),
 G.T.o({h:'',L:f([[1,3,0],[5,6,1],[3,2,3]]),x:0,s:'',ask:G.T.o({n:0,kind:'who',s:''},{s:'uroky.ur.1.ask.s'}),
  no:G.T.o({2:''},{2:'uroky.ur.1.no.2'}),fin:''},{h:'uroky.ur.1.h',s:'uroky.ur.1.s',fin:'uroky.ur.1.fin'}),
 G.T.o({h:'',L:f([[0,3,0],[3,5,3],[6,5,1]],[[3,6]]),x:0,s:'',ask:{n:0,kind:'who',before:1},
  no:G.T.o({1:''},{1:'uroky.ur.2.no.1'}),fin:''},{h:'uroky.ur.2.h',s:'uroky.ur.2.s',fin:'uroky.ur.2.fin'}),
 G.T.o({h:'',L:f([[0,3,0],[4,6,1],[1,7,1],[1,5,0],[6,3,0]]),x:0,s:'',ask:G.T.o({n:1,kind:'who',s:''},{s:'uroky.ur.3.ask.s'}),
  no:G.T.o({1:'',2:'',4:''},{1:'uroky.ur.3.no.1',2:'uroky.ur.3.no.2',4:'uroky.ur.3.no.4'}),fin:''},{h:'uroky.ur.3.h',s:'uroky.ur.3.s',fin:'uroky.ur.3.fin'}),
 G.T.o({h:'',L:f([[1,3,0],[4,6,1],[2,5,3],[0,4,0],[6,3,3]]),x:0,s:'',ask:G.T.o({n:1,kind:'hit',s:''},{s:'uroky.ur.4.ask.s'}),
  no:G.T.o({1:'',4:''},{1:'uroky.ur.4.no.1',4:'uroky.ur.4.no.4'}),fin:''},{h:'uroky.ur.4.h',s:'uroky.ur.4.s',fin:'uroky.ur.4.fin'}),
 G.T.o({h:'',L:f([[0,3,3],[4,5,0],[6,4,1],[1,5,1]]),x:0,s:'',ask:G.T.o({kind:'join',s:''},{s:'uroky.ur.5.ask.s'}),u:1,
  no:G.T.o({2:'',3:''},{2:'uroky.ur.5.no.2',3:'uroky.ur.5.no.3'}),fin:''},{h:'uroky.ur.5.h',s:'uroky.ur.5.s',fin:'uroky.ur.5.fin'})];

const MAIN=Sc.MAIN,free=MAIN.find(q=>q.want==='free'),SEC=MAIN[MAIN.indexOf(free)-1].L,last=MAIN[MAIN.length-1];
const FREE={...free,L:SEC,h:undefined,s:''};
Object.defineProperty(FREE,'s',{enumerable:true,get:()=>G.T('uroky.teper-sam',{m:G.mouse?1:0})});
G.T.re(()=>{last.s=G.T('uroky.last')});
const card=(q,k)=>({L:q.L,urok:q,get s(){return q.s},want:'none',key:k}),FULL=UR.map(q=>card(q)).concat(FREE,last);
// Новачок перед першим рівнем проходить лише два уроки, решта стоїть перед рівнями, де вона вперше потрібна.
// Усі разом ідуть з «Як грати» й тоді, коли їх пропонуємо тому, хто вчився раніше
MAIN.splice(0,MAIN.length,card(UR[0]),card(UR[1]));
Sc.UR=UR;Sc.FULL=FULL;Sc.brief=()=>Sc.kind==='main'&&Sc.steps.length===MAIN.length;
const KEY={u4:3,u5:4,u6:5},AT=[[2,'u4'],[3,'u5'],[4,'u6']],newb=()=>S.d.seen.ur&&!S.d.seen.urs2;
{const st=Sc.start;Sc.start=function(then,told){if(!S.d.seen.school)return st(then,told);last.go=then===G.Menu.re&&then?G.T('uroky.hotovo'):G.T('uroky.hraty');Sc.run(FULL,then,'main')}}
{const o=Sc.need;Sc.need=function(L){const r=o(L);if(!newb()||!(L.id>=1&&L.id<1000))return r;const a=AT.find(([n,k])=>L.id>=n&&!S.d.seen['i'+k]);return a?[a[1]].concat(r):r}}
// урок стіни стоїть там, де раніше був показ стіни перед першим рівнем з нею
{const o=Sc.demos;Sc.demos=function(ks,then){if(!ks.some(k=>KEY[k]||k==='w'&&newb()&&!S.d.seen.iw))return o(ks,then);Sc.run(ks.flatMap(k=>KEY[k]?[card(UR[KEY[k]],k)]:k==='w'&&!S.d.seen.iw?[card(UR[2],'w')]:Sc.demo(k)),then,'demo')}}

// ---- хід уроку ----
const Ur={cur:null,ask:null,t:0,bad:0,wr:-1};Sc.Ur=Ur;
const lesson=()=>Sc.on&&!Sc.over&&Sc.cur&&Sc.cur.urok||null;
const put=o=>{Sc.alt={want:'none',m:[],...o};Sc.t=0};
const right=()=>{const q=Ur.cur,a=q.ask;if(a.kind==='join')return q.u;const z=Ur.M.steps[a.n];return a.kind==='hit'?z.v:z.a};
function begin(q){Ur.cur=q;Ur.ask=null;Ur.bad=0;Ur.wr=-1;Ur.done=false;Ur.go=false;Ch.cur=null;P.first=-1;const s0=R.init(q.L);Ur.M=Ch.tell(q.L,s0,R.act(q.L,s0,q.x)[1]);if(q.ask.before){Ur.ask=q.ask;put({h:q.h,s:q.s,want:'quiz',m:[q.x]})}else put({h:q.h,s:q.s,want:'tap',u:q.x,m:q===UR[0]?['aim',q.x]:[q.x]})}
// відповідь дотиком. Помилка: добре слово, коло до названого, і можна ще раз
function answer(i){const q=Ur.cur,u=P.u[i],ok=i===right();if(ok){A.star(2);Ur.wr=-1;const a=Ur.ask;Ur.ask=null;if(a.before){put({s:G.T('uroky.tak')});P.play(q.x)}else Ur.go=true;return}
 A.sorry();Ur.bad++;Ur.wr=q.ask.kind==='who'&&i!==q.x?i:-1;Ur.wt=C.now;const t=q.no&&q.no[i]||(i===q.x&&q.ask.kind==='who'?q.ask.n?G.T('uroky.tse-zbytyi-torkny-toho'):G.T('uroky.tse-toi-z-kym'):q.ask.kind==='who'?G.T('uroky.vin-dali-podyvys-na'):G.T('uroky.ne-vin-sprobui-shche'));Sc.alt={...Sc.alt,h:undefined,s:t};Sc.t=0;if(u){T.tw(u,{z:.2},90);T.tw(u,{z:0},120,E.in,90)}}
{const o=Sc.quiz;Sc.quiz=function(i){if(!lesson())return o(i);if(!Ur.ask)return false;answer(i);return true}}
{const o=Sc.played;Sc.played=()=>{if(lesson()){Ur.play=true;return}o()}}
{const o=Sc.asking;Sc.asking=()=>o()||!!lesson()}
// посеред ланцюга поле «зайняте», тож дотики беремо самі. Нема питання: дотик прискорює
{const o=P.press;P.press=function(px,py){const q=lesson();if(!q||!P.busy)return o(px,py);if(!Ur.ask){T.rate=3;P.fast=true;return}let b=null,m=Math.max(40,V.c*.7);for(const u of P.u){if(u.st==='gone'||u.k==='B')continue;const d=Math.hypot(V.X(u.x,u.y)-px,V.Y(u.x,u.y)-V.c*.1-py);if(d<m){m=d;b=u}}if(b)answer(b.i)}}
const ms=s=>clamp(500+s.length*27,1100,Sc.brief()?1900:2600)*(P.fast?.35:1);
const pause=(t0,s)=>()=>!lesson()||T.now-t0>=ms(s);
{const o=Sc.gate;Sc.gate=function(ev,i){const L=lesson();if(!L)return o(ev,i);const M=Ur.M,q=M.steps.find(z=>z.i0===i),e=M.end.find(z=>z.i0===i),s2=M.steps.find(z=>z.i1===i-1&&z.s2),a=L.ask,n=M.steps.indexOf(q);if(i===0)return null;
 const tell=(z,s)=>{Ch.cur=z.a!==undefined?{q:z,s,M,t:T.now,ms:0,l1:null,l2:null}:null;put({s});return T.now};
 const quest=()=>{if(P.lit)P.u.forEach(u=>P.lit.add(u));T.rate=1;P.fast=false;Ch.cur=null;Ur.ask=a;Ur.go=false;Ur.bad=0;put({s:a.s,m:a.kind==='join'?['left']:a.kind==='hit'?[M.steps[a.n].a]:a.n?[M.steps[a.n].refI]:[]})};
 if(q&&!a.before&&a.kind==='who'&&a.n===n||e&&e.join&&a.kind==='join'){const z=q||e;quest();let t0=0;const s=G.T('uroky.tak-2',{a:z.s2&&0?'':Ch.words(z)});return()=>{if(!lesson())return true;if(!Ur.go)return false;if(!t0){t0=tell(z,s);return false}return T.now-t0>=ms(s)}}
 if(q&&a.kind==='hit'&&a.n===n){let k=0,t0=tell(q,Ch.words(q));const s=G.T('uroky.tak-3',{s2:q.s2});return()=>{if(!lesson())return true;if(k===0){if(T.now-t0<ms(q.s))return false;quest();P.u[q.a].red=1;T.tw(P.u[q.a],{red:0},900);k=1}if(!Ur.go)return false;if(k===1){t0=tell(q,s);k=2}return T.now-t0>=ms(s)}}
 if(q){const s=Ch.words(q);return pause(tell(q,s),s)}
 if(s2&&!(a.kind==='hit'&&M.steps[a.n]===s2)){tell({},s2.s2);if(Ch.cur)Ch.cur=null;return pause(T.now,s2.s2)}
 // перед першим рівнем час дорогий: «усе стихає» окремо не кажемо
 if(e&&Sc.brief()&&!e.join)return null;
 if(e&&!(e.k==='end'&&a.kind==='join'&&!e.join)){return pause(tell({},e.s),e.s)}
 if(ev[i].t==='fall'&&Ch.cur)Ch.cur=null;return null}}
const fin=()=>{if(Ur.done||!lesson())return;Ur.done=true;Ur.ask=null;Ch.cur=null;T.rate=1;const i=UR.indexOf(Ur.cur);if(i>2)S.d.seen['iu'+(i+1)]=1;put({s:Ur.cur.fin,want:undefined,go:Sc.i<Sc.steps.length-1?undefined:Sc.kind==='main'?G.T('uroky.hraty'):G.T('uroky.do-rivnia')})};
{const o=Sc.end;Sc.end=function(w){if(lesson()){fin();return}o(w)}}
{const o=Sc.step;Sc.step=function(dt){if(Sc.on&&Sc.over&&Sc.done!==Sc.steps){Sc.done=Sc.steps;Ch.cur=null;const d=S.d.seen,ur=Sc.steps.some(z=>z.urok);
 // двічі пропустив, то більше уроків не показуємо
 if(ur&&Sc.i<Sc.steps.length&&(Sc.brief()||Sc.kind==='demo')){if(d.urs1)d.urs2=1;d.urs1=1}if(Sc.kind==='main'){if(Sc.brief()&&!d.nauka)d.ur=1;d.nauka=1}S.save()}const q=lesson();if(!q)Ur.cur=null;else if(!Scr.wipe){if(Ur.cur!==q){Ur.play=false;begin(q)}else if(Ur.play&&!P.busy&&!Ur.done)fin();if(!P.busy&&P.first>=0)P.first=-1}o(dt)}}
// ---- малюнок уроку: куди стане той, з ким міняєшся, коло до названого, рука ----
const X=p=>V.X(p[0],p[1]),Y=p=>V.Y(p[0],p[1]);
{const o=Sc.under;Sc.under=function(x){o(x);const q=lesson();if(!q||!Ur.cur)return;const c=V.c;
 if(!P.busy&&!Ur.play){const u=P.u[q.x],h=P.hero;if(u&&u.st==='up'&&h){const a=[V.X(u.x,u.y),V.Y(u.x,u.y)],b=[V.X(h.x,h.y),V.Y(h.x,h.y)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l*c*.5,ny=-(b[0]-a[0])/l*c*.5,cut=c*.62/l,pt=[];for(let i=0;i<=24;i++){const t=cut+(1-2*cut)*i/24,v=1-t;pt.push([v*v*a[0]+2*v*t*((a[0]+b[0])/2+nx)+t*t*b[0],v*v*a[1]+2*v*t*((a[1]+b[1])/2+ny)+t*t*b[1]])}x.globalAlpha=.9;G.drawKit.lane(x,pt,1,'#ffe07a',4*Math.max(1,c/62));x.globalAlpha=1}}
 if(Ur.wr>=0&&Ur.ask){const a=Ur.ask,r=a.n&&a.kind==='who'?Ur.M.steps[a.n].ref:Ur.M.O;Ch.circle(x,{ref:r,refI:a.n?Ur.M.steps[a.n].refI:-1,a:Ur.wr},(C.now-Ur.wt)/420,Ur.M,1)}}}
{const o=Sc.hand;Sc.hand=function(x){o(x);if(lesson()&&Ur.ask&&Ur.bad>1){const p=Ur.M.pos[right()],z=(Sc.t%1400)/1400,dn=z>.4&&z<.75;U.hand(x,X(p)+4,Y(p)+V.c*(dn?.16:.32),V.c*.82,dn?-1:0)}}}

// ---- «Як грати»: малі поля, що самі рухаються, і по рядку до кожного ----
// поле 6,4 на 1,9 клітинки. u: [x,y,колір,'K']; h: де блазень; w: стіна; ev: що відбувається одне за одним
//  hand i | hold i (палець тримає) | swap i | ring i r (коло від i) | shot a b | look a [x,y] (що буде) | stop a w (стріла в стіні) | through a b c (цілив у b, влучив у c) | mute i | join i | rope i j | wait мс
const TIE={get 0(){return G.T(V.land?'uroky.nichyia-bokom':'uroky.nichyia')},get 1(){return V.land?{u:[[3.2,1.3,0],[1.5,1.3,1],[4.9,1.3,3]],o:[3.2,1.3],ev:[['ring',0,1.7],['shot',1,0]]}:{u:[[2.6,1.75,0],[2.6,.15,1],[4.2,1.75,3]],o:[2.6,1.75],ev:[['ring',0,1.6],['shot',1,0]]}}};
const RL=[
 G.T.a(['',{u:[[1.2,1.1,0]],h:[5.2,1.1],ev:[['hand',0],['swap',0]]}],{0:'uroky.rl.0.0'}),
 G.T.a(['',{u:[[.7,1.1,0],[4.3,.3,1],[6.1,1.5,3]],h:[2.8,1.5],ev:[['swap',0],['ring',0,1.92],['shot',1,0]]}],{0:'uroky.rl.1.0'}),
 G.T.a(['',{u:[[3.2,1.6,0],[5.7,.5,1],[1.6,.5,0]],h:[.3,1.6],ev:[['shot',1,0],['ring',0,1.94],['shot',2,1]]}],{0:'uroky.rl.4.0'}),
 G.T.a(['',{u:[[1.2,1.1,0]],h:[5.2,1.1],ev:[['wait',500],['join',0]]}],{0:'uroky.rl.7.0'}),
 G.T.a(['',{u:[[1,1.1,1],[3.4,1.1,1]],h:[5.7,1.1],ev:[['wait',300],['rope',0,1],['net']]}],{0:'uroky.rl.8.0'}),
 G.T.a(['',{u:[[1,1.2,0],[5.8,.4,1]],h:[3.4,1.4],ev:[['hold',0],['look',1,[3.4,1.4]]]}],{0:'uroky.rl.10.0'}),
 G.T.a(['',{u:[[1.2,1.1,0],[5.2,1.1,0]],ev:[['shot',0,1],['mute',0]]}],{0:'uroky.rl.6.0'}),
 G.T.a(['',{u:[[.7,1.1,0],[5.7,1.1,1],[3.2,1.1,3]],ev:[['through',0,1,2]]}],{0:'uroky.rl.5.0'}),
 G.T.a(['',{u:[[3.2,1.3,0],[.5,1.3,3],[5.9,.4,1]],o:[3.2,1.3],w:[1.8,1.35],ev:[['stop',1,[1.8,1.3]],['shot',2,0]]}],{0:'uroky.rl.2.0'}),
 TIE,
 G.T.a(['',{u:[[1.2,1.2,0],[4.8,1.3,1,'K']],ev:[['shot',0,1]]}],{0:'uroky.rl.9.0'})];
Sc.RL=RL;
const MS={hand:900,hold:1700,swap:520,ring:900,shot:760,look:1100,stop:900,through:1000,mute:700,join:900,rope:900,net:900},TAIL=1500;
// де хто стоїть і що намальовано на мить t
function moment(q,t,sum){const c=S.d.set.calm;if(c)t=sum-TAIL;else t%=sum;const pos=q.u.map(u=>[u[0],u[1]]),down=q.u.map(()=>0),pal=q.u.map(()=>0),draw=[];let h=q.h?q.h.slice():null,o=q.o?q.o.slice():null,s=350,aim={};
 for(const e of q.ev){const d=e[0]==='wait'?e[1]:MS[e[0]],k=clamp((t-s)/d,0,1);if(t<s)break;const[n,i,j]=e;
  if(n==='swap'){const a=q.u[i],z=E.io(k),y=Math.sin(Math.PI*k)*.35;o=q.h.slice();pos[i]=[a[0]+(q.h[0]-a[0])*z,a[1]+(q.h[1]-a[1])*z-y];h=[q.h[0]+(a[0]-q.h[0])*z,q.h[1]+(a[1]-q.h[1])*z+y];if(k>=1){pos[i]=q.h.slice();h=[a[0],a[1]]}else o=null}
  else if(n==='shot'){aim[i]=pos[j].slice();if(k>.62)down[j]=1;draw.push(['shot',i,pos[j],clamp((k-.18)/.44,0,1)])}
  else if(n==='through'){aim[i]=pos[j].slice();draw.push(['dots',i,pos[j],clamp(k*4,0,1)]);const m=e[3];if(k>.7)down[m]=1;draw.push(['shot',i,pos[m],clamp((k-.35)/.35,0,1)])}
  else if(n==='stop'){aim[i]=o;draw.push(['stop',i,j,k])}
  else if(n==='join'){pal[i]=1;const a=q.u[i],z=E.io(k),x=q.h[0]-.95;pos[i]=[a[0]+(x-a[0])*z,a[1]-Math.abs(Math.sin(k*Math.PI*4))*.12]}
  else if(n!=='wait')draw.push([n,i,j,k,k>=1]);s+=d}
 return{pos,down,pal,draw,h,o,aim}}
const span=q=>q.ms||(q.ms=350+TAIL+q.ev.reduce((a,e)=>a+(e[0]==='wait'?e[1]:MS[e[0]]),0));
function scene(x,q,a,b,w,h){const c=Math.min(w/7.1,h/2.75),x0=a+(w-c*6.4)/2,y0=b+(h-c*2.65)/2+c*.68,PX=p=>x0+p[0]*c,PY=p=>y0+p[1]*c,M=moment(q,C.now,span(q)),u=V.u;x.save();x.beginPath();rr(x,a,b,w,h,Math.min(14*u,h*.16));x.fillStyle='#46675b';x.fill();x.clip();
 const dir=(p,z)=>{const l=Math.hypot(PX(z)-PX(p),PY(z)-PY(p))||1;return[(PX(z)-PX(p))/l,(PY(z)-PY(p))/l,l]},two=(f,A,B)=>{for(const[cl,wd]of[[INK,A[1]],[A[0],B]]){x.strokeStyle=cl;x.lineWidth=wd;f()}};
 const head=(p,an,col)=>{x.save();x.translate(...p);x.rotate(an);x.beginPath();x.moveTo(c*.2,0);x.lineTo(-c*.14,-c*.17);x.lineTo(-c*.14,c*.17);x.closePath();x.lineJoin='round';x.lineWidth=c*.09;x.strokeStyle=INK;x.stroke();x.fillStyle=col;x.fill();x.restore()};
 const line=(p,z,k,col,dots)=>{const[ux,uy,l]=dir(p,z),s=c*.5,m=s+(l-c*1.05)*k;if(m<=s)return;x.lineCap='round';x.setLineDash(dots?[.1,c*.24]:[]);two(()=>{x.beginPath();x.moveTo(PX(p)+ux*s,PY(p)+uy*s);x.lineTo(PX(p)+ux*m,PY(p)+uy*m);x.stroke()},[col,c*.19],c*.1);x.setLineDash([]);head([PX(p)+ux*(m+c*.05),PY(p)+uy*(m+c*.05)],Math.atan2(uy,ux),col)};
 if(M.o)for(const[r,col]of[[.6,INK],[.55,'#ff4f6d'],[.4,'#fff3dc'],[.25,'#ff4f6d']]){x.fillStyle=col;x.beginPath();x.ellipse(PX(M.o),PY(M.o)+c*.3,c*r,c*r*.42,0,0,TAU);x.fill()}
 for(const[n,i,j,k]of M.draw)if(n==='ring'){const p=M.pos[i],g=E.out(clamp(k/.75,0,1))*j;x.beginPath();x.arc(PX(p),PY(p),g*c,0,TAU);x.fillStyle='rgba(255,224,122,.16)';x.fill();two(()=>x.stroke(),['#ffe07a',c*.13],c*.07)}
 if(q.w){x.save();x.translate(PX(q.w),PY(q.w));x.scale(c,c);Art.blit(x,Art.wall(0));x.restore()}
 q.u.forEach((g,i)=>{const cl=g[2],K=g[3]==='K',p=M.pos[i],tp=M.aim[i]||M.o||M.h||[3.2,1],an=Math.atan2(PY(tp)-PY(p),PX(tp)-PX(p));x.save();x.translate(PX(p),PY(p));x.scale(c,c);Art.blit(x,Art.shadow());
  if(M.down[i]){if(K){x.scale(.9,.9)}Art.blit(x,Art.sit('',cl,i))}else if(M.pal[i])Art.blit(x,Art.buddy(2,cl,'joy',1));
  else{Art.blit(x,Art.unit(K?'K':'',cl));Art.eyes(x,K?'K':'',Math.cos(an),Math.sin(an),M.draw.some(d=>d[0]==='mute'&&d[1]===i)?'sorry':'',false);if(!K){x.translate(0,.11);Art.bow(x,an,M.aim[i]?.8:.2,cl)}else{x.save();x.translate(0,-.93);x.scale(.36,.36);Art.blit(x,Art.crown());x.restore()}}x.restore()});
 if(M.h){const sad=M.draw.some(d=>d[0]==='net');x.save();x.translate(PX(M.h),PY(M.h));x.scale(c*1.04,c*1.04);Art.blit(x,Art.shadow());Art.blit(x,Art.hero(0));Art.face(x,0,0,sad?'sad':'joy');x.restore()}
 const cross=(p,s,col)=>{x.lineCap='round';two(()=>{x.beginPath();x.moveTo(p[0]-s,p[1]-s);x.lineTo(p[0]+s,p[1]+s);x.moveTo(p[0]+s,p[1]-s);x.lineTo(p[0]-s,p[1]+s);x.stroke()},[col,s*1.05],s*.55)};
 for(const[n,i,j,k,end]of M.draw){const p=n==='net'?null:M.pos[i],col=n==='net'?0:Art.H(q.u[i][2]).l;
  if(n==='shot')line(p,j,k,col);else if(n==='dots')line(p,j,k,'#d5cde6',1);
  else if(n==='look'){line(p,j,clamp(k*2,0,1),col,1)}
  else if(n==='stop'){line(p,[j[0]+.3,j[1]],clamp(k*2.5,0,1),'#cfc6dc',1);if(k>.4)cross([PX(j),PY(j)-c*.05],c*.2,'#ff4f6d')}
  else if(n==='rope'){const z=M.pos[j],[ux,uy]=dir(p,z);x.globalAlpha=clamp(k*4,0,1);x.lineCap='round';two(()=>{x.beginPath();x.moveTo(PX(p)+ux*c*.5,PY(p)+c*.12);x.quadraticCurveTo((PX(p)+PX(z))/2,PY(p)+c*.34,PX(z)-ux*c*.5,PY(z)+c*.12);x.stroke()},[Art.H(q.u[i][2]).c,c*.22],c*.13);for(const g of[p,z])two(()=>{x.beginPath();x.arc(PX(g),PY(g)-c*.06,c*.58,0,TAU);x.stroke()},['#ff4f6d',c*.14],c*.075);x.globalAlpha=1}
  else if(n==='net'&&k>0)cross([PX(M.h)+c*.42,PY(M.h)-c*.5],c*.17*E.back(clamp(k*3,0,1)),'#ff4f6d');
  else if(n==='mute'){const s=c*.3*E.back(clamp(k*3,0,1));if(s>0){x.save();x.translate(PX(p)+c*.55,PY(p)-c*.42);x.scale(s,s);x.beginPath();x.arc(0,0,1,0,TAU);x.fillStyle='#fff6df';x.fill();x.lineWidth=.42;x.strokeStyle=INK;x.stroke();x.save();x.translate(-.42,.02);x.scale(1.75,1.75);Art.bow(x,0,0,q.u[i][2],false);x.restore();x.lineWidth=.24;x.strokeStyle='#ff4d5e';x.beginPath();x.arc(0,0,1,0,TAU);x.moveTo(-.68,-.68);x.lineTo(.68,.68);x.stroke();x.restore()}}
  else if(n==='hand'&&!end)U.hand(x,PX(p)+3,PY(p)+c*(k>.45&&k<.8?.1:.34),c*.95,k>.45&&k<.8?-1:0);
  else if(n==='hold'){const g=clamp((k-.15)/.75,0,1);two(()=>{x.beginPath();x.arc(PX(p),PY(p)-c*.06,c*.6,-Math.PI/2,-Math.PI/2+TAU*Math.max(.001,g));x.stroke()},['#ffd23e',c*.16],c*.1);U.hand(x,PX(p)+3,PY(p)+c*(k>.12?.1:.34),c*.95,k>.12?-1:0)}}
 x.restore()}
Sc.scene=scene;
// у списку фігур коротше, ніж на самому показі: щоб рядки були одного розміру
G.T.re(()=>{Sc.D.K.b=G.T('uroky.ne-miniaietsia-mistsiamy-skilky');if(Sc.D.tdawn)Sc.D.tdawn.cards=1,Sc.D.tdawn.b=G.T('uroky.teper-navpaky-zbyvai-iaknaimenshe')});
// по три правила на сторінку: поле на всю ширину, під ним один рядок; на боці рядок стоїть праворуч
{const o=Sc.help;const PER=3;const page=function(x,s,w0,back){const u=V.u,land=V.land,t0=V.sa.t+(land?8:57*u),w=Math.min(V.w-(land?124*u:16),land?620*u:380*u),big=land&&V.h>=560,h=Math.min(V.h-t0-V.sa.b-10,land?(big?500:430)*u:600*u),cx=V.w/2,y=t0+(V.h-t0-V.sa.b-8-h)/2,L=cx-w/2,foot=(land?58:66)*u,top=y+48*u,bot=y+h-foot,n=Math.ceil(RL.length/PER);
 if((s.pg||0)>=n){const p={k:s.k,from:s.from,get pg(){return s.pg-n+1},set pg(v){s.pg=v+n-1}};o(x,p,w0,back);if(s.pg<n)s.pg=n-1;return}
 s.pg=clamp(s.pg||0,0,n-1);const rh=(bot-top)/PER;U.panel(x,L,y,w,h,22);U.hit('pan',L,y,w,h,()=>{},{quiet:1,exact:1});U.text(x,G.T('uroky.iak-hraty'),L+20*u,y+27*u,21,{al:'left',w:800,c:'#ffe07a'});U.text(x,G.T('uroky.z',{a:s.pg+1,n:n}),L+w-20*u,y+28*u,14,{al:'right',w:700,c:'#a99ad6'});
 RL.slice(s.pg*PER,s.pg*PER+PER).forEach((r,i)=>{const b=top+i*rh,a=L+10*u;if(land){const ph=rh-8*u,pw=Math.min(w*.56,ph*2.7),tw=w-pw-34*u;let f=19;while(f>13&&U.wrap(x,r[0],0,0,f,tw,{dry:1,w:700})>ph)f-=.5;scene(x,r[1],a,b+4*u,pw,ph);U.wrap(x,r[0],a+pw+14*u,b+rh/2,f,tw,{al:'left',w:700,mid:1})}
  else{const cap=30*u,pw=w-20*u;scene(x,r[1],a,b+2*u,pw,rh-cap-4*u);U.text(x,r[0],cx,b+rh-cap/2-3*u,17,{w:700,max:pw-8*u})}});
 const known=Sc.known().length,fy=y+h-(land?32:34)*u,bh=(land?40:44)*u,more=s.pg<n-1||known,B=[];if(s.pg)B.push(['h2',G.T('uroky.poperedni'),'dark',()=>s.pg--]);else B.push(['h1',G.T('uroky.navchannia'),"dark",()=>Sc.start(Sc.back())]);if(more)B.push(['h3',s.pg<n-1?G.T('uroky.nastupni'):G.T('uroky.fihury'),'gold',()=>s.pg++]);const bw=(w-24*u-(B.length-1)*8*u)/B.length;B.forEach(([id,l,k,fn],i)=>U.btn(x,id,L+12*u+bw/2+i*(bw+8*u),fy,bw,bh,{label:l,icon:id==='h1'?'again':undefined,kind:k,fs:15.5,f:fn}))};
 // на комп'ютері місця багато, тож уся довідка більша
 Sc.help=function(x,s,w0,back){const k=V.u,z=V.land&&V.h>=560?clamp(Math.min((V.h-24)/(520*k),(V.w-30)/(750*k)),1,1.35):1;V.u=k*z;try{return page(x,s,w0,back)}finally{V.u=k}}}

// ---- хто вчився за старим навчанням, тому раз пропонуємо нове ----
const due=()=>S.d.seen.school&&!S.d.seen.nauka&&!S.d.seen.nov&&!Ch.off;
{const o=Scr.step;Scr.step=function(dt){o(dt);if(Scr.at==='menu'&&!Scr.sheet&&!Scr.wipe&&G.Menu.t>700&&due())Scr.open({k:'nauka'})}}
{const M=G.Menu,sh=M.sheet,b=M.back;M.back=function(){const s=Scr.sheet;if(s&&s.k==='nauka'&&!Scr.wipe){S.d.seen.nauka=1;S.save()}return b()};M.sheet=function(x){const s=Scr.sheet;if(!s||s.k!=='nauka')return sh(x);
 const u=V.u,q=M.gold(0),pad=14*u,w=V.land?Math.min(360*u,V.w*.5):Math.min(V.w-16,400*u),tx=G.T('uroky.nove-navchannia-poiasniuie-khto'),th=U.wrap(x,tx,0,0,15.5,w-40*u,{dry:1,w:600}),h=pad*2+36*u+th+14*u+44*u+8*u+54*u+4*u,cx=V.land?V.w-V.sa.r-22+pad-w/2:V.w/2,y=q.y+q.h/2+pad-h+(1-s.v)*60,b0=y+pad+36*u+th+14*u,bw=w-2*pad,ok=()=>{S.d.seen.nauka=1;S.save();Scr.close()};
 x.fillStyle='rgba(14,8,30,'+(.62*clamp(s.v,0,1)).toFixed(2)+')';x.fillRect(0,0,V.w,V.h);U.hit('veil',0,0,V.w,V.h,()=>{},{quiet:1,exact:1});x.save();x.globalAlpha=clamp(s.v*1.6,0,1);U.panel(x,cx-w/2,y,w,h,22*u);U.text(x,G.T('uroky.khto-striliaie-pershym'),cx,y+pad+12*u,21,{w:800,c:'#ffe07a',max:w-30*u});U.wrap(x,tx,cx,y+pad+34*u,15.5,w-40*u,{c:'#e6dcff',w:600});
 U.btn(x,'nau0',cx,b0+22*u,bw,44*u,{label:G.T('uroky.ne-zaraz-vono-ie'),kind:'dark',fs:15,f:ok});U.btn(x,'nau1',cx,b0+44*u+8*u+27*u,bw,54*u,{label:G.T('uroky.proity-navchannia'),icon:'play',kind:'gold',fs:17.5,f:()=>{ok();Scr.go(()=>{M.leave&&M.leave();Scr.at='play';Sc.start(()=>{const t=M.target(),g=S.d.game;if(t.k==='lvl')Scr.play(t.id,g&&!g.e&&g.l===t.id?g:null);else{Scr.at='map';Scr.scroll=null}})},{x:cx,y:q.y})}});x.restore();return true}}
})(globalThis.PID=globalThis.PID||{});

// Країна: мапа довкола міста. Кожен пройдений край дороги (G.Doroha.lands) стає її частиною. Нічого не зберігає, крім S.d.selo.k: скільки країв уже показано.
(function(G){
'use strict';
const{V,E,A,U,P,S,Art,fx,clamp,lerp,Scr}=G,M=G.Misto,SA=G.SeloArt,C=G.ui,TAU=Math.PI*2,INK=Art.INK,GOLD='#ffd23e',PINK='#ff4f93',{rr,sh,el,poly}=Art;
const calm=()=>!!S.d.set.calm,ez=(t,a,b)=>clamp((t-a)/(b-a),0,1),big=()=>V.land&&V.h>=560;
let s0={t:0,r:0,b:0,l:0},q=null,GE=null,GK='',IM={};
{const f=V.fit;V.fit=function(w,h,d,sa){s0=sa||{t:0,r:0,b:0,l:0};f(w,h,d,sa);GK='';IM={}}}
const lands=()=>G.Doroha&&G.Doroha.lands?G.Doroha.lands():[];
const on=()=>!!(G.Doroha&&G.Doroha.lands&&S.d.done[G.LEVELS.length]);
// ---- де який край: по колу від брами, тож країна росте суцільною ----
const PT=[[.5,.885],[.17,.875],[.12,.63],[.12,.375],[.17,.125],[.5,.115],[.83,.125],[.88,.375],[.88,.63],[.83,.875]],LD=[[.62,.86],[.375,.86],[.13,.83],[.095,.5],[.13,.17],[.375,.14],[.62,.14],[.87,.17],[.905,.5],[.87,.83]];
const wob=(x,y,u)=>{const a=x/u,b=y/u;return[(Math.sin(a*.071+b*.043)+Math.sin(b*.093-a*.031+2)*.7)*4.6*u,(Math.sin(b*.067-a*.052+1)+Math.sin(a*.097+b*.029+4)*.7)*4.6*u]};
function geo(){const k=[V.w,V.h,V.dpr].join();if(k===GK)return GE;GK=k;IM={};const u=V.u,W=V.w,H=V.h,land=V.land,gb=G.Menu.gold(0),top=s0.t+(land?big()?74:70:86)*u,bot=land&&!big()?H-s0.b-12*u:gb.y-gb.h/2-(land?24:20)*u,rs=land&&!big()?W-(gb.x-gb.w/2)+14*u:0,l0=s0.l+10*u,wf=W-l0-Math.max(10*u,land?rs:s0.r+10*u),w=Math.min(wf,(bot-top)*2.1),l=l0+(wf-w)/2,h=bot-top,cx=l+w/2,cy=top+h/2,T=land?LD:PT,P1=T.map(p=>[l+p[0]*w,top+p[1]*h]),city=[cx,cy],sites=P1.concat([city]),wt=[...P1.map(()=>0),Math.min(w,h)**2*(land?.1:.1)],n=48;
 let out=[];for(let i=0;i<n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a),p=.5;out.push([cx+Math.sign(c)*Math.abs(c)**p*w/2*.965,cy+Math.sign(s)*Math.abs(s)**p*h/2*.965])}
 const cell=i=>{let q=out;for(let j=0;j<sites.length;j++){if(j===i)continue;const a=sites[i],b=sites[j],nx=b[0]-a[0],ny=b[1]-a[1],c=(b[0]**2+b[1]**2-a[0]**2-a[1]**2+wt[i]-wt[j])/2,f=p=>c-(p[0]*nx+p[1]*ny),r=[];for(let m=0;m<q.length;m++){const A1=q[m],B=q[(m+1)%q.length],d=f(A1),e=f(B);if(d>=0)r.push(A1);if(d>=0!==e>=0){const t=d/(d-e);r.push([lerp(A1[0],B[0],t),lerp(A1[1],B[1],t)])}}q=r}
  const r=[];for(let m=0;m<q.length;m++){const A1=q[m],B=q[(m+1)%q.length],k=Math.max(1,Math.round(Math.hypot(B[0]-A1[0],B[1]-A1[1])/(9*u)));for(let t=0;t<k;t++){const x=lerp(A1[0],B[0],t/k),y=lerp(A1[1],B[1],t/k),d=wob(x,y,u);r.push([x+d[0],y+d[1]])}}return r};
 const Z=sites.map((s,i)=>{const p=cell(i),X=p.map(a=>a[0]),Y=p.map(a=>a[1]);return{p,x:s[0],y:s[1],l:Math.min(...X),r:Math.max(...X),t:Math.min(...Y),b:Math.max(...Y)}});
 return GE={u,W,H,land,l,top,w,h,cx,cy,Z,city:Z[10],k:Math.min(w/9.4,h/(land?6.4:13.5),52*u),kc:Math.min((Z[10].r-Z[10].l)/(land?6.2:6.6),h/(land?7.4:13.5),62*u)}}
const path=(x,p)=>{x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)x.lineTo(p[i][0],p[i][1]);x.closePath()};
const inside=(p,a,b)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>b!==p[j][1]>b&&a<(p[j][0]-p[i][0])*(b-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r};
// що стоїть у краю: одна велика річ і дрібниці
const BIG={rivn:['mlyn',1],kin:['vizo',2],son:['koly',2],shchyt:['shch',2],boch:['bary',2],love:['svat',2],sv:['vezha',2],ob:['farb',2],nich:['dzvin',2],kor:['rat',0]},FL={rivn:['oak','kvity','trava'],kin:['oak','trava','pen'],son:['pine','gryb','pine'],shchyt:['rock','pine','rock'],boch:['oak','bush','pen'],love:['kvity','bush','kvity'],sv:['bush','oak','trava'],ob:['bush','kvity','oak'],nich:['pine','pine','rock'],kor:['oak','kvity','bush']};
const LEAF=['#3b8748','#55a552','#93d072'];
const obj=(x,f,a,b,k)=>{x.save();x.translate(a,b);x.fillStyle='rgba(18,12,38,.25)';x.beginPath();x.ellipse(0,0,k*.6,k*.13,0,0,TAU);x.fill();x.scale(k,k);x.lineJoin='round';f(x);x.restore()};
function own(x,L,z,g){const u=g.u;x.save();x.beginPath();path(x,z.p);x.clip();x.fillStyle=L.g;x.fillRect(z.l-9,z.t-9,z.r-z.l+18,z.b-z.t+18);const r=G.rng(31+L.i*7);
 for(let i=0;i<16;i++){x.fillStyle=i%2?'rgba(255,255,255,.09)':L.d;x.globalAlpha=i%2?1:.35;x.beginPath();x.ellipse(lerp(z.l,z.r,r()),lerp(z.t,z.b,r()),(9+r()*16)*u,(3+r()*4)*u,0,0,TAU);x.fill()}x.globalAlpha=1;
 // темніший низ, щоб край мав товщину
 x.strokeStyle=L.d;x.lineWidth=9*u;x.beginPath();path(x,z.p);x.stroke();x.restore();
 const k=kz(g,z),nx=z.x,ny=z.y+k*.55,O=[],free=(a,b,w,h)=>!(a+w>nx-k*1.25&&a-w<nx+k*1.25&&b>ny-k*2.7&&b-h<ny+k*1.35);for(let i=0,t=0;i<9&&t<160;t++){const a=lerp(z.l,z.r,r()),b=lerp(z.t,z.b,r()),id=FL[L.k][i%3],p=SA.D[id],q=k*(p.h>1?.62:.5);if(!inside(z.p,a-q*.5,b)||!inside(z.p,a+q*.5,b)||!inside(z.p,a,b+q*.2)||!inside(z.p,a,b-p.h*q*.8)||!free(a,b,p.w*q,p.h*q)||O.some(o=>Math.abs(o[0]-a)<q*.95&&Math.abs(o[1]-b)<q*.62))continue;O.push([a,b,id,q,i++])}
 for(let i=0,t=0;i<4&&t<120;t++){const a=lerp(z.l,z.r,r()),b=lerp(z.t,z.b,r()),q=k*.42;if(!inside(z.p,a-q*.7,b+2)||!inside(z.p,a+q*.7,b+2)||!inside(z.p,a,b-q*1.6)||!free(a,b,q*.7,q*1.7)||O.some(o=>Math.abs(o[0]-a)<q*1.3&&Math.abs(o[1]-b)<q*.9))continue;O.push([a,b,0,q,i++])}
 O.push([nx,ny,1,k,0]);O.sort((a,b)=>a[1]-b[1]);for(const[a,b,id,q,i]of O){if(id===1){const B=BIG[L.k],b0=B[0]==='rat'?0:M.B[B[0]]&&M.B[B[0]][B[1]-1]&&M.B[B[0]][B[1]-1].f?M.B[B[0]][B[1]-1]:SA.B[B[0]];if(b0){const k1=q*Math.min(1,2.5/b0.h);obj(x,z=>{b0.f(z);const ov=SA.B[B[0]].over;if(ov&&B[0]==='mlyn'){z.translate(0,b0.hub);z.scale(1.16,1.16);z.translate(0,1.52);ov(z,500,0)}else if(ov&&B[0]==='dzvin'){z.translate(0,b0.dy);ov(z,0,0)}else if(b0.over)b0.over(z,0,0)},a,b,k1)}else{x.save();G.Field.castle(x,a,b,q*.62);x.restore()}}else if(id===0)obj(x,z=>M.hut(z,(L.i+i)%5,i,1),a,b,q);else{const p=SA.D[id];obj(x,z=>p.f(z,LEAF,i%4),a,b,q)}}}
// чужий край: туман, і видно лише, що там щось є
function fog(x,z,g,i){const u=g.u;x.save();x.beginPath();path(x,z.p);x.clip();x.fillStyle='#6a6592';x.fillRect(z.l-9,z.t-9,z.r-z.l+18,z.b-z.t+18);const r=G.rng(61+i*5);for(let j=0;j<15;j++){const a=lerp(z.l,z.r,r()),b=lerp(z.t,z.b,r()),w=(16+r()*20)*u;x.fillStyle=['#7b76a6','#8984b5','#736e9d'][j%3];x.beginPath();x.ellipse(a,b,w,w*.5,0,0,TAU);x.ellipse(a+w*.5,b-w*.2,w*.6,w*.4,0,0,TAU);x.fill()}x.restore()}
const brd=(x,z,w,c)=>{x.lineJoin='round';x.lineWidth=w;x.strokeStyle=c;x.beginPath();path(x,z.p);x.stroke()};
// місто посередині: те саме, що в селі, тільки згори здалеку
const kz=(g,z)=>Math.min(g.k*.62,(z.b-z.t)/4.1,(z.r-z.l)/3.6);
function town(x,g){const z=g.city,k=g.kc,u=g.u,st=G.Selo&&G.Selo.stage?G.Selo.stage():3,lv=Math.max(0,st-1);x.save();x.beginPath();path(x,z.p);x.clip();x.fillStyle='#8fbf6a';x.fillRect(z.l-9,z.t-9,z.r-z.l+18,z.b-z.t+18);if(lv){x.fillStyle='#d8c39a';x.beginPath();x.ellipse(z.x,z.y+k*.25,k*2.5,k*1.35,0,0,TAU);x.fill()}x.strokeStyle='#6f9f50';x.lineWidth=9*u;x.beginPath();path(x,z.p);x.stroke();x.restore();
 const O=[],r=G.rng(9),hw=1.75;for(let j=0;j<3;j++)for(let i=0;i<6;i++){const a=lerp(-hw,hw,i/5)+(j%2)*.12,b=[-.55,-.12,.85][j];if(j&&Math.abs(a)<[0,1.05,.42][j])continue;O.push([a,b,.5,x=>lv?M.hut(x,(i*2+j)%5,i+j,lv):SA.hut(x,(i*2+j)%5,i)])}
 if(lv)O.push([0,.18,.62,M.W.ratusha.f]);O.push([-hw*.72,.5,.52,x=>{const m=lv?M.B.mlyn[lv-1]:SA.B.mlyn;m.f(x);x.translate(0,lv?m.hub:-1.52);x.translate(0,1.52);SA.B.mlyn.over(x,500,0)}]);O.push([hw*.74,.5,.5,x=>(lv?M.B.svat[lv-1]:SA.B.svat).f(x)]);
 if(lv>1){for(const s of[-1,1]){O.push([s*.62,1.42,.52,M.W.gate.f]);for(let i=0;i<8;i++){const a=s*(1.1+i*.5);if(Math.abs(a)<hw+.25)O.push([a,1.4,.46,M.W.mur.f])}O.push([s*(hw+.32),1.42,.5,M.W.murv.f])}}
 O.sort((a,b)=>a[1]-b[1]).forEach(([a,b,s,f])=>obj(x,f,z.x+a*k,z.y+b*k,s*k))}
// усе нерухоме разом: море, туман, свої краї, місто. set показує, які краї вже свої
function base(set,g){const key=set.join('');if(IM[key])return IM[key];const D=V.dpr,c=Art.make(Math.ceil(g.W*D),Math.ceil(g.H*D)),x=c.getContext('2d'),u=g.u,L=lands();x.scale(D,D);const s=x.createLinearGradient(0,0,0,g.H);s.addColorStop(0,'#24406e');s.addColorStop(1,'#1f6f86');x.fillStyle=s;x.fillRect(0,0,g.W,g.H);const r=G.rng(3);x.lineCap='round';for(let i=0;i<70;i++){const a=r()*g.W,b=r()*g.H,w=(6+r()*8)*u;x.strokeStyle='rgba(190,235,255,.16)';x.lineWidth=2*u;x.beginPath();x.moveTo(a-w,b);x.quadraticCurveTo(a-w/2,b-4*u,a,b);x.quadraticCurveTo(a+w/2,b+4*u,a+w,b);x.stroke()}
 for(const[w,cl]of[[34*u,'rgba(140,225,230,.13)'],[19*u,'rgba(160,235,235,.2)']])for(const z of g.Z)brd(x,z,w,cl);
 // товщина землі: увесь острів трохи нижче
 x.save();x.translate(0,7*u);for(const z of g.Z){x.fillStyle='#4a3350';x.beginPath();path(x,z.p);x.fill();brd(x,z,6*u,INK)}x.restore();for(const z of g.Z)brd(x,z,6*u,INK);
 L.forEach((l,i)=>{if(!set[i])fog(x,g.Z[i],g,i)});L.forEach((l,i)=>{if(!set[i])brd(x,g.Z[i],2.4*u,'rgba(43,29,58,.55)')});
 L.forEach((l,i)=>{if(set[i])own(x,l,g.Z[i],g)});
 // межі між своїми тонкі, наче стежки; довкола всієї країни світла смуга
 L.concat([0]).forEach((l,i)=>{if(i===10||set[i]){x.setLineDash([5*u,6*u]);brd(x,g.Z[i],2*u,'rgba(255,248,225,.75)');x.setLineDash([])}});town(x,g);IM[key]=c;return c}
const setOf=k=>lands().map(l=>l.done>0&&l.i!==k?1:0);
// ---- екран ----
const span=(g,z,y0,y1)=>{const c=g.city,k=g.kc,u=g.u;let l=Math.max(5,z.l+5*u),r=Math.min(g.W-5,z.r-5*u);const w=y1<c.y-k*2.75||y0>c.y+k*1.5?0:y1<c.y-k*1.4?.85:2.42;/* угорі лише вежа ратуші, нижче все місто */if(w&&Math.abs(z.x-c.x)>k*.5){if(z.x<c.x)r=Math.min(r,c.x-k*w);else l=Math.max(l,c.x+k*w)}return[l,r]};
const Kr={on,_:()=>({q,GE:geo()}),
 open(from){if(!on()||Scr.wipe)return;const c=Scr.camp;Scr.go(()=>{q={t:0,m:'see',ret:c};Scr.at='kraina';fx.clear();Kr.mark()},from||{x:V.w/2,y:V.h/2})},
 // край щойно пройдено: дорога кличе нас, ми показуємо й віддаємо їй керування
 join(l,go){Scr.go(()=>{q={t:0,m:'join',l,go,done:0,again:l.done>1};Scr.at='kraina';fx.clear()},{x:V.w/2,y:V.h*.6})},
 mark(){const s=S.d.selo;if(s){const n=lands().filter(l=>l.done).length;if((s.k|0)!==n){s.k=n;S.save()}}},
 back(){if(!q)return false;if(q.m==='join'){fin();return true}G.Selo.open({x:V.w/2,y:V.h/2});return true},
 // кнопка в селі, коли дорога вже відкрита
 btn(x){if(!on())return;const u=V.u,B=big(),h=(B?46:42)*u,w=B?128*u:h,y0=s0.t+8+21*u,a=V.land?G.Menu.edge()+w/2+4*u:s0.l+9*u+w/2,b=y0+(V.land?0:51*u);U.btn(x,'mkraina',a,b,w,h,{icon:'map',is:h*.25,...(B?{label:G.T('kraina.kraina'),fs:16}:{}),kind:'ghost',flat:1,r:h/2,f:()=>Kr.open({x:a,y:b})})},
 step(dt){if(Scr.at!=='kraina'){if(q&&!Scr.wipe)q=null;return}if(q&&!(Scr.wipe&&Scr.wipe.k>.7))q.t+=dt},
 draw(x){if(!q)q={t:9e3,m:'see'};draw(x)}};
const fin=()=>{if(!q||q.out)return;if(q.t<LAST&&!calm()){q.t=LAST;return}q.out=1;Kr.mark();const g=q.go;if(g)g();else G.Selo.open()};
const LAST=2900;
function draw(x){const g=geo(),{u,W,H,land,Z}=g,L=lands(),t=q.t,cc=calm(),T=C.now,jn=q.m==='join',i=jn?q.l.i:-1,T0=700,e=jn&&!q.again?cc?ez(t,200,700):E.io(ez(t,T0,T0+1500)):1;
 x.fillStyle='#24406e';x.fillRect(0,0,W,H);x.save();
 // від міста камера відступає, і видно всю країну
 const z=cc?1:jn?lerp(1.22,1,E.io(ez(t,0,2300))):lerp(1.7,1,E.out(ez(t,0,1100))),zx=jn?lerp(Z[i].x,g.cx,.35):g.cx,zy=jn?lerp(Z[i].y,g.cy,.35):g.cy;if(z!==1){x.translate(zx,zy);x.scale(z,z);x.translate(-zx,-zy)}
 x.drawImage(base(setOf(jn&&!q.again?i:-1),g),0,0,W,H);
 if(jn&&!q.again&&e>0){const s=base(setOf(-1),g),c=g.city,Zi=Z[i],d=Math.hypot(Zi.x-c.x,Zi.y-c.y),R=d*.35+(d*.75+Math.max(Zi.r-Zi.l,Zi.b-Zi.t))*e;x.save();if(cc)x.globalAlpha=e;else{x.beginPath();x.arc(c.x,c.y,R,0,TAU);x.clip()}x.beginPath();path(x,Zi.p);x.save();x.lineWidth=8*u;x.clip();x.drawImage(s,0,0,W,H);x.restore();x.restore();if(e<1&&!cc){x.save();x.beginPath();path(x,Zi.p);x.clip();x.strokeStyle='rgba(255,240,180,.85)';x.lineWidth=5*u;x.beginPath();x.arc(c.x,c.y,R,0,TAU);x.stroke();x.restore()}if(e>=1)x.drawImage(s,0,0,W,H)}
 // хвилі туману й «?» над чужими
 const U0=setOf(jn&&!q.again&&e<.2?i:-1);L.forEach((l,j)=>{if(U0[j])return;const Zj=Z[j],b=cc?0:Math.sin(T*.0013+j*1.7)*2.4*u;if(l.now&&!jn){const n=l.of-l.at;brd(x,Zj,3*u,GOLD);x.font=G.font(15*u,800);const[sl,sr]=span(g,Zj,Zj.y-46*u,Zj.y+30*u),cw=sr-sl,wd=x.measureText(l.n).width>cw?l.n.split(' '):[l.n],tw=Math.min(cw,Math.max(82*u,...wd.map(v=>x.measureText(v).width))),fz=15*Math.min(1,cw/Math.max(...wd.map(v=>x.measureText(v).width))),tx=clamp(Zj.x,sl+tw/2,sr-tw/2),o={w:800,c:'#ffe7a0',st:'rgba(30,18,50,.9)',sw:.24,max:cw};wd.forEach((v,m)=>U.text(x,v,tx,Zj.y+(-20-(wd.length-1-m)*17)*u+b,fz,o));dots(x,tx,Zj.y+2*u,l,Math.min(9*u,cw/10),u);U.text(x,G.T('kraina.shche-poliv',{n}),tx,Zj.y+22*u,14,{w:700,c:'#fff',st:'rgba(30,18,50,.9)',sw:.24,max:cw})}else U.text(x,'?',Zj.x,Zj.y+b,34,{w:900,c:'#d9d3f5',st:'rgba(43,29,58,.8)',sw:.2})});
 // дорога від міста: через свої краї до того, де зараз блазень
 L.forEach((l,j)=>{if(!U0[j])return;const Zj=Z[j],k=kz(g,Zj),fs=k*1.45,fx0=Zj.x+k*1.05+fs*.85>Math.min(W-5,Zj.r+2*u)?Zj.x-k*1.0-fs*.8:Zj.x+k*1.05,fy=Zj.y+k*.55,fresh=jn&&j===i,p=fresh?E.back(ez(t,T0+(q.again?0:1200),T0+(q.again?500:1700))):1;if(p<=0)return;x.save();x.translate(fx0,fy);x.scale(p,p);flag(x,l,fs,cc?0:Math.sin(T*.004+j)*.06);x.restore();if(!(fresh&&t<T0+1500)){x.font=G.font(14.5*u,800);const yl=Zj.y+k*.55,w1=x.measureText(l.n).width;let[sl,sr]=span(g,Zj,yl+4*u,yl+22*u);const two=w1>sr-sl;if(two)[sl,sr]=span(g,Zj,yl+4*u,yl+38*u);const cw=sr-sl,wd=two?l.n.split(' '):[l.n],mw=Math.max(...wd.map(v=>x.measureText(v).width)),fz=14.5*Math.min(1,cw/mw),tw=Math.min(cw,mw),tx=clamp(Zj.x,sl+tw/2,sr-tw/2);wd.forEach((v,m)=>U.text(x,v,tx,Zj.y+k*.55+(14+m*16)*u,fz,{w:800,c:'#fff8e6',st:'rgba(30,18,50,.92)',sw:.26,max:cw}))}});
 x.restore();fx.draw(x);
 if(jn&&t>T0+1400&&!q.done){q.done=1;A.word(9);A.vib([20,40,30]);const Zi=Z[i];fx.part(Zi.x,Zi.y,cc?6:34,{k:'conf',c:Art.HOUSES.map(h=>h.c).concat('#fff'),v:240,up:120,g:320,l:1300,s:4.5,dr:.8});fx.part(Zi.x,Zi.y,cc?3:14,{k:'star',c:['#ffe07a','#fff'],v:170,s:6,g:60,l:900})}
 if(!jn)L.forEach((l,j)=>{const Zj=Z[j];U.hit('kr'+j,Zj.x-Math.min(46*u,(Zj.r-Zj.l)*.45),Zj.y-Math.min(44*u,(Zj.b-Zj.t)*.45),Math.min(92*u,(Zj.r-Zj.l)*.9),Math.min(88*u,(Zj.b-Zj.t)*.9),()=>{A.step();q.say={j,t:T}},{quiet:1,exact:1})});if(!jn)U.hit('krcity',g.city.x-g.kc*1.8,g.city.y-g.kc*1.4,g.kc*3.6,g.kc*2.8,()=>G.Selo.open({x:g.city.x,y:g.city.y}),{quiet:1,exact:1});else U.hit('krall',0,0,W,H,()=>{if(q&&q.t<LAST)q.t=LAST},{quiet:1,exact:1});
 head(x,g,L,jn,t,T0);
 if(q.say&&!jn){const l=L[q.say.j],a=T-q.say.t;if(a<2600)tag(x,g,l,Z[q.say.j],cc?1:E.back(ez(a,0,180)));else q.say=null}
 const gb=G.Menu.gold(0);if(jn){if(t>1500||cc)U.btn(x,'next',gb.x,gb.y,gb.w,gb.h,{label:G.T('kraina.dali'),icon:'play',kind:'gold',f:fin})}else U.btn(x,'next',gb.x,gb.y,gb.w,gb.h,{label:Scr.waitRoad?G.T('kraina.shukaiu-pole'):G.T('kraina.na-dorohu'),icon:'play',kind:'gold',f:()=>Scr.road()})}
const dots=(x,a,b,l,s,u)=>{for(let i=0;i<10;i++){x.fillStyle=INK;x.beginPath();x.arc(a+(i-4.5)*s,b,s*.46,0,TAU);x.fill();x.fillStyle=i<l.at?GOLD:'#5d5784';x.beginPath();x.arc(a+(i-4.5)*s,b,s*.32,0,TAU);x.fill()}};
function flag(x,l,s,w){x.lineCap='round';for(const[W1,c]of[[.13,INK],[.06,'#c98e55']]){x.strokeStyle=c;x.lineWidth=W1*s;x.beginPath();x.moveTo(0,0);x.lineTo(0,-1.2*s);x.stroke()}x.save();x.translate(0,-1.17*s);x.transform(1,w,0,1,0,0);sh(x,l.c,z=>{z.moveTo(.02*s,0);z.lineTo(.78*s,0);z.lineTo(.62*s,.27*s);z.lineTo(.78*s,.54*s);z.lineTo(.02*s,.54*s);z.closePath()},.07*s);G.Doroha.znak(x,l.k,.33*s,.27*s,.42*s);if(l.done>1)sh(x,GOLD,el(.78*s,.02*s,.13*s),.06*s);x.restore()}
function head(x,g,L,jn,t,T0){const{u,W,land}=g,n=L.filter(l=>l.done).length,hy=s0.t+(land?big()?38:24:32)*(land?1:u),hl=G.Menu.edge(),late=jn&&t>T0+1300;let h=G.T('kraina.kraina'),hc=G.Doroha.count(),s=n?n===10?hc<20?G.T('kraina.meta-2',{n:20-hc}):G.T('kraina.meta-3'):G.T('kraina.meta-1',{n:n}):G.T('kraina.meta-0');if(jn){h=late?q.again?G.T('kraina.znovu-radiie',{n:q.l.n}):G.T('kraina.teper-iz-toboiu',{n:q.l.n}):G.T('kraina.tuman-rozkhodytsia');s=late?n===10&&!q.again?G.T('kraina.usia-kraina-razom-zaivykh'):G.T('kraina.tam-uzhe-stavliat-kazan'):''}
 {const q1=x.createLinearGradient(0,0,0,hy+48*u);q1.addColorStop(0,'rgba(16,10,34,.82)');q1.addColorStop(.6,'rgba(16,10,34,.45)');q1.addColorStop(1,'rgba(16,10,34,0)');x.fillStyle=q1;x.fillRect(0,0,W,hy+48*u)}
 let f=jn?(land?21:22):land?23:28;x.font=G.font(f*u,900);const mw=Math.min(W-116*u,W-s0.r-10-hl),w=Math.min(mw,x.measureText(h).width),hx=Math.max(W/2,hl+w/2),k=late&&!calm()?.8+.2*E.out(ez(t,T0+1300,T0+1520)):1;x.save();x.translate(hx,hy);x.scale(k,k);U.text(x,h,0,0,f,{w:900,c:'#ffe07a',st:'rgba(18,10,34,.75)',sw:.22,max:mw});x.restore();if(s)U.text(x,s,W/2,hy+(land?26:32)*u,15.5,{w:600,c:'#f4ebff',st:'rgba(18,10,34,.7)',sw:.2,max:W-28})}
// підказка по дотику: чий край і яку шапку там подарували
function tag(x,g,l,z,k){const u=g.u,s=l.done?l.hatName?G.T('kraina.zvidsy',{hatName:l.hatName}):G.T('kraina.tut-uzhe-svoi'):l.now?G.T('kraina.blazen-zaraz-tut'):G.T('kraina.tam-shche-nikhto-ne'),hw=l.done&&l.hat?34*u:0;x.font=G.font(15*u,700);const w=x.measureText(s).width+26*u+hw,h=36*u,a=clamp(z.x,w/2+8,g.W-w/2-8),b=Math.max(g.top+h/2,z.y-g.k*1.55);x.save();x.translate(a,b);x.scale(k,k);x.fillStyle=INK;x.beginPath();rr(x,-w/2-2.5,-h/2-2.5,w+5,h+5,13*u);x.fill();x.fillStyle='#fff3dc';x.beginPath();rr(x,-w/2,-h/2,w,h,11*u);x.fill();if(hw)G.Doroha.hatAt(x,l.hat,-w/2+23*u,9*u,34*u);U.text(x,s,hw/2,1,15,{raw:0,w:700,c:INK});x.restore()}
{const b=G.Menu.back;G.Menu.back=function(){if(Scr.at==='kraina'&&!Scr.sheet&&!Scr.wipe)return Kr.back();return b()}}
{const st=Scr.step;Scr.step=function(dt){st(dt);Kr.step(dt)}}
// звірі не стають на стіни й за ними: показуємо їм стіни як зайняті місця
if(G.Nah&&G.Nah.village){const v=G.Nah.village;let W0=null,mr=0,add=[];G.Nah.village=function(L,hot,o){const z=G.Selo._(),w=z.walls(),m=z.c&&z.c.murs|0;if(w!==W0||m!==mr){W0=w;mr=m;add=[];for(const q of w)if(q.p<=m&&!q.ms){add.push({x:q.x,y:q.y,k:q.k*1.3});if(q.hid){const d=q.x<z.g.cx?-1:1;for(let a=q.x+d*q.k*.8;a>-q.k&&a<z.g.W+q.k;a+=d*q.k*.8)add.push({x:a,y:q.y,k:q.k*1.3})}}}return v(L,hot,add.length?{...o,ros:o.ros.concat(add)}:o)}}
if(G.Doroha&&G.Doroha.lands)G.Doroha.onLand=(l,go)=>Kr.join(l,go);
G.Kraina=Kr})(globalThis.PID=globalThis.PID||{});

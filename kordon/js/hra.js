/*СТРІЛКИ*/// Сторінка: палець, час, звук, початок і кінець бою.
(function(G){
'use strict';
const V=G.Vyd,W=G.BW,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,KEY='kordon-1',P=G.PID||{};
let cv,B,U,S,D={w:0,n:0,k:0,l:0,own:[],ls:0,ws:0,snd:1};const A=()=>P.A;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
function load(){try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&typeof q==='object'){for(const k of['w','n','k','ls','l','ws','mr','pz'])if(Number.isInteger(q[k])&&q[k]>=0)D[k]=q[k];if(Array.isArray(q.own))D.own=q.own.map(k=>k==='boloto'?'hata':k).filter((k,i,a)=>G.CR.includes(k)&&a.indexOf(k)===i);D.snd=q.snd===0?0:1}}catch(e){}}
// --- звук: той самий гурт, що в «Підставі» ---
const ins=(...a)=>{try{A()&&A().ins(...a)}catch(e){}},noi=(...a)=>{try{A()&&A().noise(...a)}catch(e){}},call=(k,...a)=>{try{A()&&A()[k](...a)}catch(e){}};
const SC=[62,65,67,69,72,74,77,79,81,84,86,89];let fl=0,flT=0,creak=0,drum=0;
const Z={cut(){noi(.09,{type:'highpass',f:2600,v:.5});ins('bu',46,.7);ins('kl',72,.4,.02);fl=0},flip(){ins('cy',SC[Math.min(SC.length-1,fl)],.2);ins('lu',SC[Math.min(SC.length-1,fl++)]-12,.2)},
 selo(m){(m?[69,74,77]:[72,69,62]).forEach((n,i)=>ins('lu',n,.4,i*.09,.5));if(m)ins('cy',81,.2,.2)},grow(){ins('kl',60,.25);ins('kl',64,.2,.1)}};
V.V.onflip=()=>{const n=S.t;if(n-flT>.05){flT=n;Z.flip()}};

// J: бій, який замовила мапа. start({...}) починає його, start() повторює, start(null) вертає звичайний бій. Див. VHID.md
let J=null;
// хатки біля замку: узяв другу кузню, списники йдуть частіше. У дужчого сусіда хатки теж старші
const riven=J=>{const n=Math.max(1,Math.min(4,1+(J.lv||0)*.5)),r={};for(const k of J.jogo||[])r[k]=n;return r};
// голова сусіда: виграв з повним замком двічі поспіль, і він уже думає швидше, чотири рази, і ще; виграв ледь-ледь, нічого не міняється; програв, і наступний на щабель простіший. Людей не додаю
// перші шість боїв голова в усіх проста, далі розумнішає потроху, без стіни; хто виграє впевнено, для того швидше
const stelia=(n,ws)=>n<3&&ws<3?-.8:n<6?(ws>=4?.2:-.4):(n-5)*.17+(ws>=6?.4:0);
const holova=k=>{const l=Math.min(3,D.ls||0);return Math.max(-1,Math.min(2,(k===undefined?1:k)+(D.ws>=8?2:D.ws>=4?1:0),stelia(D.n,D.ws))-l*.7)};
// голова сусіда проти стрілок (до 3, а не до 2): хто поспіль виграє впевнено, для того помітно дужча
G.SYLA=(g,ws)=>Math.min(3,g*1.15+.3+(ws>=9?1.9:ws>=4?1.5:ws>=2?.6:0));
function start(o){pid=null;/* палець з минулого бою не тримає новий */if(o!==undefined)J=o;const w=innerWidth,h=innerHeight,H=V.lenFor(w,h),first=J&&J.persh!==undefined?!!J.persh:!D.n&&!(J&&J.lv>=0),own=J&&J.my||D.own;const lv=J&&J.lv!==undefined?J.lv:first?-1:Math.max(-.6,Math.min(6,(D.w-1.5)*.5)-Math.min(3,D.ls)*.5);
 const nr0=J&&J.vd&&G.NOROV&&G.NOROV[J.vd];const l3=J&&J.zamok!==undefined?J.zamok:Math.min(3,D.w),dx=6.9+l3*1.15;B=G.B=new G.Bii({H,op:w>h?[[-7.2-l3*.35,0],[8.6+l3*.2,0],[-6.6-l3*.3,-8]]:[[-dx,-.6],[dx,-.6],[-dx,5]],op2:w>h?[[-7.2,0],[8.6,0],[-6.6,7.5]]:0,easy:first,own,own2:J&&J.jogo,riv:J&&J.rivni?[J.rivni,riven(J)]:0,n:J&&J.liudy,ln:J&&J.ln,mz:[.34,.5],...(J&&J.vd&&G.NOROV&&G.NOROV[J.vd]&&G.NOROV[J.vd].o||{}),kinds:J&&J.hatky||(first?['koni','koni']:undefined),mis:J&&J.mis||G.MISC||'zyma',hard:J&&J.vd?0:Math.max(0,Math.round(lv)),seed:J&&J.seed||G.SEED||0,ar:J&&J.ruka==='pal'?null:[1,nr0?1:0],bS:1});B.kl=J&&J.kl||[1,1];B.zm=1;B.vd=J&&J.vd||'';const nr=J&&J.vd&&G.NOROV&&G.NOROV[J.vd];U=nr?new G.Bot(B,1,nr.P,J.fix?J.sk:J.ruka==='pal'?holova(J.sk):G.SYLA(holova(J.sk),D.ws)):new G.Susid(B,1,lv);V.clear();V.plan(B);
 S={t:0,bt:0,rate:1,snd:D.snd,lvl:l3,own:own.slice(),nozh:D.k<3,first,rv:0,hand:null,nk0:null,nk1:null,word:null,shake:0,vid:first?0:.6,stop:0,sr:sa('r'),st:sa('t')};
 S.ur=G.Uroky&&!(J&&J.bezUrokiv)?new G.Uroky(D.l|(D.k>=4?1:0),D.n,l=>{D.l=l;save()}):null;fit();B.live=!first;S.demo=first?0:-1;P.P={L:{u:[]},id:1001+5*(D.n%5),st:{}};P.Scr={at:'play'};if(G.Ruch)G.Ruch.skyn()}
const sa=k=>{try{return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s'+k))||0}catch(e){return 0}};
let dq=0;function fit(){const w=innerWidth,h=innerHeight,m=Math.max(w,h)>1200?1.25:2;if(!dq)dq=Math.min(m,devicePixelRatio||1);V.size(w,h,dq,B.H)}

// --- палець ---
let pid=null;const PL=G.Palets,at=(e,k)=>{const[x,y]=PL?PL[k](e,B):V.back(e.clientX,e.clientY);return[cl(x,0,W),cl(y,0,B.H)]};
function down(e){if(G.Meniu&&G.Meniu.down(e)){e.preventDefault&&e.preventDefault();return}e.preventDefault&&e.preventDefault();call('wake');/*гучність у меню*/if(P.S&&!G.Meniu)P.S.d.set.snd=P.S.d.set.mus=D.snd;
 const i=S.ic;if(i&&hyp(e.clientX-i[0],e.clientY-i[1])<i[2]){D.snd=S.snd=D.snd?0:1;if(P.S)P.S.d.set.snd=P.S.d.set.mus=D.snd;save();return}
 if(B.over){if(S.btn&&S.btn.k>.5){S.btn.dn=1;call('btn')}return}if(pid!==null)return;pid=e.pointerId;if(B.ar[0])return strDown(e);
 if(S.demo>=0){S.demo=-1;S.hand=null;B.inp[0].on=false;B.live=true;S.bt=0}
 if(S.chek){S.chek=0;S.slow=Math.max(S.slow||0,.7)}const I=B.inp[0],q=at(e,'down'),r=V.back(e.clientX,e.clientY);for(const v of B.sela)if(hyp(v.x-r[0],v.y-r[1])<3){v.k0=1;Z.grow()}
 I.on=true;I.nw=1;I.vid=0;I.vt=0;I.x=I.X=q[0];I.y=I.Y=q[1];S.tap=1}
// --- стрілки ---
const strZv={strilka(){noi(.12,{type:'bandpass',f:700,to:1500,q:1.6,v:.3});ins('lu',62,.3)},tovshche(){ins('bu',52,.55);ins('lu',69,.28,.03)},dosyt(){ins('kl',50,.2)},nazad(){ins('lu',60,.3);ins('lu',55,.3,.09)},udar(){},pidkaz(){ins('lu',60,.3);ins('lu',67,.26,.08)},korot(){ins('lu',57,.3)},svoia(){noi(.1,{type:'highpass',f:2600,v:.34});ins('lu',64,.26,.02);ins('lu',57,.22,.09)},riz(){noi(.08,{type:'highpass',f:3000,v:.3})}};
const strE=w=>{if(!w)return;strZv[w]&&strZv[w]();S.ruh=(S.ruh||0)+1;if(w==='pidkaz'&&S.ur&&S.ur.pokazhy)S.ur.pokazhy(G.Ruch.v);if(S.ur&&S.ur.strilky)S.ur.strilky(w,B)};
function strDown(e){if(S.demo>=0){S.demo=-1;S.hand=null;B.ar[0].length=0;B.live=true;S.bt=0}if(S.chek){S.chek=0;S.slow=Math.max(S.slow||0,.7)}G.Ruch.down(e,B)}
function move(e){if(B&&B.ar[0]&&e.pointerId===pid&&!B.over){strE(G.Ruch.move(e,B));return}if(G.Meniu&&G.Meniu.move(e)){e.preventDefault&&e.preventDefault();return}if(e.pointerId!==pid||B.over)return;const q=at(e,'move');B.inp[0].X=q[0];B.inp[0].Y=q[1];if(PL&&PL.riz())B.inp[0].rz=1}
function up(e){if(G.Meniu&&G.Meniu.up(e)){e.preventDefault&&e.preventDefault();return}if(S.btn&&S.btn.dn){pid=null;const j=J;if(j&&j.done){J=null;j.done({won:!!S.won,kotly:S.kot||0,polon:S.pol||0,sek:Math.round(S.bt),moi:Math.ceil(B.z[0].n),jogo:Math.ceil(B.z[1].n),hatky:B.sela.filter(v=>v.o===0).map(v=>v.k)})}else start();return}if(e.pointerId!==pid)return;pid=null;if(B.ar[0]){if(e.type==='pointercancel')G.Ruch.skyn(B);else{G.Ruch.move(e,B);strE(G.Ruch.up(e,B))}return}
 if(G.Meniu&&G.Meniu.at&&G.Meniu.at!=='play')B.inp[0].on=false;else B.inp[0].vid=1}
// рука в навчанні тримає палець так само: коло вгорі, палець на стільки ж нижче
function ruka(){const h=S.hand;S.pal=pid===null||!PL?null:B.ar[0]?G.Ruch.p:PL.p;if(B.ar[0])return;if(!h||!PL||!PL.dotyk())return;h.o=PL.vidst(V.Y(h.x,h.y)+PL.VID)}

// показ перед першим боєм: рука тисне, лінія повзе, відпустила, лінія вертається
function demoS(dt){S.demo+=dt;const T=4.6,u=S.demo%T,y0=B.mid,x0=W/2+Math.sin(Math.floor(S.demo/T)*2.1+.5)*8,h=S.hand=S.hand||{},A=B.ar[0];const k=cl((u-.75)/.8,0,1),e=k*k*(3-2*k);h.x=x0;h.y=y0+4-e*8;h.dn=u>.55&&u<1.75;h.al=cl(Math.min(u/.3,(2.15-u)/.3),0,1);if(u<=.55)h.y+=(.55-u)*5;else if(u>1.75)h.y+=(u-1.75)*9;
 if(k>0&&u<1.75){const P=[[x0,y0+4],[x0,y0-e*12.5-.5]];if(!S.dz&&e>.35)S.dz=B.nova(0,P,{drag:1});else if(S.dz)B.shliah(0,S.dz,P)}else if(S.dz&&u>=1.75){B.pryjniav(0,S.dz);S.dz=null}
 if(u>3.7){for(const a of A)B.kinec(a,'dijshla');const f=B.f,g=B.f0,q=1-Math.exp(-dt*5.5);for(let i=0;i<f.length;i++)f[i]+=(g[i]-f[i])*q}}
function demo(dt){if(B.ar[0])return demoS(dt);S.demo+=dt;const T=3.6,u=S.demo%T,I=B.inp[0],y0=B.mid,x0=W/2+Math.sin(Math.floor(S.demo/T)*2.1)*7;const h=S.hand=S.hand||{};h.al=cl(Math.min(u/.3,(T-u-.7)/.3),0,1);h.dn=u>.5&&u<2.3;const k=cl((u-.6)/1.3,0,1);h.x=x0;h.y=y0+1.5-k*k*(3-2*k)*13;if(u<=.5)h.y+=(.5-u)*5;
 if(h.dn&&!I.on)I.nw=1;I.on=h.dn;I.x=h.x;I.y=h.y;if(u>2.4){const f=B.f,g=B.f0,q=1-Math.exp(-dt*4.5);for(let i=0;i<f.length;i++)f[i]+=(g[i]-f[i])*q}}

function neckView(k,s,dt){const n=B.neck[s],o=S[k],n0=S.nk0,zam=!s&&B.zamah&&B.zamah.s===1?B.zamah:null;/* мене вже ріжуть: знак не гасне ні на мить, хоч би як шийка гуляла */if(!s)S.zgr=zam||B.rk[1]?.7:Math.max(0,(S.zgr||0)-dt);const zgr=!s&&S.zgr>0;let ok=n&&(zgr&&n.n>=4&&n.d<10.4||zam&&n.n>=4||(s?n.n>=4&&n.d<9.5&&n.area>32:n.n>=7&&(n.d<8||o&&o.al>.3&&n.d<9.5)&&(n.area>60||n.n>=12&&n.d<7.5||o&&o.al>.3)))&&!B.over&&B.live;if(o){if(ok)o.hl=.4;else if((o.hl=(o.hl||0)-dt)>0&&!B.over&&B.live&&n&&hyp(o.ax+o.bx-n.ax-n.bx,o.ay+o.by-n.ay-n.by)<9)ok=true}/* ножиці не блимають: межа перейдена на мить, і знак ще стоїть */if(ok){const m=B.at(B.L,(cl(n.u0,0,B.L.len)+cl(n.u1,0,B.L.len))/2),X=n.ax+n.bx,Y=n.ay+n.by,tx=m.x*.55+X*.225,ty=m.y*.55+Y*.225;
  if(!o||o.al<.05)S[k]={...n,tx,ty,al:0};else if(hyp(o.ax+o.bx-X,o.ay+o.by-Y)>11){if(zgr){const al=Math.max(o.al,.5);S[k]={...n,tx,ty,al,zamah:o.zamah,sv:o.sv,chas:o.chas,hv:o.hv,hl:.4}}else ok=false}// шийка перескочила: стара гасне, тоді з'являється нова
  else{const q=1-Math.exp(-dt*9);for(const j of['ax','ay','bx','by'])o[j]+=(n[j]-o[j])*q;o.tx+=(tx-o.tx)*q*.6;o.ty+=(ty-o.ty)*q*.6;if(n.v>o.n)o.up=1;o.d=n.d}}if(S[k]&&ok&&n){S[k].n=n.v;S[k].smert=n.sm;if(!s)riska(S[k],n,zam,dt)}const p=S[k];if(p)p.al=cl(p.al+(ok&&!(s&&n0&&n0.al>.4&&n0.n>n.v+4)?dt*5:-dt*6),0,s?1:.85)}

// скільки лишилось до розрізу. hv: наскільки звузилось, 0..1; chas: за скільки секунд розітне, якщо нічого не робити (99: ніхто не ріже); zamah: сусід уже замахнувся
function riska(o,n,zam,dt){const h=cl((9.5-n.d)/6.9,0,1);o.hv=o.hv===undefined?h:o.hv+(h-o.hv)*(1-Math.exp(-dt*10));o.zamah=!!zam||S.zgr>.1;if(o.rd!==undefined&&n.d!==o.rd)o.sv=(o.sv||0)*.6+(o.rd-n.d)*10*.4;o.rd=n.d;const hop=Math.max(0,n.d-2.4)*.1;o.chas=B.rk[1]?hop:zam?zam.t+.15+hop:o.sv>.8&&B.inp[1].on?Math.max(0,n.d-2.4)/o.sv:99}
// чим пишатись: переміг більшого, втримався на волосині чи розрізав більше, ніж будь-коли. Нема чим, то порожньо
function pamiat(){const k=B.kl||[1,1],a=Math.round(B.z[0].n0*k[0]),b=Math.round(B.z[1].n0*k[1]),m=Math.round(S.mal===undefined?1e9:S.mal*k[0]),r=Math.round(S.mxr||0),rek=r>(D.mr||0);if(rek)D.mr=r;if(!J)return'';if(b>=a*1.2)return'Було '+a+' проти '+b;if(m<=a*.2){const q=Math.max(1,m);return'Трималось на '+q+' '+(q%10===1&&q%100!==11?'людині':'людях')}return rek&&D.n>=4&&r>=30?'Найбільший розріз: '+r:''}
// Мур: довго стоїш, і твої люди йдуть до нього (це в правилах). Тут лише показ: скільки пішло, рука «тисни» і слово над замком
function nudno(dt){const z=B.z[0],do_=B.ter-B.tysha;S.nud=do_<0;if(do_>3||B.inp[0].on){S.nh=0;if(S.hand&&S.hand.nud)S.hand=null}else if(!S.hand||S.hand.nud){S.nh=(S.nh||0)+dt;const T=2.6,u=S.nh%T,k=cl((u-.5)/1.2,0,1),q=B.near(B.L,z.x,B.mid),p=B.at(B.L,q.u);S.hand={nud:1,x:p.x,y:p.y+1.5-k*k*(3-2*k)*11,al:cl(Math.min(u/.25,(T-u-.5)/.3),0,1),dn:u>.4&&u<2,a:B.ar[0]?[[p.x,p.y+2.5],k*k*(3-2*k)]:null}}
 if(S.vt>0){S.vtT=(S.vtT||0)+dt;if(S.vtT>1.9){V.num(z.x,z.y-6,1,Math.max(1,Math.round(S.vt*(B.kl?B.kl[0]:1))));S.vt=0;S.vtT=0}}}
if(G.document&&G.document.body&&G.setInterval){let el=null;G.setInterval(()=>{const on=B&&S&&S.nud&&B.live&&!B.over&&!G.PAUZA&&(!G.Meniu||G.Meniu.at==='play')&&!(G.Dvoe&&G.Dvoe.on);if(!on){if(el)el.style.opacity=0;return}
 if(!el){el=document.createElement('div');el.innerHTML='<b>Людям нудно стояти</b><br>Ідуть до Мура. Веди їх!';el.style.cssText='position:fixed;z-index:4;pointer-events:none;transform:translate(-50%,-100%);background:#fffaf0;color:#2b1d3a;border-radius:16px;padding:8px 16px 9px;font:700 15px/1.25 KorInter,Inter,system-ui,sans-serif;text-align:center;white-space:nowrap;box-shadow:0 3px 0 #d8c39b;opacity:0;transition:opacity .25s';const h=document.createElement('i');h.style.cssText='position:absolute;left:50%;bottom:-7px;width:15px;height:15px;margin-left:-7px;background:#fffaf0;transform:rotate(45deg)';el.appendChild(h);document.body.appendChild(el)}
 const z=B.z[0],w=el.offsetWidth/2+10,a=V.X(z.x,z.y);el.style.left=Math.max(w,Math.min(innerWidth-w,a))+'px';el.style.top=V.Y(z.x,z.y)-V.V.c*10+'px';el.style.opacity=1},200)}
const vib=a=>{try{if(P.S&&P.S.d.set.vib&&navigator.vibrate)navigator.vibrate(a)}catch(q){}};
function events(){for(const e of B.ev){if(G.Pokaz&&G.Pokaz.podiia(e,B,S,D))save();
  if(e.k==='kotel'){const my=e.s===1;if(e.n>=3)S[my?'nk1':'nk0']=null;S.ost=e;S.osT=S.t;V.pocket({...e,n:e.v});V.ripple(e.x,e.y,Math.min(1.5,.5+e.n*.035));if(e.vz){V.caps.push({x:e.gx,y:e.gy,s:0,t:0});call('win')}if(e.n>=3){S.stop=.11;S.slow=.4;S.shake=Math.min(1,.35+e.n*.03);Z.cut();if(my){S.kot=(S.kot||0)+1;S.mxr=Math.max(S.mxr||0,e.v*(B.kl?B.kl[1]:1));S.pol=(S.pol||0)+e.n*(B.kl?B.kl[1]:1);D.k++;S.nozh=D.k<3;save()}try{if(P.S&&P.S.d.set.vib&&navigator.vibrate)navigator.vibrate(my?[18,40,30]:60)}catch(q){}}}
  else if(e.k==='selo'){e.v.k0=1;Z.selo(e.s===0);if(e.s===0&&S.ur)S.ur.vyvchyv('hatka');V.puff(e.v.x,e.v.y,e.s,12,1.3)}
  // споруди: ріг кличе клин, тятиви, гармати; дзенькіт каже, що твоя споруда знов готова
  else if(e.k==='hotova'){if(e.s===0){ins('kl',79,.32);ins('kl',86,.26,.08)}}
  else if(e.k==='pryk'){e.v.k0=1;if(e.kd==='koni'){const n=e.s?[50,50,55]:[57,57,62];n.forEach((m,i)=>{call('tone',440*Math.pow(2,(m-69)/12),i<2?.09:.26,{type:'sawtooth',v:.17,at:i*.1,lp:1300});});S.shake=Math.max(S.shake,.25)}else if(e.kd==='zuby')noi(.2,{type:'highpass',f:5200,v:.16})}
  else if(e.k==='tovshcha'){if(e.s===0)strE('tovshche')}
  else if(e.k==='strkin'){if(e.s===0&&e.why==='vtoma'){ins('lu',50,.22);V.puff(e.a.x,e.a.y,0,3,.8)}else if(e.s===0&&e.why==='dijshla')ins('kl',67,.16)}
  else if(e.k==='zalp')noi(.24,{type:'bandpass',f:2600,to:900,q:2,v:.4});
  else if(e.k==='strily'){for(let i=0;i<5;i++)noi(.03,{type:'bandpass',f:1500+i*160,q:3,v:.3,at:i*.022});S.shake=Math.max(S.shake,.35);vib(18)}
  else if(e.k==='postril'){ins('bu',40,.85);noi(.2,{type:'lowpass',f:700,to:160,v:.7});S.shake=Math.max(S.shake,.4)}
  else if(e.k==='buc'){S.stop=.08;S.slow=.35;S.shake=1;ins('bu',40,.9);noi(.14,{type:'lowpass',f:420,v:.7});vib([30,30,50]);V.ripple(e.x,e.y,1.5);V.puff(e.x,e.y,e.s,12,1.4)}
  else if(e.k==='vybuh'){S.stop=.07;S.slow=.3;S.shake=1;ins('bu',33,1);noi(.45,{type:'lowpass',f:260,v:.9});noi(.1,{type:'highpass',f:1800,v:.35});vib([50,30,80]);V.ripple(e.x,e.y,1.5);V.puff(e.x,e.y,e.s,16,2);V.puff(e.x,e.y,1-e.s,12,1.6)}
  else if(e.k==='zhest'){if(e.n==='bum')for(let i=0;i<3;i++)ins('bu',43,.55,i*.2);else if(e.n==='rev')call('tone',150,.35,{type:'sawtooth',to:90,v:.16,lp:700});else if(e.n==='stoiu'){ins('bu',36,.7);S.shake=Math.max(S.shake,.25)}}
  else if(e.k==='dim'){B.z[e.s].sc=1;if(S.t-(S.dt||0)>.07){S.dt=S.t;ins('lu',e.s?50:SC[Math.min(11,3+((S.di=(S.t-(S.d0||0)<.6?(S.di||0)+1:0))%8))],.12);S.d0=S.t}}
  else if(e.k==='vtik'){if(B.ter&&e.s===0)S.vt=(S.vt||0)+1}
  else if(e.k==='vbyto'){V.down(e);if(e.s===0&&hyp(e.x-B.z[1].x,e.y-B.z[1].y)<13)S.vbyto=(S.vbyto||0)+1;noi(.05,{type:'highpass',f:1800,v:.16})}
  else if(e.k==='vabank'){[50,50,57].forEach((n,i)=>ins('lu',n,.5,i*.16,.6));S.shake=Math.max(S.shake,.35)}
  else if(e.k==='win'){if(!shturm(1))win()}else if(e.k==='lose'){if(!shturm(0))lose()}}B.ev.length=0}
// по бою всі біжать до замку й стрибають довкола
function home(M,z){M.forEach((b,i)=>{const k=i%2,n=Math.ceil(M.length/2),a=((i>>1)/n+k*.5/n)*Math.PI*2,r=k?10.2:8.6;b.hm=[cl(z.x+Math.cos(a)*r*1.05,1,W-1),cl(z.y+Math.sin(a)*r*.86,1,B.H-.8)];b.wait=Math.max(b.wait||0,.55+Math.random()*.5);b.run=0})}
const take=s=>{for(const b of B.dom||[]){b.c=s;delete b.flip;B.m[s].push(b)}B.dom=null};
// останній розріз був далеко від замку: переможці ще мають туди добігти, і видно, хто й звідки його взяв. true: чекаємо на них
function shturm(s){const e=S.ost,z=B.z[s];if(S.shturm||!e||e.s!==s||S.t-S.osT>.6)return false;const d=hyp(e.x-z.x,e.y-z.y);if(d<9)return false;const T=cl(d/27,.6,1.2),M=B.m[1-s].filter(b=>!(b.wait>.5)).map(b=>[hyp(b.px-e.x,b.py-e.y),b]).sort((a,b)=>a[0]-b[0]).slice(0,16);S.shturm={s,x:e.x,y:e.y,T:T+.3,t:0,L:M.map(([,b],i)=>({b,x:b.px,y:b.py,d:.3+i*.022,X:z.x+Math.cos(i*2.4)*(1+i*.28),Y:z.y+(s?1:-1)*3+Math.sin(i*2.4)*(1+i*.16)}))};for(const o of S.shturm.L){o.b.run=1;o.b.wait=0}return true}
function bizhat(dt){const h=S.shturm;h.t+=dt;for(const o of h.L){const k=cl((h.t-o.d)/(h.T-.3),0,1),b=o.b;b.x=b.px=o.x+(o.X-o.x)*k;b.y=b.py=o.y+(o.Y-o.y)*k}if(h.t>drum){drum=h.t+.16;ins('bu',44,.4)}if(h.t>=h.T+.12){for(const o of h.L)o.b.run=0;h.k=1;if(h.s)win();else lose()}}
const gasy=()=>{for(const A of B.ar)if(A)A.length=0;if(G.Ruch)G.Ruch.skyn()};
function win(){gasy();S.nag=J&&J.nag||0;const z=B.z[1],c=B.sela.filter(v=>v.o===0&&!D.own.includes(v.k)).map(v=>v.k);S.won=1;S.pam=pamiat();S.end=0;S.word={s:'Перемога!',c:'#ffd23e',t:-.45};S.fall={s:1,t:0};const pz=G.Ruiny.pochaty(1,S,B);S.wave={x:z.x,y:z.y,t:-pz};S.word.t=-pz-.3;S.pz=pz;for(const b of B.m[1]){b.lez=b.pol=0;b.c=0;b.wait=pz+.1+hyp(b.x-z.x,b.y-z.y)/60;b.flip=1;B.m[0].push(b)}B.m[1]=[];take(0);home(B.m[0],B.z[0]);D.w++;D.n++;D.ls=0;{const m=B.z[0].n/(J&&J.liudy?J.liudy[0]:130);D.ws+=m>=1.2?2:m>=1?1:0}if(c.length&&!J)S.gift=c[c.length-1];if(S.gift)D.own.push(S.gift);save()}
function lose(){gasy();const z=B.z[0];S.lost=1;S.end=0;S.word={s:B.z[1].n<26?'Майже!':'Твій замок узяли',c:'#ff8f7a',t:-.45};S.fall={s:0,t:0};const pz=G.Ruiny.pochaty(0,S,B);S.wave={x:z.x,y:z.y,t:-pz};S.word.t=-pz-.3;S.pz=pz;for(const b of B.m[0]){b.lez=b.pol=0;b.c=1;b.wait=pz+.1+hyp(b.x-z.x,b.y-z.y)/60;b.flip=1;B.m[1].push(b)}B.m[0]=[];take(1);home(B.m[1],B.z[0]);D.n++;if(S.kot||D.n<5)D.ls++;/* легше стає тому, хто бився, а не тому, хто здався навмисно */D.ws=0;save()}

function step(dt){S.t+=dt;if(S.chek&&!B.over)return;// гру згортали: чекає дотику
 S.shake=Math.max(0,S.shake-dt*2.6);S.vid=Math.max(0,S.vid-dt*2.4);
 if(B.over&&S.shturm&&!S.shturm.k){S.nk0=S.nk1=S.hand=null;bizhat(dt);return}
 if(B.over){S.end+=dt;S.nk0=S.nk1=S.hand=null;S.wave.t+=dt;G.Ruiny.krok(S,B,dt);if(!S.zvuk&&S.fall.t>S.pz+.12){S.zvuk=1;call(S.won?'win':'lose')}S.word.t+=dt;for(const s of[0,1])for(const b of B.m[s])if(b.wait>0)b.wait-=dt;for(const v of B.sela){const o=S.won?0:1;if(v.o!==o&&hyp(v.x-S.wave.x,v.y-S.wave.y)<S.wave.t*70){v.o=o;v.k0=1}}
  if(S.gift&&S.end>S.pz+1.25){if(!S.neww){S.neww=S.gift;S.own.push(S.gift);S.newt=0}const o=S.newt;S.newt+=dt;if(o<.45&&S.newt>=.45){S.shake=.5;ins('bu',48,.7);[62,69,74].forEach((n,i)=>ins('lu',n,.35,.05+i*.05,.8));V.puff(W/2,B.H-5,0,14,1.4)}}
  if(S.end>S.pz+(S.gift?2.1:1.35)){S.btn=S.btn||{k:0,s:S.won?'Далі':S.pid?'Ще раз, +'+S.pid:'Ще раз'};S.btn.k=Math.min(1,S.btn.k+dt*2.6)}return}
 let r=1;if(S.stop>0){S.stop-=dt;r=.04}else if(S.slow>0){S.slow-=dt;r=.45}
 // навчання: рука показує рух у ту мить, коли він потрібен
 if(B.live&&S.ur){S.ur.step(dt,B,S,B.ar[0]?pid!==null:B.inp[0].on);r=Math.min(r,S.ur.povil);if(S.demo<0)S.hand=S.ur.hand}if(G.Pokaz&&B.live)r=Math.min(r,G.Pokaz.povil(B,dt,S));
 if(B.ter&&B.live)nudno(dt)
 if(S.demo>=0)demo(dt);
 // правила йдуть рівним кроком 1/60, хоч скільки кадрів тягне телефон: однаковий палець, однаковий бій
 const q=1/60;S.ak=Math.min(.06,(S.ak||0)+(Math.abs(dt-q)<.003?q:dt)*r);while(S.ak>=q-1e-6){S.ak-=q;if(B.live){U.step(q);S.bt+=q;S.mal=Math.min(S.mal===undefined?1e9:S.mal,B.z[0].n)}B.step(q);S.ni=(S.ni||0)+1;if(S.ni%6===0&&B.live)B.necks()}neckView('nk1',1,dt);neckView('nk0',0,dt);{const a=S.nk1,b=S.nk0;if(a&&b&&a.al>.05&&b.al>.05&&Math.hypot(a.tx-b.tx,a.ty-b.ty)<9){const q=S.zgr>0||a.n<b.n*1.3?a:b;q.al=Math.max(0,q.al-dt*9)}}
 // тісто поскрипує, поки повзе; під мурами гупає
 const F=B.foc[0];if(B.live&&F&&F.go>.3&&B.inp[0].p>.5&&S.t>creak){creak=S.t+.17;noi(.2,{type:'bandpass',f:260+Math.random()*160,to:420,q:3,v:.07,atk:.06})}if((B.z[0].sg||B.z[1].sg)&&S.t>drum){drum=S.t+.42;ins('bu',B.z[1].sg?50:44,.55);S.shake=Math.max(S.shake,.12)}
 ruka();events()}

let last=0,sl=0,fr=0,busy=0;let gt=0;function loop(t){requestAnimationFrame(loop);if(G.PAUZA){last=t;return}if(!V.due(t))return;const n=(t-last)/1000||.016;last=t;const a=performance.now();{const q=cl(n,.001,.045),run=k=>{if(k)step(k);V.frame(B,S,k)};G.Meniu?G.Meniu.tick(q,run):run(q)}call('tick');
 // ?m показує, скільки мілісекунд їсть кадр; ?x=6 удає вшестеро слабший процесор
 let ms=performance.now()-a;if(G.SLOW>1){const e=a+ms*G.SLOW;while(performance.now()<e);}if(!G.Meniu||G.Meniu.at==="play")busy=busy*.95+ms*.05;else busy=0;if(G.MET){const x=cv.getContext('2d');x.setTransform(V.V.d,0,0,V.V.d,0,0);x.fillStyle='#000';x.fillRect(4,innerHeight-26,150,20);x.fillStyle='#fff';x.font='13px monospace';x.textAlign='left';x.textBaseline='top';x.fillText(busy.toFixed(1)+'ms '+(1/(fr||.016)).toFixed(0)+'fps d'+V.V.d+' '+(G.ERR||''),8,innerHeight-22)}
 fr=fr*.95+n*.05;if(n>(V.slow()?.045:.026)&&!(G.Meniu&&G.Meniu.at!=='play'))sl++;else sl=Math.max(0,sl-.7);gt=G.Meniu&&G.Meniu.at!=='play'?0:gt+n;if(gt>3&&busy>10&&!V.slow())V.slow(1);if(sl>50){sl=0;if(dq>1){dq=Math.max(1,dq-.5);V.size(innerWidth,innerHeight,dq,B.H)}else V.slow(1)}}
// гру згорнули чи поклали телефон на бік: бій чекає дотику. З другом не чекає
const zupyn=()=>{if(B&&B.live&&!B.over&&S.bt>0&&(!G.Meniu||G.Meniu.at==='play')&&!(G.Dvoe&&G.Dvoe.on)){S.chek=1;pid=null;B.inp[0].on=false;if(G.Ruch)G.Ruch.skyn(B)}};
G.boot=(c,img)=>{cv=c;load();V.init(c,img);start();for(const[k,f]of[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up]])c.addEventListener(k,f,{passive:false});
 addEventListener('resize',()=>{const w=innerWidth,h=innerHeight;if(B.live&&!B.over||Math.abs(V.lenFor(w,h)-B.H)<4)fit();else start()});document.addEventListener('visibilitychange',()=>{if(document.hidden){call('sleep');last=performance.now();zupyn()}else call('wake',1)});document.addEventListener('contextmenu',e=>e.preventDefault());requestAnimationFrame(loop)};
G.Hra={zupyn,step,start,down,move,up,get B(){return B},get S(){return S},get holova(){return holova(J&&J.sk)},get D(){return D},get U(){return U},get J(){return J},set J(v){J=v},get pid(){return pid},zanovo(o){start(o);pid=null},initNode(c,i){cv=c;load();V.init(c,i);start()}}})(typeof globalThis!=='undefined'?globalThis:window);

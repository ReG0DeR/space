// Перший екран гри, «Місто»: твоє місто таким, яким виросло, за ним замки друзів і брама в онлайн, унизу друг, ачівки, кольори й «Грати».
// Стоїть у index.html після dvoe.js (потребує kolir.js, meniu-atlas.js). У меню входить через G.Meniu.menu -> G.Misto.menu, аркуші через sheet. Опис: kolory/ZDACHA.md
(function(G){
'use strict';
const K=G.Kolir,H0=G.Harderob,ZE=G.Zemlia,ZA=G.Zamok,ZT=G.ZAMATL,D=G.MD,DY=G.Dyva,ME=G.Meniu;if(!K||!H0||!D||!ME||!ME.kit||!ME.kit.x)return;
const TAU=Math.PI*2,INK='#33233f',CR='#fffaf0',DIM='#7d6a50',GOLD='#b8720f',cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
const mk=(w,h)=>{const c=G.mkCanvas?G.mkCanvas(w,h):document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const k=ME.kit;let x,W=0,H=0,d=1,u=1,S=1,land=false,ex=0;
const nf=n=>n<1e4?(''+Math.round(n)).replace(/(\d)(?=(\d{3})+$)/g,'$1 '):(n/1e3).toFixed(n<1e5?1:0).replace('.',',')+' т';
const skilky=(n,a,b,c)=>n+' '+(n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?b:c);
const call=(f,...a)=>{try{G.PID.A[f](...a)}catch(e){}},ins=(...a)=>call('ins',...a);

// ---- картинки: ті самі файли, що в мапи, плюс речі меню й твоє місто великим ----
const I={},want={};const get=(n,f)=>{if(want[n])return;want[n]=1;K.kartynka(n,i=>{if(i){I[n]=i;if(f)f(i);brudno()}else want[n]=0})};
for(const n of['meniu','mapa',ZE.m.g,'dyva','p_'+ZA.m.id])get(n);
const stage=()=>G.Mapa.dbg.stage(D.S.p),vel=()=>'mz_'+(ZA.m.id==='zvych'?'':ZA.m.id+'_')+stage();
// дорога й розтоптана земля до кожної місцевості
const ZK={'':['#b99764','#d9b584','217,185,138','#94b84b','#7f9f45'],zyma:['#b9c8e6','#dde6f5','200,212,234','#e6ecf7','#c5d2ea'],osin:['#7c5340','#d6b186','190,150,112','#ab7352','#8f5d42'],speka:['#c79a5a','#f2dcaa','242,220,170','#e2bd78','#c79a5a']},zk=()=>ZK[ZE.m.mis]||ZK[''];

// ---- друзі: з ким уже бились. Поки онлайну нема, пам'ятає телефон; новий екран онлайну покладе сюди своїх ----
const DK='kordon-druzi';let druzi=[];
const chyt=()=>{try{const q=JSON.parse(localStorage.getItem(DK)||'null');druzi=Array.isArray(q)?q.filter(o=>o&&typeof o.n==='string'&&o.n).slice(0,12).map(o=>({n:o.n.slice(0,14),k:K.BY[o.k]?o.k:'',b:o.b|0,w:o.w|0,l:o.l|0,z:cl(o.z|0,0,4)})):[]}catch(e){druzi=[]}};chyt();
const piset=()=>{try{localStorage.setItem(DK,JSON.stringify(druzi))}catch(e){}};
// друг зіграв: {n ім'я, kol його колір}, ty: 1 переміг я, 0 переміг він
function druh(v,ty){if(!v||typeof v.n!=='string')return;const n=v.n.trim().slice(0,14)||'Друг';let o=druzi.find(o=>o.n===n);if(o)druzi.splice(druzi.indexOf(o),1);else o={n,k:'',b:0,w:0,l:0,z:0};if(K.BY[v.kol])o.k=v.kol;if(ty===1||ty===0){o.b++;ty?o.w++:o.l++}druzi.unshift(o);druzi.length=Math.min(12,druzi.length);piset();brudno()}
// нам невідомо, якого він кольору: беремо той, що не мій, щоб замки не злились
const zam=o=>'m'+(o.z||Math.min(3,o.b>>1));
const barva=(o,i)=>o.k||['biriuza','malva','buzok'][i%3];

// ---- розкладка. Числа для екрана 414 на 730 (стоячи) і 980 на 500 (лежачи), далі масштаб S ----
// zona: t від верху, m посередині, b від низу
const RS={brama:[207,186,33,'t'],ruky:[78,584,42,'b'],kubok:[207,598,23,'b'],kapel:[338,592,36,'b'],misto:[207,416,1,'m'],druzi:[[362,256],[52,256],[142,284]],
 he:[52,47,33,29.5,28,24]};
const RL={brama:[490,120,30,'t'],ruky:[150,402,42,'b'],kubok:[690,418,24,'b'],kapel:[826,404,37,'b'],misto:[490,268,1,'m'],druzi:[[232,150],[748,150],[140,232],[840,232],[330,96]],he:[41,37,27,24.5,23.5,21]};
// дива й дивовижі довкола міста: зсув від середини міста, у частках його півширини, і розмір
const MSC={d_w1:[-1.23,-.10,23],d_w2:[1.28,.12,19],d_w3:[1.24,.62,18],d_w4:[-1.27,.42,19],d_kulia:[1.22,-.42,20],d_maiak:[.34,-1.16,14],d_hryb:[-.86,-.80,16],d_vedm:[.62,-.86,16],d_harbuz:[.92,-.66,15],d_pich:[1.14,.96,15],d_snih:[-1.52,.70,16],d_kyt:[-.80,1.08,15],d_kavun:[.76,1.08,14],d_verb:[-1.16,.92,16],d_choven:[1.58,.40,13],d_ryba:[-.2,-1.02,13]};
const HATY={hata:[-.80,.66],koni:[-.74,-.52],zuby:[.80,.60]};
let R=RS;const X=a=>W/2+(a-(land?490:207))*S,Y=(b,z)=>z==='t'?k.sa.t*.7+b*S+ex*.10:z==='b'?H-((land?500:730)-b)*S-k.sa.b*.8:b*S+k.sa.t*.35+ex*.46;

// ---- печемо: земля з усім нерухомим і окремо кожна річ, якої можна торкнутись ----
let K0=0,bg=null,key='',sp={},old=null,cross=0,near=null,t=0,pop={},tyho=0,acc=0,brud=true,slots=[],cam=0,camd=0;
const brudno=()=>{brud=true;tyho=0};
const put=(q,i,m,a,b,e,f)=>{const s=e/m[6];q.drawImage(m.sk||i,m[0],m[1],m[2],m[3],a-m[4]*s,b-m[5]*s,m[2]*s,m[3]*s)};
const mput=(q,n,a,b,e,id)=>{const m=id?K.u(n,G.MATLAS,I.mapa,id):K.a(n,G.MATLAS,I.mapa);if(m&&I.mapa)put(q,I.mapa,m,a,b,e)};
const dput=(q,n,a,b,e)=>{const m=G.DATLAS[n.slice(2)];if(m&&I.dyva)put(q,I.dyva,m,a,b,e)};
const syl=new Map();function sylu(q,n,a,b,e){const m=G.DATLAS[n.slice(2)];if(!m||!I.dyva)return;const tn=ZE.m.mis==='zyma'?'#8aa0cf':'#fffdf2';let o=syl.get(n+tn);if(!o){o=mk(m[2],m[3]);const z=o.getContext('2d');z.drawImage(I.dyva,m[0],m[1],m[2],m[3],0,0,m[2],m[3]);const c=mk(m[2],m[3]);c.getContext('2d').drawImage(o,0,0);z.globalCompositeOperation='destination-in';for(let i=0;i<5;i++)z.drawImage(c,0,0);z.globalCompositeOperation='source-in';z.fillStyle=tn;z.fillRect(0,0,m[2],m[3]);syl.set(n+tn,o)}
 q.save();const s=e/m[6];q.beginPath();q.ellipse(a,b,e*1.05,e*.52,0,0,TAU);q.fillStyle='rgba(255,255,255,.18)';q.fill();q.setLineDash([S*5,S*5]);q.lineWidth=2*S;q.strokeStyle=tn;q.stroke();q.globalAlpha=.62;q.drawImage(o,a-m[4]*s,b-m[5]*s,m[2]*s,m[3]*s);q.restore()}
// річ на окремому полотні: далі копіюємо один до одного
const rich=(n,w,h,ax,ay,f)=>{const c=mk(w*d,h*d),q=c.getContext('2d');q.scale(d,d);q.imageSmoothingQuality='high';q.translate(ax,ay);f(q);return sp[n]={c,ax,ay,w,h}};
const men=(n,e,o={})=>{const m=G.MENATL[n],i=I.meniu;if(!m||!i)return;const s=e*S/m[6],w=m[2]*s,h=m[3]*s,src=o.f?o.f(m,i):0;return rich(o.id||n,w+2,h+2,m[4]*s+1,m[5]*s+1,q=>src?q.drawImage(src,-m[4]*s,-m[5]*s,w,h):q.drawImage(i,m[0],m[1],m[2],m[3],-m[4]*s,-m[5]*s,w,h))};
const doroha=(q,P,w)=>{for(const[g,c]of[[w+5*S,zk()[0]],[w,zk()[1]]]){q.beginPath();q.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length-1;i++)q.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);const e=P[P.length-1];q.lineTo(e[0],e[1]);q.lineWidth=g;q.lineCap=q.lineJoin='round';q.strokeStyle=c;q.stroke()}};
const plama=(q,a,b,r)=>{const g=q.createRadialGradient(0,0,r*.55,0,0,r);g.addColorStop(0,'rgba('+zk()[2]+',.95)');g.addColorStop(1,'rgba('+zk()[2]+',0)');q.save();q.translate(a,b);q.scale(1,.62);q.fillStyle=g;q.beginPath();q.arc(0,0,r,0,TAU);q.fill();q.restore()};
const vsi=()=>DY?DY.ALL.filter(o=>DY.has(o)):[],cilZ=()=>{try{return DY&&DY.goal()}catch(e){return null}},lyshylos=()=>{try{const g=cilZ();return g?Math.max(1,DY.way().length||DY.total(g)):0}catch(e){return 4}};
const dyvN=()=>{try{return DY?DY.lv():0}catch(e){return 0}};
const sonia=()=>dyvN()>0||!!(DY&&DY.CIL&&D.S.took&&D.S.took.includes(DY.CIL[0][0]));
const pravda=()=>[W,H,d,D.S.n,D.S.p>0?stage():0,(D.S.took||[]).length,K.v,ZE.m.id,ZA.m.id,G.Nik.v,druzi.map(o=>o.n+o.k).join(),Object.keys(D.S.own).join()].join('|');
function pekty(){brud=false;const st=stage(),e=R.he[st]*S,pw=[232,260,279,326,333,405][st]/[42,42,38,37,37,36][st]*e*.42,mx=X(R.misto[0]),my=Y(R.misto[1],'m'),bx=X(R.brama[0]),by=Y(R.brama[1],'t');sp={};
 bg=mk((W+EW())*d,(H+EH())*d);const q=bg.getContext('2d',{alpha:false});q.scale(d,d);q.imageSmoothingQuality='high';q.fillStyle=zk()[3];q.fillRect(0,0,W+EW(),H+EH());get(ZE.m.g);const tl=I[ZE.m.g];if(tl){const s=165*S;for(let a=0;a<W+EW();a+=s)for(let b=0;b<H+EH();b+=s)q.drawImage(tl,a,b,s+.6,s+.6);if(ZE.m.ton){q.fillStyle=ZE.m.ton;q.fillRect(0,0,W+EW(),H+EH())}}
 // дорога: від брами крізь місто до «Грати»
 doroha(q,land?[[bx,by-2*S],[bx+16*S,by+30*S],[bx+4*S,by+60*S],[mx,my-20*S]]:[[bx,by-2*S],[bx+18*S,lerp(by,my,.24)],[bx+6*S,lerp(by,my,.42)],[mx,my-30*S]],14*S);doroha(q,[[mx,my+20*S],[mx+6*S,lerp(my,H,.5)],[mx,land?H+8:H-30*S+EH()]],20*S);
 for(const n of['ruky','kapel'])plama(q,X(R[n][0]),Y(R[n][1],'b')-4*S,62*S);plama(q,mx,my-6*S,pw*1.16);
 const g=q.createLinearGradient(0,0,W,H);g.addColorStop(0,'rgba(255,226,130,.30)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(20,60,70,.26)');q.fillStyle=g;q.fillRect(0,0,W+EW(),H+EH());
 // хто де стоїть
 const Z=[],zai=[],add=(b,f)=>Z.push([b,f]),mis=(a,b,r)=>zai.push([a,b,r]);
 mis(bx,by-20*S,92*S);mis(bx,by+30*S,60*S);mis(mx,my,pw+14*S);for(const n of['ruky','kubok','kapel']){mis(X(R[n][0]),Y(R[n][1],'b')-24*S,n==='kubok'?36*S:66*S);mis(X(R[n][0]),Y(R[n][1],'b')+30*S,n==='kubok'?44*S:66*S)};mis(land?120*S:112*S,36*S,90*S);mis(W-32*S,36*S,34*S);
 slots=R.druzi.map(p=>[X(p[0]),land?Y(p[1],'m'):lerp(by,my,(p[1]-186)/(416-186))]);const nd=Math.min(druzi.length,slots.length);
 const maju=vsi(),c=cilZ(),mist=(o)=>{const p=land&&o.k==='d_maiak'?[1.62,-.62,15]:MSC[o.k]||[o.x/4.4,o.y/4,18],kw=land?1.12:1;return[mx+p[0]*pw*kw+(land?Math.sign(p[0])*18*S*(Math.abs(p[0])>.95?1:0):0),my-6*S+p[1]*pw*.70,p[2]*S*(land?.95:1)]};
 for(const o of maju){const[a,b,z]=mist(o);mis(a,b-z*.6,z*2);add(b,()=>dput(q,o.k,a,b,z))}
 near=null;if(c&&!maju.includes(c.it)){const[a,b,z]=mist(c.it),z2=z*(st<2?1.25:1);mis(a,b,z*2);mis(a,b-z2t(z),z*2.4);add(b,()=>sylu(q,c.it.k,a,b,z2));near=[a,b,z2]}
 const ho=D.KD.filter(n=>D.S.own[n]);for(const n of ho){const p=HATY[n],a=mx+p[0]*pw,b=my-4*S+p[1]*pw*.70;mis(a,b,34*S);add(b,()=>mput(q,n,a,b,20*S))}
 // замки друзів, а порожнє місце кличе першого
 for(let i=0;i<Math.max(nd,1);i++)mis(slots[i][0],slots[i][1]-8*S,46*S);
 // дерева там, де вільно: та сама картина на той самий розмір
 let sd=17;const rnd=()=>(sd=sd*16807%2147483647,(sd-1)/2147483646),T=ZE.m.tr,der=(a,b,s)=>{zai.push([a,b,20*S]);const nm=T[rnd()*T.length|0];add(b,()=>{const m=nm[0]==='@'?ZE.dereva(nm.slice(1)):G.MATLAS[nm];if(m&&(m.sk||I.mapa))put(q,I.mapa,m,a,b,s)})},n=Math.round(cl(W*H/(S*S)/(land?14e3:15e3),14,60));for(let i=0,j=0;i<n*9&&j<n;i++){const a=rnd()*W,b=(.08+rnd()*.90)*H,s=(24+rnd()*5)*S,kr=Math.min(a,W-a)<54*S;if(!kr&&rnd()<.75||zai.some(z=>Math.hypot(z[0]-a,(z[1]-b)*1.25)<z[2]+16*S)||b>H-92*S&&Math.abs(a-W/2)<(land?190:210)*S)continue;j++;der(a,b,s)}
 if(shyr)for(let i=0;i<60;i++){const a=land?W+rnd()*EW():rnd()*W,b=land?(.08+rnd()*.9)*H:H-20*S+rnd()*(EH()+20*S);if(!land&&Math.abs(a-mx)<44*S||zai.some(z=>Math.hypot(z[0]-a,(z[1]-b)*1.25)<z[2]+16*S))continue;der(a,b,(24+rnd()*5)*S)}
 // місто: велика картинка, а поки вона їде, попередня або та сама з мапи. Біля брами двоє своїх, тими ж шапками
 const v=vel(),vm=ZT[ZA.m.id]&&ZT[ZA.m.id].mz[st];get(v);if(I[v]&&vm&&mis0&&mis0.v!==v){delete I[mis0.v];want[mis0.v]=0}if(I[v]&&vm)mis0={v,vm,im:I[v]};const o=mis0;add(my+pw*.18,()=>{if(o){const s=K.id!=='zhovt'?K.odyn(o.vm,o.im,K.id,'z0'):o.im,z=Math.min((o.v===v?e:R.he[+o.v.slice(-1)]*S)/o.vm[6],(my-by-47*S)/o.vm[5]);q.drawImage(s,mx-o.vm[4]*z,my-o.vm[5]*z,o.vm[2]*z,o.vm[3]*z)}else mput(q,'m'+st,mx,my,e)});
 const c0=obraz('cholovik',K.id,ZA.m.id);if(c0)for(const g of[-1,1]){const a=mx+g*[43,42,38,37,36,34][st]*S*(land?.8:1),b=my+[64,61,54,56,57,62][st]*S*(land?.84:1);add(b,()=>{const m=c0.m,z=[17,16,13,13,13,13][st]*S*(land?.85:1)/m[6];q.save();if(g<0){q.translate(a,0);q.scale(-1,1);q.translate(-a,0)}q.drawImage(c0.c||c0.i,c0.c?0:m[0],c0.c?0:m[1],m[2],m[3],a-m[4]*z,b-m[5]*z,m[2]*z,m[3]*z);q.restore()})}
 Z.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]());
 men(brama(),R.brama[2],{id:'brama'});
 // суперник за бочкою лишається рудим, твій у твоєму
 men('ruky',R.ruky[2],{f:K.id==='zhovt'?0:(m,i)=>K.odyn(m,i,K.id,'m00x',.46)});men('kubok',R.kubok[2]);men('kapel',R.kapel[2]);
 for(let i=0;i<nd;i++){const o=druzi[i],e=(land?14:13)*S,n=zam(o),m=G.MATLAS[n],z=e/m[6];if(I.mapa)rich('druh'+i,m[2]*z+2,m[3]*z+2,m[4]*z+1,m[5]*z+1,q=>mput(q,n,0,0,e,barva(o,i)))}}
const z2t=z=>z*2.4;
let mis0=null,shyr=false;const EW=()=>shyr&&land?W*.22+2:0,EH=()=>shyr&&!land?Math.max(0,Y(R.misto[1],'m')-(H-352*u)*.60)+4:0,brama=()=>G.Onlain&&G.Onlain.ye?'brama1':'brama0';

// ---- слово наліпкою, як назва гри: без коробки ----
const NL=new Map();function nal(s,a,b,px,o={}){const f=px*S,kk=s+'|'+f.toFixed(1)+'|'+d+(o.w||900)+(o.c||'');let c=NL.get(kk);if(!c){if(NL.size>60)NL.clear();const z=mk(8,8).getContext('2d'),fn=(o.w||900)+' '+f+'px KorInter,Inter,system-ui,sans-serif';z.font=fn;const w=z.measureText(s).width+f*.9,h=f*2;const e=mk(w*d,h*d),q=e.getContext('2d');q.scale(d,d);q.font=fn;q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';q.lineWidth=f*.42;q.strokeStyle='rgba(30,28,60,.22)';q.strokeText(s,w/2,h/2+f*.13);q.strokeStyle=CR;q.strokeText(s,w/2,h/2);q.fillStyle=o.c||INK;q.fillText(s,w/2,h/2);c={e,w,h};NL.set(kk,c)}const mg=6*S;a=cl(a,c.w/2+mg-f*.3,W-c.w/2-mg+f*.3);x.drawImage(c.e,Math.round((a-c.w/2)*d)/d,Math.round((b-c.h/2)*d)/d,c.w,c.h);return c.w}
const strichka=(n,a,b,c,dr)=>{if(!G.Stol)return nal(n,a,b,dr?13.5:16);const z=dr?25*S:32*S;const v=Math.max(1,z*.42/16);x.save();x.translate(Math.round(cl(a,46*S,W-46*S)),Math.round(b-9*S));x.scale(v,v);x.beginPath();G.Stol.stricka(x,0,0,z/v,{nik:n,c:c.c,t:c.t,druh:dr},d*v);x.restore()};
let lg=null;function nazva(a,b,f){const kk=f+'|'+d+K.v;if(!lg||lg.k!==kk){const w=f*4.7,h=f*1.9,c=mk(w*d,h*d),e=mk(w*d,h*d),s='Кордон',P=(q)=>{q.scale(d,d);q.font='900 '+f+'px KorInter,Inter,system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineJoin='round'};let q=c.getContext('2d');P(q);const cy=h*.5;q.fillStyle=K.m.c;q.fillText(s,w/2,cy);q.globalCompositeOperation='source-atop';const Yy=a=>cy-f*.02+Math.sin(a/f*2.6)*f*.075,L=()=>{q.beginPath();for(let a=0;a<=w;a+=f*.08)q.lineTo(a,Yy(a))};q.beginPath();q.moveTo(0,0);for(let a=0;a<=w;a+=f*.08)q.lineTo(a,Yy(a));q.lineTo(w,0);q.fillStyle='#e0432f';q.fill();for(const[l,z]of[[.15,INK],[.09,K.m.c]]){L();q.lineWidth=f*l;q.strokeStyle=z;q.stroke()}q.setLineDash([f*.15,f*.15]);q.strokeStyle='#e0432f';q.stroke();
  q=e.getContext('2d');P(q);q.save();q.translate(w/2,cy);q.rotate(-.025);q.strokeStyle='rgba(30,28,60,.25)';q.lineWidth=f*.2;q.strokeText(s,f*.03,f*.12);q.strokeStyle=CR;q.strokeText(s,0,0);q.drawImage(c,-w/2,-cy,w,h);q.restore();lg={k:kk,e,w,h}}x.drawImage(lg.e,a-lg.w/2,b-lg.h/2,lg.w,lg.h)}
function zamok(a,b,z){x.save();x.translate(a,b);x.scale(z,z);x.lineWidth=3.4;x.strokeStyle=INK;x.beginPath();x.arc(0,-6,5.5,Math.PI,0);x.lineTo(5.5,0);x.moveTo(-5.5,-6);x.lineTo(-5.5,0);x.stroke();x.beginPath();k.rr(x,-9,-2,18,15,4);x.fillStyle='#ffcb30';x.fill();x.lineWidth=2;x.stroke();x.fillStyle=INK;x.beginPath();x.arc(0,4.5,2.4,0,TAU);x.fill();x.restore()}
function pil(s,a,b,z){x.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';const w=x.measureText(s).width+z*2.4,h=z*1.7;x.beginPath();k.rr(x,a-w/2,b-h/2,w,h,h/2);x.fillStyle=INK;x.fill();x.lineWidth=2.2*S;x.strokeStyle=K.m.n;x.stroke();const im=k.img(),m=K.a('m00l0',G.ATLAS,im);if(m&&im){const q=z*1.85/m[3];x.drawImage(m.sk||im,m[0],m[1],m[2],m[3],a-w/2+2*S,b-z*1.15,m[2]*q,m[3]*q)}x.fillStyle='#fff';x.textAlign='left';x.textBaseline='middle';x.fillText(s,a-w/2+z*1.75,b+S)}
// річ у кадрі: натиснута присідає, нова вистрибує
function stav(n,a,b,id){const s=sp[n];if(!s)return;const q=cl(k.K(id||n),0,1.2),p=pop[n]===undefined?1:pop[n],e=(1-q*.07)*(p<1?1-Math.pow(1-p,3)*Math.cos(p*7):1);const ro=n==='ruky'&&!k.calm()?Math.sin(t*2.3)*.022*(1+.6*Math.sin(t*.9)):0;if(Math.abs(e-1)<.002&&!ro)x.drawImage(s.c,Math.round((a-s.ax)*d)/d,Math.round((b-s.ay)*d)/d,s.c.width/d,s.c.height/d);else{x.save();x.translate(a,b);x.scale(e,e);if(ro)x.rotate(ro);x.drawImage(s.c,-s.ax,-s.ay,s.c.width/d,s.c.height/d);x.restore()}}

// ---- кадр меню ----
function mira(){x=k.x();W=k.W();H=k.H();u=k.u();d=G.Vyd.V.d;const l=W>H;land=l;R=l?RL:RS;S=l?Math.min(W/880,(H-k.sa.t*.5-k.sa.b*.5)/492,2.1):cl(Math.min(W/404,(H-k.sa.t*.5-k.sa.b*.6)/676),.6,1.9);ex=H-k.sa.b*.8-k.sa.t*.35-(l?500:730)*S}
const live=()=>k.live();let pish=0;
function menu(dt){G.Mapa.ready&&G.Mapa.ready();if(!K0){K0=1;while(H0.perevir());}mira();t+=dt;const go=live(),s=ME.sheet,vyb=s&&s.k==='shafa',q=pravda();if(vyb&&!shyr)brud=true;if(q!==key||brud||!bg){key=q;shyr=!!vyb||cam>0;pekty()}
 cam+=((vyb?1:0)-cam)*(k.calm()?1:Math.min(1,dt*11));if(cam<.002)cam=0;if(cam>.998)cam=1;
 const mx=X(R.misto[0]),my=Y(R.misto[1],'m'),dy=land?0:-Math.max(0,my-(H-pan.h)*.60)*cam,dx=land?-W*.22*cam:0;x.save();x.translate(dx,dy);if(cam){x.fillStyle=zk()[4];x.fillRect(-dx,-dy,W,H)}x.drawImage(bg,0,0,bg.width/d,bg.height/d);
 for(const n in pop)if((pop[n]+=dt*3)>=1)delete pop[n];
 const bx=X(R.brama[0]),by=Y(R.brama[1],'t'),tap=!s;stav('brama',bx,by);
 const nd=Math.min(druzi.length,slots.length);for(let i=0;i<nd;i++){const[a,b]=slots[i];stav('druh'+i,a,b)}
 if(!nd){const[a,b]=slots[0];x.save();x.beginPath();x.ellipse(a,b-4*S,30*S,15*S,0,0,TAU);x.fillStyle='rgba(255,255,255,.16)';x.fill();x.setLineDash([5*S,5*S]);x.lineWidth=2*S;x.strokeStyle='rgba(255,255,255,.85)';x.stroke();x.restore()}
 if(cam<.5){x.globalAlpha=1-cam*2;for(const n of['ruky','kubok','kapel'])stav(n,X(R[n][0]),Y(R[n][1],'b'));x.globalAlpha=1}if(!(G.Onlain&&G.Onlain.ye))zamok(bx,by-22*S,1.2*S);
 if(!vyb||cam<.5){const A=1-cam*2;if(A<1)x.globalAlpha=Math.max(0,A);
  nazva(land?116*S+k.sa.l:112*S,k.sa.t+36*S,40*S);
  // брама: чесно, що її відчинить
  const g=cilZ(),on=G.Onlain&&G.Onlain.ye;if(land){const a=bx+145*S,q=on?['','']:sonia()?['брама ще','будується']:['відчинить соняшник,','ще '+skilky(lyshylos(),'замок','замки','замків')];nal('Онлайн',a,by-(on?22:40)*S,17);q.forEach((e,i)=>e&&nal(e,a,by+(i*16-20)*S,12.5,{w:700}))}else{nal('Онлайн',bx,by+21*S,17);if(!on)nal(sonia()?'брама ще будується':'відчинить соняшник, ще '+skilky(lyshylos(),'замок','замки','замків'),bx,by+40*S,12.5,{w:700})}
  for(let i=0;i<nd;i++){const[a,b]=slots[i];strichka(druzi[i].n,a,b+20*S,K.BY[barva(druzi[i],i)],1)}if(!nd)nal('Тут стане друг',slots[0][0],slots[0][1]+20*S,12,{w:700});
  nal('Поклич друга',X(R.ruky[0]),Y(R.ruky[1],'b')+27*S,16);nal('Ачівки',X(R.kubok[0]),Y(R.kubok[1],'b')+(land?22:18)*S,14.5);nal('Гардероб',X(R.kapel[0]),Y(R.kapel[1],'b')+27*S,16);
  if(H0.nove()){const a=X(R.kapel[0])+34*S,b=Y(R.kapel[1],'b')-72*S;nal('новий!',a,b,13,{c:'#b3202a'})}
  {const y=my+[81,79,77,78,79,83][stage()]*S*(land?.86:1)-(land||!(D.S.n>0)?0:cl(my+([81,79,77,78,79,83][stage()]+45)*S-(Y(R.kubok[1],'b')-43*S),0,26*S));strichka(G.Nik.v,mx,y,K.m,0);if(D.S.n>0)pil(nf(D.me()),mx,y+(land?34:32)*S,13*S)}x.globalAlpha=1}
 x.restore();
 if(s)return true;
 // де можна натиснути: сама річ разом із підписом
 const hr=(id,a,b,w,h,f)=>k.hit(id,a-w/2,b,w,h,f),aa=(id,n,z,w,h,f)=>hr(id,X(R[n][0]),Y(R[n][1],z)-h,w,h+36*S,f);
 hr('kolir2',mx,my-86*S,190*S,150*S,()=>open('shafa'));hr('brama',bx,by-86*S,200*S,132*S,()=>on2('brama'));for(let i=0;i<Math.max(1,nd);i++)hr('druh'+i,slots[i][0],slots[i][1]-52*S,96*S,82*S,nd?()=>{obr=druzi[i];open('druh')}:poklyc);
 aa('ruky','ruky','b',128*S,84*S,poklyc);aa('kubok','kubok','b',72*S,56*S,()=>open('achivky'));aa('kapel','kapel','b',116*S,96*S,()=>open('shafa'));
 const gz=40*S;k.btn('set',W-k.sa.r-12*S-gz/2,k.sa.t+16*S+gz/2,gz,gz,{icon:'gear',kind:'ghost',round:1,f:()=>open('set')});
 const nx=D.get(D.next()),h=64*S,y=H-Math.max(14*S+4,k.sa.b+8)-h/2,f=land?330*S:Math.min(W-28*S,470*S),sub=go?'Бій чекає':!D.S.n?'Перший сусід: '+nx.n:'Далі '+nx.n,gp=10*S,p={kind:'gold',icon:'play',label:'Грати',big:25*S/u,sub,f:()=>k.play()};
 if(go){k.btn('again',W/2+f/2-h*.5,y,h,h,{icon:'again',f:()=>k.play(true)});k.btn('play',W/2-(h+gp)/2,y,f-h-gp,h,p)}else k.btn('play',W/2,y,f,h,p);
 return true}
const open=n=>{tyho=0;if(n==='shafa'){vidchyn(H0.nove());H0.nove(0)}k.open(n)},on2=()=>G.Onlain&&G.Onlain.ye?G.Onlain.vidkryty():open('brama');
// поки онлайну нема, друга кличе посилання. Новий екран стане сюди: G.Onlain.poklyc
const poklyc=()=>{const f=()=>{if(G.Onlain&&G.Onlain.poklyc)return G.Onlain.poklyc();if(G.Dvoe)G.Dvoe.vidkryty()};if(G.Nik.svij)f();else nik(f)};
let obr=null;const pan={h:0};

// ---- аркуші ----
function arkush(s,w,h,name,o={}){const e=1-Math.pow(1-s.v,3),b=land?(o.bik?H-10:Math.min(H-10,(H+h)/2)):H-Math.max(10,k.sa.b+6),y=b-h+(1-e)*50*u,cx=o.bik&&land?W-w/2-14*u-k.sa.r:W/2;if(!o.vydno){x.fillStyle='rgba(30,28,50,'+(.5*e).toFixed(2)+')';x.fillRect(0,0,W,H)}k.clear();k.hit('veil',0,0,W,H,k.back,{exact:1,quiet:1});x.globalAlpha=cl(e*1.5,0,1);k.box('rgba(10,6,24,.35)',cx-w/2,y+5,w,h,24*u);k.box('#e2cfa4',cx-w/2,y,w,h,24*u);k.box(CR,cx-w/2+2.5,y+2.5,w-5,h-5,22*u);k.hit('pan',cx-w/2,y,w,h,null,{exact:1,quiet:1});if(name)k.text(name,cx,y+27*u,20,{w:900,c:GOLD});return{cx,y,l:cx-w/2,w,h,e}}
const kin=()=>{x.globalAlpha=1};
// чоловік, шапка чи замочок з мініатюри вигляду v у кольорі id: {m опис, i картинка, c перефарбоване}
const BR=new Map();function obraz(n,id,v){const f='p_'+v,A=ZT[v],m=A&&A.p[n];if(!m)return null;get(f);const i=I[f];if(!i)return null;if(id==='zhovt')return{m,i};const kk=n+id+v;let c=BR.get(kk);if(!c){if(BR.size>40)BR.clear();c=K.odyn(m,i,id,n==='zamok'?'z0':(n==='bryl'?'hat0':'m00x')+(v==='zvych'?'':'~'));BR.set(kk,c)}return{m,i,c}}
const mal=(o,a,b,z)=>{if(!o)return;const m=o.m,s=z/m[3];x.drawImage(o.c||o.i,o.c?0:m[0],o.c?0:m[1],m[2],m[3],a-m[4]*s,b-m[5]*s,m[2]*s,m[3]*s)},rich1=(n,a,b,z)=>{const m=G.MENATL[n];if(m&&I.meniu)mal({m,i:I.meniu},a,b,z)};
const badge=(a,b,r,v)=>{x.fillStyle=v==='ok'?'#3f9a4d':CR;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.lineWidth=2*u;x.strokeStyle=v==='ok'?CR:'#d9c39a';x.stroke();if(v==='ok')k.icon('check',a,b,r*.62,'#fff');else zamok(a,b+r*.02,r*.062)};
// ---- гардероб: чотири полиці в одному місці. Що приміряєш, одразу стоїть на твоєму місті вгорі ----
const TAB=[['kolir','Колір'],['zemlia','Земля'],['zamok','Замок'],['nabir','Набори']];let tab='kolir',na={},nabs='',zmin=0;
const vidchyn=t=>{for(const q in H0.L)na[q]=H0.vybrane(q);nabs='';zmin=0;if(t){const[q,id]=t.split(':');tab=q;pokl(q,id,1)}else tab='kolir'};
// надіти: своє одразу лишається, чуже лише приміряне
const pokl=(q,id,lyshe)=>{zmin=1;if(q==='nabir'){const n=H0.NAB.find(o=>o.id===id);nabs=id;for(const p in H0.L)na[p]=n[p]||H0.vybrane(p)}else{na[q]=id;nabs=''}H0.prymir(q,id,brudno);if(!lyshe&&H0.maju(q,id)){if(q==='nabir')for(const p in H0.L)H0.vybraty(p,na[p]);else H0.vybraty(q,id);pop.ruky=0}brudno()};
const hotovo=()=>{for(const q in H0.L)H0.vybraty(q,na[q]);k.back()},shche=()=>TAB.slice(0,3).map(([q])=>[q,H0.BY[q][na[q]]]).find(([q,o])=>o&&o.za==='kup'&&!H0.maju(q,o.id));
const teper=()=>tab==='nabir'?H0.NAB.find(o=>o.id===nabs)||null:H0.BY[tab][na[tab]];
// клаптик землі на полиці: плитка й кілька дерев, картинки ті самі, що в мапи
function klapt(ze,a,b,w,h,f){get(ze.g);if(ze.sh)get('zm_'+ze.id);const i=I[ze.g],zi=I['zm_'+ze.id];x.save();x.beginPath();k.rr(x,a,b,w,h,11*u);x.fillStyle=(ZK[ze.mis]||ZK[''])[3];x.fill();x.clip();if(i)x.drawImage(i,a,b,w*1.3,w*1.3);if(ze.ton){x.fillStyle=ze.ton;x.fillRect(a,b,w,h)}
 const T=(n,p,q,e)=>{const v=n[0]==='@',m=v?(G.ZEMATL[ze.id]||{})[n.slice(1)]:G.MATLAS[n],im=v?zi:I.mapa;if(m&&im){const s=e/m[6];x.drawImage(im,m[0],m[1],m[2],m[3],a+w*p-m[4]*s,b+h*q-m[5]*s,m[2]*s,m[3]*s)}};if(f)f(T);else{T(ze.tr[0],.30,.80,23*u);T(ze.tr[1],.66,.66,19*u);T(ze.tr[2],.78,.96,20*u)}x.restore()}
const zamT=(o,cx,b,e)=>{if(o)mal(o,cx+e*(o.m[4]-o.m[2]*.42)/o.m[3],b+e*(o.m[5]/o.m[3]-1),e)};
function shafa(s){const w=Math.min(land?430*u:W-14,(land?430:440)*u),ch=64*u,h=98*u+44*u+ch*2+14*u+52*u+16*u;pan.h=h;const a=arkush(s,w,h,'',{vydno:1,bik:1}),p=teper(),ma=p?H0.maju(tab,p.id):true,um=p&&H0.UMOVY[p.za];
 // великий чоловік приміряє все одразу
 x.save();x.beginPath();x.rect(a.l,a.y-60*u,w,h+60*u);x.clip();mal(obraz('cholovik',K.id,ZA.m.id),a.l+60*u,a.y+88*u,(ZA.m.id==='zvych'?118:136)*u);x.restore();
 const tx=a.l+126*u,tw=a.l+w-tx-14*u,ND={kolir:'Уся твоя земля в цьому кольорі',zemlia:'Твоя земля в бою й на мапі',zamok:'Замок і люди, у твоєму кольорі',nabir:'Усе в один тон, дешевше разом'};k.text(p?p.nm:'Набори',tx,a.y+32*u,22,{al:'left',w:900,max:tw});
 if(um&&!ma){k.text(um.yak,tx,a.y+56*u,14.5,{al:'left',c:DIM,max:tw});const[v,m]=um.v();if(p.za==='dyva')DY.CIL.forEach((q,i)=>{const o=DY.BY[q[0]];DY.icon(x,o.k,tx+14*u+i*32*u,a.y+79*u,26*u,DY.has(o)?0:'#dccfb4')});else{const l=Math.min(tw-60*u,150*u);k.box('#eadcb8',tx,a.y+72*u,l,12*u,6*u);if(v)k.box('#ffcb30',tx,a.y+72*u,Math.max(12*u,l*v/m),12*u,6*u);k.text(v+' / '+m,tx+l+8*u,a.y+78*u,14,{al:'left',w:900})}}
 else k.text(p&&ma&&p.za!==''?(um?'За «'+um.nm+'»':'Твій назавжди'):ND[tab],tx,a.y+57*u,14.5,{al:'left',c:DIM,max:tw});
 // полиці
 const ty=a.y+98*u,t1=(w-24*u)/4;k.box('#eadcb8',a.l+12*u,ty,w-24*u,36*u,13*u);TAB.forEach(([q,n],i)=>{const on=q===tab,l=a.l+12*u+t1*i;if(on)k.box(CR,l+3*u,ty+3*u,t1-6*u,30*u,11*u);k.text(n,l+t1/2,ty+19*u,14.5,{w:900,c:on?INK:DIM,max:t1-10*u});k.hit('t'+q,l,ty-4*u,t1,44*u,()=>{tab=q;tyho=0;call('btn')})});
 const L=tab==='nabir'?H0.NAB:H0.L[tab],cw=(w-24*u)/4,y0=ty+44*u;L.forEach((q,i)=>{const X0=a.l+12*u+cw*(i%4),Y0=y0+ch*(i/4|0),on=p&&q.id===p.id,cx=X0+cw/2,z=1-cl(k.K('k'+q.id),0,1)*.06,l=X0+4*u,t=Y0+3*u,bw=cw-8*u,bh=ch-6*u;if(on)k.box('#ffb400',l-2.5*u,t-2.5*u,bw+5*u,bh+5*u,15*u);k.box(on?'#fbe3a0':'#f3e6c8',l,t,bw,bh,12.5*u);x.save();x.translate(cx,t+bh/2);x.scale(z,z);x.translate(-cx,-t-bh/2);
  if(tab==='kolir'){const o=obraz('bryl',q.id,ZA.m.id);if(o){const e=Math.min(46*u,o.m[3]/o.m[2]*62*u);mal(o,cx,t+bh/2+e*(o.m[5]/o.m[3]-.5),e)}}
  else if(tab==='zemlia')klapt(q,l+2*u,t+2*u,bw-4*u,bh-4*u);
  else if(tab==='zamok')zamT(obraz('zamok',K.id,q.id),cx,t+bh-2*u,54*u);
  else{const ze=H0.BY.zemlia[q.zemlia||'lito'];klapt(ze,l+2*u,t+2*u,bw-4*u,bh-4*u,T=>{T(ze.tr[0],.12,.55,17*u);T(ze.tr[1],.90,.60,17*u);zamT(obraz('zamok',q.kolir||'zhovt',q.zamok||'zvych'),cx,t+bh-4*u,48*u)})}
  x.restore();if(tab!=='nabir'&&q.id===H0.vybrane(tab))badge(l+bw-10*u,t+10*u,8*u,'ok');else if(!H0.maju(tab,q.id))badge(l+bw-10*u,t+10*u,8*u,'');
  k.hit('k'+q.id,X0,Y0,cw,ch,()=>{ins('lu',62+i*2,.3);pokl(tab,q.id)})});
 const yb=a.y+h-15*u-26*u,ww=w-28*u,in_=ma&&shche();if(ma&&!in_)k.btn('fin',a.cx,yb,ww,50*u,{kind:'gold',icon:'check',label:'Готово',big:18,f:hotovo});
 else{const l=ww*.32,g=9*u;k.btn('ne',a.l+14*u+l/2,yb,l,50*u,{label:'Назад',f:k.back});k.btn('kup',a.l+w-14*u-(ww-l-g)/2,yb,ww-l-g,50*u,in_?{kind:'gold',label:'Купити «'+in_[1].nm+'»',big:17,f:()=>kupyty(in_[0],in_[1],1)}:um?{kind:'gold',icon:'map',label:'На мапу',big:17,f:()=>{zakr();ME.map()}}:{kind:'gold',label:tab==='nabir'?'Купити набір':'Купити',big:18,f:()=>kupyty(tab,p)})}
 kin()}
// гардероб закрито: чуже приміряне знімаємо, вибране вдягаємо в бій і на мапу, зайві картинки відпускаємо
function zakr(){if(!zmin)return;zmin=0;H0.vdiahty();for(const n in I)if(/^p_/.test(n)&&n!=='p_'+ZA.m.id||/^zm_/.test(n)||/^g_/.test(n)&&n!==ZE.m.g){delete I[n];want[n]=0}BR.clear();brudno()}
// заглушка оплати: гроші не беруться
function kupyty(q,o,tut){const D0=G.document;if(!D0||!D0.body||!D0.head)return;const e=D0.createElement('div'),id=o.id;e.className='rk';e.innerHTML='<div><h1>Тут буде оплата</h1><p></p><p>Це проба: гроші не беруться.</p><nav></nav></div>';e.querySelector('p').textContent=({kolir:'Колір',zemlia:'Земля',zamok:'Замок',nabir:'Набір'})[q]+' «'+o.nm+'»';const t0=Date.now(),b=(s,c,f)=>{const z=D0.createElement('button');z.textContent=s;if(c)z.className=c;z.onclick=()=>{if(Date.now()-t0<350)return;e.remove();tyho=0;f&&f()};e.querySelector('nav').appendChild(z)};b('Не купувати','t');b('Ніби купити','',()=>{H0.kup(q,id);tut?H0.vybraty(q,id):pokl(q,id);brudno();call('win')});D0.body.appendChild(e)}

// ---- нік: питаємо раз, коли вперше кличеш друга; далі міняється в налаштуваннях ----
function nik(f){const D0=G.document;if(!D0||!D0.body||!D0.head)return f&&f();if(!nik.css){nik.css=1;const c=D0.createElement('style');c.textContent='.nk{position:fixed;inset:0;z-index:18;background:rgba(30,28,50,.55);display:flex;justify-content:center;align-items:flex-start;padding:calc(env(safe-area-inset-top,0px) + 12vh) 14px 0;box-sizing:border-box;font:700 15px/1.3 KorInter,Inter,system-ui,sans-serif;color:#33233f;touch-action:manipulation}.nk>form{width:100%;max-width:380px;background:#fffaf0;border:2.5px solid #e2cfa4;border-radius:24px;padding:18px 16px 16px;box-sizing:border-box;text-align:center;margin:0}.nk h1{font-size:21px;font-weight:900;color:#b8720f;margin:0 0 4px}.nk p{margin:0 0 14px;color:#7d6a50}.nk input{width:100%;box-sizing:border-box;height:54px;border:2.5px solid #e2cfa4;border-radius:16px;background:#f3e6c8;font:900 20px KorInter,Inter,system-ui,sans-serif;color:#33233f;text-align:center;outline:0;padding:0 10px;-webkit-user-select:text;user-select:text}.nk input:focus{border-color:#ffcb30}.nk nav{display:flex;gap:10px;margin-top:14px}.nk button{flex:1;height:52px;border:0;border-radius:17px;font:900 17px KorInter,Inter,system-ui,sans-serif;color:#33233f;background:#ffcb30;box-shadow:0 4px 0 #d98e17}.nk button.t{background:#fff4dc;box-shadow:0 4px 0 #d9c39a}';D0.head.appendChild(c)}
 const o=D0.createElement('div'),t0=Date.now();o.className='nk';o.innerHTML='<form><h1>Як тебе підписати?</h1><p>Так зватимуть твоє місто. Друзі бачитимуть цей нік.</p><input autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Твій нік"><nav><button type="button" class="t">Інший</button><button type="submit">Готово</button></nav></form>';const i=o.querySelector('input'),geth=()=>{o.remove();brudno()};i.maxLength=G.Nik.MAX;i.value=G.Nik.v;for(const e of['pointerdown','pointerup','keydown'])o.addEventListener(e,e=>e.stopPropagation());i.onfocus=()=>{try{i.select()}catch(e){}};o.querySelector('.t').onclick=()=>{i.value=G.Nik.vyhadaty();call('btn')};o.onclick=e=>{if(e.target===o&&Date.now()-t0>350)geth()};o.querySelector('form').onsubmit=e=>{e.preventDefault();if(Date.now()-t0<250)return;const v=G.Nik.chyst(i.value);v?G.Nik.stav(v):G.Nik.prystav();i.blur();geth();call('btn');f&&f()};D0.body.appendChild(o)}

// ---- ачівки: речі на полицях. Чого ще нема, стоїть блідим ----
const hr=()=>G.Hra&&G.Hra.D||{};
const ACH=[
 {n:'Перемога',m:'kubok',c:()=>[Math.max(hr().w|0,(D.S.took||[]).length),1]},
 {n:'Ножиці',s:'10 розрізів',a:'nozh',c:()=>[hr().k|0,10]},
 {n:'Розрізище',s:'60 людей за раз',a:'nozh2',c:()=>[hr().mr|0,60]},
 {n:'Соняшник',s:'перше диво',d:'d_w1',c:()=>[sonia()?1:0,1]},
 {n:'Колекція',s:'Вишневий сад',d:'d_vedm',c:()=>{const L=DY?DY.ALL.filter(o=>!o.cil):[];return[L.filter(o=>DY.has(o)).length,L.length||12]}},
 {n:'Сотня замків',a:'v3s',c:()=>[(D.S.took||[]).length,100]},
 {n:'Велике місто',s:'2 600 людей',a:'m5',c:()=>[D.S.p,2600]},
 {n:'Бій із другом',m:'ruky',c:()=>[druzi.reduce((a,o)=>a+o.b,0),1]}];
function rich2(o,a,b,z,ye){// малюнок ачівки
 x.save();if(!ye){x.globalAlpha*=.30;try{x.filter='grayscale(1)'}catch(e){}}if(o.m){const m=G.MENATL[o.m];if(m){const s=Math.min(z/m[2]*1.25,z/m[3]);x.drawImage(I.meniu||k.img(),I.meniu?m[0]:0,I.meniu?m[1]:0,I.meniu?m[2]:1,I.meniu?m[3]:1,a-(o.m==='ruky'?125*s:70*s),b-m[3]*s,m[2]*s,m[3]*s)}}else if(o.d){if(DY)DY.icon(x,o.d,a,b-z*.5,z,0)}else if(/^nozh/.test(o.a)){nozh(a,b-z*(o.a==='nozh2'?.5:.44),z*(o.a==='nozh2'?.46:.36))}else{const m=G.MATLAS[o.a];if(m&&I.mapa){const q=K.a(o.a,G.MATLAS,I.mapa),s=Math.min(z*1.15/m[2],z/m[3]);x.drawImage(q.sk||I.mapa,q[0],q[1],q[2],q[3],a-m[4]*s,b-m[3]*s,m[2]*s,m[3]*s)}}x.restore()}
function nozh(a,b,r){x.save();x.translate(a,b);x.rotate(-.5);x.scale(r,r);x.lineCap=x.lineJoin='round';for(const s of[-1,1]){x.beginPath();x.moveTo(s*.42,.42);x.lineTo(-s*.42,-1);x.lineWidth=.42;x.strokeStyle=INK;x.stroke();x.lineWidth=.22;x.strokeStyle='#dfe6f2';x.stroke()}for(const s of[-1,1]){x.beginPath();x.arc(s*.52,.68,.27,0,TAU);x.lineWidth=.34;x.strokeStyle=INK;x.stroke();x.lineWidth=.17;x.strokeStyle='#e0432f';x.stroke()}x.fillStyle='#ffcb30';x.beginPath();x.arc(0,-.06,.1,0,TAU);x.fill();x.restore()}
function achivky(s){const w=Math.min(W-16,(land?660:430)*u),n=land?8:4,cw=(w-20*u)/(land?8:4)*(1),rw=land?1:2,ch=land?116*u:118*u,h=44*u+96*u+(land?1:2)*ch+10*u+54*u+14*u,a=arkush(s,w,h,'Ачівки');
 // найбажаніше згори: чотири дива дарують колір
 const y0=a.y+46*u,nd=dyvN(),je=H0.maju('kolir','nich');k.box('#26356f',a.l+12*u,y0,w-24*u,84*u,18*u);const o=obraz('cholovik','nich',ZA.m.id);x.save();x.beginPath();k.rr(x,a.l+12*u,y0-30*u,w-24*u,114*u,18*u);x.clip();mal(o,a.l+w-66*u,y0+80*u,100*u);x.restore();
 k.text(je?'«Місячна ніч» твоя':'Чотири дива',a.l+28*u,y0+21*u,17,{al:'left',w:900,c:'#fff',max:w-150*u});DY&&DY.CIL.forEach((q,i)=>{const e=DY.BY[q[0]];DY.icon(x,e.k,a.l+42*u+i*36*u,y0+54*u,30*u,DY.has(e)?0:'#8796dc')});if(!je)k.text(nd+' / 4',a.l+28*u+4*36*u+8*u,y0+55*u,15,{al:'left',w:900,c:'#c8d3ff'});k.hit('anich',a.l+12*u,y0,w-24*u,84*u,()=>{vidchyn('kolir:nich');k.open('shafa')});
 x.font='900 '+12.5*u+'px KorInter,Inter,system-ui,sans-serif';const fz=12.5*Math.min(1,(cw-8*u)/Math.max(...ACH.map(q=>x.measureText(q.n).width)));ACH.forEach((q,i)=>{const cx=a.l+10*u+cw*(i%n+.5),ty=y0+96*u+ch*(i/n|0),[v,m]=q.c(),ye=v>=m;rich2(q,cx,ty+56*u,50*u,ye);k.box('#e2cfa4',cx-cw/2+5*u,ty+58*u,cw-10*u,5*u,2.5*u);k.text(q.n,cx,ty+76*u,fz,{w:900});if(ye)k.text(q.s||'є',cx,ty+93*u,fz*.96,{c:'#3f7d3a',max:cw-6*u});else k.text(m===1?(q.s||'ще ні'):nf(v)+' / '+nf(m),cx,ty+93*u,fz*.96,{c:DIM,max:cw-6*u})});
 k.btn('fin',a.cx,a.y+h-14*u-26*u,w-28*u,50*u,{kind:'gold',icon:'check',label:'Готово',big:18,f:k.back});kin()}
// ---- брама в онлайн: зачинена, поки онлайну нема, і чесно каже, що далі ----
function bramaA(s){const so=sonia(),w=Math.min(W-16,400*u),h=(so?270:288)*u,a=arkush(s,w,h,'Онлайн');rich1('brama0',a.cx,a.y+128*u,92*u);
 k.text('Живі сусіди на одній мапі',a.cx,a.y+154*u,16,{w:900,max:w-30*u});if(so)k.text('Соняшник уже твій, лишилось добудувати браму',a.cx,a.y+176*u,14.5,{c:DIM,max:w-30*u});
 else{const n=lyshylos();if(DY)DY.icon(x,'d_w1',a.l+48*u,a.y+189*u,38*u,0);k.text('Спершу візьми соняшник на мапі.',a.l+72*u,a.y+180*u,14.5,{al:'left',c:DIM,max:w-86*u});k.text('До нього '+skilky(n,'замок','замки','замків'),a.l+72*u,a.y+199*u,14.5,{al:'left',w:900,max:w-86*u})}
 const yb=a.y+h-40*u,ww=w-28*u,l=ww*.32,g=9*u;k.btn('ne',a.l+14*u+l/2,yb,l,50*u,{label:'Назад',f:k.back});k.btn('fin',a.l+w-14*u-(ww-l-g)/2,yb,ww-l-g,50*u,so?{kind:'gold',icon:'druh',label:'Поклич друга',big:17,f:()=>{k.back();poklyc()}}:{kind:'gold',icon:D.S.n?'map':'play',label:D.S.n?'До соняшника':'Перший бій',big:18,f:()=>{k.back();k.play()}});kin()}
// ---- замок друга ----
function druhA(s){const o=obr||{n:'Друг',b:0,w:0,l:0},w=Math.min(W-16,400*u),h=300*u,a=arkush(s,w,h,o.n);const i=Math.max(0,druzi.indexOf(o)),n=zam(o),m=K.u(n,G.MATLAS,I.mapa,barva(o,i));if(m&&I.mapa){const z=Math.min(150*u/m[2],92*u/m[3]);x.drawImage(m.sk||I.mapa,m[0],m[1],m[2],m[3],a.cx-m[4]*z,a.y+136*u-m[3]*z,m[2]*z,m[3]*z)}
 k.text(o.b?'Ти '+o.w+' : '+o.l+' '+o.n:'Ще не бились',a.cx,a.y+154*u,16,{w:900,max:w-30*u});
 k.btn('mat',a.cx,a.y+197*u,w-28*u,52*u,{kind:'gold',icon:'druh',label:'Дружній матч',big:18,f:()=>{k.back();poklyc()}});x.globalAlpha*=.62;k.btn('zem',a.cx,a.y+256*u,w-28*u,50*u,{label:'Бій за землі',sub:G.Onlain&&G.Onlain.ye?'друг має погодитись':'коли відчиниться брама',f:()=>{}});kin()}
const AR={shafa,achivky,brama:bramaA,druh:druhA};
function sheet(dt,s){const f=AR[s.k];if(!f)return false;s.v=k.calm()?1:Math.min(1,s.v+dt*5);f(s);return true}
// ---- спокій: за пів секунди без пальця десять кадрів на секунду, за вісім секунд жодного ----
function skip(dt,act){if(brud||act||W!==k.W()||H!==k.H()||cam>0&&cam<1||Object.keys(pop).length||ME.sheet&&ME.sheet.v<1){tyho=0;acc=0;return false}tyho+=dt;acc+=dt;if(tyho<.5)return acc=0,false;if(k.calm()||tyho>9||ME.sheet)return true;if(acc<.095)return true;t+=acc-dt;acc=0;return false}
if(G.addEventListener&&G.document&&G.document.addEventListener){const w=()=>{tyho=0};G.addEventListener('pageshow',w);G.document.addEventListener('visibilitychange',w)}
G.Misto={nik,poklyc,menu,sheet,skip,brudno,druh,zakr,vidchyn,pokl,wake(){tyho=0},get druzi(){return druzi},set druzi(v){druzi=v;brudno()},open,set(i){Object.assign(I,i);brudno()},I,ACH,_:{sp,get slots(){return slots}},home(){brudno();if(H0.perevir())brudno()}};
// колір за дива: щойно стало чотири, кажемо просто на мапі
if(G.setInterval&&G.document&&G.document.body)setInterval(()=>{if(ME.at==='map'&&!G.Mapa.dbg.sc&&G.Mapa.say){const o=H0.perevir();if(o){G.Mapa.say('У гардеробі: '+o.nm);call('win')}}},700);
})(typeof globalThis!=='undefined'?globalThis:window);

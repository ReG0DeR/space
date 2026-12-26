// Перший екран гри, «Місто»: твоє місто таким, яким виросло, за ним замки друзів і брама в онлайн, унизу друзі, досягнення, гардероб й «Грати».
// Стоїть у index.html після dvoe.js (потребує kolir.js, meniu-atlas.js). У меню входить через G.Meniu.menu -> G.Misto.menu, аркуші через sheet. Опис: kolory/ZDACHA.md
// v3/pravky-kinets.py шукає в цьому файлі два старі рядки. Обидві його правки вже тут, у коді, а рядки лишені, щоб він не спинявся:
// *S*(land?.86:1)-(land||!(D.S.n>0)?0:cl(my+([81,79,77,78,79,83][stage()]+45)*S-(Y(R.kubok[1],'b')-43*S),0,26*S));strichka(G.Nik.v,mx,y,K.m,0);
// if(land){const a=bx+145*S,q=on?['','']:sonia()?['брама ще','будується']:['відчинить соняшник,','ще '+skilky(lyshylos(),'замок','замки','замків')];nal('Онлайн',a,by-(on?22:40)*S,17);q.forEach((e,i)=>e&&nal(e,a,by+(i*16-20)*S,12.5,{w:700}))}else{nal('Онлайн',bx,by+21*S,17);if(!on)nal(sonia()?'брама ще будується':'відчинить соняшник, ще '+skilky(lyshylos(),'замок','замки','замків'),bx,by+40*S,12.5,{w:700})}
(function(G){
'use strict';
const K=G.Kolir,H0=G.Harderob,ZE=G.Zemlia,ZA=G.Zamok,ZT=G.ZAMATL,D=G.MD,DY=G.Dyva,ME=G.Meniu,KS=G.Kasa;if(!K||!H0||!D||!ME||!ME.kit||!ME.kit.x)return;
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
const chyt=()=>{try{const q=JSON.parse(localStorage.getItem(DK)||'null');druzi=Array.isArray(q)?q.filter(o=>o&&typeof o.n==='string'&&o.n).slice(0,200).map(o=>({n:G.Nik.chuzhi(o.n),k:K.BY[o.k]?o.k:'',b:o.b|0,w:o.w|0,l:o.l|0,z:cl(o.z|0,0,4),i:/^[\w-]{1,40}$/.test(o.i||'')?o.i:''})):[]}catch(e){druzi=[]}};chyt();
// довкола міста стоять п'ятеро, з ким граєш найчастіше; решта в списку
const blyzki=()=>druzi.map((o,i)=>[o,i]).sort((a,b)=>b[0].b-a[0].b||a[1]-b[1]).slice(0,5).map(q=>q[0]);
const piset=()=>{try{localStorage.setItem(DK,JSON.stringify(druzi))}catch(e){}};
// друг зіграв: {n ім'я, kol його колір}, ty: 1 переміг я, 0 переміг він
function druh(v,ty){if(!v||typeof v.n!=='string')return;const n=G.Nik.chuzhi(v.n);let o=v.i&&druzi.find(o=>o.i===v.i)||druzi.find(o=>o.n===n);if(o)druzi.splice(druzi.indexOf(o),1);else o={n,k:'',b:0,w:0,l:0,z:0,i:''};if(v.i){o.i=v.i;o.n=n}if(K.BY[v.kol])o.k=v.kol;if(ty===1||ty===0){o.b++;ty?o.w++:o.l++}druzi.unshift(o);druzi.length=Math.min(200,druzi.length);piset();brudno()}
// нам невідомо, якого він кольору: беремо той, що не мій, щоб замки не злились
const zam=o=>'m'+(o.z||Math.min(3,o.b>>1));
const barva=o=>o.k||['biriuza','malva','buzok'][[...o.n].reduce((a,c)=>a+c.charCodeAt(0),0)%3];

// ---- розкладка. Числа для екрана 414 на 730 (стоячи) і 980 на 500 (лежачи), далі масштаб S ----
// zona: t від верху, m посередині, b від низу
const RS={brama:[207,186,33,'t'],ruky:[78,584,42,'b'],kubok:[207,598,23,'b'],kapel:[338,592,36,'b'],misto:[207,416,1,'m'],druzi:[[355,256],[59,256],[365,178],[49,178],[140,286]],
 he:[52,47,33,29.5,28,24]};
const RL={brama:[490,120,30,'t'],ruky:[150,402,42,'b'],kubok:[716,418,24,'b'],kapel:[826,404,37,'b'],misto:[490,268,1,'m'],druzi:[[232,150],[748,150],[140,232],[840,232],[330,96]],he:[41,37,27,24.5,23.5,21]};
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
 if(!shyr)for(const n of['ruky','kapel'])plama(q,X(R[n][0]),Y(R[n][1],'b')-4*S,62*S);plama(q,mx,my-6*S,pw*1.16);
 const g=q.createLinearGradient(0,0,W,H);g.addColorStop(0,'rgba(255,226,130,.30)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(20,60,70,.26)');q.fillStyle=g;q.fillRect(0,0,W+EW(),H+EH());
 // хто де стоїть
 const Z=[],zai=[],add=(b,f)=>Z.push([b,f]),mis=(a,b,r)=>zai.push([a,b,r]);
 mis(bx,by-20*S,92*S);mis(bx,by+30*S,60*S);mis(mx,my,pw+14*S);for(const n of['ruky','kubok','kapel']){mis(X(R[n][0]),Y(R[n][1],'b')-24*S,n==='kubok'?36*S:66*S);mis(X(R[n][0]),Y(R[n][1],'b')+30*S,n==='kubok'?44*S:66*S)};mis(land?120*S:112*S,36*S,90*S);mis(W-32*S,36*S,34*S);
 const maju=vsi(),c=cilZ(),mist=(o)=>{const p=land&&o.k==='d_maiak'?[1.62,-.62,15]:MSC[o.k]||[o.x/4.4,o.y/4,18],kw=land?1.12:1;return[mx+p[0]*pw*kw+(land?Math.sign(p[0])*18*S*(Math.abs(p[0])>.95?1:0):0),my-6*S+p[1]*pw*.70,p[2]*S*(land?.95:1)]};
 for(const o of maju){const[a,b,z]=mist(o);mis(a,b-z*.6,z*2);add(b,()=>dput(q,o.k,a,b,z))}
 near=null;if(c&&!maju.includes(c.it)){const[a,b,z]=mist(c.it),z2=z*(st<2?1.25:1);mis(a,b,z*2);mis(a,b-z2t(z),z*2.4);add(b,()=>sylu(q,c.it.k,a,b,z2));near=[a,b,z2]}
 const ho=D.KD.filter(n=>D.S.own[n]);for(const n of ho){const p=HATY[n],a=mx+p[0]*pw,b=my-4*S+p[1]*pw*.70;mis(a,b,34*S);add(b,()=>mput(q,n,a,b,20*S))}
 // замки друзів: стрічка вся на екрані й ні на що не лягає. Де місця нема, там нікого, решта є в списку
 slots=[];{const rd=(n,a,b,e)=>{const m=G.DATLAS[n.slice(2)];if(!m)return[a,b,0,0];const v=e/m[6];return[a-m[4]*v+m[2]*v*.08,b-m[5]*v+m[3]*v*.04,m[2]*v*.84,m[3]*v*.9]},lx=land?bx+145*S:bx,ly=land?by-46*S:by+10*S,Q=[[bx-86*S,by-78*S,172*S,80*S],[lx-70*S,ly,140*S,58*S],[mx-pw,my-pw*.62,pw*2,pw*1.2],[W-140*S,0,140*S,42*S],[0,0,215*S,62*S]];for(const o of maju){const[a,b,z]=mist(o);Q.push(rd(o.k,a,b,z))}if(near)Q.push(rd(c.it.k,near[0],near[1],near[2]));
  let L=blyzki();for(const p of R.druzi){const b=land?Y(p[1],'m'):lerp(by,my,(p[1]-186)/(416-186)),i=L.findIndex(o=>{const v=pivstr(o.n,25*S),a=cl(X(p[0]),v+3,W-v-3),A=[[a-v,b+11*S,v*2,Math.max(24*S,25)],[a-30*S,b-25*S,60*S,34*S]];if(A.some(q=>Q.some(z=>q[0]<z[0]+z[2]&&q[0]+q[2]>z[0]&&q[1]<z[1]+z[3]&&q[1]+q[3]>z[1])))return false;Q.push(...A);slots.push([a,b,o]);return true});if(i>=0)L=L.filter((o,j)=>j!==i)}}
 const nd=slots.length;for(const q of slots)mis(q[0],q[1]-8*S,46*S);
 // дерева там, де вільно: та сама картина на той самий розмір
 let sd=17;const rnd=()=>(sd=sd*16807%2147483647,(sd-1)/2147483646),T=ZE.m.tr,der=(a,b,s)=>{zai.push([a,b,20*S]);const nm=T[rnd()*T.length|0];add(b,()=>{const m=nm[0]==='@'?ZE.dereva(nm.slice(1)):G.MATLAS[nm];if(m&&(m.sk||I.mapa))put(q,I.mapa,m,a,b,s)})},n=Math.round(cl(W*H/(S*S)/(land?14e3:15e3),14,60));for(let i=0,j=0;i<n*9&&j<n;i++){const a=rnd()*W,b=(.08+rnd()*.90)*H,s=(24+rnd()*5)*S,kr=Math.min(a,W-a)<54*S;if(!kr&&rnd()<.75||zai.some(z=>Math.hypot(z[0]-a,(z[1]-b)*1.25)<z[2]+16*S)||b>H-92*S&&Math.abs(a-W/2)<(land?190:210)*S)continue;j++;der(a,b,s)}
 if(shyr)for(let i=0;i<60;i++){const a=land?W+rnd()*EW():rnd()*W,b=land?(.08+rnd()*.9)*H:H-20*S+rnd()*(EH()+20*S);if(!land&&Math.abs(a-mx)<44*S||zai.some(z=>Math.hypot(z[0]-a,(z[1]-b)*1.25)<z[2]+16*S))continue;der(a,b,(24+rnd()*5)*S)}
 // місто: велика картинка, а поки вона їде, попередня або та сама з мапи. Біля брами двоє своїх, тими ж шапками
 const v=vel(),vm=ZT[ZA.m.id]&&ZT[ZA.m.id].mz[st];get(v);if(I[v]&&vm&&mis0&&mis0.v!==v){delete I[mis0.v];want[mis0.v]=0}if(I[v]&&vm)mis0={v,vm,im:I[v]};const o=mis0;add(my+pw*.18,()=>{MS=null;const zn=r=>{const c=mk(r[2],r[3]);c.getContext('2d').drawImage(bg,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);return c},zam=(im,m,z,vz)=>{const r=[Math.floor((mx-m[4]*z-14*S)*d),Math.floor((my-m[5]*z-22*S)*d),Math.ceil((m[2]*z+28*S)*d),Math.ceil((m[3]*z+30*S)*d)];return{r,im,m,z,mx,my,vz,pid:zn(r),zn}};if(o){const s=K.id!=='zhovt'?K.odyn(o.vm,o.im,K.id,'z0'):o.im,z=Math.min((o.v===v?e:R.he[+o.v.slice(-1)]*S)/o.vm[6],(my-by-47*S)/o.vm[5]);if(!G.Hnu.off)MS=zam(s,o.vm,z,'m'+o.v.slice(-1));q.drawImage(s,mx-o.vm[4]*z,my-o.vm[5]*z,o.vm[2]*z,o.vm[3]*z);if(MS)MS.bez=MS.zn(MS.r)}else mput(q,'m'+st,mx,my,e)});
 const c0=obraz('cholovik',K.id,ZA.m.id);if(c0)for(const g of[-1,1]){const a=mx+g*[43,42,38,37,36,34][st]*S*(land?.8:1),b=my+[64,61,54,56,57,62][st]*S*(land?.84:1);add(b,()=>{const m=c0.m,z=[17,16,13,13,13,13][st]*S*(land?.85:1)/m[6];q.save();if(g<0){q.translate(a,0);q.scale(-1,1);q.translate(-a,0)}q.drawImage(c0.c||c0.i,c0.c?0:m[0],c0.c?0:m[1],m[2],m[3],a-m[4]*z,b-m[5]*z,m[2]*z,m[3]*z);q.restore()})}
 Z.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]());{const kk=K.id+ZA.m.id+st;if(mk0&&mk0!==kk&&MS)G.Hnu.grai('misto',1);if(MS||!mk0)mk0=kk}
 men(brama(),R.brama[2],{id:'brama'});
 // суперник за бочкою лишається рудим, твій у твоєму
 men('ruky',R.ruky[2],{f:K.id==='zhovt'?0:(m,i)=>K.odyn(m,i,K.id,'m00x',.46)});men('kubok',R.kubok[2]);men('kapel',R.kapel[2]);
 for(let i=0;i<nd;i++){const o=slots[i][2],e=(land?14:13)*S,n=zam(o),m=G.MATLAS[n],z=e/m[6];if(I.mapa)rich('druh'+i,m[2]*z+2,m[3]*z+2,m[4]*z+1,m[5]*z+1,q=>mput(q,n,0,0,e,barva(o)))}}
const z2t=z=>z*2.4;
let MS=null,mk0='';
function mistoRuh(dt){const s=MS;if(!s||!G.Hnu.je('misto'))return;const F=G.Hnu.kadr('misto',s.vz,s.im,s.m[6]?[s.im.width===s.m[2]&&s.im.height===s.m[3]?0:s.m[0],s.im.width===s.m[2]&&s.im.height===s.m[3]?0:s.m[1],...s.m.slice(2)]:s.m,ZA.m.id,K.id+'mz');if(!F)return;
 if(!s.nad){const w=s.r[2],h=s.r[3],a=s.bez.getContext('2d').getImageData(0,0,w,h),c=s.zn(s.r),q=c.getContext('2d'),b=q.getImageData(0,0,w,h),A=new Uint32Array(a.data.buffer),B=new Uint32Array(b.data.buffer);let n=0;for(let i=0;i<A.length;i++)if(A[i]===B[i])B[i]=0;else n++;q.putImageData(b,0,0);s.nad=c;s.bez.width=1;s.je=n}
 const z=s.z*s.m[6]/F.k,r=s.r;x.drawImage(s.pid,r[0]/d,r[1]/d,r[2]/d,r[3]/d);x.drawImage(F.c,s.mx-F.ax*z,s.my-F.ay*z,F.c.width*z,F.c.height*z);if(s.je)x.drawImage(s.nad,r[0]/d,r[1]/d,r[2]/d,r[3]/d)}
let mis0=null,shyr=false;const EW=()=>shyr&&land?W*.22+2:0,EH=()=>shyr&&!land?Math.max(0,Y(R.misto[1],'m')-(H-352*u)*.60)+4:0,brama=()=>G.Onlain&&G.Onlain.ye?'brama1':'brama0';

// ---- слово наліпкою, як назва гри: без коробки ----
const NL=new Map();function nal(s,a,b,px,o={}){const f=px*S,kk=s+'|'+f.toFixed(1)+'|'+d+(o.w||900)+(o.c||'');let c=NL.get(kk);if(!c){if(NL.size>60)NL.clear();const z=mk(8,8).getContext('2d'),fn=(o.w||900)+' '+f+'px KorInter,Inter,system-ui,sans-serif';z.font=fn;const w=z.measureText(s).width+f*.9,h=f*2;const e=mk(w*d,h*d),q=e.getContext('2d');q.scale(d,d);q.font=fn;q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';q.lineWidth=f*.42;q.strokeStyle='rgba(30,28,60,.22)';q.strokeText(s,w/2,h/2+f*.13);q.strokeStyle=CR;q.strokeText(s,w/2,h/2);q.fillStyle=o.c||INK;q.fillText(s,w/2,h/2);c={e,w,h};NL.set(kk,c)}const mg=6*S;a=cl(a,c.w/2+mg-f*.3,W-c.w/2-mg+f*.3);x.drawImage(c.e,Math.round((a-c.w/2)*d)/d,Math.round((b-c.h/2)*d)/d,c.w,c.h);return c.w}
// пів ширини стрічки з ніком n, як її малює stolytsia.js
const pivstr=(n,z)=>{const v=Math.max(1,z*.42/16),f=Math.round(cl(z/v*.42,11,16))*v;return(shyr_(G.Stol&&G.Stol.korotko?G.Stol.korotko(n):n,f)+f*4.55)/2+2*v};
const strichka=(n,a,b,c,dr)=>{if(!G.Stol)return nal(n,a,b,dr?13.5:16);const z=dr?25*S:32*S;const v=Math.max(1,z*.42/16);x.save();const pv=Math.max(46*S,pivstr(n,z)+2);x.translate(Math.round(cl(a,pv,W-pv)),Math.round(b-9*S));x.scale(v,v);x.beginPath();G.Stol.stricka(x,0,0,z/v,{nik:n,c:c.c,t:c.t,druh:dr},d*v);x.restore()};
let lg=null;function nazva(a,b,f){const kk=f+'|'+d+K.v;if(!lg||lg.k!==kk){const w=f*4.7,h=f*1.9,c=mk(w*d,h*d),e=mk(w*d,h*d),s='Кордон',P=(q)=>{q.scale(d,d);q.font='900 '+f+'px KorInter,Inter,system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineJoin='round'};let q=c.getContext('2d');P(q);const cy=h*.5;q.fillStyle=K.m.c;q.fillText(s,w/2,cy);q.globalCompositeOperation='source-atop';const Yy=a=>cy-f*.02+Math.sin(a/f*2.6)*f*.075,L=()=>{q.beginPath();for(let a=0;a<=w;a+=f*.08)q.lineTo(a,Yy(a))};q.beginPath();q.moveTo(0,0);for(let a=0;a<=w;a+=f*.08)q.lineTo(a,Yy(a));q.lineTo(w,0);q.fillStyle='#e0432f';q.fill();for(const[l,z]of[[.15,INK],[.09,K.m.c]]){L();q.lineWidth=f*l;q.strokeStyle=z;q.stroke()}q.setLineDash([f*.15,f*.15]);q.strokeStyle='#e0432f';q.stroke();
  q=e.getContext('2d');P(q);q.save();q.translate(w/2,cy);q.rotate(-.025);q.strokeStyle='rgba(30,28,60,.25)';q.lineWidth=f*.2;q.strokeText(s,f*.03,f*.12);q.strokeStyle=CR;q.strokeText(s,0,0);q.drawImage(c,-w/2,-cy,w,h);q.restore();lg={k:kk,e,w,h}}x.drawImage(lg.e,a-lg.w/2,b-lg.h/2,lg.w,lg.h)}
function zamok(a,b,z){x.save();x.translate(a,b);x.scale(z,z);x.lineWidth=3.4;x.strokeStyle=INK;x.beginPath();x.arc(0,-6,5.5,Math.PI,0);x.lineTo(5.5,0);x.moveTo(-5.5,-6);x.lineTo(-5.5,0);x.stroke();x.beginPath();k.rr(x,-9,-2,18,15,4);x.fillStyle='#ffcb30';x.fill();x.lineWidth=2;x.stroke();x.fillStyle=INK;x.beginPath();x.arc(0,4.5,2.4,0,TAU);x.fill();x.restore()}
function pil(s,a,b,z){x.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';const w=x.measureText(s).width+z*2.4,h=z*1.7;x.beginPath();k.rr(x,a-w/2,b-h/2,w,h,h/2);x.fillStyle=INK;x.fill();x.lineWidth=2.2*S;x.strokeStyle=K.m.n;x.stroke();const im=k.img(),m=K.a('m00l0',G.ATLAS,im);if(m&&im){const q=z*1.85/m[3];x.drawImage(m.sk||im,m[0],m[1],m[2],m[3],a-w/2+2*S,b-z*1.15,m[2]*q,m[3]*q)}x.fillStyle='#fff';x.textAlign='left';x.textBaseline='middle';x.fillText(s,a-w/2+z*1.75,b+S)}
// річ у кадрі: натиснута присідає, нова вистрибує
function stav(n,a,b,id){const s=sp[n];if(!s)return;const q=cl(k.K(id||n),0,1.2),p=pop[n]===undefined?1:pop[n],e=(1-q*.07)*(p<1?1-Math.pow(1-p,3)*Math.cos(p*7):1);const ro=n==='ruky'&&!k.calm()?Math.sin(t*2.3)*.022*(1+.6*Math.sin(t*.9)):0;if(Math.abs(e-1)<.002&&!ro)x.drawImage(s.c,Math.round((a-s.ax)*d)/d,Math.round((b-s.ay)*d)/d,s.c.width/d,s.c.height/d);else{x.save();x.translate(a,b);x.scale(e,e);if(ro)x.rotate(ro);x.drawImage(s.c,-s.ax,-s.ay,s.c.width/d,s.c.height/d);x.restore()}}

// ---- сонях: золотий соняшник, гроші гардероба. Малюнок раз на розмір ----
const SN=new Map();function soniakh(a,b,r){const w=Math.ceil(r*2.3*d);let c=SN.get(w);if(!c){if(SN.size>24)SN.clear();c=mk(w,w);const q=c.getContext('2d');q.translate(w/2,w/2);q.scale(w/2.3,w/2.3);const kolo=(e,f)=>{q.beginPath();q.arc(0,0,e,0,TAU);q.fillStyle=f;q.fill()};
  q.lineJoin='round';for(const[e,f,l]of[[1,'#a85f0a',.15],[1,'#ffb515',0],[.84,'#ffe04a',0]]){q.fillStyle=q.strokeStyle=f;for(let i=0;i<12;i++){q.save();q.rotate(i*TAU/12+(e<1?0:0));q.beginPath();q.moveTo(-.13,-.3);q.quadraticCurveTo(-.33*e,-.7*e,0,-e);q.quadraticCurveTo(.33*e,-.7*e,.13,-.3);q.closePath();q.fill();if(l){q.lineWidth=l;q.stroke()}q.restore()}}
  kolo(.47,'#a85f0a');const g=q.createRadialGradient(-.15,-.18,.05,0,0,.42);g.addColorStop(0,'#c67a2c');g.addColorStop(1,'#7a3f10');kolo(.4,g);q.fillStyle='rgba(255,226,150,.55)';for(let i=0;i<7;i++){const z=i*TAU/7;q.beginPath();q.arc(Math.cos(z)*.23,Math.sin(z)*.23,.05,0,TAU);q.fill()}q.beginPath();q.arc(0,0,.06,0,TAU);q.fill();SN.set(w,c)}x.drawImage(c,a-r*1.15,b-r*1.15,r*2.3,r*2.3)}
const shyr_=(t,z,w)=>{x.font=(w||900)+' '+z+'px KorInter,Inter,system-ui,sans-serif';return x.measureText(t).width},cyf=n=>(''+n).replace(/(\d)(?=(\d{3})+$)/g,'$1 ');
// «слово [сонях] число» посередині точки a,b. z розмір літер у пікселях
function cina(a,b,z,n,o={}){const c=cyf(n),t=o.t?o.t+'  ':'',g=z*.28,r=z*.62,w1=t?shyr_(t,z):0,w2=shyr_(c,z),w=w1+r*2+g+w2,l=o.al==='left'?a:a-w/2;x.textAlign='left';x.textBaseline='middle';x.fillStyle=o.c||INK;if(t)x.fillText(t,l,b+z*.05);x.fillText(c,l+w1+r*2+g,b+z*.05);soniakh(l+w1+r,b,r);return w}
// кнопка, на якій ціна
const kcin=(id,cx,cy,w,h,t,n,f)=>{k.btn(id,cx,cy,w,h,{kind:'gold',label:' ',big:18,f});const q=cl(k.K(id),0,1);x.save();x.translate(cx,cy+q*3.6*u);const m=shyr_(t+' '+cyf(n),18*u)+18*u*1.6,z=18*u*Math.min(1,(w-24*u)/m);cina(0,0,z,n,{t});x.restore()};
// лічильник угорі: скільки соняхів і плюс. Число добігає на очах
let vyd=-1,blym=0,dod=0;function lich(rx,y,e){const n=KS.n;if(vyd<0)vyd=n;const z=16*e,t=cyf(Math.round(vyd)),h=30*e,w=Math.max(84*e,shyr_(t,z)+74*e),l=rx-w,q=1+.1*Math.sin(Math.min(1,blym*2)*Math.PI);if(dod&&blym<1){const f=cl((1-blym)*3,0,1),yy=y+(30+10*(1-Math.min(1,blym*5)))*e,tt='+'+cyf(dod),pw=shyr_(tt,18*e)+24*e;x.save();x.globalAlpha*=f;x.beginPath();k.rr(x,rx-pw,yy-14*e,pw,28*e,14*e);x.fillStyle='#49a955';x.fill();x.lineWidth=2*e;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(tt,rx-pw/2,yy+e);x.restore()}else if(blym>=1)dod=0;x.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';x.save();x.beginPath();k.rr(x,l,y-h/2,w-6*e,h,h/2);x.fillStyle=INK;x.fill();soniakh(l+16*e,y,14*e*q);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='900 '+z+'px KorInter,Inter,system-ui,sans-serif';x.fillText(t,l+(30*e+w-34*e)/2,y+z*.05);
 const a=rx-15*e,p=1-.08*cl(k.K('plius'),0,1);x.translate(a,y);x.scale(p,p);x.beginPath();x.arc(0,1.5*e,15*e,0,TAU);x.fillStyle='#2c7a3a';x.fill();x.beginPath();x.arc(0,0,15*e,0,TAU);x.fillStyle='#49a955';x.fill();x.strokeStyle='#fff';x.lineCap='round';x.lineWidth=3.6*e;x.beginPath();x.moveTo(-6*e,0);x.lineTo(6*e,0);x.moveTo(0,-6*e);x.lineTo(0,6*e);x.stroke();x.restore();return[l,y-h/2-6*e,w+4*e,h+12*e]}
const plius=(rx,y,e)=>{const b=lich(rx,y,e);k.hit('plius',b[0],b[1],b[2],b[3],()=>kasaV(null))};
const bizhyt=dt=>{const n=KS.n;if(blym<1)blym+=dt*1.1;if(vyd<0||vyd===n)return;if(n>vyd&&blym<.1&&vyd===Math.round(vyd))dod=n-vyd;const m=Math.max(1,Math.abs(n-vyd)*dt*7);vyd=Math.abs(n-vyd)<=m||k.calm()?n:vyd+Math.sign(n-vyd)*m};

// ---- кадр меню ----
function mira(){x=k.x();W=k.W();H=k.H();u=k.u();d=G.Vyd.V.d;const l=W>H;land=l;R=l?RL:RS;S=l?Math.min(W/880,(H-k.sa.t*.5-k.sa.b*.5)/492,2.1):cl(Math.min(W/404,(H-k.sa.t*.5-k.sa.b*.6)/676),.6,1.9);ex=H-k.sa.b*.8-k.sa.t*.35-(l?500:730)*S}
const live=()=>k.live();let pish=0;
function menu(dt){G.Mapa.ready&&G.Mapa.ready();if(!K0){K0=1;while(H0.perevir());if(ZP)ZP.start({hra:()=>({lysh:sonia()?0:lyshylos(),dyvo:sonia()?1:0,bij:(D.S.took||[]).length}),zmina(){for(const o of ZP.novi())druh(o);brudno()}});}mira();t+=dt;bizhyt(dt);const go=live(),s=ME.sheet,vyb=s&&(s.k==='shafa'||s.z&&s.z.k==='shafa'),q=pravda();if(vyb&&!shyr)brud=true;if(q!==key||brud||!bg){key=q;shyr=!!vyb||cam>0;pekty()}
 cam+=((vyb?1:0)-cam)*(k.calm()?1:Math.min(1,dt*11));if(cam<.002)cam=0;if(cam>.998)cam=1;
 const mx=X(R.misto[0]),my=Y(R.misto[1],'m'),dy=land?0:-Math.max(0,my-(H-pan.h)*.60)*cam,dx=land?-W*.22*cam:0;x.save();x.translate(dx,dy);if(cam){x.fillStyle=zk()[4];x.fillRect(-dx,-dy,W,H)}x.drawImage(bg,0,0,bg.width/d,bg.height/d);G.Hnu.krok(dt);mistoRuh(dt);
 for(const n in pop)if((pop[n]+=dt*3)>=1)delete pop[n];
 const bx=X(R.brama[0]),by=Y(R.brama[1],'t'),tap=!s;stav('brama',bx,by);
 const nd=slots.length;for(let i=0;i<nd;i++){const[a,b]=slots[i];stav('druh'+i,a,b)}
 if(cam<.5){x.globalAlpha=1-cam*2;for(const n of['ruky','kubok','kapel'])stav(n,X(R[n][0]),Y(R[n][1],'b'));x.globalAlpha=1}if(!(G.Onlain&&G.Onlain.ye))zamok(bx,by-22*S,1.2*S);
 if(!vyb||cam<.5){const A=1-cam*2;if(A<1)x.globalAlpha=Math.max(0,A);
  nazva(land?116*S+k.sa.l:112*S,k.sa.t+36*S,40*S);
  // брама: чесно, що її відчинить
  const g=cilZ(),on=G.Onlain&&G.Onlain.ye;const pid=on?[]:sonia()?['скоро']:['спершу здобудь диво','ще '+skilky(lyshylos(),'бій','бої','боїв')];if(land){nal('Онлайн',bx+145*S,by-(on?22:34)*S,17);pid.forEach((e,i)=>nal(e,bx+145*S,by+(i*16-14)*S,12.5,{w:700}))}else{nal('Онлайн',bx,by+21*S,17);pid.forEach((e,i)=>nal(e,bx,by+(40+i*16)*S,12.5,{w:700}))}
  for(let i=0;i<nd;i++){const[a,b,o]=slots[i];strichka(o.n,a,b+20*S,K.BY[barva(o)],1)}
  nal('Друзі',X(R.ruky[0]),Y(R.ruky[1],'b')+27*S,16);nal('Досягнення',X(R.kubok[0]),Y(R.kubok[1],'b')+(land?22:18)*S,14.5);nal('Гардероб',X(R.kapel[0]),Y(R.kapel[1],'b')+27*S,16);
  {const n=cheka().length;if(n){const a=X(R.kubok[0])+27*S,b=Y(R.kubok[1],'b')-29*S;x.fillStyle='#d8342a';x.strokeStyle=CR;x.lineWidth=2*S;x.beginPath();x.arc(a,b,9*S,0,TAU);x.fill();x.stroke();x.font='900 '+12*S+'px KorInter,Inter,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(n,a,b+.5*S)}}
  {const n=ZP?ZP.dary.length||(ZP.gist?1:0):0;if(n){const a=X(R.ruky[0])+4*S,b=Y(R.ruky[1],'b')-72*S;x.fillStyle='#d8342a';x.strokeStyle=CR;x.lineWidth=2*S;x.beginPath();x.arc(a,b,10*S,0,TAU);x.fill();x.stroke();x.font='900 '+13*S+'px KorInter,Inter,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(n,a,b+.5*S)}}
  if(H0.nove()){const a=X(R.kapel[0])+34*S,b=Y(R.kapel[1],'b')-72*S;nal('нове!',a,b,13,{c:'#b3202a'})}
  {const y=my+[81,79,77,78,79,83][stage()]*S*(land?.86:1)-(land||!(D.S.n>0)?0:cl(my+([81,79,77,78,79,83][stage()]+45)*S-(Y(R.kubok[1],'b')-43*S),0,26*S));strichka(G.Nik.v,mx,y,K.m,0);nkR=null;if(D.S.n>0){const v=pivstr(G.Nik.v,32*S),a=mx+v-1*S,b=y+1*S,q=9.5*S;nkR=[mx-v,y-14*S,v*2+12*S,30*S];x.save();x.beginPath();x.arc(a,b,q,0,TAU);x.fillStyle=CR;x.fill();x.lineWidth=2*S;x.strokeStyle='#33233f';x.stroke();x.translate(a,b);x.rotate(Math.PI/4);x.fillStyle='#ffb400';x.fillRect(-1.9*S,-5.6*S,3.8*S,7.6*S);x.fillStyle='#33233f';x.beginPath();x.moveTo(-1.9*S,2.6*S);x.lineTo(1.9*S,2.6*S);x.lineTo(0,6.2*S);x.closePath();x.fill();x.fillStyle='#e0432f';x.fillRect(-1.9*S,-6.6*S,3.8*S,2*S);x.restore()}if(D.S.n>0)pil(nf(D.me()),mx,y+(land?34:32)*S,13*S)}x.globalAlpha=1}
 x.restore();
 if(s)return true;
 if(t>1&&cam<=0)nazustrich();
 // де можна натиснути: сама річ разом із підписом
 const hr=(id,a,b,w,h,f)=>k.hit(id,a-w/2,b,w,h,f),aa=(id,n,z,w,h,f)=>hr(id,X(R[n][0]),Y(R[n][1],z)-h,w,h+36*S,f);
 hr('kolir2',mx,my-86*S,190*S,150*S,()=>{G.Hnu.grai('misto',1);open('shafa')});if(nkR)k.hit('nik',nkR[0],nkR[1],nkR[2],nkR[3],()=>nik());hr('brama',bx,by-86*S,200*S,132*S,()=>on2('brama'));for(let i=0;i<nd;i++)hr('druh'+i,slots[i][0],slots[i][1]-52*S,96*S,82*S,()=>{obr=slots[i][2];open('druh')});
 aa('ruky','ruky','b',128*S,84*S,()=>{if(ZP)ZP.onov();open('druzi')});aa('kubok','kubok','b',72*S,56*S,()=>open('achivky'));aa('kapel','kapel','b',116*S,96*S,()=>open('shafa'));
 const gz=40*S;k.btn('set',W-k.sa.r-12*S-gz/2,k.sa.t+16*S+gz/2,gz,gz,{icon:'gear',kind:'ghost',round:1,f:()=>open('set')});plius(W-k.sa.r-22*S-gz,k.sa.t+16*S+gz/2,S);
 const nx=D.get(D.next()),h=64*S,y=H-Math.max(14*S+4,k.sa.b+8)-h/2,f=land?330*S:Math.min(W-28*S,470*S),sub=go?'Бій чекає':!D.S.n?'Перший сусід: '+nx.n:'Далі '+nx.n,gp=10*S,p={kind:'gold',icon:'play',label:'Грати',big:25*S/u,sub,f:()=>k.play()};
 if(go){k.btn('again',W/2+f/2-h*.5,y,h,h,{icon:'again',f:()=>k.play(true)});k.btn('play',W/2-(h+gp)/2,y,f-h-gp,h,p)}else k.btn('play',W/2,y,f,h,p);
 return true}
const open=n=>{tyho=0;if(n==='shafa'){vidchyn(H0.nove());H0.nove(0)}k.open(n)},on2=()=>G.Onlain&&G.Onlain.ye?G.Onlain.vidkryty():open('brama');
// поки онлайну нема, друга кличе посилання. Новий екран стане сюди: G.Onlain.poklyc
const ZP=G.Zapros;let zpP=0,zpN=0;// zpP: забираємо, чекаємо сервер; zpN: не вийшло
const nazustrich=()=>{if(!ZP||!ZP.on||G.Dvoe&&(G.Dvoe.dr||G.Dvoe.on))return;if(ZP.dary.length){if(ZP.dary.filter(d=>ZP.raz('g:'+d.id)).length)open('dary')}else if(ZP.vidmova||ZP.gist&&!nikE&&ZP.raz('gist'))open('dar')};
const poklyc=()=>{const f=()=>{if(G.Onlain&&G.Onlain.poklyc)return G.Onlain.poklyc();if(G.Dvoe)G.Dvoe.vidkryty()};if(G.Nik.svij)f();else nik(f)};
// відкрити мапу й одразу показати на ній замок id
const pokazaty=id=>{zakr();const M=G.Mapa,o=M.open;M.open=function(){M.open=o;const v=o.apply(M,arguments);try{if(id)M.dbg.pick(id)}catch(e){}return v};ME.map()};
// найближче з того, чого ще бракує для нагороди
const blyzhche=dl=>{const g=dl({cil:1})?cilZ():null;if(g)return g.s.id;const L=DY.ALL.filter(o=>dl(o)&&!DY.has(o)).map(o=>D.get(o.id)).sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y));return L[0]&&L[0].id};
let obr=null;const pan={h:0};

// ---- аркуші ----
function arkush(s,w,h,name,o={}){const e=1-Math.pow(1-s.v,3),b=land?(o.bik?H-10:Math.min(H-10,(H+h)/2)):H-Math.max(10,k.sa.b+6),y=b-h+(1-e)*50*u,cx=o.bik&&land?W-w/2-14*u-k.sa.r:W/2;if(!o.vydno){x.fillStyle='rgba(30,28,50,'+(.5*e).toFixed(2)+')';x.fillRect(0,0,W,H)}k.clear();k.hit('veil',0,0,W,H,k.back,{exact:1,quiet:1});x.globalAlpha=cl(e*1.5,0,1);k.box('rgba(10,6,24,.35)',cx-w/2,y+5,w,h,24*u);k.box('#e2cfa4',cx-w/2,y,w,h,24*u);k.box(CR,cx-w/2+2.5,y+2.5,w-5,h-5,22*u);k.hit('pan',cx-w/2,y,w,h,null,{exact:1,quiet:1});if(name)k.text(name,cx,y+27*u,20,{w:900,c:GOLD});return{cx,y,l:cx-w/2,w,h,e}}
const kin=()=>{x.globalAlpha=1};
// чоловік, шапка чи замочок з мініатюри вигляду v у кольорі id: {m опис, i картинка, c перефарбоване}
const BR=new Map();function obraz(n,id,v){const f='p_'+v,A=ZT[v],m=A&&A.p[n];if(!m)return null;get(f);const i=I[f];if(!i)return null;if(id==='zhovt')return{m,i};const kk=n+id+v;let c=BR.get(kk);if(!c){if(BR.size>40)BR.clear();c=K.odyn(m,i,id,n==='zamok'?'z0':(n==='bryl'?'hat0':'m00x')+(v==='zvych'?'':'~'));BR.set(kk,c)}return{m,i,c}}
const mal=(o,a,b,z)=>{if(!o)return;const m=o.m,s=z/m[3];x.drawImage(o.c||o.i,o.c?0:m[0],o.c?0:m[1],m[2],m[3],a-m[4]*s,b-m[5]*s,m[2]*s,m[3]*s)},rich1=(n,a,b,z)=>{const m=G.MENATL[n];if(m&&I.meniu)mal({m,i:I.meniu},a,b,z)};
const kubyk=(a,b,r)=>{x.save();x.translate(a,b);x.scale(r,r);x.fillStyle='#f0a81c';x.strokeStyle='#f0a81c';x.lineWidth=.17;x.beginPath();x.arc(-.42,-.34,.24,1.2,5.2);x.stroke();x.beginPath();x.arc(.42,-.34,.24,-2.1,1.9);x.stroke();x.beginPath();x.moveTo(-.46,-.66);x.lineTo(.46,-.66);x.quadraticCurveTo(.46,.16,.1,.2);x.lineTo(.1,.42);x.lineTo(.34,.42);x.lineTo(.34,.64);x.lineTo(-.34,.64);x.lineTo(-.34,.42);x.lineTo(-.1,.42);x.lineTo(-.1,.2);x.quadraticCurveTo(-.46,.16,-.46,-.66);x.fill();x.restore()};
const badge=(a,b,r,v)=>{x.fillStyle=v==='ok'?'#3f9a4d':CR;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.lineWidth=2*u;x.strokeStyle=v==='ok'?CR:'#d9c39a';x.stroke();if(v==='ok')k.icon('check',a,b,r*.62,'#fff');else if(v==='kub')kubyk(a,b,r*1.05);else zamok(a,b+r*.02,r*.062)};
// ---- гардероб: чотири полиці в одному місці. Що приміряєш, одразу стоїть на твоєму місті вгорі ----
const TAB=[['kolir','Колір'],['zemlia','Земля'],['zamok','Замок'],['nabir','Набори']];let tab='kolir',na={},nabs='',zmin=0;
const vidchyn=t=>{for(const q in H0.L)na[q]=H0.vybrane(q);nabs='';zmin=0;if(t){const[q,id]=t.split(':');tab=q;pokl(q,id,1)}else tab='kolir'};
// надіти: своє одразу лишається, чуже лише приміряне
const pokl=(q,id,lyshe)=>{zmin=1;if(q==='nabir'){const n=H0.NAB.find(o=>o.id===id);nabs=id;for(const p in H0.L)na[p]=n[p]||H0.vybrane(p)}else{na[q]=id;nabs=''}H0.prymir(q,id,brudno);if(!lyshe&&H0.maju(q,id)){if(q==='nabir')for(const p in H0.L)H0.vybraty(p,na[p]);else H0.vybraty(q,id);pop.ruky=0}brudno()};
const hotovo=()=>{for(const q in H0.L)H0.vybraty(q,na[q]);k.back()},shche=()=>TAB.slice(0,3).map(([q])=>[q,H0.BY[q][na[q]]]).find(([q,o])=>o&&o.za==='kup'&&!H0.maju(q,o.id));
const teper=()=>tab==='nabir'?H0.NAB.find(o=>o.id===nabs)||null:H0.BY[tab][na[tab]];
// клаптик землі на полиці: плитка й кілька дерев, картинки ті самі, що в мапи
function klapt(ze,a,b,w,h,f){get(ze.g);if(ze.sh)get('zm_'+ze.id);const i=I[ze.g],zi=I['zm_'+ze.id];x.save();x.beginPath();k.rr(x,a,b,w,h,11*u);x.fillStyle=(ZK[ze.mis]||ZK[''])[3];x.fill();x.clip();if(i)x.drawImage(i,a,b,w*1.3,w*1.3);if(ze.ton){x.fillStyle=ze.ton;x.fillRect(a,b,w,h)}
 const T=(n,p,q,e)=>{const v=n[0]==='@',m=v?(G.ZEMATL[ze.id]||{})[n.slice(1)]:G.MATLAS[n],im=v?zi:I.mapa;if(m&&im){const s=e/m[6];x.drawImage(im,m[0],m[1],m[2],m[3],a+w*p-m[4]*s,b+h*q-m[5]*s,m[2]*s,m[3]*s)}};if(f)f(T);else{const t=ze.kl||ze.tr;T(t[0],.30,.80,23*u);T(t[1],.66,.66,19*u);T(t[2],.78,.96,20*u)}x.restore()}
const zamT=(o,cx,b,e)=>{if(o)mal(o,cx+e*(o.m[4]-o.m[2]*.42)/o.m[3],b+e*(o.m[5]/o.m[3]-1),e)};
function shafa(s){const w=Math.min(land?430*u:W-14,(land?430:440)*u),ch=64*u,h=98*u+44*u+ch*2+14*u+52*u+16*u;pan.h=h;const a=arkush(s,w,h,'',{vydno:1,bik:1}),p=teper(),ma=p?H0.maju(tab,p.id):true,um=p&&H0.UMOVY[p.za];
 // великий чоловік приміряє все одразу
 x.save();x.beginPath();x.rect(a.l,a.y-60*u,w,h+60*u);x.clip();mal(obraz('cholovik',K.id,ZA.m.id),a.l+60*u,a.y+88*u,(ZA.m.id==='zvych'?118:136)*u);x.restore();
 const tx=a.l+126*u,tw=a.l+w-tx-14*u,ND={kolir:'Уся твоя земля в цьому кольорі',zemlia:'Твоя земля в бою й на мапі',zamok:'Замок і люди, у твоєму кольорі',nabir:'Колір, земля й замок. Разом дешевше'};k.text(p?p.nm:'Набори',tx,a.y+32*u,22,{al:'left',w:900,max:tw});
 if(um&&!ma){const[v,m]=um.v(),L=DY?DY.ALL.filter(um.dl):[],e=Math.min(32*u,tw/L.length);k.text(um.yak+', '+v+' з '+m,tx,a.y+55*u,14.5,{al:'left',c:DIM,max:tw});L.forEach((o,i)=>DY.icon(x,o.k,tx+e*(i+.5),a.y+80*u,Math.min(28*u,e*1.12),DY.has(o)?0:'#b5a077'))}
 else k.text(p&&ma&&p.za!==''?(um?um.yak:'Твоє назавжди'):ND[tab],tx,a.y+57*u,14.5,{al:'left',c:DIM,max:tw});
 // полиці
 const ty=a.y+98*u,t1=(w-24*u)/4;k.box('#eadcb8',a.l+12*u,ty,w-24*u,36*u,13*u);TAB.forEach(([q,n],i)=>{const on=q===tab,l=a.l+12*u+t1*i;if(on)k.box(CR,l+3*u,ty+3*u,t1-6*u,30*u,11*u);k.text(n,l+t1/2,ty+19*u,14.5,{w:900,c:on?INK:DIM,max:t1-10*u});k.hit('t'+q,l,ty-4*u,t1,44*u,()=>{tab=q;tyho=0;call('btn')})});
 const L=tab==='nabir'?H0.NAB:H0.L[tab],cw=(w-24*u)/4,y0=ty+44*u;L.forEach((q,i)=>{const X0=a.l+12*u+cw*(i%4),Y0=y0+ch*(i/4|0),on=p&&q.id===p.id,cx=X0+cw/2,z=1-cl(k.K('k'+q.id),0,1)*.06,l=X0+4*u,t=Y0+3*u,bw=cw-8*u,bh=ch-6*u;if(on)k.box('#ffb400',l-2.5*u,t-2.5*u,bw+5*u,bh+5*u,15*u);k.box(on?'#fbe3a0':'#f3e6c8',l,t,bw,bh,12.5*u);x.save();x.translate(cx,t+bh/2);x.scale(z,z);x.translate(-cx,-t-bh/2);
  const ne=!H0.maju(tab,q.id),pl=ne&&!H0.UMOVY[q.za],c_=pl?KS.tsina(tab,q.id):0,zn=pl?'':ne?H0.UMOVY[q.za].sh:tab==='nabir'||q.id!==H0.vybrane(tab)?'твоє':'',up=pl||zn?7*u:0;if(tab==='kolir'){const o=obraz('bryl',q.id,ZA.m.id);if(o){const e=Math.min((up?38:46)*u,o.m[3]/o.m[2]*(up?56:62)*u);mal(o,cx,t+bh/2-up+e*(o.m[5]/o.m[3]-.5),e)}}
  else if(tab==='zemlia')klapt(q,l+2*u,t+2*u,bw-4*u,bh-4*u);
  else if(tab==='zamok')zamT(obraz('zamok',K.id,q.id),cx,t+bh-2*u-up*1.3,(up?46:54)*u);
  else{const ze=H0.BY.zemlia[q.zemlia||'lito'];klapt(ze,l+2*u,t+2*u,bw-4*u,bh-4*u,T=>{T(ze.tr[0],.12,.55,17*u);T(ze.tr[1],.90,.60,17*u);zamT(obraz('zamok',q.kolir||'zhovt',q.zamok||'zvych'),cx,t+bh-4*u-up*1.2,(up?43:48)*u)})}if(pl){const w_=shyr_(cyf(c_),12.5*u)+27*u;k.box('rgba(51,35,63,.18)',cx-w_/2,t+bh-17*u,w_,18*u,9*u);k.box(CR,cx-w_/2,t+bh-18*u,w_,17.5*u,8.7*u);cina(cx,t+bh-9*u,12.5*u,c_)}else if(zn){const z=Math.min(12,12*(bw-16*u)/shyr_(zn,12*u)),w_=shyr_(zn,z*u)+13*u;k.box('rgba(51,35,63,.18)',cx-w_/2,t+bh-17*u,w_,18*u,9*u);k.box(CR,cx-w_/2,t+bh-18*u,w_,17.5*u,8.7*u);k.text(zn,cx,t+bh-8.6*u,z,{w:900,c:ne?GOLD:'#3f7d3a'})}
  x.restore();if(tab!=='nabir'&&q.id===H0.vybrane(tab))badge(l+bw-10*u,t+10*u,8*u,'ok');else if(H0.UMOVY[q.za]&&!H0.maju(tab,q.id))badge(l+bw-10*u,t+10*u,8.5*u,'kub');
  k.hit('k'+q.id,X0,Y0,cw,ch,()=>{ins('lu',62+i*2,.3);pokl(tab,q.id)})});
 const yb=a.y+h-15*u-26*u,ww=w-28*u,in_=ma&&shche();if(ma&&!in_)k.btn('fin',a.cx,yb,ww,50*u,{kind:'gold',icon:'check',label:'Готово',big:18,f:hotovo});
 else{const l=ww*.32,g=9*u;k.btn('ne',a.l+14*u+l/2,yb,l,50*u,{label:'Назад',f:k.back});const bw=ww-l-g,bx=a.l+w-14*u-bw/2;if(um&&!in_)k.btn('kup',bx,yb,bw,50*u,{kind:'gold',icon:'map',label:'Здобути в грі',big:17,f:()=>pokazaty(blyzhche(um.dl))});else{const[q,o]=in_||[tab,p];kcin('kup',bx,yb,bw,50*u,in_?'Купити «'+o.nm+'»':'Купити',KS.tsina(q,o.id),()=>kupyty(q,o,in_?1:0))}}
 kin();if(land)plius(k.sa.l+14*u+Math.max(84*u,shyr_(cyf(KS.n),16*u)+66*u),k.sa.t+32*u,u);else plius(W-k.sa.r-14*u,k.sa.t+32*u,u)}
// гардероб закрито: чуже приміряне знімаємо, вибране вдягаємо в бій і на мапу, зайві картинки відпускаємо
function zakr(){if(!zmin)return;zmin=0;H0.vdiahty();for(const n in I)if(/^p_/.test(n)&&n!=='p_'+ZA.m.id||/^zm_/.test(n)||/^g_/.test(n)&&n!==ZE.m.g){delete I[n];want[n]=0}BR.clear();brudno()}
// ---- купівля. Спершу питаємо, чи точно; бракує соняхів, то веде по них. kv: що саме беремо {q полиця, o річ, tut не перевдягати}
let kv=null;const poverkh=(n,v)=>{tyho=0;ME.sheet={k:n,v:0,z:v||ME.sheet}};
function kupyty(q,o,tut){kv={q,o,tut};if(KS.n<KS.tsina(q,o.id))kasaV(kv);else poverkh('pyt')}
const vziav=()=>{const{q,o,tut}=kv;if(!KS.kup(q,o.id))return k.back();tut?H0.vybraty(q,o.id):pokl(q,o.id);brudno();call('win');k.back()};
function pyt(s){const w=Math.min(W-16,380*u),h=214*u,a=arkush(s,w,h,'Купити?'),{q,o}=kv,c=KS.tsina(q,o.id),yb=a.y+h-40*u,ww=w-28*u,l=ww*.36,g=9*u;k.text(TAB.find(z=>z[0]===q)[1].replace('Набори','Набір')+' «'+o.nm+'»',a.cx,a.y+66*u,19,{w:900,max:w-30*u});cina(a.cx,a.y+99*u,20*u,c);{const I_={kolir:'кольору',zemlia:'землі',zamok:'замку'},n_=q==='nabir'?[]:Object.keys(I_).filter(z=>z!==q&&!H0.maju(z,na[z])).map(z=>I_[z]);k.text(q==='nabir'?'Окремо вийшло б '+cyf(KS.okremo(q,o.id)):n_.length?'Лише '+({kolir:'колір',zemlia:'земля',zamok:'замок'})[q]+', без '+n_.join(' й '):'Залишиться '+cyf(KS.n-c),a.cx,a.y+130*u,14.5,{c:DIM,max:w-30*u})}
 k.btn('ne',a.l+14*u+l/2,yb,l,50*u,{label:'Ні',f:k.back});kcin('tak',a.l+w-14*u-(ww-l-g)/2,yb,ww-l-g,50*u,'Купити',c,vziav);kin()}
// ---- соняхи: пакунки. Поки проба, пакунок одразу твій
let treba=null,nkR=null;function kasaV(q){treba=q;if(ME.sheet)poverkh('kasa');else{tyho=0;k.open('kasa')}}
const kupa=(a,b,n,z)=>{const P=[[0,0]].concat(n>100?[[-.8,.3],[.8,.3]]:[],n>200?[[-.42,-.55],[.45,-.5]]:[],n>500?[[-1.35,.75],[1.35,.75],[0,.8]]:[]);P.sort((p,q)=>p[1]-q[1]).forEach(([p,q])=>soniakh(a+p*z,b+q*z-(n>500?.25*z:n>100?.05*z:0),z))};
function kasaA(s){const w=Math.min(W-16,(land?640:400)*u),n=land?4:2,ch=132*u,gp=9*u,cw=(w-28*u-gp*(n-1))/n,br=treba?KS.tsina(treba.q,treba.o.id)-KS.n:0,h=50*u+34*u+ch*(4/n)+gp*(4/n-1)+38*u+50*u+26*u,a=arkush(s,w,h,'Соняхи');
 if(br>0)k.text('Бракує '+skilky(br,'соняха','соняхів','соняхів'),a.cx,a.y+58*u,15.5,{w:900,c:'#b3202a',max:w-30*u});else k.text('За соняхи купують кольори, землі, замки й нік',a.cx,a.y+58*u,14.5,{c:DIM,max:w-30*u});
 const dos=KS.PAKY.find(p=>p.n>=br);KS.PAKY.forEach((p,i)=>{const X0=a.l+14*u+(cw+gp)*(i%n),Y0=a.y+82*u+(ch+gp)*(i/n|0),cx=X0+cw/2,on=br>0&&p===dos,e=1-cl(k.K(p.id),0,1)*.04;x.save();x.translate(cx,Y0+ch/2);x.scale(e,e);x.translate(-cx,-Y0-ch/2);if(on)k.box('#ffb400',X0-3*u,Y0-3*u,cw+6*u,ch+6*u,18*u);k.box(on?'#fbe3a0':'#f3e6c8',X0,Y0,cw,ch,16*u);kupa(cx,Y0+34*u,p.n,(p.n>500?14:p.n>100?16:19)*u);k.text(cyf(p.n),cx,Y0+76*u,20,{w:900});
  k.box('#d98e17',X0+10*u,Y0+ch-36*u,cw-20*u,29*u,12*u);k.box('#ffcb30',X0+10*u,Y0+ch-38*u,cw-20*u,28*u,12*u);k.text('$'+p.usd,cx,Y0+ch-23.5*u,16,{w:900});if(p.zn){const t='−'+p.zn+'%',tw=shyr_(t,11.5*u)+14*u;k.box('#d8342a',X0+cw-tw-2*u,Y0-6*u,tw,19*u,9.5*u);k.text(t,X0+cw-tw/2-2*u,Y0+4*u,11.5,{w:900,c:'#fff'})}x.restore();
  k.hit(p.id,X0,Y0,cw,ch,()=>{KS.paka(p.id);blym=.01;call('win');if(treba&&KS.n>=KS.tsina(treba.q,treba.o.id)){const z=treba.q;k.back();if(z==='nik')setTimeout(()=>nik(),420)}})});
 k.text('Пробна версія: гроші не списуються, соняхи одразу твої',a.cx,a.y+h-86*u,13,{c:DIM,max:w-26*u});k.btn('fin',a.cx,a.y+h-41*u,w-28*u,48*u,{label:'Назад',f:k.back});kin();plius_(a)}
const plius_=a=>{const e=u,y=Math.max(k.sa.t+24*u,a.y-24*u);lich(a.l+a.w-6*u,y,e)};

// ---- нік. persh: після першої перемоги; vilno: свого ще нема, перший раз задарма; zmina: за соняхи; rano: тиждень не минув ----
const SON='<svg viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true"><g fill="#ffb400">'+Array.from({length:12},(_,i)=>'<ellipse rx="2.9" ry="5" cy="-6.6" transform="rotate('+i*30+')"/>').join('')+'</g><circle r="5.4" fill="#7a4a1e"/><circle r="3" fill="#94602c"/></svg>',
 KUB='<svg viewBox="0 0 28 28" width="30" height="30" aria-hidden="true"><rect x="3" y="3" width="22" height="22" rx="6" fill="#fff" stroke="#33233f" stroke-width="2.4"/><g fill="#33233f"><circle cx="9" cy="9" r="2.1"/><circle cx="19" cy="9" r="2.1"/><circle cx="14" cy="14" r="2.1"/><circle cx="9" cy="19" r="2.1"/><circle cx="19" cy="19" r="2.1"/></g></svg>',
 NKCSS='.nk{position:fixed;inset:0;z-index:18;background:rgba(30,28,50,.55);display:flex;justify-content:center;align-items:flex-start;padding:calc(env(safe-area-inset-top,0px) + min(12vh,90px)) 14px 14px;box-sizing:border-box;overflow:auto;font:700 15px/1.3 KorInter,Inter,system-ui,sans-serif;color:#33233f;touch-action:manipulation}.nk>form{width:100%;max-width:380px;background:#fffaf0;border:2.5px solid #e2cfa4;border-radius:24px;padding:18px 16px 16px;box-sizing:border-box;text-align:center;margin:0}.nk h1{font-size:21px;line-height:1.2;font-weight:900;color:#b8720f;margin:0 0 4px}.nk h1,.nk p{text-wrap:balance}.nk p{margin:0 0 12px;color:#7d6a50}.nk .r{display:flex;gap:10px}.nk input{flex:1;min-width:0;box-sizing:border-box;height:54px;border:2.5px solid #e2cfa4;border-radius:16px;background:#f3e6c8;font:900 20px KorInter,Inter,system-ui,sans-serif;color:#33233f;text-align:center;outline:0;padding:0 10px;-webkit-user-select:text;user-select:text}.nk input:focus{border-color:#ffcb30}.nk .e{min-height:20px;margin:7px 0 0;color:#b3202a}.nk .e.t{color:#7d6a50}.nk .n{font-size:24px;font-weight:900;margin:8px 0 10px;overflow-wrap:anywhere}.nk nav{display:flex;gap:10px;margin-top:10px}.nk button{flex:1;height:52px;border:0;border-radius:17px;font:900 17px KorInter,Inter,system-ui,sans-serif;color:#33233f;background:#ffcb30;box-shadow:0 4px 0 #d98e17;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 8px;touch-action:manipulation}.nk button.t{background:#fff4dc;box-shadow:0 4px 0 #d9c39a}.nk button.k{flex:none;width:56px;height:50px}.nk button:focus-visible,.nk input:focus-visible{outline:3px solid #33233f;outline-offset:2px}',
 NKZ={dovzh:'Від 3 до 14 знаків',znaky:'Лише літери, цифри, пробіл, - і _',ni:'Цей нік не підійде, вигадай інший'},esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
let nikW='',nikE=null;
// самі рядки вікна, щоб їх можна було перевірити й без сторінки
const nikHtml=(rezh,o={})=>{const c=KS.NIK,pole='<div class="r"><input autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Твій нік" maxlength="'+G.Nik.MAX+'" value="'+esc(o.v||G.Nik.v)+'"><button type="button" class="t k" data-d="kub" aria-label="Інший нік">'+KUB+'</button></div>';
 if(rezh==='rano')return'<h1>Твій нік</h1><div class="n">'+esc(G.Nik.v)+'</div><p>Нік уже змінено.<br>Знову можна через '+skilky(G.Nik.chekaty,'день','дні','днів')+'.</p><nav><button type="button" data-d="geth">Добре</button></nav>';
 if(rezh==='pyt')return'<h1>Змінити нік?</h1><div class="n">'+esc(o.v)+'</div><p>Коштує '+c+' соняхів.<br>Знову змінити можна за '+G.Nik.TYZH+' днів.</p><nav><button type="button" class="t" data-d="ni">Ні</button><button type="submit">Змінити '+SON+c+'</button></nav>';
 if(rezh==='zmina')return'<h1>Новий нік</h1><p>Так підпишуть твоє місто на мапі</p>'+pole+'<div class="e t" role="status">У тебе '+skilky(KS.n,'сонях','соняхи','соняхів')+'</div><nav><button type="button" class="t" data-d="geth">Назад</button><button type="submit">Змінити '+SON+c+'</button></nav>';
 return'<h1>'+(rezh==='persh'?'Перемога! Як тебе звати?':'Як тебе звати?')+'</h1><p>Так підпишуть твоє місто на мапі</p>'+pole+'<div class="e t" role="status">Змінити потім: '+c+' соняхів</div><nav><button type="submit">Готово</button></nav>'};
function nik(f,persh){const D0=G.document;if(!D0||!D0.body||!D0.head)return f&&f();if(nikE)return;if(!nik.css){nik.css=1;const c=D0.createElement('style');c.textContent=NKCSS;D0.head.appendChild(c)}
 const o=D0.createElement('div'),N=G.Nik,t0=Date.now();let rezh=persh?'persh':!N.svij?'vilno':N.chekaty?'rano':'zmina',v='';o.className='nk';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');nikE=o;
 const geth=()=>{o.remove();nikE=null;if(persh)N.prystav();brudno();if(G.Mapa&&G.Mapa.wake)G.Mapa.wake()},q=s=>o.querySelector(s);
 const kazhe=(s,ok)=>{const e=q('.e');e.className=ok?'e t':'e';e.textContent=s};
 const dali=()=>{call('wake');if(rezh==='pyt'){if(N.zle(v)||KS.n<KS.NIK)return geth();if(KS.spys('nik')){N.zmina(v);nikW='';geth();call('win')}return}
  const i=q('input');v=N.chyst(i.value).replace(/’|ʼ/g,"'");if(rezh==='zmina'&&v===N.v)return geth();if(v!==N.v||rezh==='zmina'){const z=N.zle(i.value.trim().length>N.MAX?i.value:v);if(z){kazhe(NKZ[z]);call('btn');return}}
  if(rezh!=='zmina'){v===N.v?N.prystav():N.stav(v);i.blur();geth();call('btn');return f&&f()}
  call('btn');if(KS.n<KS.NIK){nikW=v;i.blur();geth();return kasaV({q:'nik',o:{id:'nik'}})}rezh='pyt';i.blur();maliui()};
 const maliui=()=>{o.innerHTML='<form novalidate>'+nikHtml(rezh,{v:v||nikW})+'</form>';q('form').onsubmit=e=>{e.preventDefault();if(Date.now()-t0>250)dali()};
  for(const b of o.querySelectorAll('[data-d]'))b.onclick=()=>{call('btn');const d=b.dataset.d;if(d==='geth')geth();else if(d==='ni'){rezh='zmina';maliui()}else{q('input').value=N.vyhadaty();if(q('.e').className==='e')kazhe('',1)}};
  const i=q('input');if(i)i.onfocus=()=>{try{i.select()}catch(e){}}};
 for(const e of['pointerdown','pointermove','pointerup','wheel'])o.addEventListener(e,e=>e.stopPropagation());o.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')geth()});o.onclick=e=>{if(e.target===o&&Date.now()-t0>600)geth()};maliui();D0.body.appendChild(o);call('wake')}

// ---- досягнення: речі на полицях. Чого ще нема, стоїть блідим; id каже касі, скільки соняхів за нього ----
const hr=()=>G.Hra&&G.Hra.D||{};
const ACH=[
 {id:'peremoha',n:'Перемога',s:'1 замок',m:'kubok',c:()=>[Math.max(hr().w|0,(D.S.took||[]).length),1]},
 {id:'nozhi',n:'Ножиці',s:'10 розрізів',a:'nozh',c:()=>[hr().k|0,10]},
 {id:'zdobych',n:'Здобич',s:'60 за розріз',a:'nozh2',c:()=>[hr().mr|0,60]},
 {id:'soniah',n:'Диво',s:'перше на мапі',d:'d_w1',c:()=>[sonia()?1:0,1]},
 {id:'kolek',n:'Колекція',s:'12 дивовиж',nah:'земля',d:'d_vedm',c:()=>{const L=DY?DY.ALL.filter(o=>!o.cil):[];return[L.filter(o=>DY.has(o)).length,L.length||12]}},
 {id:'sotnia',n:'Сотня',s:'100 замків',a:'v3s',c:()=>[(D.S.took||[]).length,100]},
 {id:'misto',n:'Столиця',s:'2 600 людей',a:'m5',c:()=>[D.S.p,2600]},
 {id:'druh',n:'Удвох',s:'бій із другом',m:'ruky',c:()=>[druzi.reduce((a,o)=>a+o.b,0),1]}];
const vykon=()=>ACH.filter(q=>{const[v,m]=q.c();return v>=m}).map(q=>q.id);let chk=[],chT=-9;const cheka=()=>{if(Math.abs(t-chT)>.8||brud){chT=t;try{chk=KS.chekaie(vykon())}catch(e){chk=[]}}return chk};
function rich2(o,a,b,z,ye){// малюнок досягнення
 x.save();if(!ye){x.globalAlpha*=.30;try{x.filter='grayscale(1)'}catch(e){}}if(o.m){const m=G.MENATL[o.m];if(m){const s=Math.min(z/m[2]*1.25,z/m[3]);x.drawImage(I.meniu||k.img(),I.meniu?m[0]:0,I.meniu?m[1]:0,I.meniu?m[2]:1,I.meniu?m[3]:1,a-(o.m==='ruky'?125*s:70*s),b-m[3]*s,m[2]*s,m[3]*s)}}else if(o.d){if(DY)DY.icon(x,o.d,a,b-z*.5,z,0)}else if(/^nozh/.test(o.a)){nozh(a,b-z*(o.a==='nozh2'?.5:.44),z*(o.a==='nozh2'?.46:.36))}else{const m=G.MATLAS[o.a];if(m&&I.mapa){const q=K.a(o.a,G.MATLAS,I.mapa),s=Math.min(z*1.15/m[2],z/m[3]);x.drawImage(q.sk||I.mapa,q[0],q[1],q[2],q[3],a-m[4]*s,b-m[3]*s,m[2]*s,m[3]*s)}}x.restore()}
function nozh(a,b,r){x.save();x.translate(a,b);x.rotate(-.5);x.scale(r,r);x.lineCap=x.lineJoin='round';for(const s of[-1,1]){x.beginPath();x.moveTo(s*.42,.42);x.lineTo(-s*.42,-1);x.lineWidth=.42;x.strokeStyle=INK;x.stroke();x.lineWidth=.22;x.strokeStyle='#dfe6f2';x.stroke()}for(const s of[-1,1]){x.beginPath();x.arc(s*.52,.68,.27,0,TAU);x.lineWidth=.34;x.strokeStyle=INK;x.stroke();x.lineWidth=.17;x.strokeStyle='#e0432f';x.stroke()}x.fillStyle='#ffcb30';x.beginPath();x.arc(0,-.06,.1,0,TAU);x.fill();x.restore()}
function achivky(s){const w=Math.min(W-16,(land?660:430)*u),n=land?8:4,cw=(w-20*u)/(land?8:4)*(1),rw=land?1:2,ch=land?116*u:118*u,h=44*u+96*u+(land?1:2)*ch+10*u+54*u+14*u,a=arkush(s,w,h,'Досягнення');
 // найбажаніше згори: чотири дива дарують колір
 const y0=a.y+46*u,nd=dyvN(),je=H0.maju('kolir','nich');k.box('#26356f',a.l+12*u,y0,w-24*u,84*u,18*u);const o=obraz('cholovik','nich',ZA.m.id);x.save();x.beginPath();k.rr(x,a.l+12*u,y0-30*u,w-24*u,114*u,18*u);x.clip();mal(o,a.l+w-66*u,y0+80*u,100*u);x.restore();
 k.text(je?'Колір «Місячна ніч» твій':'Колір «Місячна ніч» за 4 дива',a.l+28*u,y0+21*u,17,{al:'left',w:900,c:'#fff',max:w-150*u});DY&&DY.CIL.forEach((q,i)=>{const e=DY.BY[q[0]];DY.icon(x,e.k,a.l+42*u+i*36*u,y0+54*u,30*u,DY.has(e)?0:'#8796dc')});if(!je)k.text(nd+' з 4',a.l+28*u+4*36*u+8*u,y0+55*u,15,{al:'left',w:900,c:'#c8d3ff'});k.hit('anich',a.l+12*u,y0,w-24*u,84*u,()=>{vidchyn('kolir:nich');k.open('shafa')});const zab=KS.chekaie(vykon());
 x.font='900 '+12.5*u+'px KorInter,Inter,system-ui,sans-serif';const fz=12.5*Math.min(1,(cw-12*u)/Math.max(...ACH.map(q=>x.measureText(q.n).width),...ACH.map(q=>x.measureText(q.s).width*.93)));ACH.forEach((q,i)=>{const cx=a.l+10*u+cw*(i%n+.5),ty=y0+96*u+ch*(i/n|0),[v,m]=q.c(),ye=v>=m;rich2(q,cx,ty+55*u,46*u,ye);{const c=KS.NAHORODY[q.id],m=zab.includes(q.id);if(c&&!KS.dano(q.id)||q.nah&&!ye){const z=11.5*u,w_=c?shyr_('+'+c,z)+z*1.9:shyr_(q.nah,z)+z*1.2,X1=cx+cw/2-1*u-w_,Y1=ty-4*u;k.box(m?'#d98e17':'#e2d3b0',X1,Y1+1.5*u,w_,18*u,9*u);k.box(m?'#ffcb30':CR,X1,Y1,w_,17.5*u,8.8*u);if(c)soniakh(X1+z*.85,Y1+8.8*u,z*.62);k.text(c?'+'+c:q.nah,X1+(c?z*1.55:z*.6),Y1+9.3*u,11.5,{al:'left',w:900,c:m?INK:DIM})}else if(ye&&(c||q.id==='kolek'))badge(cx+cw/2-14*u,ty+10*u,8*u,'ok')};k.box('#e6d8b8',cx-cw/2+7*u,ty+58*u,cw-14*u,6*u,3*u);if(v>0)k.box(ye?'#58a85c':'#ffb400',cx-cw/2+7*u,ty+58*u,Math.max(6*u,(cw-14*u)*Math.min(1,v/m)),6*u,3*u);k.text(q.n,cx,ty+77*u,fz,{w:900});k.text(q.s,cx,ty+93*u,fz*.93,{c:ye?'#3f7d3a':DIM})});
 if(zab.length)kcin('zab',a.cx,a.y+h-40*u,w-28*u,50*u,'Забрати',KS.suma(zab),()=>{KS.zabraty(zab);blym=.01;chT=-9;call('win')});else k.btn('fin',a.cx,a.y+h-14*u-26*u,w-28*u,50*u,{kind:'gold',icon:'check',label:'Готово',big:18,f:k.back});kin();plius_(a)}
// ---- брама в онлайн: зачинена, поки онлайну нема, і чесно каже, що далі ----
function bramaA(s){const so=sonia(),w=Math.min(W-16,400*u),h=(so?270:288)*u,a=arkush(s,w,h,'Онлайн');rich1('brama0',a.cx,a.y+128*u,92*u);
 k.text('Живі сусіди на одній мапі',a.cx,a.y+154*u,16,{w:900,max:w-30*u});if(so)k.text('Ти вже готовий. Відкриємо зовсім скоро',a.cx,a.y+176*u,14.5,{c:DIM,max:w-30*u});
 else{const n=lyshylos();if(DY)DY.icon(x,'d_w1',a.l+48*u,a.y+189*u,38*u,0);k.text('Відкриється за перше диво на мапі',a.l+72*u,a.y+180*u,14.5,{al:'left',c:DIM,max:w-86*u});k.text('До нього ще '+skilky(n,'бій','бої','боїв'),a.l+72*u,a.y+199*u,14.5,{al:'left',w:900,max:w-86*u})}
 const yb=a.y+h-40*u,ww=w-28*u,l=ww*.32,g=9*u;k.btn('ne',a.l+14*u+l/2,yb,l,50*u,{label:'Назад',f:k.back});k.btn('fin',a.l+w-14*u-(ww-l-g)/2,yb,ww-l-g,50*u,so?{kind:'gold',icon:'druh',label:'Запросити друга',big:17,f:()=>{k.back();poklyc()}}:D.S.n?{kind:'gold',icon:'map',label:'Здобути в грі',big:17,f:()=>{const g=cilZ();pokazaty(g&&g.s.id)}}:{kind:'gold',icon:'play',label:'Грати',big:18,f:()=>{k.back();k.play()}});kin()}
// ---- замок друга ----
function druhA(s){const o=obr||{n:'Друг',b:0,w:0,l:0},w=Math.min(W-16,400*u),h=300*u,a=arkush(s,w,h,o.n);const n=zam(o),m=K.u(n,G.MATLAS,I.mapa,barva(o));if(m&&I.mapa){const z=Math.min(150*u/m[2],92*u/m[3]);x.drawImage(m.sk||I.mapa,m[0],m[1],m[2],m[3],a.cx-m[4]*z,a.y+136*u-m[3]*z,m[2]*z,m[3]*z)}
 k.text(o.b?'Ти '+o.w+' : '+o.l+' '+o.n:'Ще не бились',a.cx,a.y+154*u,16,{w:900,max:w-30*u});
 k.btn('mat',a.cx,a.y+197*u,w-28*u,52*u,{kind:'gold',icon:'druh',label:'Дружній матч',big:18,f:()=>{k.back();poklyc()}});x.globalAlpha*=.62;k.btn('zem',a.cx,a.y+256*u,w-28*u,50*u,{label:'Бій за землі',sub:G.Onlain&&G.Onlain.ye?'друг має погодитись':'коли відчиниться брама',f:()=>{}});kin()}
// ---- список друзів: скільки завгодно, гортається пальцем ----
let sk=0,skm=0,vb=null;const tyn=dl=>{const q=druzi.indexOf(dl);if(q>=0){druzi.splice(q,1);piset();brudno()}};
function druziA(s){const L=blyzki(),V=L.concat(druzi.filter(o=>!L.includes(o))),n=V.length,w=Math.min(W-16,(land?520:410)*u),rh=66*u,mx=land?Math.floor((H-150*u)/rh):Math.floor((H-250*u)/rh),vn=n?cl(n,1,Math.max(2,Math.min(mx,6)))+(n>Math.min(mx,6)?.5:0):0,lh=n?vn*rh:(land?170:210)*u,h=48*u+lh+12*u+50*u+22*u,a=arkush(s,w,h,'Друзі'),y0=a.y+46*u;skm=Math.max(0,n*rh-lh);sk=cl(sk,0,skm);
 if(!n){const e=(land?84:112)*u;rich1('ruky',a.cx+12*u,y0+e+4*u,e);k.text('Тут будуть твої друзі',a.cx,y0+e+34*u,18,{w:900,max:w-30*u});k.text(ZP&&ZP.lyshylos>0?'Поклич когось, і вам обом по кольору.':'Надішли посилання й грайте вдвох.',a.cx,y0+e+59*u,14.5,{c:DIM,max:w-30*u});k.text('Замок друга стане біля твого міста',a.cx,y0+e+78*u,14.5,{c:DIM,max:w-30*u})}
 else{x.save();x.beginPath();x.rect(a.l,y0,w,lh);x.clip();V.forEach((o,i)=>{const y=y0+i*rh-sk;if(y>y0+lh||y+rh<y0)return;k.box('#f3e6c8',a.l+12*u,y+3*u,w-24*u,rh-7*u,15*u);const nm=zam(o),m=K.u(nm,G.MATLAS,I.mapa,barva(o));if(m&&I.mapa){const z=Math.min(62*u/m[2],50*u/m[3]);x.drawImage(m.sk||I.mapa,m[0],m[1],m[2],m[3],a.l+48*u-m[4]*z,y+55*u-(m[3]-m[5])*z-m[5]*z,m[2]*z,m[3]*z)}
   const zn=ZP&&ZP.znak(o),tx=a.l+86*u,bw=84*u,xr=a.l+w-20*u,tw=xr-34*u-bw-10*u-tx;k.text(o.n,tx,y+24*u,16.5,{al:'left',w:900,max:tw});if(zn){const X2=mitka(mitka(tx,y+44*u,zn.vh,ZP.P.vhid),y+44*u,zn.dyvo,ZP.P.dyvo);k.text(zn.dyvo?'':!zn.vh?'':'ще '+skilky(Math.max(1,zn.lysh),'бій','бої','боїв'),X2,y+44*u,13,{al:'left',c:DIM,max:tx+tw-X2})}else k.text(o.b?'Рахунок '+o.w+' : '+o.l:'Ще не грали',tx,y+44*u,13.5,{al:'left',c:DIM,max:tw});
   const vy=y+rh/2>y0+6*u&&y+rh/2<y0+lh-6*u,id='g'+i;k.btn(id,xr-34*u-bw/2,y+rh/2-3*u,bw,38*u,zn&&zn.ya&&!zn.vh?{kind:'gold',label:'Взяти',big:16,f:vy?()=>poverkh('dar'):null}:{kind:'gold',label:'Грати',big:16,f:vy?()=>{k.back();poklyc()}:null});
   x.strokeStyle='#a48f6c';x.lineCap='round';x.lineWidth=2.6*u;const cx=xr-12*u,cy=y+rh/2-1*u,e=5*u;x.beginPath();x.moveTo(cx-e,cy-e);x.lineTo(cx+e,cy+e);x.moveTo(cx+e,cy-e);x.lineTo(cx-e,cy+e);x.stroke();if(vy)k.hit('x'+i,cx-15*u,cy-22*u,34*u,44*u,()=>{vb=o;poverkh('prybr')})});x.restore();
  if(skm>0){const q=Math.max(24*u,lh*lh/(n*rh));k.box('rgba(120,90,50,.28)',a.l+w-8*u,y0+(lh-q)*sk/skm,4*u,q,2*u)}}
 // кнопки списку не мають ловити дотик поза ним
 if(ZP&&ZP.dary.length)kcin('zabd',a.cx,a.y+h-40*u,w-28*u,50*u,'Забрати',ZP.suma,()=>poverkh('dary'));else k.btn('klyc',a.cx,a.y+h-40*u,w-28*u,50*u,{kind:'gold',icon:'druh',label:'Запросити друга',big:18,sub:ZP&&ZP.lyshylos>0?'Вам обом по '+ZP.RAZOM+' соняхів':'',f:()=>{if(ZP&&ZP.lyshylos>0&&(!ZP.vhid||ZP.raz('zapr')))poverkh('zapr');else{k.back();poklyc()}}});kin()}
// ---- нагорода за запрошення: дві сходинки, 20 за вхід і 80 за перше диво, обом ----
const kolo=(a,b,r,ok)=>{if(ok)return badge(a,b,r,'ok');x.beginPath();x.arc(a,b,r-.5*u,0,TAU);x.fillStyle=CR;x.fill();x.lineWidth=2.2*u;x.strokeStyle='#bfa878';x.stroke()};
const mitka=(a,b,ok,n)=>{kolo(a+6.5*u,b-1*u,6.5*u,ok);const t=String(n);k.text(t,a+17*u,b,13.5,{al:'left',w:900,c:ok?'#3f7d3a':DIM});return a+17*u+shyr_(t,13.5*u)+10*u};
const skhod=(a,y,ok,t,n,sub)=>{const l=a.l+14*u,w=a.w-28*u,m=shyr_('+'+n,16*u);k.box('#f3e6c8',l,y,w,46*u,14*u);kolo(l+22*u,y+23*u,10*u,ok);k.text(t,l+42*u,y+(sub?16:23.5)*u,15,{al:'left',w:900,max:w-m-88*u});if(sub)k.text(sub,l+42*u,y+33*u,13,{al:'left',c:DIM,max:w-m-88*u});soniakh(l+w-m-26*u,y+23*u,11*u);k.text('+'+n,l+w-m-12*u,y+24*u,16,{al:'left',w:900})};
const dvi=(a,yb,t1,f1,o2)=>{const ww=a.w-28*u,g=9*u,l=(ww-g)*.34;k.btn('ne',a.l+14*u+l/2,yb,l,50*u,{label:t1,big:15,f:f1});k.btn('tak',a.l+a.w-14*u-(ww-g-l)/2,yb,ww-g-l,50*u,{kind:'gold',big:16.5,...o2})};
const uvii=()=>{call('btn');ZP.uviity()};
// мене покликали: що дадуть і за що
function darA(s){const g=ZP.gist,v=ZP.vidmova,w=Math.min(W-16,390*u);if(!g&&!v){k.back();return}
 if(v){const h=176*u,a=arkush(s,w,h,'Без подарунка');k.text({svij:'Це запрошення з твого ж акаунта',povno:'Друг уже зібрав усі нагороди',kvytok:'Це запрошення вже застаріле'}[v]||'Він лише для тих, хто грає вперше',a.cx,a.y+64*u,16,{w:900,max:w-30*u});k.text('Грати разом можна й далі',a.cx,a.y+91*u,14.5,{c:DIM,max:w-30*u});k.btn('fin',a.cx,a.y+h-40*u,w-28*u,50*u,{kind:'gold',label:'Добре',big:18,f:()=>{ZP.kazav();k.back()}});return kin()}
 const h=(land?282:318)*u,a=arkush(s,w,h,'Тобі подарунок'),y0=a.y+(land?62:80)*u,m=shyr_('100',30*u);soniakh(a.cx-m/2-12*u,y0,21*u);k.text('100',a.cx+16*u,y0+1*u,30,{w:900});k.text('Рівно на один колір. Запрошення: '+g.n,a.cx,y0+34*u,14.5,{c:DIM,max:w-30*u});
 skhod(a,y0+52*u,0,'Увійди через Google',ZP.P.vhid);skhod(a,y0+104*u,sonia(),'Здобудь перше диво',ZP.P.dyvo,sonia()?'':'До нього ще '+skilky(lyshylos(),'бій','бої','боїв'));dvi(a,a.y+h-40*u,'Потім',k.back,{label:'Увійти через Google',f:uvii});kin()}
// кличу я: що отримаємо обоє
function zaprA(s){const w=Math.min(W-16,390*u),vh=ZP.vhid,h=(vh?272:292)*u,a=arkush(s,w,h,'Поклич друга');k.text('І вам обом по кольору',a.cx,a.y+56*u,17,{w:900,max:w-30*u});skhod(a,a.y+74*u,0,'Друг увійде через Google',ZP.P.vhid,'20 тобі й 20 другові');skhod(a,a.y+126*u,0,'Здобуде перше диво',ZP.P.dyvo,'80 тобі й 80 другові');k.text('Так за кожного з перших десяти друзів',a.cx,a.y+187*u,13.5,{c:DIM,max:w-30*u});
 if(vh)k.btn('tak',a.cx,a.y+h-40*u,w-28*u,50*u,{kind:'gold',icon:'druh',label:'Надіслати посилання',big:18,f:()=>{zakr();poklyc()}});else{k.text('Щоб і твої соняхи дійшли, увійди в гру',a.cx,a.y+208*u,13.5,{w:900,max:w-30*u});dvi(a,a.y+h-40*u,'Без нагороди',()=>{zakr();poklyc()},{label:'Увійти через Google',f:uvii})}kin()}
// зароблено: забираємо
function daryA(s){const L=ZP.dary;if(!L.length&&!zpP){if(!s.kin){s.kin=1;k.back()}return}const n=Math.min(land?2:4,L.length),bil=L.length-n,w=Math.min(W-16,390*u),h=(48+(land?60:84)+n*52+(bil?20:0)+8+66)*u,a=arkush(s,w,h,'Подарунок твій'),y0=a.y+(land?68:80)*u,c=ZP.suma,m=shyr_('+'+cyf(c),30*u);soniakh(a.cx-m/2-12*u,y0,21*u);k.text('+'+cyf(c),a.cx+16*u,y0+1*u,30,{w:900});
 const y1=a.y+(land?100:124)*u;L.slice(0,n).forEach((d,i)=>skhod(a,y1+i*52*u,1,d.khto==='ya'?(d.za==='vhid'?'Твій вхід у гру':'Твоє перше диво'):d.nk,d.n,d.khto==='ya'?'Запрошення: '+d.nk:d.za==='vhid'?'Уже в грі':'Є перше диво'));if(bil)k.text('і ще '+bil,a.cx,y1+n*52*u+8*u,13.5,{c:DIM});if(zpN)k.text('Не вийшло. Спробуй ще раз',a.cx,a.y+47*u,13.5,{w:900,c:'#b3202a',max:w-30*u});
 kcin('zab',a.cx,a.y+h-40*u,w-28*u,50*u,zpP?'Хвилинку':'Забрати',c,()=>{if(zpP)return;zpP=1;zpN=0;ZP.zabraty().then(q=>{zpP=0;if(q<0)zpN=1;else if(q>0)call('win');brudno()},()=>{zpP=0;zpN=1;brudno()})});kin();plius_(a)}
function prybr(s){const w=Math.min(W-16,360*u),h=176*u,a=arkush(s,w,h,'Прибрати друга?'),ww=w-28*u,g=9*u,l=(ww-g)/2,yb=a.y+h-40*u;k.text(vb?vb.n:'',a.cx,a.y+64*u,19,{w:900,max:w-30*u});k.text('Його замок і ваш рахунок зникнуть зі списку',a.cx,a.y+92*u,14.5,{c:DIM,max:w-30*u});k.btn('tak',a.l+14*u+l/2,yb,l,50*u,{label:'Прибрати',f:()=>{tyn(vb);k.back()}});k.btn('ne',a.l+w-14*u-l/2,yb,l,50*u,{kind:'gold',label:'Лишити',big:17,f:k.back});kin()}
// гортання: палець веде список, і тоді кнопка під ним не спрацьовує
{let p=null;const m0=ME.move,d0=ME.down,u0=ME.up,tut=()=>ME.at==='menu'&&ME.sheet&&ME.sheet.k==='druzi';ME.down=function(e){if(tut())p={i:e.pointerId,y:e.clientY,s:sk,v:0};return d0.apply(this,arguments)};ME.move=function(e){if(p&&p.i===e.pointerId&&tut()&&skm>0){const q=p.y-e.clientY;if(p.v||Math.abs(q)>8){p.v=1;sk=cl(p.s+q,0,skm);tyho=0}}return m0.apply(this,arguments)};ME.up=function(e){const v=p&&p.i===e.pointerId&&p.v;if(p&&p.i===e.pointerId)p=null;return u0.call(this,v?{pointerId:e.pointerId,clientX:-1e4,clientY:-1e4,pointerType:e.pointerType,type:'pointercancel'}:e)};
 if(G.addEventListener)G.addEventListener('wheel',e=>{if(tut()){sk=cl(sk+e.deltaY,0,skm);tyho=0}},{passive:true})}
const AR={kasa:kasaA,pyt,druzi:druziA,prybr,dar:darA,zapr:zaprA,dary:daryA,shafa,achivky,brama:bramaA,druh:druhA};
function sheet(dt,s){const f=AR[s.k];if(!f)return false;s.v=k.calm()?1:Math.min(1,s.v+dt*5);f(s);return true}
// ---- спокій: за пів секунди без пальця десять кадрів на секунду, за вісім секунд жодного ----
function skip(dt,act){if(brud||act||G.Hnu.zhyve()||W!==k.W()||H!==k.H()||cam>0&&cam<1||Object.keys(pop).length||vyd>=0&&vyd!==KS.n||blym>0&&blym<1||ME.sheet&&ME.sheet.v<1){tyho=0;acc=0;return false}tyho+=dt;acc+=dt;if(tyho<.5)return acc=0,false;if(k.calm()||tyho>9||ME.sheet)return true;if(acc<.095)return true;t+=acc-dt;acc=0;return false}
if(G.addEventListener&&G.document&&G.document.addEventListener){const w=()=>{tyho=0};G.addEventListener('pageshow',w);G.document.addEventListener('visibilitychange',w)}
G.Misto={nik,nikHtml,NKCSS,pytaiNik:()=>pytaiNik(),poklyc,menu,sheet,skip,brudno,druh,zakr,vidchyn,pokl,wake(){tyho=0},get druzi(){return druzi},set druzi(v){druzi=v;brudno()},open,set(i){Object.assign(I,i);brudno()},I,ACH,_:{sp,get slots(){return slots}},home(){brudno();if(H0.perevir())brudno()}};
// колір за дива: щойно стало чотири, кажемо просто на мапі
// нік питаємо, щойно під містом з'явилась стрічка: сцена на мапі дограла або людина вже в меню
let nkT=0;const pytaiNik=()=>{const D0=G.Dvoe,vil=G.Nik.pytaty&&D.S.n>0&&!nikE&&!(D0&&(D0.dr||D0.on))&&(ME.at==='map'&&!G.Mapa.dbg.sc||ME.at==='menu'&&!ME.sheet);nkT=vil?nkT+1:0;if(nkT>2){nkT=0;nik(null,1)}};
if(G.setInterval&&G.document&&G.document.body)setInterval(()=>{pytaiNik();if(ME.at==='map'&&!G.Mapa.dbg.sc&&G.Mapa.say){const o=H0.perevir();if(o){G.Mapa.say('У гардеробі: '+o.nm);call('win')}}},700);
})(typeof globalThis!=='undefined'?globalThis:window);

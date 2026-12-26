// До чого йдеш і як росте дім. Далеко в снігу зима тримає велетенський соняшник; до нього веде стежка, а кожен замок дорогою віддає одну дивину, якої нема більше ніде.
// Правил бою й збережень не чіпає: усе виходить із того, кого ти вже взяв (S.took), тож старі гравці одразу бачать своє. Нове поле лише S.cil: котру ціль уже показали здалеку.
(function(G){
'use strict';
const D=G.MD,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,TAU=Math.PI*2;
const mk=(w,h)=>{const c=G.mkCanvas?G.mkCanvas(w,h):document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
// замок: [дивина, де стане вдома x, y, клітинок в одиниці малюнка]
const DV={'-1_1':['snih',-2.6,3.3,.74],'1_0':['harbuz',2.9,-1,.72],'-1_0':['ryba',2.6,3.8,.63],'0_1':['verb',-0.6,5.2,.66],'-1_-1':['hryb',0.8,-6,.74],'0_-1':['vedm',0.1,-3.6,.74],
 '1_-1':['pich',2.4,-3.2,.66],'-2_1':['maiak',-4.8,-1.9,.66],'2_-1':['kavun',5,1.3,.61],'0_2':['choven',-4.9,-4.4,.64],'-1_2':['kyt',-5,4.2,.57],'2_-2':['kulia',-1.3,-7,.70]};
const CIL=[['2_-3','w1',-2.5,-2.6,.74,'соняшника','Соняшник'],['-6_2','w2',4.8,-3.4,.68,'півня','Півень'],['3_8','w3',5,4.3,.68,'дзвона','Дзвін'],['-9_-6','w4',-4.7,2.5,.72,'місяця','Місяць']];
const IM={snih:'сніговик',harbuz:'гарбузова хата',ryba:'риба в кризі',verb:'верблюд',hryb:'мухомор',vedm:'ведмідь',pich:'піч на санчатах',maiak:'маяк',kavun:'великий кавун',choven:'човен',kyt:'кит',kulia:'повітряна куля'};
const ALL=[],BY={};for(const id in DV){const[k,x,y,z]=DV[id];ALL.push(BY[id]={id,k:'d_'+k,x,y,z})}CIL.forEach((c,n)=>ALL.push(BY[c[0]]={id:c[0],k:'d_'+c[1],x:c[2],y:c[3],z:c[4],cil:n+1}));
const KY={};for(const o of ALL)KY[o.k]=o;
// перша ціль досяжна за вечір і стоїть у снігу, хоч би яка земля довкола
{const s=D.get('2_-3');s.p=1100;s.mis='zyma';const k0=D.krai;D.krai=(x,y)=>{const d=hyp(x-s.x,(y-s.y)*1.15);return d<7&&d+(D.vn(x*.5,y*.5,95)-.5)*3.4<5.2?'zyma':k0(x,y)};
 const l0=D.load;D.load=q=>{const r=l0(q);let z=0;try{z=JSON.parse(localStorage.getItem(D.KEY)||'null').cil|0}catch(e){}D.S.cil=cl(z,0,CIL.length);if(D.S.hurt['2_-3']>s.p)delete D.S.hurt['2_-3'];const e=D.S.pod;if(e&&e.f)e.f=Array.isArray(e.f)?e.f.filter(z=>typeof z==='string'&&/^-?\d{1,3}_-?\d{1,3}$/.test(z)&&!D.get(z).hole&&D.own(D.get(z))).slice(0,20):[];return r}}
const goal=()=>{const c=CIL.findIndex(c=>!D.own(D.get(c[0])));return c<0?null:{n:c+1,s:D.get(CIL[c][0]),it:BY[CIL[c][0]]}};

// ---- стежка: найдешевша дорога замками від моєї межі до цілі ----
const NB=j=>j&1?[[1,0],[-1,0],[0,1],[1,1],[0,-1],[1,-1]]:[[1,0],[-1,0],[0,1],[-1,1],[0,-1],[-1,-1]];
let pk=null,pe=null,pth=[];
function way(){if(pk===D.stamp&&pe===D.edge)return pth;pk=D.stamp;pe=D.edge;pth=[];const g=goal();if(!g)return pth;const me=D.me(),dist={[g.s.id]:0},prev={},done=new Set(),near=D.edge.size?D.edge:new Set(D.front().map(s=>s.id)),R=hyp(g.s.x,g.s.y)+26;
 for(;;){let b=null,q=1e9;for(const id in dist)if(!done.has(id)&&dist[id]<q){q=dist[id];b=id}if(!b)return pth;done.add(b);if(near.has(b)){for(let e=b;e;e=prev[e])pth.push(e);return pth}
  const s=D.get(b);for(const[u,v]of NB(s.j)){const o=D.get(s.i+u+'_'+(s.j+v));if(o.hole||o.me||D.own(o)||done.has(o.id)||hyp(o.x,o.y)>R)continue;const c=q+hyp(o.x-s.x,o.y-s.y)/8+.6*cl(D.force(o)/me,0,3);if(!(dist[o.id]<=c)){dist[o.id]=c;prev[o.id]=b}}}}
// скільки замків до цілі, коли не взято нікого
const tot={};const total=g=>{if(tot[g.n])return tot[g.n];const seen={'0_0':0},Q=['0_0'];while(Q.length){const a=Q.shift(),s=D.get(a);if(a===g.s.id)return tot[g.n]=seen[a];for(const[u,v]of NB(s.j)){const id=s.i+u+'_'+(s.j+v);if(id in seen||D.get(id).hole)continue;seen[id]=seen[a]+1;Q.push(id)}if(seen[a]>30)break}return tot[g.n]=9};
// на кого далі: стежкою, щойно до снаги; ні або щойно програв, то як вирішить мапа
const n0=D.next,t0=D.toward;D.next=()=>{const a=D.S.took.length&&D.S.pislia!=='lost'&&way()[0];if(a){const s=D.get(a);if(D.force(s)<=D.me()*(s.kr?1.5:D.S.n<10?.72:.95))return a}
 // із соняшником: туди, де посиплеться найбільше, тримаючись дороги до цілі
 if(lv()&&D.S.pislia!=='lost'){const g=goal(),w=way()[0];let b=null,q=-1e9;for(const s of D.front()){if(D.edge.size&&!D.edge.has(s.id))continue;const f=D.force(s)/D.me();if(f>.94&&!(s.kr&&f<=1.5))continue;const v=fall(s.id).length*.6+(s.id===w?1.6:0)+f*2-(f<.4?3:0)-(g?hyp(s.x-g.s.x,s.y-g.s.y)*.05:0)+(s.kr?99:0);if(v>q){q=v;b=s.id}}if(b)return b}
 // далі той, у кого є дивина: так і нове місце, і новий норов щоразу. З них найдужчий, що до снаги
 if(D.S.took.length&&D.S.pislia!=='lost'){let b=null,q=.36;for(const s of D.front()){const o=BY[s.id],f=D.force(s)/D.me();if(!o||o.cil||D.edge.size&&!D.edge.has(s.id))continue;if(f<=(D.S.took.length<3?.62:D.S.n<10?.72:.95)&&f>q){q=f;b=s.id}}if(b)return b}return n0()};
D.toward=s=>{const g=goal();return g&&s.id===g.s.id&&way()[0]||t0(s)};

// ---- що дає соняшник: інколи разом із замком здається слабший сусід. Рідко й потроху: один, а за корону двоє. Хто саме, вирішує місце, тож видно до бою ----
const lv=()=>CIL.reduce((n,c)=>n+(D.own(D.get(c[0]))?1:0),0),gravci=new Set(),p0=D.put;D.put=(id,q)=>{gravci.add(id);return p0(id,q)};// живі гравці самі не здаються
let fk='',fv=[],par={};
function fall(id){const k=id+'_'+D.stamp;if(k===fk)return fv;fk=k;fv=[];par={};const s=D.get(id),L=lv()+(s.kr?1:0);if(!L||s.me||s.hole||D.own(s)||!s.kr&&D.h2(s.i,s.j,61)>.2)return fv;const F=s.p*(s.kr?1.6:.92),N=[];for(const[u,v]of NB(s.j)){const o=D.get(s.i+u+'_'+(s.j+v));if(o.hole||o.me||o.kr||D.own(o)||gravci.has(o.id)||D.force(o)>=F)continue;N.push(o)}N.sort((a,b)=>D.force(b)-D.force(a));fv=N.slice(0,s.kr?2:1).map(o=>o.id);return fv}
// ті, що здались, приводять чверть того, що дав би бій; споруд і корон не дають
// що більше в тебе людей, то менша частка від нового: далі ростеш рівними кроками, а не разами
const HALM=8000,g0=D.gain;D.gain=s=>{const g=g0(s);return Math.round(Math.max(g/(1+Math.max(0,D.S.p-2000)/HALM),Math.min(g,.03*Math.min(s.p,D.S.p*1.3)*(s.kr?2:1))))};
const dar=id=>fall(id).reduce((n,o)=>n+Math.round(D.gain(D.get(o))*.25),0),zysk=id=>D.gain(D.get(id))+dar(id);
const tk=D.take;D.take=(id,quiet,pl)=>{const f=fall(id).slice(),ex=dar(id),g=D.gain(D.get(id)),e=tk(id,true,pl);if(!e)return e;const S=D.S;S.p+=g-S.pod.g;S.pod.g=g;if(f.length){const p=S.p,n=S.n,own=Object.assign({},S.own),pod=S.pod;for(const o of f)tk(o,true);S.p=p+ex;S.n=n;S.own=own;S.pod=pod;pod.f=f;pod.g+=ex}if(!quiet)D.save();return S.pod};
const skilky=n=>n===1?'Ще 1 здасться сам':'Ще '+n+' здадуться самі';
// показ: поки хвиля не дійшла, замок ще чужий
let hd=new Map(),up=[];
const start=(e,P)=>{hd=new Map();up=[];let m=0;for(const id of e.f||[]){const s=D.get(id),l=hyp(s.x-P[0],s.y-P[1]);hd.set(id,l);m=Math.max(m,l)}return Math.max(11.5,m?m+4.5:0)},hid=id=>hd.has(id),stop=()=>{hd.clear()},
 hits2=(rr,f)=>{for(const[id,l]of hd)if(rr>l-.6){hd.delete(id);up.push({id,t:0});f(D.get(id),up.length)}};

// ---- картинки ----
let E=null,img=null;const gh=new Map(),at=k=>k[0]==='d'&&k[1]==='_'&&img&&(G.DATLAS||{})[k.slice(2)]||null;
// білий силует: тінь зникає, лишається саме тіло
function ghost(k,c){let o=gh.get(k+c);if(o)return o;const m=at(k);if(!m)return null;o=mk(m[2],m[3]);const q=o.getContext('2d');q.drawImage(img,m[0],m[1],m[2],m[3],0,0,m[2],m[3]);const t=mk(m[2],m[3]);t.getContext('2d').drawImage(o,0,0);q.globalCompositeOperation='destination-in';for(let i=0;i<6;i++)q.drawImage(t,0,0);if(c){q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,m[2],m[3])}t.width=1;gh.set(k+c,o);return o}
// саме тіло дивини у квадраті зі стороною z, середина a,b; c: силует цим кольором
function icon(x,k,a,b,z,c){const m=at(k);if(!m)return;const e=z/Math.max(m[9],m[10]),w=m[9]*e,h=m[10]*e,s=ghost(k,c||'');x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(s,m[7],m[8],m[9],m[10],a-w/2,b-h/2,w,h);x.restore()}
// поки масштаб стоїть, картинку зменшуємо раз і далі лише копіюємо: гортати мапу не дорожче
const sm=new Map();let smc=0,smn=0;
const stand=(x,m,s,a,b,e,own,key)=>{const k=e/m[6];if(key&&smn>2){let o=sm.get(key);const d=E.v().d;if(!o){o=mk(m[2]*k*d,m[3]*k*d);const q=o.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(s,own?0:m[0],own?0:m[1],m[2],m[3],0,0,m[2]*k*d,m[3]*k*d);sm.set(key,o)}x.drawImage(o,a-m[4]*k,b-m[5]*k,o.width/d,o.height/d);return}x.drawImage(s,own?0:m[0],own?0:m[1],m[2],m[3],a-m[4]*k,b-m[5]*k,m[2]*k,m[3]*k)};

// ---- де що стоїть ----
const GR=[1,1,1.1,1.14,1.18,1.36];let sk=null,sg=0;const sp={};
// тіло дивини в клітинках, коли вона стоїть у x,y
const body=(o,x,y,z)=>{const m=(G.DATLAS||{})[o.k.slice(2)],k=(z||o.z)/m[6];return[x+(m[7]-m[4])*k,y+(m[8]-m[5])*k,m[9]*k,m[10]*k]};
let LL=null;const fresh=()=>{const g=GR[E.stage(D.me())];if(sk!==D.stamp||sg!==g){sk=D.stamp;sg=g;for(const k in sp)delete sp[k];LL=D.inBox(-24,-24,24,24).map(s=>({id:s.id,x:s.x,y:s.y,o:D.own(s),l:D.lord(s).id}))}return g};
// чи вся вона на моїй землі, далі від мотузки ніж e
const inn=(b,e)=>{for(const u of[0,.5,1])for(const v of[0,.5,1])if(D.land(b[0]+b[2]*u,b[1]+b[3]*v,LL)[0]<e)return false;return true};
// вдома: своє місце, а коли там ще чужа земля, то ближче до замку
function place(o){const g=fresh();let p=sp[o.k];if(p)return p;let q=1;for(;q>.62;q-=.06)if(inn(body(o,o.x*g*q,o.y*g*q),1.1))break;return sp[o.k]=[o.x*g*q,o.y*g*q]}
// місце, що чекає: лише там, де силует цілком на моїй траві й нікого не затуляє; нема такого, то й не малюємо
const hits=(a,b,e)=>a[0]<b[0]+b[2]+e&&b[0]<a[0]+a[2]+e&&a[1]<b[1]+b[3]+e&&b[1]<a[1]+a[3]+e;
function perep(o){const st=E.stage(D.me()),R=[1.65,1.95,2.2,2.45,2.7,3.4][st],h=[1,1.06,1.3,1.36,1.4,1.62][st],N=[[-R,-2.3-st*.15,R*2,2.3+st*.15+R*.62],[-1.3,1,2.6,1.1+st*.2]];for(const[x,y,q]of[[-2.35,.95,'hata'],[2.35,.95,'zuby'],[-2,-1,'koni']])if(D.S.own[q])N.push([x*h-.95,y*h-1.05,1.95,1.45]);for(const s of LL)if(s.o&&s.id!=='0_0')N.push([s.x-1.8,s.y-2,3.6,3.2]);for(const e of ALL)if(e!==o&&has(e))N.push(body(e,...place(e)));return N}
function wait(o,busy){const g=fresh(),k='?'+o.k;if(k in sp)return sp[k];const N=[...perep(o),...busy];
 let best=null,bq=1e9;const X0=o.x*g,Y0=o.y*g;for(const z of[1,.86,.72]){for(let y=-7;y<=6;y+=.4)for(let x=-6.4;x<=6.4;x+=.4){const d=hyp(x-X0,y-Y0);if(d>=bq)continue;const b=body(o,x,y,o.z*z);if(N.some(n=>hits(b,n,.25))||!inn(b,1.05))continue;bq=d;best=[x,y,o.z*z,b]}if(best)break}return sp[k]=best}
// де стати возові каравану: на своїй траві, і щоб напис над ним не затуляв ні хат, ні числа
function viz(x0,y0){fresh();if('viz'in sp)return sp.viz;const N=perep(null);for(const q in sp)if(q[0]==='?'&&sp[q])N.push(sp[q][3]);let best=null;for(const e of[.15,0]){let bq=1e9;for(let y=-6;y<=7;y+=.35)for(let x=-4.6;x<=4.6;x+=.35){const d=hyp(x-x0,y-y0);if(d>=bq)continue;const b=[x-1.1,y-1.15,2.5,1.3],l=[x-2.1,y-2.5,4.2,1.1];if(N.some(n=>hits(b,n,e)||hits(l,n,e*.5))||!inn(b,.8))continue;bq=d;best=[x,y]}if(best)break}return sp.viz=best||[x0,y0]}
// у господаря: з того боку, де нема ставка
const away=o=>{const s=D.get(o.id),d=s.mis==='lid'&&D.h2(s.i,s.j,43)>=.5?-1:1;return[s.x+d*(s.kr?3.5:2.75),s.y+(s.kr?.9:.7)]};
const has=o=>{const s=D.get(o.id);return D.own(s)};
// дерева не ростуть там, де стоятиме дивина
const HOLE=[];for(const o of ALL)HOLE.push([...away(o),1.5]);
const vilno=(a,b)=>{if(hyp(a,b)<9.4){if(hyp(a,b)<5.4)return false;for(const o of ALL)if(hyp(a-o.x*1.1,(b-o.y*1.1+.5))<1.75)return false}for(const h of HOLE)if(Math.abs(a-h[0])<2&&Math.abs(b-h[1])<2&&hyp(a-h[0],b-h[1]+.35)<h[2])return false;return true};

const hop=new Map();
// усі дивини, що видно: мої коло замку, чужі коло господарів, і бліді місця для наступної та для цілі
function sprites(Z,dt,nxt,sc){if(!img)return;const{X,Y,cam,W,H}=E.v(),x=E.x(),c=cam.c,g=goal(),wk=E.walk();if(c!==smc){smc=c;smn=0;sm.clear()}else smn++;for(const[k,a]of hop){a.t+=dt;if(a.t>.7)hop.delete(k)}
 const put=(o,p,e,s,al)=>{const m=at(o.k),a=X(p[0]),b=Y(p[1]);if(!m||a<-c*4||a>W+c*4||b<-c*2||b>H+c*6)return;const A=E.an.get(o.k)||hop.get(o.k),vk=o.cil||/harbuz|hryb|pich|maiak|kavun/.test(o.k),j=0;if(A&&A.t<.05)G.Hnu.grai(o.k,vk?.5:1);Z.push({b:b+c*.12,f(){if(s){const w=m[9]/m[6]*e*c*.62;x.save();x.beginPath();x.ellipse(X(p[0])+(m[7]+m[9]/2-m[4])/m[6]*e*c*.4,b-c*.05,w,w*.5,0,0,TAU);x.fillStyle='rgba(255,255,255,.16)';x.fill();x.setLineDash([c*.2,c*.17]);x.lineWidth=Math.max(1.5,c*.075);x.strokeStyle='rgba(255,255,255,.85)';x.stroke();x.restore()}x.save();x.translate(a,b);if(al)x.globalAlpha=al;{const F=!s&&G.Hnu.je(o.k)&&G.Hnu.kadr(o.k,o.k,img,m,'');if(F){const k=e*c/F.k;x.drawImage(F.c,-F.ax*k,-F.ay*k,F.c.width*k,F.c.height*k)}else stand(x,m,s||img,0,0,e*c,!!s,o.k+(s?'g':'')+e)}x.restore()}})};
 let np=null;for(const id of nxt&&!sc?[nxt,...way()]:way())if(BY[id]&&!BY[id].cil){np=BY[id];break}
 for(const o of ALL){const mine=has(o),lost=wk&&wk.new.includes(o.k);if(!mine||lost&&!wk.L.length)put(o,away(o),o.z*(o.cil?1:.94));if(mine){if(!lost)put(o,place(o),o.z)}
  }
 // спершу місце для цілі, тоді для наступної дивини
 if(g&&!lost0(wk,g.it)){const p=wait(g.it,[]);if(p)put(g.it,p,p[2],ghost(g.it.k,'#ffffff'),.5);if(np&&!sc){const q=wait(np,p?[p[3]]:[]);if(q)put(np,q,q[2],ghost(np.k,'#ffffff'),.55)}}}
const lost0=(wk,o)=>!!(wk&&wk.new.includes(o.k));

// кого зачепить: дуги від вибраного замку й соняшник над кожним, хто здасться
function padut(Z,sel,sc,dt){const{X,Y,cam}=E.v(),x=E.x(),c=cam.c,t=E.t();for(let i=up.length-1;i>=0;i--){const u=up[i];u.t+=dt;if(u.t>1.3){up.splice(i,1);continue}const s=D.get(u.id),k=Math.min(1,u.t/.18);Z.push({b:1e7+1,f(){x.globalAlpha=cl((1.3-u.t)/.4,0,1);icon(x,'d_w1',X(s.x),Y(s.y)-c*(2.3+u.t*.7),c*1.7*k);x.globalAlpha=1}})}
 if(sc||!sel)return;const f=fall(sel);if(!f.length||!D.near(D.get(sel)))return;f.forEach((id,i)=>{const s=D.get(id),a=D.get(par[id]||sel),dx=s.x-a.x,dy=s.y-a.y,l=hyp(dx,dy)||1,A=[a.x+dx/l*2,a.y+dy/l*1.6],B=[s.x-dx/l*2,s.y-dy/l*1.7],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2-l*.13;Z.push({b:1e6-2,f(){x.save();x.beginPath();x.moveTo(X(A[0]),Y(A[1]));x.quadraticCurveTo(X(mx),Y(my),X(B[0]),Y(B[1]));x.lineCap='round';x.lineWidth=c*.27;x.strokeStyle='rgba(51,35,63,.6)';x.stroke();x.lineWidth=c*.14;x.strokeStyle='#fff3c4';x.stroke();x.restore()}});Z.push({b:1e7,f(){icon(x,'d_w1',X(s.x),Y(s.y)-c*(2.5+(E.calm()?0:Math.abs(Math.sin(t*2.6+i))*.14)),c*1.7)}})})}

// стежка пунктиром, від межі до цілі; штрихи тихо повзуть туди, куди йти
function trail(sc,sel,t,calm){if(sc&&sc.k!=='tur')return;const w=way();if(!w.length||sel&&sel!==w[0]&&sel!==w[w.length-1])return;const e=D.edge.get(w[0]);if(!e)return;const{X,Y,cam}=E.v(),x=E.x(),c=cam.c,P=[[e.x,e.y]];for(const id of w){const s=D.get(id);P.push([s.x-.2,s.y+(s.kr?2.6:1.95)])}
 {const a=P[1],b=P[0],l=hyp(a[0]-b[0],a[1]-b[1])||1;b[0]+=(a[0]-b[0])/l*.5;b[1]+=(a[1]-b[1])/l*.5}
 const{W,H}=E.v();x.save();x.beginPath();for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(Math.max(X(a[0]),X(b[0]))<-c*2||Math.min(X(a[0]),X(b[0]))>W+c*2||Math.max(Y(a[1]),Y(b[1]))<-c*2||Math.min(Y(a[1]),Y(b[1]))>H+c*2)continue;x.moveTo(X(a[0]),Y(a[1]));const s=i%2?1:-1,mx=(a[0]+b[0])/2-(b[1]-a[1])*.13*s,my=(a[1]+b[1])/2+(b[0]-a[0])*.13*s;x.quadraticCurveTo(X(mx),Y(my),X(b[0]),Y(b[1]))}
 const z=Math.max(2.2,c*.15);x.lineCap='round';x.lineJoin='round';x.setLineDash([z*1.7,z*2.5]);x.lineDashOffset=calm?0:-t*z*1.6;x.lineWidth=z*2;x.strokeStyle='rgba(51,35,63,.62)';x.stroke();x.lineWidth=z*1.15;x.strokeStyle='#ffd23e';x.stroke();x.setLineDash([]);x.restore()}

// ---- значок цілі на краю: куди йти і скільки вже пройдено ----
let bp=null,bgo=0;
// Значок стоїть там, де пряма від середини екрана до дива перетинає край, і їде лише вздовж краю. Кнопка чи мінімапа на дорозі: зупиняється перед нею, а далі виринає з того боку, що ближче.
// S місце на краю (точок за годинниковою стрілкою від верхнього лівого кута), v наскільки він видимий, h диво вже на екрані, sd по який бік перешкоди стоїмо
function badge(K,u,land,nxt,f,Z=[],dt=1/60){const g=goal();if(!g||!img){bp=null;bgo=0;return}const{X,Y,W,H}=E.v(),x=E.x(),sa=K.sa,r=25*u,a0=X(away(g.it)[0]),b0=Y(g.s.y-1);
 const m=r+13*u,x0=m+sa.l,x1=W-m-sa.r,y0=m+sa.t,y1=H-m-sa.b,w=x1-x0,h=y1-y0,P=2*(w+h),cx=W/2,cy=H/2,o=bp&&bp.id===g.it.k?bp:null;
 const pt=q=>{q=(q%P+P)%P;return q<w?[x0+q,y0]:(q-=w)<h?[x1,y0+q]:(q-=h)<w?[x1-q,y1]:[x0,y1-(q-w)]};
 const pd=(p,q,z)=>Z.some(n=>p>n[0]-z&&p<n[0]+n[2]+z&&q>n[1]-z&&q<n[1]+n[3]+z),zas=q=>{const p=pt(q);return pd(p[0],p[1],r+3*u)};
 // диво видно: значок сідає на нього й гасне. Поріг із запасом, щоб на самій межі не блимало
 const e0=(o&&o.h?8:22)*u,tut=a0>e0&&a0<W-e0&&b0>e0&&b0<H-e0&&!pd(a0,b0,0);
 let dx=a0-cx,dy=b0-cy;if(!dx&&!dy)dy=-1;const k=Math.min(dx>0?(x1-cx)/dx:dx<0?(x0-cx)/dx:1e9,dy>0?(y1-cy)/dy:dy<0?(y0-cy)/dy:1e9),ia=cx+dx*k,ib=cy+dy*k;
 let S=Math.abs(ib-y0)<.01?ia-x0:Math.abs(ia-x1)<.01?w+ib-y0:Math.abs(ib-y1)<.01?w+h+x1-ia:w+h+w+y1-ib,sd=0;
 if(zas(S)){const kr=z=>{let q=0;while(q<P&&zas(S+z*(q+4)))q+=4;let l=q,t=q+4;for(let i=0;i<7;i++){const c=(l+t)/2;zas(S+z*c)?l=c:t=c}return t},A=kr(-1),B=kr(1);sd=A<B?-1:1;if(o&&o.sd&&o.sd!==sd&&Math.abs(A-B)<70*u)sd=o.sd;S+=sd<0?-A:B}
 // d: 0 на краю, 1 сів на диво й згас. j: 0 сховався, коли перескакує перешкоду. Решту часу значок рівно там, де каже пряма
 const q=bp=o||{id:g.it.k,S,d:tut?1:0,h:tut,sd,z:0,j:0},st=E.calm()?1:dt/.14;q.h=tut;q.d=cl(q.d+(tut?st*.5:-st*.5),0,1);
 {const z=Math.abs(((q.S-S)%P+P*1.5)%P-P/2);if(q.sd!==sd&&z>40*u)q.z=1}if(q.z){q.j-=st;if(q.j<=0||q.d>=1){q.j=0;q.z=0}}if(!q.z){q.S=S;q.sd=sd;q.j=Math.min(1,q.j+st)}
 bgo=q.d>0&&q.d<1||q.j<1&&q.d<1||q.z?1:0;if(q.d>=1)return;
 let[a,b]=pt(q.S);const zd=q.d*q.d*(3-2*q.d);a+=(a0-a)*zd;b+=(b0-b)*zd;const vy=q.j*(1-Math.max(0,q.d*2-1)),mz=q.j*(2-q.j)*(1-.45*zd);if(vy<=0)return;
 const t=Math.atan2(b0-b,a0-a),n=Math.max(total(g),1),dn=cl(n-way().length,0,n);x.save();x.globalAlpha=cl(vy*1.6,0,1);x.translate(a,b);x.scale(mz,mz);
 x.save();x.rotate(t);x.beginPath();x.moveTo(r+12*u,0);x.lineTo(r-3*u,-12*u);x.lineTo(r-3*u,12*u);x.closePath();x.lineJoin='round';x.lineWidth=3*u;x.strokeStyle=x.fillStyle='#ffcb30';x.shadowColor='transparent';x.stroke();x.fill();x.restore();
 x.beginPath();x.arc(0,2.5*u,r+1*u,0,TAU);x.fillStyle='rgba(51,35,63,.30)';x.fill();x.beginPath();x.arc(0,0,r,0,TAU);x.fillStyle='#fffaf0';x.fill();
 // обід: по дузі на кожен замок дорогою
 for(let i=0;i<n;i++){const j=TAU/n,s=n>1?.13:0;x.beginPath();x.arc(0,0,r-3.2*u,-TAU/4+i*j+s,-TAU/4+(i+1)*j-s);x.lineCap='round';x.lineWidth=5*u;x.strokeStyle=i<dn?'#f0a81c':'#e6d9bd';x.stroke()}
 icon(x,g.it.k,0,0,r*1.42);x.restore();q.a=a;q.b=b;q.t=t;if(!q.h)K.hit('cil',a-r,b-r,r*2,r*2,()=>f(g.s.id))}

// раз на ціль: політ до неї й назад
const want=()=>{const g=goal();return g&&img&&D.S.took.length&&(D.S.cil|0)<g.n?g:null};
function tur(sc,dt){const g=D.get(sc.s.id),o=BY[g.id],{cam,cN,land}=E.v(),calm=E.calm(),T=calm?.4:1,Q=T+1.1;if(!sc.on){sc.on=1;D.S.cil=o.cil;D.save();E.fly((away(o)[0]+g.x)/2,g.y-.6,cN*.92,T)}
 if(!sc.a&&sc.t>T){sc.a=1;hop.set(o.k,{t:0});[74,79,83,86].forEach((n,i)=>E.snd('lu',n,.3,i*.1))}
 if(!sc.b&&(sc.t>Q||sc.fast)){sc.b=sc.t;const z=D.next(),s=z&&D.get(z);E.fly(s?s.x*.5:0,s?s.y*.5+.6:.8,cN,sc.fast?.6:T);sc.d=sc.fast?.6:T}
 return!!sc.b&&!cam.to}
// торкнув дивину: своя підстрибне, чужа покаже господаря
function tap(a,b,pick){if(!img)return false;const{X,Y,cam}=E.v();let t=null,q=1;for(const o of ALL){const m=at(o.k),mine=has(o),p=mine?place(o):away(o),e=o.z*cam.c/m[6],w=Math.max(20,m[9]*e/2),h=Math.max(20,m[10]*e/2),cx=X(p[0])+(m[7]+m[9]/2-m[4])*e,cy=Y(p[1])+(m[8]+m[10]/2-m[5])*e,z=Math.max(Math.abs(a-cx)/w,Math.abs(b-cy)/h);if(z<q){q=z;t=o}}
 if(!t)return false;if(!has(t)){pick(t.id);return true}hop.set(t.k,{t:0});if(t.cil&&E.say)E.say('Часом здасться ще один');const n=ALL.indexOf(t);[0,1,2].forEach(i=>E.snd('lu',[62,65,67,69,72,74,77][(n+i*2)%7]+(n%2?12:0),.28,i*.08));return true}

G.Dyva={fall,zysk,skilky,lv,start,hid,stop,hits2,padut,ALL,BY,CIL,goal,way,want,tur,trail,sprites,badge,get znachok(){return bp},tap,vilno,place,away,has,at,viz,icon,total,busy:()=>hop.size>0||!!bgo||up.length>0,
 of:id=>BY[id]||null,z:k=>KY[k]?KY[k].z:.6,stand(x,k,a,b,e){const m=at(k);if(!m)return false;stand(x,m,img,a,b,e);return true},
 // '' значить: скаже сама мапа (добий, майже рівний, найслабший)
 sub(id){const g=goal(),w=way(),o=BY[id],n=fall(id).length;if(D.S.hurt[id])return'';if(n&&!(g&&w[0]===id&&w.length===1))return skilky(n);if(g&&w[0]===id)return w.length===1?CIL[g.n-1][6]+' тут':(g.n===1?'Дорогою до дива':'Дорогою до '+CIL[g.n-1][5]);return o&&!o.cil&&D.force(D.get(id))<=D.me()*.72?'Там '+IM[o.k.slice(2)]:''},
 // мій замок: усе зібране, а чого ще нема, темніє силуетом
 row(x,l,y,w,u){const n=ALL.length,k=8,q=w/k;ALL.forEach((o,i)=>{const a=l+q*(i%k+.5),b=y+(i/k|0)*46*u;icon(x,o.k,a,b,Math.min(40*u,q-5*u),has(o)?0:'#dccfb4')})},
 env(e){E=e},set(i){img=i;gh.clear();sm.clear()},load(v,f){if(img||!G.Image)return;const q=new Image();q.onload=()=>{img=q;gh.clear();sm.clear();f()};q.src='img/dyva.webp?v='+v}};
})(typeof globalThis!=='undefined'?globalThis:window);

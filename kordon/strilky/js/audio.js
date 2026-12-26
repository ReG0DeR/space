// Звук: усе твориться тут, жодного файлу. Інструменти рахуємо один раз (лютня, цимбали, сопілка, ліра, бубон), далі нота коштує два вузли.
// Усе в одній родині: ре мінор / фа мажор, і удари ланцюга беруть ноти з тієї ж гами, тож не сперечаються з музикою.
// Мелодії свої, написані для гри. Спільне обличчя: стрибок угору й назад (ре-ля-ля-ре), наче двоє помінялись місцями.
(function(G){
'use strict';
// гучність: повзунок 0..1 для кожного, set.vs ефекти, set.vm музика. Вухо чує як p^0,6, тож підсилення це v^(5/3): половина повзунка звучить удвічі тихіше
const set=()=>G.S.d.set,VK={snd:'vs',mus:'vm'},DEF=.78,okv=x=>typeof x==='number'&&x>0&&x<=1,lvl=k=>{const x=set()[VK[k]];return okv(x)?x:DEF},ear=k=>Math.pow(lvl(k),5/3);
const on=()=>!!set().snd,mon=()=>!!set().mus,vS=()=>on()?1.2*ear('snd')*MIX[1]:0,vM=()=>ear('mus')*MIX[0];
let vT=-9;const back={};
let AC=null,out=null,sbus=null,mus=null,ech=null,nb=null,duck=1,froz=0,seenT=-1;const B={},rnd=Math.random;
const hz=m=>440*Math.pow(2,(m-69)/12),ri=n=>rnd()*n|0;
// гама ланцюга: п'ять ступенів. На королівських полях четвертий вищий, як і в тамтешній музиці
const PENT=[0,3,5,7,10],PK=[0,3,6,7,10];
const nm=i=>{const p=cur&&cur.id==='korol'?PK:PENT;return 62+p[((i%5)+5)%5]+12*Math.floor(i/5)},note=i=>hz(nm(i));

// ---- контекст: народжується лише від дотику ----
// Телефон сам забирає звук: сховали вкладку, замкнули екран, подзвонили. Вернути його він може не захотіти, тож пам'ятаємо:
// asleep приспали самі; ask відколи просимо прокинутись, а він мовчить; stale контекст хоч раз засинав, і вірити йому на слово вже не можна
let asleep=false,ask=0,tried=-9e9,stale=false,seenW=0,smp=0;const wt=()=>globalThis.performance?performance.now():Date.now();
function make(){const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;const me=AC=new C();froz=0;seenT=-1;seenW=wt();ask=0;stale=false;
 AC.onstatechange=()=>{if(AC===me&&me.state!=='running')stale=true};
 // у нового контексту годинник з нуля: усе, що звірялось зі старим, теж спочатку, інакше ефекти мовчать стільки, скільки жив старий
 lastS=lastH=vT=-9;hT=pT=0;hV=1;pend='';for(const o of[cur,...olds])if(o)mem[o.id]={p:o.p,i:o.i};
 const k=AC.createDynamicsCompressor(),end=AC.createGain();try{k.threshold.value=-9;k.knee.value=8;k.ratio.value=12;k.attack.value=.002;k.release.value=.16}catch(e){}end.gain.value=.62;k.connect(end);end.connect(AC.destination);
 out=AC.createGain();out.gain.value=vS();out.connect(k);out.v=vS();sbus=AC.createGain();sbus.connect(out);
 // дві короткі затримки з м'яким зрізом: усе лунає в одній кімнаті, а не впритул до вуха
 if(AC.createDelay){const w=AC.createGain(),l=AC.createBiquadFilter();w.gain.value=.3;l.type='lowpass';l.frequency.value=2600;sbus.connect(w);for(const[t,g]of[[.043,.42],[.071,.36]]){const d=AC.createDelay(.2),b=AC.createGain();d.delayTime.value=t;b.gain.value=g;w.connect(d);d.connect(l);d.connect(b);b.connect(d)}l.connect(out)}mus=AC.createGain();mus.gain.value=.0001;mus.v=0;mus.connect(k);
 // відлуння лише для мелодії: одна затримка на всю музику
 if(AC.createDelay){ech=AC.createGain();ech.gain.value=.2;const d=AC.createDelay(1),f=AC.createBiquadFilter(),b=AC.createGain();d.delayTime.value=.31;f.type='lowpass';f.frequency.value=2200;b.gain.value=.32;ech.connect(d);d.connect(f);f.connect(mus);f.connect(b);b.connect(d)}else ech=null;
 if(!nb){nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;orders()}
 cur=null;olds.length=gone.length=0;ends.length=0}
const nudge=()=>{const t=tried=wt();ask=ask||t;const r=AC.resume&&AC.resume();if(r&&r.catch)r.catch(()=>{})};
function renew(){const o=AC;AC=null;try{const r=o&&o.close&&o.close();if(r&&r.catch)r.catch(()=>{})}catch(e){}make();if(AC&&AC.state!=='running')nudge()}
// дотик. Просили прокинутись понад .4 с тому, а він спить, або каже «граю», а годинник стоїть: беремо новий, інструменти вдруге не рахуються
// auto: повернулись на вкладку. Без дотику контексту не створюємо, лише просимо
function wake(auto){try{asleep=false;const t=wt(),q=AC&&AC.state;if(auto===1){if(AC&&q!=='running'&&q!=='closed')nudge();return}
  if(!AC||q==='closed'||q==='running'&&froz>20&&t-seenW>600||q!=='running'&&ask&&t-ask>400)renew();else if(q!=='running')nudge()}catch(e){AC=null}}
function sleep(){asleep=true;ask=0;froz=0;stale=true;try{if(AC&&AC.suspend){const r=AC.suspend();if(r&&r.catch)r.catch(()=>{})}}catch(e){}}
// заснув сам, хоч гра на екрані (сховали й тут-таки вернулись, скінчився дзвінок): тихенько просимо раз на .7 с
function doze(){if(AC&&!asleep&&AC.state!=='running'&&AC.state!=='closed'&&wt()-tried>700)try{nudge()}catch(e){}}
const live=()=>AC&&AC.state==='running';

// ---- інструменти: по одному буферу за кадр, щоб слабкий телефон не затнувся ----
const SR=24000,todo=[];let sd=11;const sr=()=>{sd=sd*16807%2147483647;return sd/1073741823.5-1};
function keep(n,m,d,o={}){let p=0,e=0;const w=Math.min(d.length,SR*.25|0);for(let i=0;i<d.length;i++)p=Math.max(p,Math.abs(d[i]));for(let i=0;i<w;i++)e+=d[i]*d[i];
 // однакова гучність у всіх висот, але пік не вище .95
 const k=Math.min(.95/p,(o.r||.2)/Math.sqrt(e/w));for(let i=0;i<d.length;i++)d[i]*=k;if(!o.l){for(let i=0;i<24;i++)d[i]*=i/24;const q=Math.min(900,d.length>>2);for(let i=0;i<q;i++)d[d.length-1-i]*=i/q}
 const b=AC.createBuffer(1,d.length,SR);b.getChannelData(0).set(d);(B[n]=B[n]||[]).push({m,b,l:o.l,s:d.length/SR})}
// струна: шум бігає в кільці й гасне (Карплус і Стронґ)
function pluck(m,sec,bri,hold){const f=hz(m),N=SR/f-.5,I=Math.floor(N),fr=N-I,L=I+2,r=new Float32Array(L),d=new Float32Array(sec*SR|0);let q=0;for(let i=0;i<L;i++){q+=(sr()-q)*bri;r[i]=q}const pk=Math.max(1,I*.17|0),c=r.slice();for(let i=0;i<L;i++)r[i]=c[i]-.75*c[(i-pk+L)%L];
 let w=0,l=0;const g=Math.pow(.001,1/(f*hold));for(let i=0;i<d.length;i++){const a=r[(w-I+L*2)%L],b=r[(w-I-1+L*2)%L],y=a*(1-fr)+b*fr,z=(y+l)*.5*g;l=y;r[w]=z;w=(w+1)%L;d[i]=z}
 // подушечкою пальця, а не нігтем: зрізаємо дзвінкий верх, округляємо початок і вирівнюємо перший удар із хвостом
 const c1=1-Math.exp(-2*Math.PI*(m<50?1700:Math.max(3400,f*4.5))/SR);let a=0,b=0;for(let i=0;i<d.length;i++){a+=(d[i]-a)*c1;b+=(a-b)*c1;const t=i/SR;d[i]=b*(1-.62*Math.exp(-t/.07))*(t<.012?.5-.5*Math.cos(Math.PI*t/.012):1)}return d}
// цимбали: по дві струни на ноту, ледь розстроєні
function dulc(m,sec){const f=hz(m),d=new Float32Array(sec*SR|0);for(const dt of[-.0009,.0011])for(let h=1;h<8;h++){const w=2*Math.PI*f*(1+dt)*h*Math.sqrt(1+.0005*h*h)/SR;if(w>2.6)break;const a=Math.sin(Math.PI*h*.13)/Math.pow(h,.75),k=Math.exp(-6.9*Math.pow(h,.75)/(sec*SR*.95));let s=0,c=1,e=a;const S=Math.sin(w),C=Math.cos(w);for(let i=0;i<d.length;i++){d[i]+=s*e;const t=s*C+c*S;c=c*C-s*S;s=t;e*=k}}
 for(let i=0;i<260;i++)d[i]+=sr()*.1*(1-i/260);for(let i=0;i<120;i++)d[i]*=.5-.5*Math.cos(Math.PI*i/120);return d}
// одна хвиля в таблиці: далі лише читаємо, без синусів щокроку
const cyc=(H,ph=()=>0)=>{const T=new Float32Array(1025);for(let h=1;h<=H.length;h++)for(let i=0;i<1025;i++)T[i]+=H[h-1]*Math.sin(2*Math.PI*(h*i/1024+ph(h)));return T},look=(T,p)=>{p=(p-Math.floor(p))*1024;const i=p|0;return T[i]+(T[i+1]-T[i])*(p-i)};
// сопілка: рівно ціле число коливань за секунду, тож кільце 1 с без шва
function pipe(m){const F=Math.round(hz(m)),n=SR*1.3|0,d=new Float32Array(n),W=cyc([1,.3,.13,.05,.02]),V=cyc([1]),ph=.0035*F/5/6.2832;let q=0,z=0;const br=new Float32Array(SR);for(let k=0;k<2;k++)for(let i=0;i<SR;i++){q+=(sr()-q)*.5;z+=(q-z)*.08;br[i]=q-z}
 for(let i=0;i<n;i++){const t=i/SR;d[i]=look(W,F*t-ph*look(V,5*t+.25))*(1+.09*look(V,5*t))+br[i%SR]*(.1+.5*Math.exp(-t*38))}return[d,69+12*Math.log2(F/440)]}
// ліра: гудіння під королівською музикою
function drone(m){const F=Math.round(hz(m)),n=SR*1.1|0,d=new Float32Array(n),H=[];for(let h=1;h<16;h++)H.push((h%2?1:.6)/Math.pow(h,.7)*(1+1.6*Math.exp(-Math.pow((h*F-900)/420,2))));const W=cyc(H,h=>h*h*.13),V=cyc([1]);for(let i=0;i<n;i++)d[i]=look(W,F*i/SR)*(1+.14*look(V,4*i/SR));return[d,69+12*Math.log2(F/440)]}
const hit1=(sec,f)=>{const d=new Float32Array(sec*SR|0);for(let i=0;i<d.length;i++)d[i]=f(i/SR);return d};
// голос: пилка крізь два форманти, що сповзають. k: 0 «ой» згори вниз, 1 бурчить знизу вгору
const VO=[[260,700,1500],[190,560,1150],[330,900,2100],[230,640,1750],[165,560,1150]];
function talk(c,k){const q=VO[c],n=SR*.3|0,d=new Float32Array(n),st=[[0,0],[0,0]];let p=0;for(let i=0;i<n;i++){const u=Math.min(1,i/(SR*.17)),f=q[0]*(k?.85*Math.pow(1.47,u):1.35*Math.pow(.59,u));p+=f/SR;p-=p|0;const x=2*p-1;let y=0;for(let j=0;j<2;j++){const F=q[j+1]*(j?1:1.3)*Math.pow(j?.7:.54,u),w=2*Math.PI*F/SR,a=Math.sin(w)/8,z=st[j],o=(a*x+z[0])/(1+a);z[0]=z[1]+2*Math.cos(w)*o;z[1]=-a*x-(1-a)*o;y+=o}d[i]=y*Math.min(1,i/(SR*.012))}return d}
function orders(){if(todo.length||B.kl)return;const q=f=>todo.push(f);
 q(()=>{let a=0;keep('kl',72,hit1(.12,t=>Math.sin(6.283*820*t)*Math.exp(-t*60)+.7*Math.sin(6.283*1410*t)*Math.exp(-t*85)+sr()*.3*Math.exp(-t*400)),{r:.12})});
 q(()=>{let p=0,l=0;keep('bu',60,hit1(.3,t=>{p+=6.283*(150+170*Math.exp(-t*30))/SR;l+=(sr()-l)*.25;return Math.sin(p)*Math.exp(-t*15)+.45*Math.sin(p*2.3)*Math.exp(-t*26)+l*1.1*Math.exp(-t*55)}),{r:.2})});
 q(()=>{let l=0;keep('dz',60,hit1(.16,t=>{const s=sr();l+=(s-l)*.55;return(s-l)*Math.exp(-t*30)+.25*(Math.sin(6.283*5300*t)+Math.sin(6.283*7150*t))*Math.exp(-t*34)}),{r:.09})});
 for(const m of[75,68,82,61,54,47,40])q(()=>keep('lu',m,pluck(m,m<50?1.6:1.5,m>66?.42:.34,m>66?1.7:2.1)));
 for(const m of[74,80,86,67])q(()=>keep('cy',m,dulc(m,1.5)));
 for(const m of[74,80,86])q(()=>{const[d,k]=pipe(m);keep('so',k,d,{l:[.25,1.25]})});
 for(let c=0;c<5;c++){q(()=>keep('oi',c,talk(c,0),{r:.16}));q(()=>keep('gm',c,talk(c,1),{r:.16}))}
 for(const m of[50,57])q(()=>{const[d,k]=drone(m);keep('li',k,d,{l:[.05,1.05]})})}
// скільки голосів звучить: у бурі подій дрібні пропускаємо
let spy=null,only='',anti=false;const ends=[];const busy=()=>{const t=AC.currentTime;let n=0;for(let i=0;i<ends.length;i++)if(ends[i]>t)ends[n++]=ends[i];return ends.length=n};
// нота інструмента
function pl(I,m,v,t,d,bus,e){const Z=B[I];if(!Z||!live()||only&&only.includes(I)===anti)return;let z=Z[0];for(const q of Z)if(Math.abs(q.m-m)<Math.abs(z.m-m))z=q;const s=AC.createBufferSource(),g=AC.createGain(),r=Math.pow(2,(m-z.m)/12);s.buffer=z.b;s.playbackRate.value=r;let end;
 if(z.l){s.loop=true;s.loopStart=z.l[0];s.loopEnd=z.l[1];const a=I==='li'?.25:.03,b=I==='li'?.3:.07;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,Math.max(t+a,t+d-.02));end=Math.max(t+a,t+d-.02)+b;g.gain.linearRampToValueAtTime(0,end)}
 else{const L=z.s/r;g.gain.setValueAtTime(v,t);if(d&&d+.12<L){g.gain.setValueAtTime(v,t+d);end=t+d+.12;g.gain.linearRampToValueAtTime(0,end)}else end=t+L}
 s.connect(g);g.connect(bus);if(e&&ech)g.connect(ech);if(spy)spy(I,m,v,t,d,bus===sbus?1:0);s.start(t);s.stop(end+.01);ends.push(end)}

// ---- музика ----
// запис: літера й довжина у восьмих; c це до другої октави, c' третьої, z тиша, ^ дієз, _ бемоль. Акорди по такту, через крапку два на такт
const DOR=[0,2,3,5,7,9,10],MIN=[0,2,3,5,7,8,10],UKR=[0,2,3,6,7,9,10];
const CH={Dm:[2,5,9],F:[5,9,0],C:[0,4,7],G:[7,11,2],Am:[9,0,4],Bb:[10,2,5],Gm:[7,10,2],E:[4,8,11],D5:[2,9,2]};
// arp: струни такту за номером звука акорду; ba: бас r корінь, 5 квінта, o октава; dr: B бубон, b тихо, j бляшки, k дерево
// form: частина, хто веде, супровід (a струни, b бас, d бубон, h друга, o дзвін згори, w ліра, v прикраси); ~N відпочинок N с
const TU={
 menu:{e:.2,n:6,sc:DOR,v:.84,arp:['021321','021312'],ba:['r..5..'],dr:['B.jb.j','B.jb.b'],
  A:["d2 a a2 d|g f e f3|c2 g g2 c|f e d e3|f2 c' c'2 f|a g f g3|a2 f g2 e|d2 c d3",'Dm F C Am F C F.C Dm'],
  B:["a3 c'3|g2 a g3|b3 d'3|a4 f g|a2 g f2 a|b2 a g2 b|a2 g e2 c|e2 f e3",'F C G Dm F G Am Am'],
  C:["d' c' a c'3|a g f a3|g f d g3|f e c e3|f g a c'3|d' c' b d'3|c' b g a g e|f e c d3",'Dm F G Am F G C.Am Dm'],
  D:["a6|g6|b6|a3 e3|f6|c'6|g3 e3|d6",'Dm C G Am F F C.Am Dm'],
  form:[['I lu a','A lu ab','A so abdh','B so abd','A cy abdo','C lu abdv','D so ab','A so abdhv','C cy abdh'],['D so ab','A cy abd','C so abdv','B lu abdh','A so abdho','D cy abo','C so abdhv','A lu abdv']]},
 pole0:{e:.235,n:6,sc:DOR,v:.9,arp:['012321','013231'],ba:['r.....','r..5..'],dr:['b.....'],
  A:["d3 a3|a3 d3|g f e f3|z6|c3 g3|g3 c3|f e d e3|z6",'Dm Dm F Dm C C Am Am'],
  B:["f3 c'3|c'3 f3|a g f g3|z6|a2 f g2 e|f2 d e2 c|d6|z6",'F F C C F.C Dm.Am Dm Dm'],
  C:["a2 g a3|z6|g2 f g3|z6|f2 e f3|e2 d c3|d6|z6",'Dm Dm C C F Am Dm Dm'],
  form:[['I lu a','A lu ab','B so ab','C cy ab','A so ab','B lu abo','C so abh','~13'],['C lu ab','A cy ab','B so abh','I cy a','C so abv','A lu abo','~15']]},
 pole1:{e:.27,n:8,sc:DOR,v:.98,arp:['0.1.2.1.','0.2.1.3.'],ba:['r.......','r...5...'],dr:['b.......'],
  A:["a3 g a2 d2|b3 a g4|a3 g f2 c2|e3 f g4|a3 b c'2 a2|b2 a2 g2 d2|e2 c'2 b2 g2|a6 z2",'Dm G F C Dm G Am.G Am'],
  B:["c'3 b a2 f2|g6 z2|f3 g a2 d2|e6 z2|c'3 a c'2 d'2|b4 g4|g2 e2 c2 e2|d6 z2",'F C Dm Am F G C.Am Dm'],
  C:["z4 a2 d2|z8|z4 g2 c2|z8|z4 c'2 f2|z4 b2 g2|e4 g4|a6 z2",'Dm Dm C C F G Am Am'],
  form:[['A lu ab','B so ab','C cy ab','A so abh','B cy ab','~12'],['C so ab','A cy abo','B lu abv','A so abv','~14']]},
 pole2:{e:.255,n:8,sc:MIN,v:1,arp:['..1...2.','.1...3..'],ba:['r.....5.','r.......'],dr:['...k....','......k.'],
  A:["d z a z a z d z|f z e z d2 z2|d z _b z _b z d z|a z g z f2 z2|g z d' z _b z g z|a z f z a2 z2|e z g z e z c z|d2 z6",'Dm Dm Bb F Gm Dm Am Dm'],
  B:["a6 g2|f4 d4|_b6 a2|g4 z4|a6 f2|g4 e4|f2 e2 c2 e2|d6 z2",'Dm Bb Gm C F C F.Am Dm'],
  form:[['A cy ab','B so ab','A lu abd','B so abd','I cy a','A cy abdo','~13'],['B lu ab','A cy abd','B so abh','A lu abo','B cy ab','~12']]},
 pole3:{e:.22,n:8,sc:MIN,v:.82,arp:['0.x.0.x.','0.x.0.xx'],ba:['r...5...'],dr:['b..kb.k.','b..kb...'],
  A:["f c' c' f a2 z2|g a g e g2 z2|d a a d f2 z2|e f e c e2 z2|f g a _b c'2 a2|_b a g a _b2 g2|a g e g c2 e2|f4 z4",'F C Dm C F Gm C F'],
  B:["a2 f a d'2 a2|_b2 g _b d'2 _b2|g2 e g c'2 g2|a2 f g a4|f2 a f d2 f2|g2 _b a g4|e2 g e c2 e2|f4 z4",'Dm Gm C F Dm Gm C F'],
  form:[['I lu a','A lu ab','B so ab','A cy abd','B lu abdh','A so abd','~12'],['B cy ab','A so abdv','I lu ab','B so abdh','A lu abdo','~14']]},
 pole4:{e:.27,n:6,sc:DOR,v:1,arp:['0.2.3.','0.3.2.'],ba:['r.....'],dr:[''],
  A:["d'4 a2|a4 d'2|c'4 e2|e4 c'2|a2 c'2 a2|b6|g2 a2 e2|f6",'Dm Dm Am Am F G Am Dm'],
  B:["f2 _b2 d'2|c'4 a2|_b2 g2 d2|a6|_b4 f2|g4 e2|c2 e2 g2|d6",'Bb F Gm Dm Bb C C Dm'],
  C:["z6|a2 f2 z2|z6|g2 e2 z2|z6|b2 d'2 z2|c'2 b2 g2|a6",'Dm Dm C C G G Am Am'],
  form:[['A cy a','B so ab','C cy ab','A so ab','B cy abo','A lu abh','~13'],['C so ab','B lu ab','A cy abo','B so abh','C cy a','A so abv','~15']]},
 selo:{e:.25,n:6,sc:MIN,v:.92,arp:['..x.x.','..x.2.'],ba:['r.....','5.....'],dr:['b.....','..j.j.'],
  A:["f4 c'2|c'4 a2|_b4 a2|g6|d'4 _b2|a4 f2|g2 f2 e2|f6",'F F Gm C Bb F C F'],
  B:["a2 d'2 a2|c'4 a2|_b2 d'2 _b2|a6|g2 _b2 g2|f4 a2|g2 c'2 e2|g6",'Dm Am Bb F Gm Dm C C'],
  C:["c'4 d'2|c'4 a2|_b4 c'2|_b4 g2|a2 _b2 a2|f4 d2|e2 f2 g2|f6",'F F Gm C Dm Bb C F'],
  form:[['A lu ab','A so abh','B cy ab','A so abd','C so abdh','B lu abv','A cy abo','C lu abd'],['B so ab','C cy ab','A so abhv','C lu abh','B cy abd','A so abh','C so abdv','A lu abdo']]},
 korol:{e:.245,n:8,sc:UKR,v:.86,arp:['0..0..0.','0..0.0..'],ba:['r..r..5.','r..r.5..'],dr:['B..b..b.','B..b.bk.'],
  A:["d2 a2 ^g a z2|f e d e f2 z2|e2 b2 ^g b z2|a ^g f e d2 z2|f2 c'2 b c' z2|b ^g e ^g b2 z2|a2 ^g f e2 f e|d4 z4",'D5 Dm E Dm F E D5.Am D5'],
  B:["a6 ^g a|f4 d4|^g6 b ^g|e6 z2|c'6 b a|a4 f4|^g2 b2 ^g2 e2|a6 z2",'D5 Dm E Am F Dm E Am'],
  C:["z4 a ^g a z|z8|z4 f e f z|z8|z4 b ^g b z|z8|z2 a ^g f e f e|d2 z6",'D5 D5 Dm Dm E E D5 D5'],
  form:[['C lu bw','A so abdw','B so abd','C cy bdw','A cy abdwo','B lu abdv','~9'],['A lu abdw','C so bd','B cy abdw','A so abdhw','B so abdv','C cy bw','~10']]},
 final:{e:.2,n:8,sc:DOR,v:.86,arp:['0.x.0.x.','0.xx0.xx'],ba:['r...5...','r...5.o.'],dr:['B.jkB.j.','B.jkBjjk'],
  A:["d a a d f g a g|f e f g a2 d2|c g g c e f g f|e c d e g2 c2|f c' c' f a b c' b|a f a b d'2 b2|a g f a g f e g|f e d c d2 d2",'Dm Dm C C F G F.C Dm'],
  B:["c'2 a c' c'2 a c'|c' b a g a2 f2|b2 g b b2 g b|b a g f g2 e2|a2 e a a2 e a|a g f e f2 a2|g a b g a g f e|d f a f d2 d2",'F F G G.C Am F G.Am Dm'],
  C:["d' d' c' a c' c' a g|a a g f a2 a2|d' d' c' a c' c' a g|g g f e g2 g2|f g a c' b a g a|b c' d' b g2 b2|c' b a g f e c e|d e f e d2 d2",'Dm F Dm C F.G G Am Dm'],
  form:[['A cy abd','A so abdh','B so abdv','C cy abdh','A lu abdo','B cy abdh','C so abdhv','A so abdho'],['C so abdh','B lu abdv','A cy abdh','C lu abdo','B so abdh','A so abdv']]},
 kazka:{e:.27,n:6,sc:MIN,v:.86,arp:['0.1.2.','0.2.1.'],ba:['r.....'],dr:[''],
  A:["a4 d2|d4 a2|g2 f2 e2|f6|c'4 f2|e4 g2|a2 g2 e2|d6",'Dm Dm C F F C Am Dm'],
  B:["d2 f2 _b2|a4 f2|g2 _b2 a2|a6|_b2 a2 g2|f4 c2|e2 d2 e2|d6",'Bb F Gm Dm Gm F C Dm'],
  form:[['A so a','A lu ab','B so ab','A cy ab','B lu abh','A so abh'],['B so a','A cy ab','B lu ab','A so ab','B cy abh','A lu ab']]}};
const LET={c:72,d:74,e:76,f:77,g:79,a:81,b:83};
const parts={};
// «d2 a a2 d|…» у ноти [початок, висота, довжина] у восьмих
function read(id,p){const k=id+p;if(parts[k])return parts[k];const T=TU[id],[m,c]=T[p],N=[];m.split('|').forEach((bar,i)=>{let t=i*T.n;for(const w of bar.split(' ')){const q=/^([_^]?)([a-gz])('?)(\d*)$/.exec(w),d=+(q[4]||1);if(q[2]!=='z')N.push([t,LET[q[2]]+(q[1]==='^'?1:q[1]==='_'?-1:0)+(q[3]?12:0),d]);t+=d}});return parts[k]={N,C:c.split(' ').map(z=>z.split('.')),bars:m.split('|').length}}
// чотири звуки акорду поруч, найнижчий десь біля ре першої октави
function voicing(c){let b=null,bv=99;for(let r=0;r<3;r++){const o=[];let m=57;for(let i=0;i<4;i++){const pc=c[(r+i)%3];do m++;while(m%12!==pc);o.push(m)}const v=Math.abs((o[0]+o[3])/2-67);if(v<bv){bv=v;b=o}}return b}
const root=c=>{let m=38+((c[0]-2+12)%12);return m>47?m-12:m};
// одна частина форми: список подій [час, інструмент, висота, сила, довжина, місце, відлуння]
function compose(id,s){const T=TU[id],e=T.e,ev=[],put=(t,I,m,v,d,p=0,x=0)=>ev.push([Math.max(0,t*e+(rnd()-.5)*.009),I,m,v*(.9+rnd()*.2),d*e,p,x]);
 if(s[0]==='~'){// перепочинок без тиші: лютня пошепки по два звуки на такт і кілька далеких нот. Довжина рівно в тактах
  const bars=Math.max(4,Math.round(+s.slice(1)/(T.n*e)/2)*2),R=read(id,'A');for(let b=0;b<bars;b++){const V=voicing(CH[R.C[b%R.bars][0]]);put(b*T.n,'lu',V[0],.15,T.n,-1,1);put(b*T.n+T.n/2,'lu',V[1+b%3],.12,T.n,-1,1);if(b%2&&b<bars-1){const i=5+ri(6);put(b*T.n+T.n/2,'cy',nm(i),.1,6,rnd()<.5?-1:1,1)}}return{ev:ev.sort((a,b)=>a[0]-b[0]),len:bars*T.n*e}}
 const[p,I,f]=s.split(' '),R=read(id,p==='I'?'A':p),bars=p==='I'?4:R.bars,has=k=>f.includes(k),n=T.n;
 for(let b=0;b<bars;b++){const C=R.C[b],at=i=>CH[C[Math.min(C.length-1,Math.floor(i/n*C.length))]],t=b*n;
  if(has('a')){const a=T.arp[(b+ri(2))%T.arp.length];for(let i=0;i<n;i++){const k=a[i];if(k==='.'||k===undefined)continue;const V=voicing(at(i)),A=I==='lu'&&p!=='I'?.1:.13;if(k==='x')V.slice(1).forEach((m,j)=>put(t+i+j*.05,'lu',m,A*.62,1.4,-1));else put(t+i,'lu',V[k],A*(i?1:1.25)*(p==='I'?1.3:1),3,-1,p==='I'?1:0)}}
  if(has('b')){const a=T.ba[b%T.ba.length];for(let i=0;i<n;i++){const k=a[i];if(!k||k==='.')continue;const r=root(at(i)),m=k==='5'?(r+7>50?r-5:r+7):k==='o'?r+12:r;put(t+i,'lu',m,.27,n*.55)}}
  if(has('d')){const a=T.dr[b%T.dr.length]||'';for(let i=0;i<a.length;i++){const k=a[i];if(k==='B')put(t+i,'bu',60,.42,3);else if(k==='b')put(t+i,'bu',63,.2,3);else if(k==='j')put(t+i,'dz',60,.2,2,1);else if(k==='k')put(t+i,'kl',68+ri(3),.16,2,1)}}
  if(has('w')){put(t,'li',50,.07,n*.98,-1);put(t,'li',57,.05,n*.98,1)}}
 if(p==='I')return{ev,len:bars*n*e};
 const W=I==='so'?.3:I==='cy'?.33:.215;
 for(const[t,m,d]of R.N){const st=t%n===0?1.1:1,c=CH[(z=>z[Math.min(z.length-1,Math.floor(t%n/n*z.length))])(R.C[Math.floor(t/n)])],L=I==='so'?d*.94:Math.max(d,2)*1.3;
  if(has('v')&&d>=2&&rnd()<.34){let u=m+1;while(!T.sc.includes((u-2)%12))u++;put(t,I,m,W*st*.8,.45,0,1);put(t+.42,I,u,W*.75,.45);put(t+.84,I,m,W*st,L-.84,0,1)}else put(t,I,m,W*st,L,0,1);
  if(has('h')){let u=m-3;while(!c.includes(u%12))u--;put(t,I==='so'?'cy':I==='cy'?'lu':'so',u,I==='lu'?.12:.2,I==='lu'?d*.92:L,1)}
  if(has('o')&&d>=2)put(t+(I==='cy'?1:0),'cy',m+(m<79?12:0),.12,3,1,1)}
 return{ev:ev.sort((a,b)=>a[0]-b[0]),len:R.bars*n*e}}
// ---- хто зараз грає. Мелодію вибираємо самі: за екраном, вигляд поля й королем ----
let cur=null,turn=0,kingWas=false,wL=null,wR=null,pend='',pT=0;const olds=[],mem={};
function want(){const s=G.Scr,P=G.P;if(!s)return['menu'];const at=s.at;if(at==='camp')return['selo'];if(at==='ist')return['kazka'];if(at==='nah'&&G.Nah)return[G.Nah.tune()];if(at==='final')return[duck<1?'kazka':'final'];
 // після фіналу свято догравають на мапі
 if(at==='map')return cur&&cur.id==='final'&&!cur.over?['final']:['menu'];if(at!=='play'||!P||!P.L)return['menu'];
 if(wL!==P.L){wL=P.L;const id=P.id,l=G.School&&G.School.on||!(id>0)?0:id>1000?Math.floor((id-1001)/5)%5:G.Ch?G.Ch.look(id):0,k=P.L.u.some(u=>u.k==='K')&&!(G.School&&G.School.on);if(k&&!kingWas)turn=0;kingWas=k;wR=k?['korol','pole'+l]:['pole'+l]}
 return wR}
// перехід рівної сили: одна мелодія спадає косинусом, друга росте синусом, тож посередині нема ями
const lev=(o,t)=>{const u=Math.min(1,Math.max(0,(t-o.gt)/o.gd));return o.g1>o.g0?o.g0+(o.g1-o.g0)*Math.sin(u*Math.PI/2):o.g1+(o.g0-o.g1)*Math.cos(u*Math.PI/2)};
function fade(o,v,at,d){const t=AC.currentTime,p=o.b.gain,a=o.gd?lev(o,t):0;if(p.cancelScheduledValues)p.cancelScheduledValues(t);p.setValueAtTime(a,t);o.g0=a;o.g1=v;o.gt=Math.max(at,t);o.gd=d;if(o.gt>t)p.setValueAtTime(a,o.gt);for(let i=1;i<=12;i++)p.linearRampToValueAtTime(lev(o,o.gt+d*i/12),o.gt+d*i/12)}
const FADE=2;
// стара мелодія під час переходу грає далі, а не обривається. Передумали й вернулись: вона ж і росте назад, з того самого місця
function leave(at,d){if(!cur)return;const o=cur;fade(o,0,at,d);o.off=Math.max(at,AC.currentTime)+d+.4;o.nxt=null;olds.push(o);cur=null;
 while(olds.length>2){const q=olds.shift();fade(q,0,0,.4);q.off=AC.currentTime+.8;gone.push(q)}}
const gone=[],drop=o=>{for(const n of[o.b,o.L,o.R])try{n.disconnect()}catch(e){}};
function stop(){leave(0,.4)}
function play(id){const t=AC.currentTime,h=cur?TU[cur.id].e*TU[cur.id].n/2:0,at=cur?cur.t0+Math.ceil((t+.1-cur.t0)/h)*h:t+.12,again=cur||olds.length;if(cur){cur.sT=at;cur.sc=TU[id].e/TU[cur.id].e}leave(at,FADE);if(hT>at+.3)hT=at+.3;
 const k=olds.findIndex(o=>o.id===id);if(k>=0){cur=olds.splice(k,1)[0];cur.off=0;const x=cur.k<cur.ev.length?cur.t0+cur.ev[cur.k][0]:cur.end,d=when(cur,x)-x;cur.t0+=d;cur.end+=d;cur.sc=0;fade(cur,TU[id].v,0,1.4);return}
 const b=AC.createGain(),q=mem[id]||{p:0,i:0},pan=p=>{if(!AC.createStereoPanner)return b;const n=AC.createStereoPanner();n.pan.value=p;n.connect(b);return n};b.gain.value=0;b.connect(mus);
 cur={id,b,L:pan(-.35),R:pan(.35),p:q.p,i:q.i,ev:[],k:0,t0:at,end:at};if(id==='final'){cur.p=0;cur.i=0}fade(cur,TU[id].v,at-.01,again?FADE*.8:.3);
 // входимо одразу з мелодії, а не з відпочинку чи самого супроводу
 for(let g=0;g<3&&again&&'~I'.includes(form(cur)[cur.i][0]);g++)bump(cur)}
const when=(o,t)=>o.sc&&t>o.sT?o.sT+(t-o.sT)*o.sc:t;
const form=o=>{const f=TU[o.id].form;return f[o.p%f.length]};
function bump(o){o.i++;if(o.i>=form(o).length){o.i=0;o.p++;o.over=true;if(o===cur)turn++}}
let hT=0,hV=1;const hush=(s,v)=>{if(!live())return;if(v>.3)v=1-(1-v)*MIX[2]/.8;const t=AC.currentTime+s;if(AC.currentTime>hT||v<=hV){hV=v;hT=Math.max(t,AC.currentTime>hT?0:hT)}};
// рух повзунка чути одразу, але без клацання: підсилення доганяє палець за 30-40 мс. Після пострілів музика вертається повільно, як і була
function gains(now){const s=vS();if(out.v!==s){out.v=s;out.gain.setTargetAtTime(s,now,.03)}
 const m=mon()?vM()*duck*(now<hT?hV:1):0;if(mus.v!==m){mus.gain.setTargetAtTime(m,now,now-vT<.2&&now>=vT?.04:m<mus.v?.07:.45);mus.v=m}}
const LOOK=.36;
function tick(){if(!live()){doze();return}const now=AC.currentTime;ask=0;if(ends.length>40)busy();if(now===seenT)froz++;else{froz=0;seenT=now;seenW=wt()}if(smp){if(wt()-smp<1500)proba();smp=0}if(todo.length)todo.shift()();
 // чекаємо, поки повільний кадр не завадить: король упав, а поле грає далі
 if(duck<1&&G.Scr&&G.Scr.at==='play'&&G.P&&!G.P.busy&&!G.P.over)duck=1;
 gains(now);
 for(const L of[olds,gone])for(let i=L.length-1;i>=0;i--)if(L[i].off<now){const o=L.splice(i,1)[0];if(L===olds)mem[o.id]={p:o.p,i:o.i};drop(o)}
 // палець ще на повзунку й проїхав нуль: мелодія йде далі без звуку, щоб не починалась наново
 if(!mon()&&!(now-vT<1&&now>=vT)){if(cur)stop();return}
 if(todo.length>5)return;const w=want();
 // екран має протриматись .4 с: поки гравець перебігає з екрана на екран, мелодія не смикається
 if(!cur)play(w[turn%w.length]);else if(w.includes(cur.id))pend='';else if(pend!==w[0]){pend=w[0];pT=now}else if(now-pT>.4){pend='';play(w[turn%w.length])}
 for(const o of olds)run(o,now,null);run(cur,now,w)}
// рахуємо й ставимо ноти трохи наперед. Частини стикаються рівно, такт у такт
function run(o,now,w){const nx=when(o,o.k<o.ev.length?o.t0+o.ev[o.k][0]:o.end);if(nx<now-.25){const d=now+.05-nx;o.t0+=d;o.end+=d}
 for(let g=0;g<400;g++){if(o.k>=o.ev.length){if(when(o,o.end)>now+LOOK)break;if(w&&o.nxt){const n=o.nxt;o.nxt=null;play(n);return}const F=form(o),z=compose(o.id,F[o.i]),i0=o.i;o.t0=o.end;o.ev=z.ev;o.k=0;o.end=o.t0+z.len;bump(o);
   // на королівських полях королівська чергується з мелодією поля
   if(w&&!o.i&&i0&&w.length>1&&w[turn%w.length]!==o.id)o.nxt=w[turn%w.length];if(!z.ev.length)continue}
  const q=o.ev[o.k],t=when(o,o.t0+q[0]);if(t>now+LOOK)break;o.k++;pl(q[1],q[2],q[3],Math.max(t,now),q[4],q[5]<0?o.L:q[5]>0?o.R:o.b,q[6])}}

// ---- прості голоси для подій ----
const free=v=>busy()<52||v>=.1;
function tone(f,d,o={}){const v=o.v||.2;if(!live()||!on()||!free(v))return;const t=o.t||AC.currentTime+(o.at||0),os=AC.createOscillator(),g=AC.createGain();os.type=o.type||'sine';const df=f*(1+(o.wob===0?0:(rnd()-.5)*.012));os.frequency.setValueAtTime(df,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(o.atk||.005));g.gain.exponentialRampToValueAtTime(.0001,t+d);let q=g;if(o.lp){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;g.connect(l);q=l}
 os.connect(g);q.connect(o.bus||out);os.start(t);os.stop(t+d+.03);ends.push(t+d)}
function noise(d,o={}){const v=o.v||.2;if(!live()||!on()||!free(v))return;const t=o.t||AC.currentTime+(o.at||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;f.type=o.type||'lowpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);f.Q.value=o.q||1;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(o.atk||.004));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(o.bus||out);s.start(t,rnd()*.5);s.stop(t+d+.03);ends.push(t+d)}
// нота інструмента серед звуків гри
const ins=(I,m,v,at=0,d=0)=>{if(!live()||!on()||!free(v))return;pl(I,m+(rnd()-.5)*.14,v,AC.currentTime+at,d,out)};
// голос: у кожного дому свій. Угору «ой», униз бурчання; рахуємо раз, далі лише швидкість
function voice(c,d=.16,up=1,at=0,v=.16){if(!live()||!on()||!free(v))return;const Z=B[up>1?'oi':'gm'];if(!Z||Z.length<5)return;const s=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime+at;s.buffer=Z[c>=0&&c<5?c:1].b;s.playbackRate.value=up/(up>1?1.35:.85)*(.93+rnd()*.14);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v*.9,t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);s.connect(g);g.connect(sbus);s.start(t);s.stop(t+d+.01);ends.push(t+d)}
let rr=0;const alt=(...a)=>a[(rr++)%a.length];
// ---- звук гри це ще один інструмент того самого гурту ----
// Один головний звук на постріл, у тон і в такт мелодії. Дрібне лунає лише в тиші й ледь чутно. Мелодія завжди попереду.
// MIX: як звук сидить із музикою: [музика, звук, наскільки музика поступається]. Саша вибрав 25.12 музику попереду
const MIX=[1.55,.72,.45];
let lastS=-9,lastH=-9;const since=()=>AC.currentTime-lastS;
// p: 2 головний, лунає завжди; 1 подія, чекає .22 с після іншого; 0 дрібне, лише коли тихо .4 с
const may=p=>{if(!live()||!on())return false;const t=AC.currentTime,g=p===2?.03:p===1?.22:.4;if(p===0&&t-lastH<1)return false;if(t-lastS<g)return false;lastS=t;if(p===2)lastH=t;return true};
// скільки лишилось до найближчої восьмої мелодії; 0, коли до неї далі за near
const step=()=>TU[cur.id].e,grid=near=>{if(!cur||!mon())return 0;const e=step(),t=AC.currentTime,d=Math.ceil((t-cur.t0)/e-.12)*e+cur.t0-t;return d>0&&d<near?d:0};
// кімната: коротке відлуння, у якому живуть усі звуки гри
const nt=(I,m,v,at=0,d=0)=>{if(I==='lu')v*=.72;if(free(v))pl(I,m,v,AC.currentTime+at,d,sbus)};
const puff=(v,f=900,to=1700,d=.22,at=0)=>noise(d,{type:'bandpass',f,to,q:.7,v,atk:d*.35,bus:sbus,at});
// фраза ланцюга: піднімається й на останньому лицарі сходить на ре. Троє це «ре-ля-ре» з мелодії гри
const PH=[[],[10],[8,10],[5,8,10],[5,8,9,10],[5,6,8,9,10],[5,7,6,8,9,10]];
const phrase=(n,N)=>{if(n>=N)return 10;const q=PH[N];if(q)return q[n-1];const k=n-1,z=5+(k>>1)+(k%2?2:0);return z<=12?z:10+(k%3)};
const falls=()=>{const q=G.P&&G.P.last;return q&&q.filter?q.filter(e=>e.t==='fall').length:0};
let lastN=0,fast=false;
const proba=()=>{nt('bu',55,.4);nt('cy',nm(5),.3);nt('cy',nm(7),.22,.09)};
const A={wake,sleep,note,tone,noise,tick,ins,
 // скільки мс летіти стрілі, щоб влучити рівно в долю мелодії. sp: у скільки разів гра йде повільніше чи швидше
 fit(ms,sp=1){if(!cur||!live()||!mon()||!(sp>0))return ms;const e=step(),t=AC.currentTime;let g=cur.t0+Math.round((t+ms/1000/sp-cur.t0)/e)*e;while(g-t<.06)g+=e;return(g-t)*1000*sp},
 touch(){if(may(0))nt('lu',nm(alt(5,6,5,7))-12,.2,0,.5)},
 slide(){if(G.P&&!G.P.down)return;if(may(0))nt('lu',nm(alt(6,7,8,7))-12,.13,0,.3)},
 btn(){if(may(1)){nt('kl',66,.12);nt('lu',nm(5),.2,.01,.4)}},
 // міняються місцями: ре й ля навхрест, і подих
 poof(){if(may(2)){puff(.13);nt('lu',74,.2,0,.4);nt('lu',81,.2,.09,.5)}},
 pull(n=0,bolt){if(bolt&&!n&&may(0))for(let i=0;i<3;i++)nt('kl',60+i*2,.14,i*.05)},
 // політ стріли чути лише першої; далі говорить саме влучання
 loose(n=0,bolt){if(bolt){puff(.16,1500,700,.24);nt('lu',50,.3,0,.4);lastS=AC.currentTime}else if(!n)puff(.09,1500,2300,.16)},
 hit(n=1){const t=AC.currentTime;if(t-lastS<.03&&n>1)return;fast=n>1&&n>lastN&&t-lastH<.4;lastN=n;lastS=lastH=t;const N=falls()||n,i=phrase(n,N),end=n>=N,d=grid(.05),gh=fast&&n%2===0&&!end;hush(end?1.1:.9,.6);
  nt('lu',nm(i),gh?.3:.46,d);if(!gh){nt('cy',nm(i),.17,d,.7);nt('bu',58,.34,d)}
  if(end){nt('lu',nm(i)-12,.32,d+.012);nt('lu',nm(i)-7,.24,d+.024)}},
 angry(c=0){if(may(0))voice(c,.15,.85,0,.13)},
 // корона: дзвін двох струн
 clang(){if(may(2)){hush(.8,.6);nt('cy',86,.26);nt('cy',81,.2,.02);nt('dz',56,.2)}},
 // щит: глухе дерево
 shchyt(){if(may(2)){hush(.7,.6);nt('kl',50,.5);nt('bu',66,.36);nt('lu',69,.24,.02,.08)}},
 bounce(){if(may(0))nt('kl',70,.12)},
 // стіна: камінь, і стріла тремтить
 wall(){if(may(2)){hush(.7,.6);nt('bu',52,.5);nt('kl',48,.4);for(let i=0;i<4;i++)nt('lu',57,.16/(1+i),.07+i*.055,.03)}},
 boom(){lastS=lastH=AC.currentTime;hush(1.4,.35);nt('bu',46,.8);noise(.6,{f:1100,to:160,v:.5,atk:.02,bus:sbus});nt('lu',50,.4);nt('lu',57,.3,.03)},
 horse(){if(may(1))for(let i=0;i<6;i++)nt('kl',i%3?56:52,i%3?.13:.22,i*(cur&&mon()?step()/3:.075))},
 heart(){if(may(1)){nt('cy',81,.22);nt('cy',86,.2,.14)}},
 sorry(){if(may(1)){nt('lu',77,.26,0,.2);nt('lu',76,.24,.2,.5)}},
 bell(){if(may(2)){hush(1.6,.5);for(const[m,v]of[[62,.4],[69,.2],[74,.26],[81,.1]])nt('cy',m,v)}},
 // ланцюг спинився: тихий акорд
 calm(){if(may(1)){nt('lu',62,.18);nt('lu',69,.16,.03);nt('lu',74,.15,.06)}},
 crack(){if(may(1)){nt('cy',nm(8),.2);nt('cy',nm(10),.17,.1)}},
 nobody(){if(may(1)){nt('kl',64,.22);nt('kl',60,.18,.2)}},
 wakeup(){if(may(0))voice(1,.22,.75,0,.14)},
 drop(){if(may(0))nt('kl',56,.16)},
 join(i=0){if(may(1)){nt('cy',nm(5+i%5),.24);nt('lu',nm(5+i%5)-12,.16)}},
 // похвала: короткий перебір у лад
 word(n=3){if(n>4&&may(1)){const b=n>=8?4:3;for(let i=0;i<b;i++)nt('lu',[69,74,77,81][i],.26,i*.07)}},
 // перемога: «ре-ля-ля-ре» з головної мелодії й мажорний акорд. Чиста має ще один виток
 win(){lastS=lastH=AC.currentTime;const cl=G.Scr&&G.Scr.clean&&!(G.School&&G.School.on),e=.18,d=grid(.2);hush(cl?2.3:1.7,.12);[[74,0],[81,1],[81,2],[86,3]].forEach(([m,k])=>{nt('lu',m,.42,d+k*e);nt('lu',m-12,.26,d+k*e)});
  [62,69,74,78].forEach((m,i)=>nt('lu',m,.3,d+4*e+i*.022));nt('so',78,.13,d+4*e,cl?.4:.8);nt('so',74,.1,d+4*e,cl?.4:.8);nt('bu',58,.4,d);nt('bu',58,.46,d+4*e);nt('dz',56,.22,d+4*e);
  if(cl){[81,83,85].forEach((m,i)=>nt('cy',m,.2,d+(6+i*.5)*e));[62,69,78,86].forEach((m,i)=>nt('lu',m,.32,d+7.5*e+i*.022));nt('so',86,.12,d+7.5*e,.8);nt('so',78,.1,d+7.5*e,.8);nt('bu',58,.44,d+7.5*e)}},
 // програш: спіткнулись, гепнулись, а тоді «ану ще раз?»
 lose(){lastS=lastH=AC.currentTime;hush(2.6,.12);[[77,0],[76,.2],[75,.4],[74,.6]].forEach(([m,t],i)=>{nt('lu',m,.38,t,i<3?.15:.6);nt('lu',m-12,.24,t,i<3?.15:.6)});nt('bu',50,.6,.62);nt('kl',50,.24,.63);nt('lu',74,.28,1.5,.3);nt('lu',81,.3,1.68,.8)},
 star(i=0){if(G.Scr&&G.Scr.at==='play'&&G.P.st&&G.P.st.over==='win')return;if(may(1)){nt('cy',nm(8+i%3),.22);nt('cy',nm(10+i%3),.16,.08)}},
 hint(){if(may(1))[8,9,10].forEach((n,i)=>nt('cy',nm(n),.2,i*.11))},
 // свисток: сопілка швидко коливається між двома нотами
 whistle(){if(may(2)){hush(.7,.65);for(let i=0;i<6;i++)nt('so',i%2?91:93,.17,i*.05,.05);nt('so',93,.18,.3,.22);puff(.07,2600,3000,.4)}},
 step(){if(may(0))nt('kl',54,.12)},
 // нова будівля: молоток і початок сільської мелодії
 hata(){lastS=lastH=AC.currentTime;hush(1.8,.25);nt('kl',56,.4);nt('kl',56,.4,.16);[[77,.36],[84,.6],[84,.84],[81,.96],[82,1.08]].forEach(([m,t])=>{nt('lu',m,.36,t);nt('lu',m-12,.22,t)});nt('bu',58,.4,.36);nt('bu',58,.4,.84);nt('so',81,.12,1.2,.7);[65,72,77].forEach((m,i)=>nt('lu',m,.3,1.2+i*.02))},
 // фокус друга: у кожного свій короткий мотив
 fokus(k){if(!may(2))return;hush(1,.6);const m=(I,L)=>L.forEach(([a,t,v=.26,d=0])=>nt(I,a,v,t,d));const c={
  yush(){m('lu',[[69,0,.2,.1],[74,.09,.2,.1],[72,.18,.2,.1],[77,.3,.26]])},
  vizo(){for(let i=0;i<6;i++)nt('kl',i%3?56:52,i%3?.16:.26,i*.08)},
  koly(){m('cy',[[81,0,.2],[77,.24,.18],[74,.48,.16]])},
  bary(){for(let i=0;i<4;i++)nt('kl',50+(i%2)*2,.24,i*.08);nt('bu',50,.5,.34)},
  shch(){nt('kl',62,.3);nt('cy',86,.18);nt('kl',62,.3,.18);nt('cy',86,.18,.18)},
  mlyn(){puff(.3,600,1700,.6)},
  farb(){puff(.18,700,1500,.2);m('cy',[[79,.1,.18],[82,.2,.18],[86,.3,.2]])},
  svat(){m('lu',[[77,0],[81,.14],[84,.28]]);nt('so',81,.1,.28,.5)}}[k];(c||(()=>m('cy',[[81,0,.2],[86,.1,.18]])))()},
 // торт в обличчя й регіт в історії
 splat(){if(may(2)){puff(.4,1300,500,.16);nt('bu',56,.44);nt('kl',50,.2)}},
 haha(n=1,at=0){if(may(1))for(let i=0;i<Math.min(2,Math.max(1,n));i++)[0,.14,.28].forEach((d,j)=>voice((i*2+1)%5,.1,1.4-j*.1,at+d+i*.07,.12))},
 duck(v){duck=v},
 // для перевірок і налаштувань
 // повзунки налаштувань. k: 'mus' чи 'snd'. vol(k) каже, де стоїть (0 вимкнено), vol(k,v) кличуть на кожен рух, volEnd(k) коли палець відпустив
 vol(k,v){const s=set(),q=VK[k];if(v===undefined)return s[k]?lvl(k):0;if(!(k in back))back[k]=lvl(k);v=+v;v=v>=.02?Math.min(1,Math.round(v*100)/100):0;const was=s[k];s[k]=v?1:0;if(v)s[q]=v;
  // вимкнув і знову ввімкнув: якщо контекст бодай раз засинав, беремо новий. Це лагодить і той, що каже «граю», а сам німий
  if(v&&!was&&AC&&stale&&!asleep)renew();if(live()){vT=AC.currentTime;gains(vT)}return v},
 // довели до нуля: вимикач потім поверне ту гучність, що була до цього руху, а не ледь чутну
 volEnd(k){const s=set();if(!s[k]&&k in back)s[VK[k]]=back[k];delete back[k];G.S.save();if(k==='snd'&&on()){if(live())proba();else smp=wt()}},
 dbg:{tap:f=>spy=f,solo:(s,no)=>{only=s;anti=!!no},TU,read,compose,B,want:()=>want(),st:()=>({cur,olds,ends:ends.length,todo:todo.length,mus:mus&&mus.v,duck,froz}),ctx:()=>AC,play:id=>play(id),form:()=>form(cur)}};
A.vib=p=>{try{if(G.S.d.set.vib&&globalThis.navigator&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
// той самий звук двічі в ту саму мить лише голосніший, а не багатший
for(const k in A)if(typeof A[k]==='function'&&!['wake','sleep','note','tone','noise','tick','ins','duck','vol','volEnd','vib','fit'].includes(k)){const f=A[k];let l=-1;A[k]=function(...a){if(!live()||!on())return;const t=AC.currentTime;if(t-l<.014&&t>=l)return;l=t;f(...a)}}
// місце повзунків живе у збереженні поруч із вимикачами snd і mus. Старе збереження: три сходинки sv, mv стають на те саме місце за гучністю, нема нічого, то .78
if(G.S&&G.S.load){const load=G.S.load;G.S.load=function(){const d=load();let q=null;try{q=JSON.parse(localStorage.getItem('pidstava-1'))}catch(e){}const s=q&&q.set||{},t=G.S.d.set;for(const[n,o]of[['vs','sv'],['vm','mv']]){t[n]=okv(s[n])?s[n]:[0,.53,DEF,1][s[o]]||DEF;delete t[o]}return d}}
G.A=A})(globalThis.PID=globalThis.PID||{});

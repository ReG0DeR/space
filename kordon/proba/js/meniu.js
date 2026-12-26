// Меню «Кордону»: перша сторінка гри, налаштування і хатинка в кутку бою. Кнопки, повзунки й правило кута перенесені з «Підстави».
// Стоїть у index.html після hra.js. З боєм зустрічається у шести місцях, їх ставить hooks.py, опис у HOOKS.md.
// Вихід нічого не коштує: бій завмирає й чекає, «Грати» веде назад у нього.
(function(G){
'use strict';
const V=G.Vyd,P=G.PID=G.PID||{},A=()=>P.A,INK='#2b1d3a',OUT='#170d2b',TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,hyp=Math.hypot,H=()=>G.Hra;
const mk=(w,h)=>{const c=G.mkCanvas?G.mkCanvas(w,h):document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const call=(k,...a)=>{try{const q=A();q&&q[k]&&q[k](...a)}catch(e){}},ins=(...a)=>call('ins',...a);
const M={at:'menu',sheet:null,t:0,off:false};let cv,x,img;

// ---- що пам'ятаємо: гучність, вібрація, менше руху. Окремо від перемог, щоб бій цього не чіпав ----
const KEY='kordon-nal',set=()=>P.S.d.set;
function save(){try{const s=set();localStorage.setItem(KEY,JSON.stringify({snd:s.snd,mus:s.mus,vib:s.vib,calm:s.calm,vs:s.vs,vm:s.vm}))}catch(e){}}
function load(){P.S=P.S||{d:{set:{}}};const s=set(),n=v=>typeof v==='number'&&v>0&&v<=1;Object.assign(s,{snd:1,mus:1,vib:1,calm:0});try{const o=JSON.parse(localStorage.getItem('kordon-1')||'null');if(o&&o.snd===0)s.snd=s.mus=0;const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&typeof q==='object'){for(const k of['snd','mus','vib','calm'])if(q[k]===0||q[k]===1)s[k]=q[k];for(const k of['vs','vm'])if(n(q[k]))s[k]=q[k]}
  else if(G.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)s.calm=1}catch(e){}P.S.save=save}
const calm=()=>!!set().calm,canVib=()=>!!(G.navigator&&navigator.vibrate)&&!(G.matchMedia&&matchMedia('(pointer: fine)').matches&&!matchMedia('(any-pointer: coarse)').matches);
const done=()=>{const h=H();return h&&h.D||{}};

// ---- міра: усе в точках екрана, u росте разом із ним ----
let sa={t:0,r:0,b:0,l:0},u=1,W=0,Hh=0,dd=0,land=false;
const safe=()=>{try{const c=getComputedStyle(document.documentElement);for(const k in sa)sa[k]=parseFloat(c.getPropertyValue('--mn-'+k))||0}catch(e){}};
function fit(){const v=V.V;if(W===v.w&&Hh===v.h&&dd===v.d)return;W=v.w;Hh=v.h;dd=v.d;land=W>Hh;u=cl(Math.min(W/390,Hh/(land?410:700)),.8,1.35);safe();sc=null}

// ---- літери, значки, кнопки (з «Підстави») ----
const font=(f,w)=>(w||700)+' '+f+'px KorInter,Inter,system-ui,sans-serif';
const rr=(q,a,b,w,h,r)=>{r=Math.max(0,Math.min(r,w/2,h/2));q.moveTo(a+r,b);q.arcTo(a+w,b,a+w,b+h,r);q.arcTo(a+w,b+h,a,b+h,r);q.arcTo(a,b+h,a,b,r);q.arcTo(a,b,a+w,b,r);q.closePath()};
const box=(c,a,b,w,h,r)=>{x.fillStyle=c;x.beginPath();rr(x,a,b,w,h,r);x.fill()};
function text(s,a,b,px,o={}){let f=px*u;x.font=font(f,o.w);x.textAlign=o.al||'center';x.textBaseline='middle';if(o.max){const m=x.measureText(s).width;if(m>o.max){f*=o.max/m;x.font=font(f,o.w)}}x.fillStyle=o.c||INK;x.fillText(s,a,b)}
const wide=(s,px,w)=>(x.font=font(px*u,w),x.measureText(s).width);
function icon(n,a,b,r,c){x.save();x.translate(a,b);x.scale(r,r);x.strokeStyle=x.fillStyle=c||'#fff';x.lineWidth=.32;x.lineCap=x.lineJoin='round';x.beginPath();
 if(G.Mapa&&G.Mapa.icons[n])G.Mapa.icons[n](x);
 else if(n==='play'){x.moveTo(-.5,-.75);x.lineTo(.8,0);x.lineTo(-.5,.75);x.closePath();x.fill();x.stroke()}
 else if(n==='home'){x.lineWidth=.24;x.moveTo(-.95,-.02);x.lineTo(0,-.85);x.lineTo(.95,-.02);x.stroke();x.beginPath();x.moveTo(-.62,.05);x.lineTo(0,-.48);x.lineTo(.62,.05);x.lineTo(.62,.82);x.lineTo(.2,.82);x.lineTo(.2,.32);x.lineTo(-.2,.32);x.lineTo(-.2,.82);x.lineTo(-.62,.82);x.closePath();x.fill()}
 else if(n==='gear'){for(let i=0;i<16;i++){const g=i*TAU/16,q=i%2?.66:.95;for(const e of[-.13,.13])x.lineTo(Math.cos(g+e)*q,Math.sin(g+e)*q)}x.closePath();x.moveTo(.32,0);x.arc(0,0,.32,0,TAU,true);x.fill('evenodd')}
 else if(n==='again'){x.arc(-.12,.06,.68,1.24,5.44);x.stroke();x.lineWidth=.14;x.beginPath();x.moveTo(.8,-.7);x.lineTo(.02,-.22);x.lineTo(.82,.12);x.closePath();x.fill();x.stroke()}
 else if(n==='druh'){for(const[a,b]of[[-.42,0],[.46,.08]]){x.beginPath();x.arc(a,-.34+b,.3,0,TAU);x.fill();x.beginPath();x.arc(a,.62+b,.44,Math.PI,TAU);x.closePath();x.fill()}}
 else if(n==='check'){x.lineWidth=.36;x.moveTo(-.65,.05);x.lineTo(-.15,.55);x.lineTo(.75,-.5);x.stroke()}
 else if(n==='snd'){x.moveTo(-.85,-.3);x.lineTo(-.45,-.3);x.lineTo(0,-.7);x.lineTo(0,.7);x.lineTo(-.45,.3);x.lineTo(-.85,.3);x.closePath();x.fill();x.lineWidth=.2;x.beginPath();x.arc(.1,0,.42,-.8,.8);x.stroke();x.beginPath();x.arc(.1,0,.78,-.8,.8);x.stroke()}
 else if(n==='mus'){x.lineWidth=.22;x.moveTo(-.35,.55);x.lineTo(-.35,-.65);x.lineTo(.6,-.85);x.lineTo(.6,.35);x.stroke();x.beginPath();x.ellipse(-.58,.58,.28,.21,-.3,0,TAU);x.fill();x.beginPath();x.ellipse(.37,.38,.28,.21,-.3,0,TAU);x.fill()}
 else if(n==='vib'){x.lineWidth=.22;rr(x,-.4,-.8,.8,1.6,.18);x.moveTo(-.8,-.35);x.lineTo(-.8,.35);x.moveTo(.8,-.35);x.lineTo(.8,.35);x.stroke()}
 else if(n==='calm'){x.lineWidth=.24;for(const y of[-.45,0,.45]){x.moveTo(-.8,y);x.quadraticCurveTo(-.4,y-.3,0,y);x.quadraticCurveTo(.4,y+.3,.8,y)}x.stroke()}
 x.restore()}
// де можна натиснути, каже сам малюнок. Дія стається, коли палець відпустив
let hits=[],press=null,mouse=null,hov=null;const an={};
const hit=(id,a,b,w,h,f,o={})=>{const m=44-Math.min(w,h);if(m>0&&!o.exact){const p=Math.max(0,44-w)/2,q=Math.max(0,44-h)/2;a-=p;b-=q;w+=p*2;h+=q*2}hits.push({id,x:a,y:b,w,h,f,...o})};
const find=(a,b)=>{for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(a>=h.x&&a<=h.x+h.w&&b>=h.y&&b<=h.y+h.h)return h}return null};
const K=id=>an[id]?an[id].v:0;
const anim=dt=>{for(const i in an){const a=an[i];a.s+=((a.d-a.v)*900-a.s*30)*Math.min(dt,.03);a.v+=a.s*Math.min(dt,.03);if(!a.d&&Math.abs(a.v)<.004&&Math.abs(a.s)<.1)delete an[i]}};
const KIND={gold:['#ffcb30','#d98e17',INK],dark:['#fff4dc','#d9c39a',INK],ghost:['#fff4dc','#d9c39a',INK]};
function btn(id,cx,cy,w,h,o){const k=cl(K(id),0,1.2),C=KIND[o.kind||'dark'],flat=o.round,lip=flat?2:4*u,s=(1-k*.05)*(o.pulse&&!calm()?1+Math.sin(M.t*5)*.012:1),r=o.round?h/2:Math.min(h/2,18*u),dn=Math.min(1,k)*lip*.9;x.save();x.translate(cx,cy);x.scale(s,s);x.translate(0,dn);const a=-w/2,b=-h/2;
 box('rgba(30,28,60,.24)',a,b+3*u,w,h+lip-dn+2*u,r);box(C[1],a,b,w,h+lip-dn,r);box(C[0],a,b,w,h,r);if(hov===id&&!k)box('rgba(255,255,255,.16)',a,b,w,h,r);
 if(o.label){const big=o.big||16.5,ir=!o.icon?0:o.big?h*.23:10*u,gp=!o.icon?0:(o.big?12:9)*u,room=w-ir*2-gp-22*u,w1=wide(o.label,big,900),w2=o.sub?wide(o.sub,13,700):0,tw=Math.min(room,Math.max(w1,w2)),l=-(tw+ir*2+gp)/2;if(o.icon)icon(o.icon,l+ir,0,ir,C[2]);text(o.label,l+ir*2+gp,o.sub?-h*.13:1,big,{al:'left',w:900,c:C[2],max:room});if(o.sub)text(o.sub,l+ir*2+gp,h*.23,13,{al:'left',c:'#7a5a22',max:room})}
 else icon(o.icon,0,0,h*.27,C[2]);x.restore();hit(id,cx-w/2,cy-h/2,w,h+lip,o.f)}

// ---- картина меню: та сама земля у двох світах, а між ними жива лінія чоловічків. Стоячи сусід угорі, боком праворуч, точно як у бою ----
let sc=null,bg=[],who=[],logo=null;const N=34,L={d:new Float32Array(N),v:new Float32Array(N),push:[],next:1.4,f:null};
const btnH=()=>58*u,low=()=>Hh-Math.max(14*u+4,sa.b+8);
function scene(){const b=low()-btnH()-(land?22*u:(12+46+20)*u),ty=land?sa.t+Math.max(38*u,Hh*.1):sa.t+Hh*.115+6*u,f=land?Math.min(62*u,Hh*.13):Math.min(74*u,W*.19),a=ty+f*.62,T=b-a,o={a,b,T,ty,f};
 if(land){o.hz=-20;o.s=Math.min(W/16.5,T/5.4);o.me=[W*.21,a+T*.6];o.he=[W*.8,a+T*.52];o.r=o.s*.27}else{o.hz=0;o.s=Math.min(W/7.7,T/10.4);o.me=[W/2,a+T*.735];o.me[1]=a+T*.77;o.he=[W/2,a+T*.235];o.y0=a+T*.47;o.r=Math.min(o.s*.37,20)}
 o.bw=o.r*.62;o.lim=land?o.s*1.5:T*.085;const D=V.V.d;
 // чоловічки стоять уздовж лінії у два ряди з кожного боку
 who=[];const n=land?0:Math.ceil(W/(o.r*1.75));if(land)for(let y=o.hz+o.r*.6,i=0;y<Hh+o.r*2;i++){const k=persp(o,y);for(const s of[0,1])for(const q of[0,1])who.push({t:(y+(q?o.r*.8*k:0)-o.hz)/(Hh+40-o.hz),s,q,p:i*1.7+s*2+q,k});y+=o.r*1.7*k}
 else for(let i=0;i<=n;i++)for(const s of[0,1])for(const q of[0,1])who.push({t:((i+(q?.5:0))/n*W+20)/(W+40),s,q,p:i*1.7+s*2+q,k:1});
 sc=o;o.men=[0,1].map(s=>{const f=land?(s?2:6):s?0:4,k=o.r*1.3,g={};for(const p of['p','r','s'])g[p]=sm('m'+s+'0'+p+f,k);g.l=sm('m'+s+'0l0',k);g.c=sm('m'+s+'0c0',k);return g});paint(o);return o}
const persp=()=>1;
const spr=(q,n,a,b,k)=>{const m=G.ATLAS[n];if(!m||!img)return;const s=k/m[6];q.drawImage(img,m[0],m[1],m[2],m[3],a-m[4]*s,b-m[5]*s,m[2]*s,m[3]*s)};
// картинка під точний розмір: далі копіюємо 1:1
const sm=(n,k)=>{const D=V.V.d,m=G.ATLAS[n],s=k*D/m[6],c=mk(m[2]*s+2,m[3]*s+2),q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(img,m[0],m[1],m[2],m[3],1,1,m[2]*s,m[3]*s);c.ax=(m[4]*s+1)/D;c.ay=(m[5]*s+1)/D;return c};
// земля малюється один раз на розмір вікна, далі лише копіюється: та сама, що в бою
function paint(o){const D=V.V.d,z=o.lim*1.4+o.s*.6,px=v=>Math.round(v*D)/D;let sd=11;o.cut=land?[[0,0,W/2+z,Hh],[px(W/2-z),0,W/2+z+1,Hh]]:[[0,px(o.y0-z),W,Hh-o.y0+z+1],[0,0,W,o.y0+z]];// кожна погода лише там, куди сягає лінія
 const rnd=()=>(sd=sd*16807%2147483647,(sd-1)/2147483646),A=G.ATLAS;
 for(const s of[1,0]){const r=o.cut[s],c=bg[s]=mk(Math.ceil(r[2]*D),Math.ceil(r[3]*D)),q=c.getContext('2d'),m=A['t'+s],Tl=Math.round(o.s*5*D),t=mk(Tl,Tl);t.getContext('2d').drawImage(img,m[0],m[1],m[2],m[3],-4*Tl/(m[2]-8),-4*Tl/(m[3]-8),Tl*m[2]/(m[2]-8),Tl*m[3]/(m[3]-8));const ox=-Math.round(r[0]*D)%Tl,oy=-Math.round(r[1]*D)%Tl;for(let a=ox;a<c.width;a+=Tl)for(let b=oy;b<c.height;b+=Tl)q.drawImage(t,a,b);q.scale(D,D);q.translate(-r[0],-r[1]);sd=21+s;const Z=s?o.he:o.me,k=o.s;
  // дорога від замку до кордону
  q.lineCap='round';for(const[w,col]of s?[[.62,'#c3d0e9'],[.5,'#dde6f5']]:[[.62,'#b99764'],[.5,'#d9b584']]){q.strokeStyle=col;q.lineWidth=k*w;q.beginPath();q.moveTo(Z[0],Z[1]);if(land)q.bezierCurveTo(lerp(Z[0],W/2,.4),Z[1]+k*1.6,lerp(Z[0],W/2,.7),Z[1]-k*.5,W/2+(s?-1:1)*k*2,Z[1]+k*.3);else q.bezierCurveTo(W/2+(s?-1:1)*k*1.2,lerp(Z[1],o.y0,.4),W/2+(s?1:-1)*k*.4,lerp(Z[1],o.y0,.7),W/2,o.y0+(s?k:-k)*2);q.stroke()}
  // гаї по краях, посередині чисто
  const T=[],add=(a,b,k,n)=>T.push([a,b,k,n+s]),K=['pin','pin','pinc','oak','oakc'];const n=land?46:26;for(let i=0;i<n*4&&T.length<n;i++){const a=land?(s?lerp(W*.55,W,rnd()):lerp(0,W*.45,rnd())):(rnd()<.5?rnd()*k*1.15:W-rnd()*k*1.15),b=lerp(r[1]+k*.3,r[1]+r[3]+k*.4,rnd());if(hyp((a-Z[0])/(land?1.25:1),b-Z[1])<k*(land?3.1:2.5)||(land?Math.abs(a-W/2)<o.lim+k*1.5:Math.abs(b-o.y0)<k*1.5&&b<o.y0||Math.abs(b-o.y0)<k*1.1)||T.some(t=>hyp(t[0]-a,(t[1]-b)*1.3)<k*.55))continue;if(Math.abs(a-W/2)<o.f*2.6&&b<o.ty+o.f*1.6)continue;add(a,b,k*(.62+rnd()*.12),K[rnd()*5|0])}
  if(land&&s)add(Z[0]-k*2.9,Z[1]+k*1.7,k*.8,'opud');if(land&&!s)add(Z[0]+k*2.6,Z[1]-k*2.1,k*.8,'opud');
  T.push([Z[0],Z[1]+k*.7,0]);T.sort((a,b)=>a[1]-b[1]);
  for(const[a,b,h,n]of T)if(h)spr(q,n,a,b,h);else if(s)spr(q,'zv',a,b,k*(land?1.0:.86));
  const l=q.createLinearGradient(0,0,W,Hh);l.addColorStop(0,s?'rgba(255,205,150,.34)':'rgba(255,226,130,.28)');l.addColorStop(.55,'rgba(255,255,255,0)');l.addColorStop(1,s?'rgba(70,92,170,.24)':'rgba(20,60,70,.28)');q.fillStyle=l;q.fillRect(r[0],r[1],r[2],r[3]);t.width=1}}

// ---- жива лінія: пружна, хтось десь тисне, а під пальцем тягнеться ----
const base=(o,t)=>land?[W/2+Math.sin(t*3.1)*o.s*.18*(t<.05?0:1),lerp(o.hz,Hh+40,t)]:[t*(W+40)-20,o.y0+Math.sin(t*5)*o.s*.08];
const amp=(o,t)=>land?cl(t*2.4,0,1):1;
function sway(o,dt){const q=calm();L.next-=dt;if(!q&&L.next<0&&!L.f){L.next=1.5+Math.random()*1.7;const s=Math.random()<.55?1:-1;L.push.push({t:.14+Math.random()*(land?.5:.72),s,k:0});if(L.push.length>3)L.push.shift()}for(const p of L.push)p.k+=dt/1.7;L.push=L.push.filter(p=>p.k<1);
 const h=Math.min(dt,.034)/2,d=L.d,v=L.v;for(let z=0;z<2;z++)for(let i=0;i<N;i++){const t=i/(N-1);let g=Math.sin(M.t*(q?.25:.9)+i*.45)*o.s*.1+Math.sin(M.t*(q?.2:.63)-i*.27)*o.s*.08,st=26;for(const p of L.push)g+=p.s*Math.sin(Math.min(1,p.k*1.25)*Math.PI)*o.lim*.9*Math.exp(-((t-p.t)**2)/.006);
  if(L.f){const e=Math.exp(-((t-L.f.t)**2)/.007);g=lerp(g,L.f.d,e);st+=150*e}g*=amp(o,t);const a=i?d[i-1]:d[1],b=i<N-1?d[i+1]:d[N-2];v[i]+=((g-d[i])*st+(a+b-2*d[i])*190-v[i]*(L.f?9:4.6))*h}for(let i=0;i<N;i++)d[i]=cl(d[i]+v[i]*h*2,-o.lim*1.35,o.lim*1.35)}
const dAt=t=>{const f=cl(t,0,1)*(N-1),i=Math.min(N-2,f|0);return lerp(L.d[i],L.d[i+1],f-i)};
const pt=(o,t)=>{const b=base(o,t),d=dAt(t);return land?[b[0]+d,b[1]]:[b[0],b[1]-d]};
function line(o){const n=land?30:Math.ceil(W/16),R=[];for(let i=0;i<=n;i++)R.push(pt(o,i/n));for(let i=0;i<=n;i++){const a=R[Math.max(0,i-1)],b=R[Math.min(n,i+1)],l=hyp(b[0]-a[0],b[1]-a[1])||1,q=R[i];// до сусіда
  q.nx=(b[1]-a[1])/l;q.ny=-(b[0]-a[0])/l;q.k=land?persp(o,q[1]):1}return R}
const curve=(R,f)=>{const q=R.map(f);x.lineTo(q[0][0],q[0][1]);for(let i=1;i<q.length-1;i++)x.quadraticCurveTo(q[i][0],q[i][1],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2);x.lineTo(q[q.length-1][0],q[q.length-1][1])};
const own=()=>(G.MD&&G.MD.S.n?G.MD.KD.filter(k=>G.MD.S.own[k]):Array.isArray(done().own)?done().own:[]).filter(k=>G.ATLAS[k+'a']).slice(0,3);
// мій замок із узятими селами: один малюнок, поки не зміниться
function fort(o,w,ow){const D=V.V.d,c=o.s/3,L=o.s*4.4,U=o.s*3.9;o.fx=Math.round((o.me[0]-L)*D)/D;o.fy=Math.round((o.me[1]-U)*D)/D;const q=(o.fort=mk(L*2*D,(U+o.s*2.9)*D)).getContext('2d');q.scale(D,D);q.translate(-o.fx,-o.fy);const Z=[[1.4,()=>spr(q,'z'+cl(w,0,3),o.me[0],o.me[1]+o.s*.75,o.s*[1.02,.98,.9,.84][cl(w,0,3)])]];
 ow.forEach((n,i)=>{const p=[[-8.3,2.6],[8.5,2.4],[land?-7.4:-7.2,-4.4]][i],a=o.me[0]+p[0]*c,b=o.me[1]+(p[1]+1.2)*c;Z.push([p[1]+1.2,()=>{spr(q,n+'a',a,b,c*2.05)}])});Z.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]())}
function draw(o,dt){sway(o,dt);const R=line(o),e=R[R.length-1],f=R[0];const put=s=>x.drawImage(bg[s],o.cut[s][0],o.cut[s][1],bg[s].width/V.V.d,bg[s].height/V.V.d);put(1);
 x.save();x.beginPath();x.moveTo(f[0],land?0:f[1]);curve(R,p=>p);if(land){x.lineTo(-9,Hh+50);x.lineTo(-9,-9);x.lineTo(f[0],-9)}else{x.lineTo(W+30,Hh+9);x.lineTo(-30,Hh+9)}x.closePath();x.clip();put(0);x.restore();

 // край снігової ковдри, тінь під ним і смугаста мотузка
 const st=(w,c,dx,dy)=>{x.beginPath();x.moveTo(f[0]+dx,f[1]+dy);curve(R,p=>[p[0]+dx,p[1]+dy]);x.lineWidth=w;x.strokeStyle=c;x.stroke()},g=o.r;x.lineJoin='round';x.lineCap='butt';
 if(land){st(g*.9,'rgba(40,52,92,.22)',-g*.1,g*.5)}else{st(g*1.1,'rgba(40,52,92,.28)',g*.3,g*1.0);st(g*.8,'#7f98cb',0,g*.45);st(g*.5,'#a6bbe2',0,g*.2)}
 st(g*.66,INK,0,0);st(g*.42,'#ffcb30',0,0);x.setLineDash([g*.72,g*.72]);st(g*.42,'#e0432f',0,0);x.setLineDash([]);
 // чоловічки: де тиснуть, там скачуть
 const Q=[],D=V.V.d,z=[];for(const m of who){const p=pt(o,m.t),k=(m.s?1:-1)*(land?o.r*(m.q?2.5:1.25):o.r*(m.s?(m.q?2.2:.95):(m.q?3.5:2.3))),mv=Math.min(1,Math.abs(L.v[Math.min(N-1,m.t*(N-1)|0)])/(o.s*1.1)),hop=calm()?0:(Math.abs(Math.sin(M.t*9+m.p))*mv+.12*Math.max(0,Math.sin(M.t*2.2+m.p)))*o.r*.7*m.k;Q.push({a:land?p[0]+k:p[0],b:land?p[1]:p[1]-k,hop,m})}
 // мій замок стоїть ближче за лінію, тож закриває своїх людей, а не вони його
 const w=done().w|0,ow=own(),k0=w+ow.join();if(o.ck!==k0){o.ck=k0;fort(o,w,ow)}const Z=[{b:o.me[1]+o.s*.47,f:()=>x.drawImage(o.fort,o.fx,o.fy,o.fort.width/D,o.fort.height/D)}];
for(const q of Q)z.push({b:q.b,f(){const m=q.m,g=o.men[m.s],v=L.v[Math.min(N-1,m.t*(N-1)|0)]*(m.s?1:-1)/(o.s*1.1),mv=Math.abs(v),i=calm()?g.p:v>.55?g.l:mv>.3?(Math.sin(M.t*15+m.p)>0?g.r:g.s):g.p;x.drawImage(i,Math.round((q.a-i.ax)*D)/D,Math.round((q.b-i.ay-q.hop)*D)/D,i.width/D,i.height/D)}});
 z.concat(Z).sort((a,b)=>a.b-b.b).forEach(q=>q.f())}

// ---- назва: через слово йде той самий кордон, згори сусідове, знизу моє ----
function title(o){const D=V.V.d,f=o.f,s='Кордон',c=logo&&logo.f===f&&logo.D===D?logo.c:mk(f*4.6*D,f*1.6*D),q=c.getContext('2d'),w=c.width/D,h=c.height/D;if(!logo||logo.c!==c){const e=mk(f*4.6*D,f*1.9*D),z=e.getContext('2d');z.scale(D,D);z.translate(e.width/D/2,f*.85);z.rotate(-.025);z.font=font(f,900);z.textAlign='center';z.textBaseline='middle';z.lineJoin='round';z.strokeStyle='rgba(30,28,60,.25)';z.lineWidth=f*.12;z.strokeText(s,f*.05,f*.16);z.strokeStyle='#fffaf0';z.lineWidth=f*.2;z.strokeText(s,0,f*.05);z.strokeText(s,0,0);logo={c,f,D,e}}q.setTransform(D,0,0,D,0,0);q.clearRect(0,0,w,h);q.font=font(f,900);q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';const cy=h*.5;q.globalCompositeOperation='source-over';q.fillStyle='#ffcb30';q.fillText(s,w/2,cy);q.globalCompositeOperation='source-atop';
 const Y=a=>cy-f*.02+Math.sin(a/f*2.6+M.t*(calm()?.4:1.7))*f*.075+Math.sin(a/f*1.1-M.t*.9)*f*.045;q.beginPath();q.moveTo(0,0);for(let a=0;a<=w;a+=f*.1)q.lineTo(a,Y(a));q.lineTo(w,0);q.closePath();q.fillStyle='#e0432f';q.fill();q.beginPath();for(let a=0;a<=w;a+=f*.1)a?q.lineTo(a,Y(a)):q.moveTo(a,Y(a));q.lineWidth=f*.15;q.strokeStyle=INK;q.stroke();q.lineWidth=f*.09;q.strokeStyle='#ffcb30';q.stroke();q.setLineDash([f*.15,f*.15]);q.strokeStyle='#e0432f';q.stroke();q.setLineDash([]);q.globalCompositeOperation='source-over';
 const e=logo.e;x.drawImage(e,Math.round((W/2-e.width/D/2)*D)/D,Math.round((o.ty-f*.85)*D)/D,e.width/D,e.height/D);x.save();x.translate(W/2,o.ty);x.rotate(-.025);x.drawImage(c,-w/2,-cy,w,h);x.restore()}

// ---- меню ----
const live=()=>{const h=H(),b=h&&h.B,s=h&&h.S;return!!(b&&s&&M.b===b&&b.live&&!b.over)};
function menu(dt){if(G.Misto)return G.Misto.menu(dt);const o=sc||scene();draw(o,dt);title(o);if(M.sheet)return;const g=btnH(),y=low()-g/2,go=live(),w=done().w|0,sub=go?'Бій чекає':w?'Перемог: '+w:'',set1={icon:'gear',label:'Налаштування',f:()=>open('set')},ag={icon:'again',label:'Спочатку',f:()=>play(true)},druh={icon:'druh',label:'З другом',f:()=>G.Dvoe.vidkryty()},p={kind:'gold',icon:'play',label:'Грати',big:sub?22:25,sub,pulse:M.t>1.5,f:()=>play()};
 if(land){const w1=230*u,w2=178*u,gp=12*u,all=w1+w2*(go?2:1)+gp*(go?2:1);let a=W/2-(all+(G.Dvoe?gp+g:0))/2;if(G.Dvoe){btn('set',a+g/2,y,g,g,{icon:'gear',f:set1.f});a+=g+gp}if(go){btn('again',a+w2/2,y,w2,g,ag);a+=w2+gp}btn(G.Dvoe?'druh':'set',a+w2/2,y,w2,g,G.Dvoe?druh:set1);btn('play',a+w2+gp+w1/2,y,w1,g,p)}
 else{const f=Math.min(W-28,430*u),h2=46*u,y2=y-g/2-12*u-h2/2,gp=9*u;if(G.Dvoe){const l=W/2-f/2,q=f-h2-gp,z=go?(q-gp)/2:q;if(go)btn('again',l+z/2,y2,z,h2,ag);btn('druh',l+q-z/2,y2,z,h2,druh);btn('set',l+f-h2/2,y2,h2,h2,{icon:'gear',f:set1.f})}else if(go){const q=(f-gp)/2;btn('again',W/2-(q+gp)/2,y2,q,h2,{...ag});btn('set',W/2+(q+gp)/2,y2,q,h2,{...set1})}else btn('set',W/2,y2,f,h2,set1);btn('play',W/2,y,f,g,p)}}

// ---- аркуші: налаштування і «Стерти все» ----
const vol=k=>{try{return Math.round(A().vol(k)*100)}catch(e){const s=set();return s[k]?Math.round((s[k==='mus'?'vm':'vs']||.78)*100):0}},put=(k,v)=>{v=cl(Math.round(v),0,100);if(v<4)v=0;if(v!==vol(k))call('vol',k,v/100)};
const slide=(k,s)=>({h:62*u,f(cx,cy,w,h){const id='v'+k,v=vol(k),r=16*u,l=cx-w/2+12*u+r,Q=w-24*u-2*r,y=cy+13*u,a=l+Q*v/100,on=press&&press.id===id;box('#f3e6c8',cx-w/2,cy-h/2,w,h,14*u);icon(k,cx-w/2+23*u,cy-15*u,10*u,v?'#b8720f':'#857257');text(s,cx-w/2+42*u,cy-14*u,15.5,{al:'left',max:w*.5});text(v?v+'%':'вимкнено',cx+w/2-13*u,cy-14*u,14,{al:'right',c:v?'#b8720f':'#857257'});
 box('#d8c7a3',l-r,y-6*u,Q+2*r,12*u,6*u);if(v)box('#ffcb30',l-r+2,y-4*u,a-l+r,8*u,4*u);x.fillStyle='rgba(10,6,24,.45)';x.beginPath();x.arc(a,y+2.5*u,r,0,TAU);x.fill();x.fillStyle=v?'#fff':'#efe2c6';x.strokeStyle='#a08657';x.lineWidth=2.5;x.beginPath();x.arc(a,y,r*(on?1.08:1),0,TAU);x.fill();x.stroke();x.strokeStyle='#b9a27c';x.lineWidth=2*u;x.lineCap='round';x.beginPath();for(const d of[-4,0,4]){x.moveTo(a+d*u,y-4.5*u);x.lineTo(a+d*u,y+4.5*u)}x.stroke();
 hit(id,cx-w/2,cy-h/2,w,h,null,{exact:1,quiet:1,k,a,r,at:p=>(p-l)/Q*100})}});
const sw=(k,s)=>({h:48*u,f(cx,cy,w,h){const on=set()[k],id='t'+k,q=1-cl(K(id),0,1)*.03,tw=46*u,th=27*u,l=w/2-12*u-tw;x.save();x.translate(cx,cy);x.scale(q,q);box(hov===id?'#fbf0d6':'#f3e6c8',-w/2,-h/2,w,h,14*u);icon(k,-w/2+23*u,0,10*u,on?'#b8720f':'#857257');text(s,-w/2+42*u,1,15.5,{al:'left',max:w-tw-62*u});box(on?'#ffcb30':'#d8c7a3',l,-th/2,tw,th,th/2);x.strokeStyle=on?'#c98a12':'#bfa878';x.lineWidth=2;x.stroke();x.fillStyle=on?INK:'#857257';x.beginPath();x.arc(on?l+tw-th/2:l+th/2,0,th*.34,0,TAU);x.fill();x.restore();hit(id,cx-w/2,cy-h/2,w,h,()=>{set()[k]=on?0:1;save();call('vib',12)})}});
const cap=s=>({h:22*u,f:(cx,cy,w)=>text(s,cx-w/2+4*u,cy+1*u,13.5,{al:'left',max:w-8*u,c:'#857257'})}),link=(id,s,f)=>({h:42*u,f(cx,cy,w,h){const q=wide(s,15,700)+36*u;hit(id,cx-q/2,cy-h/2,q,h,f);text(s,cx,cy+1,15,{c:'#b3202a'})}}),row=(id,label,ic,f,kind,h=48)=>({h:h*u,f:(cx,cy,w,q)=>btn(id,cx,cy,w,q,{label,icon:ic,kind,f,big:kind==='gold'?18:0})});
const words=L=>({h:L.length*22*u+6*u,f:(cx,cy,w)=>L.forEach((s,i)=>text(s,cx,cy+(i-(L.length-1)/2)*22*u,15.5,{c:'#33233f',max:w}))});
const tall=R=>R.reduce((a,r)=>a+r.h+7*u,0)-7*u;
function sheet(dt){const s=M.sheet;if(G.Misto&&G.Misto.sheet(dt,s))return;s.v=calm()?1:Math.min(1,s.v+dt*5);const e=1-Math.pow(1-s.v,3);x.fillStyle='rgba(30,28,50,'+(.5*e).toFixed(2)+')';x.fillRect(0,0,W,Hh);hits.length=0;hit('veil',0,0,W,Hh,back,{exact:1,quiet:1});
 let C,name,end;if(s.k==='set'){name='Налаштування';const a=[cap('Звук'),slide('mus','Музика'),slide('snd','Ефекти')],b=[cap('Гра')];if(canVib())b.push(sw('vib','Вібрація'));b.push(sw('calm','Менше анімації'));if(G.Dvoe&&!localStorage.getItem('kordon-vhid'))b.push(cap('Граєш гостем. Прогрес лише на цьому пристрої'));if(G.Nik&&G.Misto)(land&&Hh<620*u?a:b).push(row('nik','Нік: '+G.Nik.v,'',()=>G.Misto.nik(),undefined,46));if(G.Dvoe)b.push(row('prys','Інший пристрій','',()=>{back();G.Dvoe.prystrii()},undefined,46));if(done().n)b.push(link('wipe','Почати гру заново',()=>open('wipe')));C=land&&Hh<620*u?[a,b]:[a.concat(b)];end=[row('fin','Готово','check',back,'gold',54)]}
 else{name='Почати заново?';C=[[words(['Зникнуть перемоги, замки, нік, друзі','й зароблені речі. Куплене лишиться.','Вернути не вийде.'])]];end=[row('yes','Стерти','',wipe),row('no','Лишити','check',back,'gold',54)]}
 const pad=14*u,two=C.length>1,w=Math.min(W-16-sa.l-sa.r,(two?620:400)*u),h=pad*2+34*u+Math.max(...C.map(tall))+18*u+tall(end)+4*u,yb=land?Math.min(Hh-10,(Hh+h)/2):low()+pad-2*u,y=yb-h+(1-e)*50*u,cx=W/2;x.save();x.globalAlpha=cl(e*1.5,0,1);box('rgba(10,6,24,.4)',cx-w/2,y+5,w,h,22*u);box('#e2cfa4',cx-w/2,y,w,h,22*u);box('#fffaf0',cx-w/2+2.5,y+2.5,w-5,h-5,20*u);hit('pan',cx-w/2,y,w,h,null,{exact:1,quiet:1});text(name,cx,y+pad+12*u,20,{w:900,c:'#b8720f'});
 const cw=two?(w-pad*3)/2:w-pad*2;C.forEach((R,i)=>{let t=y+pad+34*u;for(const r of R){r.f(two?cx+(i?1:-1)*(cw+pad)/2:cx,t+r.h/2,cw,r.h);t+=r.h+7*u}});let t=yb-pad-4*u-tall(end)+(1-e)*50*u;for(const r of end){r.f(cx,t+r.h/2,w-pad*2,r.h);t+=r.h+7*u}x.restore()}

// ---- переходи: темне коло стуляється й розходиться ----
let wv=null;const go=(f,c)=>{if(wv)return;wv={k:0,f,c:c||[W/2,Hh/2]}};
function iris(dt){if(!wv)return;const was=wv.k;wv.k+=dt/(calm()?.22:.27);if(was<1&&wv.k>=1){wv.f();wv.k=1.001}if(wv.k>=2){wv=null;return}const k=wv.k<1?1-wv.k:wv.k-1;x.fillStyle=INK;if(calm()){x.globalAlpha=1-k;x.fillRect(0,0,W,Hh);x.globalAlpha=1;return}const[a,b]=wv.c,R=hyp(Math.max(a,W-a),Math.max(b,Hh-b));x.beginPath();x.rect(-2,-2,W+4,Hh+4);if(k>.01)x.arc(a,b,R*k*k,0,TAU,true);x.fill('evenodd')}
// в бій: недограний чекає там, де його лишили, і перші півтори секунди йде сповільнено, щоб палець устиг
function play(fresh){const on=!fresh&&live();if(G.Mapa&&!on&&!fresh)return go(()=>{if(G.Mapa.play()==='map')M.at='map';M.sheet=null;hist()},[W/2,low()-btnH()/2]);go(()=>{const h=H();if(h.B.over||fresh)h.start();M.b=h.B;h.S.vid=0;M.at='play';M.sheet=null;M.ramp=on?0:1;for(const c of bg)if(c)c.width=c.height=1;bg=[];sc=null;hist()},[W/2,low()-btnH()/2])}
// мапа: G.Mapa малює й слухає палець, коли M.at==='map'
M.go=(f,c)=>go(f,c);M.map=()=>go(()=>{M.at='map';M.sheet=null;G.Mapa.open();hist()});M.fought=()=>{const h=H();M.b=h.B;h.S.vid=0;M.at='play';M.sheet=null;M.ramp=1;for(const c of bg)if(c)c.width=c.height=1;bg=[];sc=null;hist()};M.home=()=>home();
M.kit={x:()=>x,img:()=>img,K:id=>K(id),clear(){hits.length=0},calm,live:()=>live(),play:f=>play(f),open:k=>open(k),back:()=>back(),btn,text,box,icon,hit,rr:(q,...a)=>rr(q,...a),wide,u:()=>u,W:()=>W,H:()=>Hh,get sa(){return sa},get sheet(){return M.sheet}};
function home(){if(M.at==='menu')return;if(M.at==='play'&&G.Mapa&&G.Mapa.pokynuv)G.Mapa.pokynuv();go(()=>{M.at='menu';M.t=0;L.f=null;if(G.Misto)G.Misto.home();hist()},[W/2,Hh/2])}
const open=k=>{M.sheet={k,v:0};hist()};
function back(){if(wv)return true;if(M.at==='map'&&G.Mapa.back())return true;if(M.at!=='menu'){home();return true}const s=M.sheet;if(!s)return false;if(s.k==='wipe')M.sheet={k:'set',v:1};else if(s.z)M.sheet=s.z;else M.sheet=null;if(G.Misto){if(!M.sheet)G.Misto.zakr();G.Misto.wake()}hist();return true}
function wipe(){try{G.Harderob.wipe();G.Nik.wipe();localStorage.removeItem('kordon-druzi');localStorage.removeItem('kordon-1');for(const k of['kordon-mapa','bak-kordon-mapa','zlam-kordon-mapa','kordon-viz'])localStorage.removeItem(k)}catch(e){}if(M.reload)M.reload();else location.reload()}
// «назад» телефона: з бою в меню, з налаштувань у меню, а з самого меню як завжди. Один запис на все, що не меню
let dep=0,ign=0;const root=()=>M.at==='menu'&&!M.sheet;
function hist(){const h=G.history;if(!h||!h.pushState||ign)return;try{if(!root()){if(!dep){h.pushState({kordon:1},'');dep=1}}else if(dep){dep=0;ign=1;h.back()}}catch(e){}}
const pop=()=>{if(ign){ign=0;hist();return}dep=0;if(M.at==='map'&&G.Mapa.back()){hist();return}if(M.at!=='menu'){if(wv){hist();return}home()}else if(M.sheet){back()}};

// ---- палець ----
const at=e=>[e.clientX,e.clientY];
M.down=function(e){const[a,b]=at(e);call('wake');if(e.pointerType==='mouse')mouse=[a,b];if(wv)return true;if(M.at==='map'){const h=find(a,b);if(!h)G.Mapa.down(e);else if(!press)hold(h,e,a,b);return true}if(M.at==='play'){const h=find(a,b);if(!h)return false;if(!press)hold(h,e,a,b);return true}
 if(press||L.f)return true;const h=find(a,b);if(h){hold(h,e,a,b);return true}const o=G.Misto?null:sc;if(o&&!M.sheet){const t=land?(b-o.hz)/(Hh+40-o.hz):(a+20)/(W+40),p=pt(o,cl(t,0,1));if(t>.02&&t<1&&(land?Math.abs(a-p[0]):Math.abs(b-p[1]))<o.s*1.5){L.f={id:e.pointerId,t,d:dAt(t)};ins('bu',50,.3)}}return true};
function hold(h,e,a,b){press={...h,pid:e.pointerId,x0:a,y0:b,off:0,on:0};if(h.at){press.off=Math.abs(a-h.a)<h.r*1.6?h.a-a:0;press.on=1;put(h.k,h.at(a+press.off))}if(h.f)an[h.id]={d:1,v:K(h.id),s:0};if(!h.quiet){call('btn');call('vib',6)}}
const over=(p,a,b)=>a>=p.x-20&&a<=p.x+p.w+20&&b>=p.y-20&&b<=p.y+p.h+20;
M.move=function(e){const[a,b]=at(e);if(e.pointerType==='mouse')mouse=[a,b];if(L.f&&L.f.id===e.pointerId){const o=sc;if(o){const t=land?(b-o.hz)/(Hh+40-o.hz):(a+20)/(W+40),q=base(o,cl(t,0,1));L.f.t=cl(t,.02,.98);L.f.d=cl(land?a-q[0]:q[1]-b,-o.lim*1.25,o.lim*1.25)}return true}
 if(M.at==='map'&&!(press&&press.pid===e.pointerId))return G.Mapa.move(e);if(!press||press.pid!==e.pointerId)return false;if(press.on)put(press.k,press.at(a+press.off));else if(an[press.id])an[press.id].d=over(press,a,b)?1:0;return true};
M.up=function(e){const[a,b]=at(e);if(L.f&&L.f.id===e.pointerId){L.f=null;ins('lu',69,.35);ins('lu',74,.25,.06);return true}if(M.at==='map'&&!(press&&press.pid===e.pointerId))return G.Mapa.up(e);if(!press||press.pid!==e.pointerId)return false;call('wake');const p=press;press=null;if(an[p.id])an[p.id].d=0;if(p.on)call('volEnd',p.k),save();else if(e.type!=='pointercancel'&&p.f&&over(p,a,b)&&!wv)p.f();return true};
function key(e){if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape'){if(back())e.preventDefault()}else if((e.key==='Enter'||e.key===' ')&&M.at==='play'&&!wv){const b=H().S&&H().S.btn;if(b&&b.k>.9&&b.r){e.preventDefault();const o={clientX:b.r[0]+b.r[2]/2,clientY:b.r[1]+b.r[3]/2,pointerId:77,button:0,isPrimary:true,pointerType:'mouse',type:'pointerdown',preventDefault(){}};H().down(o);H().up({...o,type:'pointerup'})}}else if((e.key==='Enter'||e.key===' ')&&M.at==='map'&&!wv){e.preventDefault();G.Mapa.key(e.key)}else if((e.key==='Enter'||e.key===' ')&&M.at==='menu'&&!wv){e.preventDefault();call('wake');if(!M.sheet)play();else if(M.sheet.k==='set')back()}}

// ---- кадр. run(dt) крутить бій і малює його; run(0) лише малює ----
M.tick=function(dt,run){fit();if(M.at==='map'&&!wv&&G.Mapa.skip(dt,!!press||Object.keys(an).length>0))return;if(M.at==='menu'&&!wv&&G.Misto&&G.Misto.skip(dt,!!press||Object.keys(an).length>0))return;M.t+=dt;anim(dt);if(P.Scr)P.Scr.at=M.at;const h=H();hits=[];
 if(M.at==='play'){let k=dt;if(wv&&wv.k<1.75)k=0;else if(M.ramp<1){M.ramp=Math.min(1,M.ramp+dt/1.5);k=dt*(.12+.88*M.ramp*M.ramp)}if(calm()&&h.S)h.S.shake=h.S.vid=0;run(k)}
 const d=V.V.d;x.save();x.setTransform(d,0,0,d,0,0);x.globalAlpha=1;
 if(M.at==='menu'){menu(dt);if(M.sheet)sheet(dt)}else if(M.at==='map')G.Mapa.tick(dt,!!wv);else{if(G.Mapa)G.Mapa.over();const q=42*u;btn('home',sa.l+9+q/2,sa.t+9+q/2,q,q,{icon:'home',kind:'ghost',round:1,f:home})}
 if(G.Vyd.vse){if(wv||M.at!=='play')G.Vyd.vse();else for(const q of hits)G.Vyd.mitka(q.x-q.w*.25-8,q.y-q.h*.25-8,q.w*1.5+16,q.h*1.5+22)}
 iris(dt);x.restore();
 if(cv.style){hov=null;const f=mouse&&find(mouse[0],mouse[1]);if(f&&(f.f||f.at)&&!['veil','pan'].includes(f.id))hov=f.id;const c=hov?'pointer':'default';if(c!==M.cur)cv.style.cursor=M.cur=c}};
M.init=(c,i)=>{cv=c;x=c.getContext('2d');img=i;load();if(G.Mapa){G.Mapa.init(c,null,i);G.MD.load()}if(!G.document||!document.documentElement||!G.addEventListener)return;const st=document.documentElement.style;for(const[k,n]of[['t','top'],['r','right'],['b','bottom'],['l','left']])st.setProperty('--mn-'+k,'env(safe-area-inset-'+n+',0px)');
 addEventListener('keydown',key);addEventListener('popstate',pop);c.addEventListener('pointerleave',()=>mouse=null);try{if(history.state&&history.state.kordon){dep=1;hist()}}catch(e){}};
// вхід у гру: меню чекає на свою літеру, та не довше за пів секунди
{const b=G.boot;G.boot=(c,i)=>{M.init(c,i);const g=()=>b(c,i);if(!G.FontFace||!document.fonts)return g();let n=0;const one=()=>{if(!n++)g()};try{new FontFace('KorInter','url(font/inter-700.woff2)',{weight:'700'}).load().then(f=>{document.fonts.add(f);one()},one)}catch(e){one()}setTimeout(one,500)}}
M.busy=()=>!!(press||L.f||wv||M.sheet&&M.sheet.v<1||M.at==='map');M.dbg={hits:()=>hits,L,get sc(){return sc},live,back,pop};G.Meniu=M})(typeof globalThis!=='undefined'?globalThis:window);

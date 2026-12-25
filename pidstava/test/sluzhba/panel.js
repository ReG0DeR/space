// Кнопка «Тест» і панелька. Лежить поверх готової гри й нічого в ній не править: лише кличе її ж функції.
// Малює сама на полотні гри, а поверх кожної намальованої кнопки стоїть справжня прозора <button>, тож її чує і палець, і миша, і програма-тестувальник.
// Що саме є в панельці, написано в spysok.js.
(function(W){
'use strict';
const T=W.PIDTEST,G=W.PID,D=T.dani,K='pidstava-1',{V,S,P,Scr}=G,LS=W.localStorage,doc=W.document,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const N=T.N=G.LEVELS.length;
Object.assign(T,{tab:0,open:false,hid:false,num:{},msg:null,err:'',ac:null,fps:0,low:0,hits:[]});

// ---- збереження: лише тестове, див. shov.js ----
const copy=o=>JSON.parse(JSON.stringify(o));
const fin=()=>{const d=copy(D.end);if(S.d&&S.d.set)d.set={...d.set,...S.d.set};return d};
// яким збереження було перед рівнем id, коли гру проходили від початку: складаємо з запису кроків
T.before=id=>{const d={};for(let i=0;i<id;i++){const q=D.steps[i];for(const k in q.s)d[k]=copy(q.s[k]);for(const k in q.m){d[k]={...d[k],...copy(q.m[k][0])};for(const z of q.m[k][1])delete d[k][z]}for(const k of q.d||[])delete d[k];d.band=q.b.length?copy(q.b):D.end.band.slice(0,q.n).map(z=>({...z}))}if(S.d.set)d.set={...d.set,...S.d.set};return d};
T.put=d=>{LS.setItem(K,JSON.stringify(d));S.load()};
// перезавантажити з іншим збереженням (null: зовсім нова гра). Далі сторінка вже нічого не дописує, поки не відкриється наново
T.restart=d=>{LS.clear();LS.setItem('stamp',D.stamp);if(d)LS.setItem(K,JSON.stringify(d));LS.lock=true;W.location.reload()};
T.all=()=>T.restart(fin());T.clean=()=>T.restart(null);

// ---- переходи: чекаємо, доки гра домалює свій перехід, виходимо з усього, що було на екрані, і ставимо своє ----
let todo=null,auto=null,later=false;
T.now=f=>{const g=Scr.go,w=Scr.wipe;Scr.go=q=>q();Scr.wipe=null;try{f()}finally{Scr.go=g;Scr.wipe=w}};
const via=T.via=f=>{todo=f};
function go1(f){auto=null;const g=Scr.go;Scr.go=(q,p)=>g(()=>{q();T.now(f)},p);try{G.Menu.map()}finally{Scr.go=g}}
const lv=T.lv=n=>clamp(n|0,1,N);
T.riven=n=>via(()=>Scr.play(lv(n)));
// ніби щойно дійшов сюди вперше: з картинками, уроками й новими друзями, які тут приходять
T.first=n=>via(()=>{T.put(T.before(lv(n)));Scr.play(lv(n))});
const sol=()=>{const L=P.L,done=S.d.done[P.id]===2;return L.again&&L.solLater||!done&&L.solMarko||L.sol};
// гра сама грає розв'язок рівня, з усіма пострілами
T.win=n=>via(()=>{Scr.play(lv(n),null,1);auto={id:lv(n),k:0}});
function play(){if(!auto)return;if(Scr.at!=='play'||P.id!==auto.id||P.over){auto=null;return}if(P.busy||Scr.sheet||Scr.wipe||G.School.on)return;const m=sol()[auto.k++];if(m===undefined){auto=null;return}const l=P.log.length;P.play(m);if(P.log.length===l)auto=null}
// вечір після рівня: стаємо перед ним, рівень рахується виграним одразу, без показу, далі все показує гра
T.evening=n=>via(()=>{n=lv(n);T.put(T.before(n));/* перші рівні нового початку вечора не мають: тут показуємо його так, ніби це звичайний рівень */const z=S.d.seen,po=z.poch,nd=G.School.need;delete z.poch;G.School.need=()=>[];try{Scr.play(n,null,1)}finally{G.School.need=nd}for(const m of sol()){P.play(m);G.clock.clear()}G.fx.clear();P.busy=false;if(P.over!=='win'&&P.st.over!=='win')throw Error('вечір: рівень '+n+' не виграно');G.onWin();if(po)S.d.seen.poch=po});
T.last=()=>{const c=Scr.at==='camp'&&Scr.camp&&!Scr.camp.visit&&Scr.camp.id<=N?Scr.camp.id:0;if(c)return c;const b=S.d.band.filter(z=>z.l<=N).pop();return b?lv(b.l):1};
T.road=n=>via(()=>{n=clamp(n|0,1,9999);if(!S.d.done[N])T.put(fin());S.d.end={...S.d.end,n,k:-1};S.d.game=null;S.save();Scr.road();T.say('Шукаю поле '+n+'…')});
T.finale=()=>via(()=>{if(!S.d.done[N])T.put(fin());G.Final.start()});

T.kraina=()=>via(()=>{if(!S.d.done[N])T.put(fin());G.Kraina.open()});

// ---- село ----
T.buds=()=>G.Selo&&G.Selo.buds?G.Selo.buds():[];
T.people=()=>G.Selo&&G.Selo.count?G.Selo.count():S.d.band.length;
T.selo=()=>via(()=>G.Selo.open());
T.setPeople=n=>via(()=>{n=clamp(n|0,0,3000);const d=S.d,E=D.end.band,ex=E.filter(b=>!Object.values(P.NAMED).includes(b.p)),B=E.slice(0,n).map(b=>({...b}));
 // більше, ніж дає кампанія: далі йдуть такі, як із дороги. Гра пам'ятає поіменно лише 400, решту лише рахує
 for(let i=B.length;i<Math.min(n,400);i++)B.push({p:ex[i%ex.length].p,c:(i*3+1)%5,l:1001+(i-E.length>>2)});
 d.band=B;d.selo={n,v:n,...(G.Selo.gOf?{g:G.Selo.gOf(n)}:{})};if(d.druh){for(const b of G.Gurt.BUD)if(b.need>n)delete d.druh.m[b.id];d.druh.g=null;d.druh.n=n}d.game=null;S.save();G.Selo.open();if(G.Selo.skip)G.Selo.skip()});
// етапи є, коли їх знає сама збірка: G.Selo.stage(скільки людей) віддає 0 табір, 1 село, 2 містечко, 3 місто
T.STAGE=['Табір','Село','Містечко','Місто'];
T.stages=()=>{if(!G.Selo||!G.Selo.stage)return[];const d=S.d,q=d.selo,r=[];d.selo=undefined;try{for(const b of T.buds()){const s=G.Selo.stage(b.need);if(s>0&&!r.some(z=>z.s===s))r.push({s,n:b.need,name:T.STAGE[s]||'Етап '+s})}}finally{d.selo=q}return r};
// якого вечора поставили будівлю; 0: її нема в кампанії, вона вже за людей із дороги
T.builtAt=b=>{for(let i=1;i<=N;i++){const a=D.steps[i-1].n,z=i<N?D.steps[i].n:D.end.band.length;if(a<b.need&&b.need<=z)return i}return 0};
T.build=b=>{const l=T.builtAt(b);if(l)return T.evening(l);T.setPeople(b.need);const f=todo;via(()=>{f();S.d.selo={...S.d.selo,n:b.need,v:b.need-1,...(G.Selo.gOf?{g:G.Selo.gOf(b.need-1)}:{})};T.now(()=>G.Selo.open())})};

// ---- що каже про себе гра ----
T.say=s=>{T.msg={s,t:clock+3800}};
T.snd=()=>{const s=S.d.set,off=!s.snd&&!s.mus,c=T.ac;return off?'звук вимкнено в грі':!c?'звук чекає на дотик':c.state==='running'?'звук іде':'звук стоїть ('+c.state+')'};
T.where=()=>{const a=Scr.at;return a==='play'?G.School.on?'урок':P.id>1000?'дорога, поле '+(P.id-1000):'рівень '+P.id:({menu:'головне меню',map:'мапа',camp:'село',final:'фінал',ist:'історія'})[a]||a};
T.stan=()=>(T.fps?T.fps+' к/с'+(T.low<T.fps?', найменше '+T.low:''):'к/с ще рахую')+(G.slow?', спрощений вигляд':'')+' · '+T.snd()+' · '+(T.err?'помилка: '+T.err:'помилок нема');
const err=e=>{T.err=String(e&&e.message||e).slice(0,160);const m=/([\w-]+\.js)[^:]*:(\d+)/.exec(e&&e.stack||'');if(m)T.err+=' ('+m[1]+', рядок '+m[2]+')'};
if(W.addEventListener){W.addEventListener('error',e=>err(e.error||e.message));W.addEventListener('unhandledrejection',e=>err(e.reason))}
for(const n of['AudioContext','webkitAudioContext'])if(W[n]){const O=W[n];W[n]=function(...a){return T.ac=new O(...a)};W[n].prototype=O.prototype}

// ---- місце під кнопку: гра думає, що екран там починається трохи далі, і сама нічого туди не ставить ----
const STRIP=30;let sa={t:0,r:0,b:0,l:0},side=false;
const fit=V.fit;V.fit=function(w,h,d,q){sa=q||{t:0,r:0,b:0,l:0};side=w>h*1.12&&h<560;fit(w,h,d,T.hid?sa:side?{...sa,r:sa.r+STRIP}:{...sa,t:sa.t+STRIP})};

// ---- кадр ----
let clock=0,shift=0,prev=0,mark=0,cnt=0;const lows=[];
const frame=G.frame;G.frame=function(t){const dt=prev?t-prev:0;prev=t;clock+=Math.min(100,Math.max(0,dt));
 // панелька відкрита: гра стоїть, час для неї не йде
 if(T.open)shift+=dt;else{cnt++;if(!mark||dt>400){mark=t;cnt=0}else if(t-mark>=1000){T.fps=Math.round(cnt*1000/(t-mark));lows.push(T.fps);if(lows.length>15)lows.shift();T.low=Math.min(...lows);mark=t;cnt=0}}
 if(T.open)mark=0;
 try{frame(t-shift);if(!T.open&&!Scr.wipe){if(todo){const f=todo;todo=null;go1(f)}else if(later){later=false;T.show()}else play()}}catch(e){err(e);throw e}finally{try{draw()}catch(e){err(e)}}};
const key=G.key;G.key=function(k){if(!T.open)return key(k);const a=doc&&doc.activeElement,mine=a&&a.tagName==='BUTTON';if(/^\d$/.test(k))T.digit(+k);else if(k==='Backspace')T.digit(-1);else if(k==='Escape')T.close();else if(k==='Enter'&&!mine){const h=T.hits.find(h=>h.main);if(h)h.f()}else return false;return true};
const wheel=G.wheel;G.wheel=d=>{if(!T.open)wheel(d)};

// ---- малюємо ----
const INK='#170d2b',KIND={gold:['#ffd23e','#c98a12','#2a1433'],dark:['#46367a',INK,'#fff'],flat:['#33265a',INK,'#fff'],on:['#6a53b5',INK,'#fff']};
let x=null,H=[],cur=null;
const font=(s,w)=>x.font=G.font(s,w),rr=(a,b,w,h,r)=>{x.beginPath();G.Art.rr(x,a,b,w,h,r)};
function text(s,a,b,px,o={}){let f=px;font(f,o.w||700);if(o.max){const m=x.measureText(s).width;if(m>o.max)font(f*=o.max/m,o.w||700)}x.textAlign=o.al||'center';x.textBaseline='middle';x.fillStyle=o.c||'#fff';x.fillText(s,a,b)}
function lines(s,w,px,wt){font(px,wt);const L=[];let q='';for(const t of String(s).split(' ')){const n=q?q+' '+t:t;if(q&&x.measureText(n).width>w){L.push(q);q=t}else q=n}L.push(q);return L}
function btn(id,label,a,b,w,h,k,f,o={}){const c=KIND[o.kind||'dark'];x.fillStyle=INK;rr(a-2,b-2,w+4,h+5*k,11*k);x.fill();x.fillStyle=c[1];rr(a,b,w,h+1.5*k,10*k);x.fill();x.fillStyle=c[0];rr(a,b,w,h-1.5*k,10*k);x.fill();
 let fs=(o.fs||15)*k;const L=o.sub?[label]:(font(fs,800),x.measureText(label).width<=w-10*k)?[label]:lines(label,w-10*k,fs*=.86,800);
 if(o.sub){text(label,a+w/2,b+h*.34,fs,{w:800,c:c[2],max:w-8*k});text(o.sub,a+w/2,b+h*.7,11.5*k,{w:600,c:o.kind==='gold'?'#5b3a10':'#cfc3f0',max:w-8*k})}
 else L.forEach((s,i)=>text(s,a+w/2,b+h/2+(i-(L.length-1)/2)*fs*1.12,fs,{w:800,c:c[2],max:w-8*k}));
 H.push({id,label:o.aria||label+(o.sub?', '+o.sub:''),x:a,y:b,w,h,f,main:o.main})}
const val=()=>T.num[cur.k]===undefined?cur.def():T.num[cur.k];
T.digit=d=>{const q=cur;if(!q)return;const v=T.num[q.k],s=T.fresh||v===undefined?'':String(v);T.fresh=false;T.num[q.k]=d<0?+(s.slice(0,-1)||0):Math.min(q.max,+(s+d))};
T.show=()=>{T.open=true;T.num={};T.fresh=true;const L=tabs();if(T.tab>=L.length)T.tab=0};T.close=()=>{T.open=false};
const tabs=T.tabs=()=>T.list.filter(q=>!q.is||q.is());
// рядки однієї вкладки: число з клавішами, кнопки, напис. Повертає [висота, малюнок] для кожного
function rowsOf(q,w,k){const g=7*k,out=[];for(const r of(cur?[{num:1}]:[]).concat(q.rows(cur?val():0))){if(!r)continue;
  if(r.num){out.push([44*k,(a,b)=>{const s=44*k,v=val(),st=d=>()=>{T.num[cur.k]=clamp(val()+d,cur.min,cur.max);T.fresh=true};btn('minus','‹',a,b,s,s,k,st(-1),{fs:24,kind:'flat',aria:'на 1 менше'});btn('plus','›',a+w-s,b,s,s,k,st(1),{fs:24,kind:'flat',aria:'на 1 більше'});x.fillStyle='#120a24';rr(a+s+g,b-1,w-2*s-2*g,s+2,10*k);x.fill();const n=cur.name(v);text(String(v),a+w/2,b+s*(n?.36:.52),(n?23:26)*k,{w:900,c:'#ffd23e'});if(n)text(n,a+w/2,b+s*.79,12*k,{w:600,c:'#cfc3f0',max:w-2*s-4*g})}]);
   for(const R of[[1,2,3,4,5,6],[7,8,9,0,-1]])out.push([36*k,(a,b)=>{const c=(w-5*g)/6;R.forEach((d,i)=>btn('k'+d,d<0?'⌫':String(d),a+i*(c+g),b,d<0?2*c+g:c,36*k,k,()=>T.digit(d),{kind:'flat',fs:18,aria:d<0?'стерти цифру':'цифра '+d}))}])}
  else if(r.b){const B=r.b.filter(Boolean),per=Math.min(r.per||B.length,B.length)||1;for(let i=0;i<B.length;i+=per){const Q=B.slice(i,i+per),h=(r.h||42)*k;out.push([h,(a,b)=>{const c=(w-(per-1)*g)/per;Q.forEach(([l,f,o={}],j)=>btn('b'+l+(i+j),l,a+j*(c+g),b,c,h,k,()=>{if(!o.keep)T.close();f()},{fs:r.fs,...o}))}])}}
  else if(r.s){const s=typeof r.s==='function'?r.s():r.s,fs=(r.fs||13)*k,L=lines(s,w,fs,r.w||600);out.push([L.length*fs*1.3,(a,b)=>L.forEach((l,i)=>text(l,a,b+(i+.5)*fs*1.3,fs,{al:'left',w:r.w||600,c:r.c||'#cfc3f0'}))]);out[out.length-1].head=r.head}}
 return out}
function panel(){const w0=V.w,h0=V.h,L=tabs(),q=L[T.tab]||L[0],top=sa.t+(side?6:STRIP+4),av=h0-top-sa.b-8;cur=q.num||null;let k=clamp(Math.min(w0,h0)/390,.9,1.2),cols=1,W,R,tot,pad;
 const HD=()=>38*k+8*k,ST={s:()=>T.stan(),fs:12,c:'#ffe07a'};
 for(let i=0;i<14;i++){pad=11*k;cols=side?2:1;W=Math.min((w0-sa.l-sa.r-(side?STRIP+12:14)-2*pad-(cols-1)*12*k)/cols,370*k);R=rowsOf({rows:v=>q.rows(v).concat(ST)},W,k);tot=R.reduce((s,r)=>s+r[0]+8*k,0);
  // двома стовпцями: другий починається там, де перший уже довший за половину
  let a=0,j=0;if(cols>1){while(j<R.length&&a+R[j][0]+8*k<=tot/2+22*k)a+=R[j++][0]+8*k;if(j&&R[j-1].head)a-=R[--j][0]+8*k;R.cut=j;tot=Math.max(a,tot-a)}else R.cut=R.length;if(HD()+tot+2*pad<=av||k<.62)break;k*=.95}
 const pw=W*cols+(cols-1)*12*k+2*pad,ph=HD()+tot-8*k+2*pad,X=side?sa.l+(w0-sa.l-sa.r-STRIP-pw)/2:w0>h0*1.12?Math.max(12,(w0-pw)/2):(w0-pw)/2,Y=top;
 x.fillStyle='rgba(10,6,24,.55)';x.fillRect(0,0,w0,h0);H.push({id:'poza',label:'Закрити панельку',x:0,y:0,w:w0,h:h0,f:T.close});x.fillStyle='#4b3a7a';rr(X-2,Y-2,pw+4,ph+4,18*k);x.fill();x.fillStyle='#2a1d47';rr(X,Y,pw,ph,16*k);x.fill();H.push({id:'tlo',label:'',x:X,y:Y,w:pw,h:ph,f:null});
 const iw=pw-2*pad,cw=38*k,tw=(iw-cw-L.length*6*k)/L.length;L.forEach((t,i)=>btn('tab'+i,t.n,X+pad+i*(tw+6*k),Y+pad,tw,36*k,k,()=>{T.tab=i;T.num={};T.fresh=true},{kind:i===T.tab?'on':'flat',aria:'Вкладка '+t.n}));btn('x','×',X+pw-pad-cw,Y+pad,cw,36*k,k,T.close,{kind:'flat',fs:22,aria:'Закрити'});
 let a=X+pad,b=Y+pad+HD();R.forEach((r,i)=>{if(i===R.cut){a+=W+12*k;b=Y+pad+HD()}r[1](a,b);b+=r[0]+8*k});T.box=[X,Y,pw,ph,k]}
function pill(){const w=58,h=22,a=side?V.w-sa.r-STRIP/2:V.w/2,b=side?V.h/2:sa.t+STRIP/2;x.save();x.translate(a,b);if(side)x.rotate(-Math.PI/2);x.fillStyle=INK;rr(-w/2-1.5,-h/2-1.5,w+3,h+3,12);x.fill();x.fillStyle=T.err?'#c2274f':T.open?'#6a53b5':'#46367a';rr(-w/2,-h/2,w,h,11);x.fill();text('Тест',0,.5,13,{w:800,c:'#ffe07a'});x.restore();T.pill=side?[a-h/2,b-w/2,h,w]:[a-w/2,b-h/2,w,h];
 H.push({id:'test',label:'Тест',x:side?a-15:a-42,y:side?b-42:b-15,w:side?30:84,h:side?84:30,f:()=>T.open?T.close():T.show()})}
function toast(){const m=T.msg;if(!m)return;if(clock>m.t){T.msg=null;return}const w=Math.min(V.w-40,360),L=lines(m.s,w-24,14,700),h=L.length*18+14,y=sa.t+(side?8:STRIP+6);x.globalAlpha=clamp((m.t-clock)/300,0,1);x.fillStyle='#fff3dc';rr(V.w/2-w/2,y,w,h,12);x.fill();L.forEach((l,i)=>text(l,V.w/2,y+7+(i+.5)*18,14,{c:INK}));x.globalAlpha=1}
function draw(){const c=T.cv;if(!c)return;H=[];if(!T.hid){x=c.getContext('2d');x.save();x.setTransform(V.dpr,0,0,V.dpr,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.lineJoin='round';if(T.open)panel();pill();if(!T.open)toast();x.restore()}T.hits=H;dom()}
const boot=G.boot;G.boot=c=>{T.cv=c;boot(c)};
T.hide=()=>{T.hid=true;G.resize()};

// ---- справжні кнопки ----
let root=null,sig='',out=null,said='';
function dom(){if(!doc||!doc.body)return;if(!root){root=doc.createElement('div');root.id='pid-test';const st=doc.createElement('style');st.textContent='#pid-test button,#pid-test div.tlo{position:fixed;z-index:3}#pid-test button{margin:0;padding:0;border:0;background:transparent;border-radius:11px;color:transparent;font-size:1px;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}#pid-test button:active{background:rgba(255,255,255,.18)}#pid-test button.poza,#pid-test button.poza:active{background:transparent;border-radius:0;cursor:default}@media(hover:hover){#pid-test button:not(.poza):hover{background:rgba(255,255,255,.1)}}#pid-test button:focus-visible{outline:3px solid #ffe07a}#pid-test output{position:fixed;left:0;bottom:0;width:1px;height:1px;overflow:hidden;opacity:.01;pointer-events:none;white-space:nowrap}';doc.head.appendChild(st);out=doc.createElement('output');out.id='pid-stan';doc.body.appendChild(root);root.appendChild(out);
  // гра гасить дотики на всій сторінці, а кнопкам вони потрібні
  for(const n of['touchstart','touchmove','dblclick','contextmenu'])root.addEventListener(n,e=>{e.stopPropagation();if(n==='contextmenu')e.preventDefault()},{passive:true});
  // тло панельки: дотик повз кнопку нічого не робить і до гри не доходить
  root.addEventListener('wheel',e=>e.stopPropagation(),{passive:true})}
 const s=H.map(h=>[h.id,h.label,h.x|0,h.y|0,h.w|0,h.h|0].join()).join(';');if(s!==sig){sig=s;const old=new Map([...root.querySelectorAll('button,div')].map(b=>[b.dataset.id,b]));for(const h of H){let b=old.get(h.id);if(b)old.delete(h.id);else{b=doc.createElement(h.f?'button':'div');b.dataset.id=h.id;b.className=h.id==='poza'?'poza':h.f?'':'tlo';if(h.f){b.type='button';b.addEventListener('click',e=>{if(e.detail)b.blur();T.press(b.dataset.id)})}}root.insertBefore(b,null);b.style.cssText=`left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px`;if(h.f&&b.textContent!==h.label){b.textContent=h.label;b.setAttribute('aria-label',h.label)}}for(const b of old.values())b.remove()}
 const z=T.where()+' · відкрито '+Math.min(S.d.open,N)+' з '+N+' · людей '+T.people()+' · '+T.stan()+' · '+D.v;if(z!==said){said=z;out.textContent=z}}
T.press=id=>{const h=T.hits.find(h=>h.id===id);if(!h||!h.f)return false;try{G.A.wake()}catch(e){}h.f();return true};

// ---- адреса: ?riven=23, ?liudy=120, ?etap=misto, ?finale … Після відкриття зникає з рядка, щоб оновлена сторінка вела себе, як справжня гра ----
const ET={tabir:0,selo:1,mistechko:2,misto:3,fortetsia:3};
T.adresa=q=>{const p=new Map();for(const z of String(q||'').replace(/^\?/,'').split('&')){if(!z)continue;const[a,b='']=z.split('=');p.set(a.toLowerCase(),b.toLowerCase())}const has=k=>p.has(k),n=k=>parseInt(p.get(k),10)||0,mine=['novyi','riven','vpershe','vyhrai','vechir','pole','liudy','etap','budivlia','finale','panel'].filter(has);if(!mine.length)return null;
 return{mine,clean:has('novyi'),go(){if(has('liudy'))T.setPeople(n('liudy'));if(has('etap')){const s=ET[p.get('etap')],q=T.stages().find(z=>z.s===s);if(s===1&&!q)T.selo();else if(q)T.setPeople(q.n);else T.say('У цій версії ще нема такого етапу: '+p.get('etap'))}
  if(has('budivlia')){const b=T.buds().find(b=>b.id===p.get('budivlia'));if(b)T.build(b);else T.say('Нема такої будівлі. Є: '+T.buds().map(b=>b.id).join(', '))}
  if(has('riven')){const f=has('liudy')?todo:null,l=n('riven');(has('vpershe')?T.first:has('vyhrai')?T.win:T.riven)(l);if(f){const z=todo;via(()=>{f();T.now(z)})}if(l<1||l>N)T.say('Рівнів тут '+N+', тож відкриваю '+lv(l)+'-й')}
  if(has('vechir'))T.evening(n('vechir'));if(has('pole'))T.road(n('pole'));if(has('finale'))T.finale();later=has('panel')}}};

// ---- запуск ----
T.start=function(){const loc=W.location||{},A=T.adresa(loc.search);
 // перше відкриття, нова збірка чи адреса з місцем: починаємо з пройденої кампанії
 if(A||LS.getItem('stamp')!==D.stamp){LS.clear();LS.setItem('stamp',D.stamp);if(!(A&&A.clean))LS.setItem(K,JSON.stringify(D.end))}
 if(A&&W.history&&W.history.replaceState)try{const rest=String(loc.search).replace(/^\?/,'').split('&').filter(z=>z&&!A.mine.includes(z.split('=')[0].toLowerCase())).join('&');W.history.replaceState(W.history.state,'',loc.pathname+(rest?'?'+rest:''))}catch(e){}
 G.start();if(A)A.go()};
})(globalThis);

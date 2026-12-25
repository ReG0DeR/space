// «Налаштування»: усе в одному місці, з меню й з паузи той самий аркуш. Не вміщається, то їде під пальцем, і це видно.
// Інші файли свій рядок дають самі: G.Nal.add(гурт, x=>рядок чи null), рядок {h,f(cx,cy,w,h)} як у M.kit.row. Гурти: snd, gra, kup, shliah.
(function(G){
'use strict';
const{V,A,U,S,Scr,Art,clamp}=G,M=G.Menu,K=M.kit,rr=Art.rr,INK=Art.INK,TAU=Math.PI*2;
// ---- гучність: її тримає й береже звук (audio.js музики): A.vol(k) де стоїть, A.vol(k,0..1) на кожен рух, A.volEnd(k) палець відпустив ----
if(!A.volEnd){const at={};A.vol=(k,v)=>{const t=S.d.set;if(v===undefined)return t[k]?at[k]||.78:0;t[k]=v?1:0;if(v)at[k]=v;return v};A.volEnd=k=>{S.save();if(k==='snd')A.star(0)};A.shym=1}
const vol=k=>Math.round(A.vol(k)*100);
function put(k,v){v=clamp(Math.round(v),0,100);if(v<4)v=0;if(v!==vol(k))A.vol(k,v/100)}
const probe=k=>A.volEnd(k);
{const load=S.load;S.load=function(){const d=load();try{S.d.set.liva=((JSON.parse(localStorage.getItem('pidstava-1'))||{}).set||{}).liva?1:0}catch(e){S.d.set.liva=0}return d}}
// ---- рядки ----
const icon=(x,ic,a,b,r,c)=>ic==='hut'?U.icon(x,'home',a,b,r,c):U.icon(x,ic,a,b,r,c);
const press=(x,id,cx,cy,w,h,f)=>{const k=U.k(id);U.hit(id,cx-w/2,cy-h/2,w,h,f);x.translate(cx,cy);x.scale(1-k*.03,1-k*.03);x.fillStyle=M.hov===id?'#46367a':'#3a2c68';x.beginPath();rr(x,-w/2,-h/2,w,h,14*V.u);x.fill()};
// вимикач: слово ліворуч, перемикач праворуч. Видно й без кольору: кружок переїжджає
const sw=(x,id,s,ic,on,f)=>({h:46*V.u,f:(cx,cy,w,h)=>{const u=V.u;x.save();press(x,id,cx,cy,w,h,()=>{f();S.save();A.vib(12)});const tw=46*u,th=27*u,l=w/2-12*u-tw;icon(x,ic,-w/2+23*u,0,10*u,on?'#ffe07a':'#a99ad6');U.text(x,s,-w/2+42*u,1,15.5,{al:'left',w:700,max:w-tw-62*u});
 x.fillStyle=on?'#ffd23e':'#1d1436';x.beginPath();rr(x,l,-th/2,tw,th,th/2);x.fill();x.strokeStyle=on?'#c98a12':'#6a5a96';x.lineWidth=2;x.stroke();x.fillStyle=on?INK:'#a99ad6';x.beginPath();x.arc(on?l+tw-th/2:l+th/2,0,th*.34,0,TAU);x.fill();x.restore()}});
// вибір із двох чи більше: обране світиться
const pick=(x,id,s,ic,L,cur,f)=>({h:46*V.u,f:(cx,cy,w,h)=>{const u=V.u;x.save();press(x,id,cx,cy,w,h,()=>{f();S.save();A.vib(12)});x.font=G.font(14*u,800);const W=L.map(q=>x.measureText(q).width+20*u),all=Math.min(W.reduce((a,b)=>a+b,0),w*.62),z=all/W.reduce((a,b)=>a+b,0);let l=w/2-9*u-all;icon(x,ic,-w/2+23*u,0,10*u,'#ffe07a');U.text(x,s,-w/2+42*u,1,15.5,{al:'left',w:700,max:l+w/2-50*u});x.fillStyle='#1d1436';x.beginPath();rr(x,l-3*u,-16*u,all+6*u,32*u,12*u);x.fill();
 L.forEach((q,i)=>{const k=W[i]*z;if(i===cur){x.fillStyle='#ffd23e';x.beginPath();rr(x,l,-13*u,k,26*u,10*u);x.fill()}U.text(x,q,l+k/2,1,14,{w:800,c:i===cur?INK:'#a99ad6',max:k-8*u});l+=k});x.restore()}});
// повзунок. Ловиться за весь рядок, але починає їхати, лише коли палець пішов убік: угору й униз гортається аркуш
const R0=()=>16*V.u;
const slide=(x,k,s)=>({h:62*V.u,f:(cx,cy,w,h)=>{const u=V.u,id='v'+k,v=vol(k),r=R0(),l=cx-w/2+12*u+r,L=w-24*u-2*r,y=cy+13*u,a=l+L*v/100,on=drag&&drag.id===id&&drag.on,foc=G.Klava&&G.Klava.on&&G.Klava.id===id;
 x.fillStyle='#3a2c68';x.beginPath();rr(x,cx-w/2,cy-h/2,w,h,14*u);x.fill();icon(x,k,cx-w/2+23*u,cy-15*u,10*u,v?'#ffe07a':'#a99ad6');U.text(x,s,cx-w/2+42*u,cy-14*u,15.5,{al:'left',w:700,max:w*.5});U.text(x,v?v+'%':G.T('nal.vymkneno'),cx+w/2-13*u,cy-14*u,14,{al:'right',w:700,c:v?'#ffe07a':'#a99ad6'});
 x.fillStyle='#170d2b';x.beginPath();rr(x,l-r,y-6*u,L+2*r,12*u,6*u);x.fill();if(v){x.fillStyle='#ffd23e';x.beginPath();rr(x,l-r+2,y-4*u,a-l+r,8*u,4*u);x.fill()}
 x.fillStyle='rgba(10,6,24,.45)';x.beginPath();x.arc(a,y+2.5*u,r,0,TAU);x.fill();x.fillStyle=v?'#fff':'#a99ad6';x.strokeStyle='#170d2b';x.lineWidth=2.5;x.beginPath();x.arc(a,y,r*(on||foc?1.08:1),0,TAU);x.fill();x.stroke();x.strokeStyle='#8d80b8';x.lineWidth=2*u;x.lineCap='round';x.beginPath();for(const d of[-4,0,4]){x.moveTo(a+d*u,y-4.5*u);x.lineTo(a+d*u,y+4.5*u)}x.stroke();
 U.hit(id,cx-w/2,cy-h/2,w,h,()=>{},{quiet:1,exact:1,slide:d=>{put(k,vol(k)+d*10);probe(k)},k,at:p=>(p-l)/L*100,x0:a})}});
const link=(x,id,s,f)=>({h:44*V.u,f:(cx,cy,w,h)=>{const u=V.u;x.strokeStyle='#4b3a7a';x.lineWidth=2;x.beginPath();x.moveTo(cx-w/2+8*u,cy-h/2+3*u);x.lineTo(cx+w/2-8*u,cy-h/2+3*u);x.stroke();x.font=G.font(15*u,700);const q=x.measureText(s).width+36*u;U.hit(id,cx-q/2,cy-h/2+5*u,q,h-5*u,f);U.text(x,s,cx,cy+3*u,15,{w:700,c:'#ff9db8'})}});
const cap=(x,s)=>({h:24*V.u,cap:1,f:(cx,cy,w)=>U.text(x,s,cx-w/2+4*V.u,cy+2*V.u,13.5,{al:'left',w:800,c:'#a99ad6'})});
// ---- що є в аркуші ----
const NAME=G.T.o({mov:'',snd:'',gra:'',kup:'',shliah:''},{mov:'nal.mova',snd:'nal.name.snd',gra:'nal.name.gra',kup:'nal.name.kup',shliah:'nal.name.shliah'}),own={snd:[],gra:[],kup:[],shliah:[]},LNG=G.T.o({uk:'',en:'English',ru:'Русский'},{uk:'nal.lng.uk'});
const add=(g,f)=>own[g].push(f),flip=k=>()=>{const t=S.d.set;t[k]=t[k]?0:1;if(k==='calm'&&t.calm)G.fx.clear()};
const seg=(x,id,ic,L,cur,f)=>({h:46*V.u,f:(cx,cy,w,h)=>{const u=V.u,l=cx-w/2+42*u,W=w-46*u,k=W/L.length;x.fillStyle='#3a2c68';x.beginPath();rr(x,cx-w/2,cy-h/2,w,h,14*u);x.fill();icon(x,ic,cx-w/2+23*u,cy,10*u,'#ffe07a');x.fillStyle='#1d1436';x.beginPath();rr(x,l,cy-17*u,W,34*u,12*u);x.fill();
 L.forEach((q,i)=>{const a=l+k*(i+.5);if(i===cur){x.fillStyle='#ffd23e';x.beginPath();rr(x,l+k*i+2*u,cy-15*u,k-4*u,30*u,10*u);x.fill()}else if(M.hov===id+i){x.fillStyle='#46367a';x.beginPath();rr(x,l+k*i+2*u,cy-15*u,k-4*u,30*u,10*u);x.fill()}U.text(x,q,a,cy+1,14,{w:800,c:i===cur?INK:'#d8cdf5',max:k-10*u});U.hit(id+i,l+k*i,cy-h/2,k,h,()=>{f(i);A.vib(12)})})}});
function groups(x,s){const t=S.d.set,T=G.T,o={snd:[slide(x,'mus',G.T('nal.muzyka')),slide(x,'snd',G.T('nal.efekty'))],gra:[sw(x,'tpoj',G.T('nal.poiasniuvaty-postrily'),'ask',t.poj!==0,G.Chomu.flip)],kup:[],shliah:[],mov:[]};
 if(!G.mouse)o.gra.push(pick(x,'nruka',G.T('nal.ruka'),'hand',G.T.l('nal.liva-prava'),t.liva?0:1,flip('liva')));o.gra.push(sw(x,'tvib',G.T('nal.vibratsiia'),'vib',t.vib,flip('vib')),sw(x,'tcalm',G.T('nal.menshe-rukhu'),'calm',t.calm,flip('calm')));
 if(T&&T.langs&&T.langs().length>2)o.mov.push(seg(x,'nmova','globe',T.langs().map(q=>LNG[q]||q),T.langs().indexOf(T.lang),i=>T.set(T.langs()[i],1)));
 else if(T&&T.langs&&T.langs().length>1){const L=T.langs(),c=T.cur?typeof T.cur==='function'?T.cur():T.cur:T.lang;o.gra.push(pick(x,'nmova',G.T('nal.mova'),'globe',L.map(q=>LNG[q]||q),Math.max(0,L.indexOf(c)),()=>T.next()))}
 // рядки реклами малює reklama.js; у паузі вони ті самі
 if(G.Reklama&&G.Reklama.rows)o.kup.push(...G.Reklama.rows(x,{...s,from:'main'}));
 for(const g in own)for(const f of own[g]){const r=f(x);if(r)o[g].push(r)}
 if(G.Kod)o.shliah.push(K.row(x,'mkod',G.T('nal.perenesty-hru'),'phones',()=>Scr.open({k:'kod',from:s.from})));
 o.shliah.push(link(x,'kwipe',G.T('nal.sterty-vse'),()=>Scr.open({k:'wipe',from:s.from})));return o}
// ---- аркуш, що їде ----
const N={y:0,max:0,view:null,add,vol,put};let drag=null,wide=0,clip=null;
const hgt=L=>L.reduce((a,r)=>a+r.h+(r.cap?3:7)*V.u,0)-7*V.u;
{const h=U.hit;U.hit=function(id,a,b,w,q,f,o={}){if(!clip)return h(id,a,b,w,q,f,o);const m=o.exact?0:Math.max(0,44-q)/2;b-=m;q+=2*m;const t=Math.max(b,clip[0]),z=Math.min(b+q,clip[1]);if(z-t<Math.min(q,30*V.u))return;h(id,a,t,w,z-t,f,{...o,exact:1})}}
function draw(x,s){const u=V.u,W=K.width(),o=groups(x,s),two=wide>0,col=g=>g.flatMap(k=>o[k].length?[cap(x,NAME[k]),...o[k]]:[]),C=two?[col(['mov','snd','kup','shliah']),col(['gra'])]:[col(['mov','snd','gra','kup','shliah'])],H=Math.max(...C.map(hgt));
 const land=V.land,top=K.top()+(land?3:46*u),room=M.low()+14*u-top-28*u-30*u-54*u-8*u-4*u,vh=Math.min(H,Math.max(90*u,room));N.max=Math.max(0,H-vh);if(N.max<3)N.max=0;N.y=clamp(N.y,0,N.max);
 K.box(x,s,[{h:vh,f:(cx,cy,w,h)=>{const t=cy-h/2,b=cy+h/2,cw=two?(w-14*u)/2:N.max?w-9*u:w,x0=cx-w/2;N.view=[x0,t,w,h];x.save();x.beginPath();x.rect(x0-4,t,w+8,h);x.clip();clip=[t,b];
   C.forEach((L,i)=>{let y=t-N.y;const a=x0+i*(cw+14*u)+cw/2;for(const r of L){if(y+r.h>t-2&&y<b+2)r.f(a,y+r.h/2,cw,r.h);y+=r.h+(r.cap?3:7)*u}});clip=null;
   // видно, що далі ще є: край тане, унизу стрілка, збоку повзе смужка
   if(N.max){for(const[up,on]of[[1,N.y>2],[0,N.y<N.max-2]])if(on){const f=26*u,y=up?t:b-f,g=x.createLinearGradient(0,y,0,y+f);g.addColorStop(up?0:1,'rgba(42,29,71,.96)');g.addColorStop(up?1:0,'rgba(42,29,71,0)');x.fillStyle=g;x.fillRect(x0-4,y,w+8,f);const q=S.d.set.calm?0:Math.sin(G.ui.now*.005)*1.6*u,m=(up?t+8*u-q:b-8*u+q),e=up?-1:1;x.strokeStyle='#ffe07a';x.lineWidth=3*u;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(cx-9*u,m-4*u*e);x.lineTo(cx,m+3*u*e);x.lineTo(cx+9*u,m-4*u*e);x.stroke()}
    if(!two){const th=Math.max(26*u,h*h/H),y=t+(h-th)*N.y/N.max;x.fillStyle='rgba(23,13,43,.7)';x.beginPath();rr(x,x0+w-4*u,t,4*u,h,2*u);x.fill();x.fillStyle='#8d80b8';x.beginPath();rr(x,x0+w-4*u,y,4*u,th,2*u);x.fill()}}x.restore()}},
  K.row(x,'nfin',G.T('nal.hotovo'),'check',()=>M.back(),'gold',54)],G.T('nal.nalashtuvannia'));return true}
const sheet=M.sheet;M.sheet=function(x){const s=Scr.sheet;if(!s||s.k!=='set'){if(!s||!/^(wipe|kod|ad)/.test(s.k))N.y=0;return sheet(x)}
 wide=0;let r=false;if(V.land)K.side(()=>{if(K.beside()&&K.width()>=285*V.u)r=draw(x,s)});if(r)return r;
 // збоку від поля вузько, то стаємо посередині у два стовпчики: літер не меншаємо
 if(V.land){const l=K.left(),w=Math.min(V.w-l-16,680*V.u);if(w>=430*V.u){wide=w;return K.at(Math.max(V.w/2,l+w/2),w,()=>draw(x,s))}}return draw(x,s)};
// ---- палець: повзунок, гортання чи кнопка. Вирішує перший рух ----
const here=()=>Scr.sheet&&Scr.sheet.k==='set'&&!Scr.wipe;
{const d=G.down;G.down=function(a,b){if(drag&&drag.on)probe(drag.k);drag=null;d(a,b);if(!here())return;const p=U.pressed();if(p&&(p.slide||N.max&&N.view&&a>=N.view[0]-4&&a<=N.view[0]+N.view[2]+4&&b>=N.view[1]&&b<=N.view[1]+N.view[3]))drag={x:a,y:b,y0:N.y,id:p.slide?p.id:'',k:p.k,p:p.slide?p:null,off:p.slide&&Math.abs(a-p.x0)<R0()*1.5?p.x0-a:0,on:0,roll:0}}}
{const m=G.move;G.move=function(a,b){if(!drag||!here()){m(a,b);return}const dx=Math.abs(a-drag.x),dy=Math.abs(b-drag.y);
 if(!drag.on&&!drag.roll){if(drag.p&&dx>5&&(dx>=dy||!N.max))drag.on=1;else if(dy>9&&N.max&&dy>dx){drag.roll=1;U.up(-99,-99,true)}}
 if(drag.on)put(drag.k,drag.p.at(a+drag.off));else if(drag.roll)N.y=clamp(drag.y0-(b-drag.y),0,N.max);else m(a,b)}}
{const up=G.up;G.up=function(a,b,c){const q=drag;drag=null;up(a,b,c||!!(q&&(q.on||q.roll)));if(!q||!here())return;if(q.on)probe(q.k);else if(q.p&&!q.roll&&!c&&Math.abs(a-q.x)<12&&Math.abs(b-q.y)<12){put(q.k,q.p.at(a+q.off));probe(q.k)}}}
{const w=G.wheel;G.wheel=function(d){if(here()){N.y=clamp(N.y+d,0,N.max);return}w(d)}}
// з клавіатури вибране завжди на видноті, і наступне теж
N.show=h=>{if(!N.max||!N.view||!here())return;const t=N.view[1],b=t+N.view[3],y=h.y+h.h/2,m=Math.min(112*V.u,N.view[3]*.46);if(y<t||y>b||h.x<N.view[0]-4){N.y+=((y>b?N.max:0)-N.y)*.4;return}if(y<t+m)N.y=Math.max(0,N.y-(t+m-y)*.4);else if(y>b-m)N.y=Math.min(N.max,N.y+(y-b+m)*.4)};
// ---- значки ----
{const ic=U.icon;U.icon=function(x,n,a,b,r,c='#fff'){if(!['hand','globe'].includes(n))return ic(x,n,a,b,r,c);x.save();x.translate(a,b);x.scale(r,r);x.strokeStyle=x.fillStyle=c;x.lineCap=x.lineJoin='round';x.beginPath();
 if(n==='globe'){x.lineWidth=.18;x.arc(0,0,.9,0,TAU);x.moveTo(-.9,0);x.lineTo(.9,0);x.stroke();x.beginPath();x.ellipse(0,0,.42,.9,0,0,TAU);x.stroke()}
 else{x.lineWidth=.34;for(const[p,q]of[[-.45,-.55],[-.12,-.8],[.21,-.72],[.53,-.45]]){x.moveTo(p,.2);x.lineTo(p,q)}x.moveTo(-.5,.45);x.lineTo(-.88,-.02);x.stroke();x.beginPath();rr(x,-.62,0,1.32,.92,.38);x.fill()}x.restore()}}
G.Nal=N})(globalThis.PID=globalThis.PID||{});

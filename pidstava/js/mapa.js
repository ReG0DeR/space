// Мапа на багато рівнів: таблички з назвами розділів уздовж дороги, список розділів і швидкий перехід.
// Номерів рівнів тут нема, усе питаємо в G.Ch (rozdily.js).
(function(G){
'use strict';
const{V,U,S,Art,clamp,lerp}=G,INK=Art.INK,C=G.ui,Scr=G.Scr;
const rr=(x,a,b,w,h,r)=>x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);
const n=()=>G.LEVELS.length,won=()=>!!S.d.done[n()];
const doneIn=c=>{let k=0;for(let i=c.first;i<=c.last;i++)if(S.d.done[i])k++;return k};
// де стоїть табличка розділу. Звичайно впоперек дороги; коли нижній рівень у короні, поруч із нею, щоб корона не лізла на назву:
// з зовнішнього боку вигину, а де там тісно, з іншого
const king=id=>{const L=G.LEVELS[id-1];return!!L&&L.u.some(q=>q.k==='K')};
const signW=(x,c)=>{x.font=G.font(15*V.u,800);return x.measureText(c.n).width+30*V.u};
let wd={};
const spot=(c,node)=>{const u=V.u,p=node(c.first-1);if(c.first<=1)return[p[0],p[1]+46*u];const q=node(c.first-2),y=(p[1]+q[1])/2,w=wd[c.n]||100*u;if(!king(c.first-1))return[clamp((p[0]+q[0])/2,w/2+8,V.w-w/2-8),y];
 const at=d=>q[0]+d*(w/2+23*u),ok=a=>a>=w/2+8&&a<=V.w-w/2-8;let d=p[0]>=q[0]?-1:1,low=3;if(!ok(at(d))){d=-d;low=9}return[clamp(at(d),w/2+8,V.w-w/2-8),y+low*u]};
const M={goal:null,by:0,
 // коліщатко, тачпад, стрілки: на скільки пікселів проїхати, плавно
 push(d){M.goal=null;Scr.vel=0;M.by+=d},
 // рівень, з якого варто грати в цьому розділі: перший непройдений, а в пройденому перший
 at(c){for(let i=c.first;i<=c.last;i++)if(!S.d.done[i])return i;return c.first},
 to(id){M.by=0;M.goal=id;Scr.vel=0},
 // плавно їдемо до вибраного розділу; палець на мапі скасовує
 scroll(st,H,lo,dt){if(M.by){const k=S.d.set.calm?1:1-Math.exp(-dt/70),q=Math.abs(M.by)<.5?M.by:M.by*k;M.by-=q;Scr.scroll=Math.max(lo,Math.min(st*.9,Scr.scroll+q));if(Scr.scroll===lo||Scr.scroll===st*.9)M.by=0}if(M.goal===null)return;const y=Math.max(lo,Math.min(st*.9,-(M.goal-1)*st+H*(V.land?.1:.12)));Scr.vel=0;Scr.scroll=S.d.set.calm?y:lerp(Scr.scroll,y,1-Math.exp(-dt/110));if(Math.abs(Scr.scroll-y)<1.5){Scr.scroll=y;M.goal=null}},
 // хто стоїть біля вузла, стає з того боку, де нема таблички: з якого боку від вузла i вона лежить (-1, 0, 1)
 side(i,node){const on=c=>c&&c.n&&c.first!==c.last,nx=G.Ch.all.find(c=>c.first===i+2),me=G.Ch.all.find(c=>c.first===i+1),x0=node(i)[0];if(on(nx))return Math.sign(spot(nx,node)[0]-x0);if(on(me)&&i>0)return Math.sign(spot(me,node)[0]-x0);return 0},
 // дерев'яна табличка впоперек дороги перед першим рівнем розділу
 signs(x,Y,node){const u=V.u;for(const c of G.Ch.all){if(!c.n||c.first===c.last)continue;const w=wd[c.n]=signW(x,c),[a,y0]=spot(c,node),y=Y(y0);if(y<-40||y>V.h+40)continue;const op=c.first<=S.d.open,top=V.sa.t+60*u,al=clamp((y-top)/(26*u),0,1);if(al<=0)continue;const h=27*u;
   x.save();x.globalAlpha=al;x.translate(clamp(a,w/2+8,V.w-w/2-8),y);x.fillStyle=INK;for(const k of[-1,1])x.fillRect(k*(w/2-13*u)-3.5*u,0,7*u,h*.95);x.fillStyle='#6d4527';for(const k of[-1,1])x.fillRect(k*(w/2-13*u)-1.8*u,0,3.6*u,h*.87);
   x.fillStyle=INK;x.beginPath();rr(x,-w/2-2.5,-h/2-2.5,w+5,h+5,8*u);x.fill();x.fillStyle=op?'#b4713c':'#6b5a68';x.beginPath();rr(x,-w/2,-h/2,w,h,6*u);x.fill();x.fillStyle=op?'rgba(255,226,160,.28)':'rgba(255,255,255,.08)';x.beginPath();rr(x,-w/2+3*u,-h/2+2.5*u,w-6*u,h*.3,4*u);x.fill();U.text(x,c.n,0,1,15,{w:800,c:op?'#fff3dc':'#c9bfd2',st:INK,sw:.2});x.restore()}},
 // назва розділу вгорі: торкнись, і відкриється список
 head(x,c,max,l=0){max=Math.min(max,V.w-V.sa.r-8-l);const u=V.u,y=V.sa.t+28*u,k=U.k('mch');x.font=G.font(20*u,800);const f=Math.min(1,(max-44*u)/x.measureText(c.n).width),tw=x.measureText(c.n).width*f,w=tw+46*u,h=38*u,cx=Math.max(V.w/2,l+w/2);x.save();x.translate(cx,y);x.scale(1-k*.04,1-k*.04);x.fillStyle='rgba(29,20,54,.85)';x.beginPath();rr(x,-w/2,-h/2,w,h,h/2);x.fill();x.strokeStyle='rgba(255,224,122,.55)';x.lineWidth=2;x.stroke();U.text(x,c.n,-9*u,1,20,{w:800,c:'#ffe07a',max:tw});x.strokeStyle='#ffe07a';x.lineWidth=3*u;x.lineCap=x.lineJoin='round';x.beginPath();const a=w/2-19*u;x.moveTo(a-5*u,-2.5*u);x.lineTo(a,3*u);x.lineTo(a+5*u,-2.5*u);x.stroke();x.restore();U.hit('mch',cx-w/2,y-h/2,w,h,()=>Scr.open({k:'ch'}))},
 sheet(x,s){const u=V.u,A=G.Ch.all.filter(c=>c.n),land=V.land,cols=land?(V.w>1000?3:4):2,rows=Math.ceil(A.length/cols),w=Math.min(V.w-(land?124*u:16),(land?760:410)*u),top=50*u,tp=V.sa.t+(land?8:57*u),rh=Math.min(54*u,(V.h-tp-V.sa.b-top-22*u)/rows),h=top+rows*rh+10*u,X0=(V.w-w)/2,Y0=tp+Math.max(0,(V.h-V.sa.b-8-tp-h)/2)+(1-s.v)*50,cur=G.Ch.of(Math.min(S.d.open,n()));
  U.panel(x,X0,Y0,w,h,22);U.hit('pan',X0,Y0,w,h,()=>{},{quiet:1,exact:1});U.text(x,G.T('mapa.rozdily'),X0+20*u,Y0+30*u,21,{al:'left',w:800,c:'#ffe07a'});
  const cw=(w-24*u-(cols-1)*7*u)/cols;A.forEach((c,i)=>{const col=i/rows|0,row=i%rows,a=X0+12*u+col*(cw+7*u),b=Y0+top+row*rh,hh=rh-6*u,op=c.first<=S.d.open,d=doneIn(c),t=c.last-c.first+1,all=d===t,on=c===cur&&!won(),k=U.k('ch'+i);
   x.save();x.translate(a+cw/2,b+hh/2);x.scale(1-k*.03,1-k*.03);x.fillStyle='#170d2b';x.beginPath();rr(x,-cw/2-2,-hh/2-2,cw+4,hh+4,12*u);x.fill();x.fillStyle=on?'#b81f5e':op?'#5a3f9e':'#251a42';x.beginPath();rr(x,-cw/2,-hh/2,cw,hh,10*u);x.fill();
   const r=op?all&&G.Nah.clean(c)?G.Nah.count(x,c,cw/2-9*u,1):U.text(x,d+'/'+t,cw/2-9*u,1,12.5,{al:'right',w:800,c:all?'#8ff0b5':'#ffe07a'}):U.icon(x,'lock',cw/2-17*u,0,6.5*u,'#8d80b8');U.text(x,c.n,-cw/2+10*u,1,14.5,{al:'left',w:800,c:op?'#fff':'#8d80b8',max:cw-(op?all&&G.Nah.clean(c)?68:56:40)*u});x.restore();
   if(op)U.hit('ch'+i,a,b,cw,hh,()=>{Scr.close();M.to(M.at(c))})})}};
const drag=Scr.drag;Scr.drag=(dy,dt)=>{M.goal=null;M.by=0;drag(dy,dt)};
G.Mapa=M})(globalThis.PID=globalThis.PID||{});

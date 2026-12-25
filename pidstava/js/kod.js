// «Перенести гру»: увесь пройдений шлях одним рядком, без сервера. Скопіював тут, вставив на іншому телефоні чи комп'ютері.
// Поступ ніколи не меншає: де вже грали, зливаємо найкраще з обох через S.sync, де ще порожньо, беремо все як є.
(function(G){
'use strict';
const{V,U,S,Scr,Art}=G,M=G.Menu,K=M.kit,N=()=>G.LEVELS.length,HEAD='pid1';
// ---- біти ----
class W{constructor(){this.b=[];this.n=0}
 put(v,k){for(let i=k-1;i>=0;i--){if(!(this.n&7))this.b.push(0);if(Math.floor(v/2**i)%2)this.b[this.n>>3]|=128>>(this.n&7);this.n++}return this}
 num(v){v=Math.max(0,Math.floor(v||0));do{const q=v%16;v=Math.floor(v/16);this.put(v?1:0,1).put(q,4)}while(v);return this}}
class R{constructor(b){this.b=b;this.n=0}
 get(k){let v=0;while(k--){if(this.n>>3>=this.b.length)throw 1;v=v*2+(this.b[this.n>>3]>>(7-(this.n&7))&1);this.n++}return v}
 num(){let v=0,m=1,c;do{c=this.get(1);v+=this.get(4)*m;m*=16}while(c&&m<1e15);return v}}
// ---- літери без тих, що легко сплутати й що псують месенджери ----
const AB='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz',LEN=[0,2,3,5,6,7,9,10,11];
const enc=b=>{let s='';for(let i=0;i<b.length;i+=8){const p=b.slice(i,i+8),d=Array(LEN[p.length]).fill(0);for(const v of p){let c=v;for(let j=d.length-1;j>=0;j--){c+=d[j]*256;d[j]=c%58;c=Math.floor(c/58)}}s+=d.map(q=>AB[q]).join('')}return s};
const dec=s=>{const b=[];for(let i=0;i<s.length;i+=11){const p=s.slice(i,i+11),n=LEN.indexOf(p.length);if(n<1)break;const o=Array(n).fill(0);for(const ch of p){let c=AB.indexOf(ch);if(c<0)throw 1;for(let j=n-1;j>=0;j--){c+=o[j]*58;o[j]=c&255;c>>=8}if(c)throw 1}b.push(...o)}return b};
const sum=b=>{let h=0x811c9dc5;for(const v of b)h=Math.imul(h^v,16777619)>>>0;return(h^h>>>24)&0xffffff};
// ---- решта полів іде текстом. LZ зі словничком наперед: у ньому те, що в збереженні трапляється щоразу ----
const DICT='{"hints":0,"end":null,"end":{"n":1,"k":-1},"game":null,"game":{"l":1,"t":[],"h":0,"x":0,"r":0,"e":0},"selo":{"n":0,"v":0},"poj":{"n":{},"c":0},"druh":{"k":"","n":0,"g":null,"m":{"yush":{"p":10,"c":0},"vizo":{"p":20,"c":1},"koly":{"p":30,"c":2},"bochka":{"p":11,"c":3},"shchyt":{"p":21,"c":4}}}';
const utf=s=>[...unescape(encodeURIComponent(s))].map(c=>c.charCodeAt(0)),str=b=>decodeURIComponent(escape(b.map(v=>String.fromCharCode(v)).join('')));
function lz(w,s){const D=utf(DICT),b=D.concat(utf(s)),n0=D.length;w.num(b.length-n0);let i=n0;while(i<b.length){let bl=0,bo=0;for(let j=Math.max(0,i-1023);j<i;j++){let k=0;while(k<34&&i+k<b.length&&b[j+k]===b[i+k])k++;if(k>bl){bl=k;bo=i-j}}if(bl>2){w.put(1,1).put(bo,10).put(bl-3,5);i+=bl}else{w.put(0,1).put(b[i++],8)}}}
function unlz(r){const b=utf(DICT),n0=b.length,n=r.num();if(n>20000)throw 1;while(b.length<n0+n)if(r.get(1)){const o=r.get(10);let k=r.get(5)+3;if(!o||o>b.length)throw 1;while(k--)b.push(b[b.length-o])}else b.push(r.get(8));return str(b.slice(n0,n0+n))}
// ---- позначки «це вже бачив». Лише дописувати в кінець: місце в рядку це номер біта ----
const SEEN='school ist ist11 ist21 ist31 ist41 hold off sv ob tlamp tcalc16 tsorry twant tgate twalk tdawn skip du nauka pojq pojn isorry istray iw iB iK iS iH iF iM ilove iZ iA itwant itgate itwalk itdawn isv iob ist ist2 d_yush d_vizo d_koly d_bochka d_shchyt du_yush du_vizo du_koly du_bochka du_shchyt'.split(' ').filter((k,i,a)=>a.indexOf(k)===i);
const OWN=['v','pk','w','open','cur','done','band','seen','set'];
const T0=Date.UTC(2026,0,1),day=()=>Math.max(0,Math.floor((Date.now()-T0)/864e5));
// d це те, що пишемо в пам'ять браузера
function make(d){const w=new W();w.put(1,4).num(day());w.num(d.pk).num(d.open).num(d.cur);
 const top=Object.keys(d.done||{}).reduce((a,k)=>Math.max(a,+k||0),0);w.num(top);for(let i=1;i<=top;i++)w.put(d.done[i]||0,2);
 const B=d.band||[];w.num(B.length);let l=0;for(const q of B){w.put(q.p*5+q.c,13);if(q.l===l)w.put(0,1);else if(q.l===l+1)w.put(2,2);else w.put(3,2).num(q.l);l=q.l}
 const sn=Object.keys(d.seen||{}).filter(k=>d.seen[k]&&k!=='nov');w.num(SEEN.length);for(const k of SEEN)w.put(sn.includes(k)?1:0,1);
 const o={};for(const k in d)if(!OWN.includes(k)&&d[k]!==null&&d[k]!==undefined)o[k]=d[k];lz(w,JSON.stringify([sn.filter(k=>!SEEN.includes(k)),o]));
 const b=w.b,c=sum(b);return HEAD+enc([b.length>>8,b.length&255,...b,c>>16,c>>8&255,c&255])}
function open1(s){const m=s.indexOf(HEAD);if(m<0)throw 1;s=s.slice(m+4).match(/^[1-9A-HJ-NP-Za-km-z]*/)[0];const h=dec(s.slice(0,11)),n=(h[0]<<8|h[1])+5,full=Math.floor(n/8)*11+LEN[n%8];if(s.length<full)throw 2;const a=dec(s.slice(0,full)),b=a.slice(2,n-3);if(sum(b)!==(a[n-3]<<16|a[n-2]<<8|a[n-1]))throw 1;
 const r=new R(b);if(r.get(4)!==1)throw 3;const q={v:1,at:r.num(),pk:r.num(),open:r.num(),cur:r.num(),done:{},band:[],seen:{}};const top=r.num();if(top>5000)throw 1;for(let i=1;i<=top;i++){const v=r.get(2);if(v)q.done[i]=v}
 const nb=r.num();if(nb>400)throw 1;let l=0;for(let i=0;i<nb;i++){const v=r.get(13);if(r.get(1))l=r.get(1)?r.num():l+1;q.band.push({p:Math.floor(v/5),c:v%5,l})}
 const ns=r.num();for(let i=0;i<ns;i++)if(r.get(1)&&SEEN[i])q.seen[SEEN[i]]=1;const[x,o]=JSON.parse(unlz(r));for(const k of x)q.seen[k]=1;for(const k in o)if(!OWN.includes(k))q[k]=o[k];return q}
// у листі код могло розбити на рядки: спершу беремо як є, потім без пробілів
function read(t){t=String(t||'').replace(/[\u200b-\u200d\u2060\ufeff]/g,'');let e=0;for(const s of[t,t.replace(/\s+/g,'')])try{return{q:open1(s)}}catch(q){e=q===3?3:Math.max(e,q===2?2:1)}return{e}}
const Kod={make:()=>make({...JSON.parse(JSON.stringify(S.d)),pk:G.PK}),
 // e: 1 не код, 2 обрізаний, 3 новіша гра
 read(t){const r=read(t);if(r.e)return r;if((r.q.pk|0)>(G.PK|0))return{e:3};const q=G.Moves.up(JSON.parse(JSON.stringify(r.q))),n=N();q.open=Math.max(1,Math.min(n+1,q.open|0));for(const k in q.done)if(k>n)delete q.done[k];return{q,raw:r.q}},
 info:d=>({l:Math.min(N(),d.open),won:!!d.done[N()],n:Object.keys(d.done).length,m:(d.band||[]).length}),
 empty:()=>!Object.keys(S.d.done).length&&!S.d.band.length&&S.d.open<2,
 more(q){const d=S.d;return q.open>d.open||q.band.length>d.band.length||(q.end&&q.end.n||0)>(d.end&&d.end.n||0)||Object.keys(q.done).some(k=>q.done[k]>(d.done[k]||0))},
 // на меню, поле вже складено. Чисто: беремо все. Інакше зливаємо: краще з обох
 take(raw){const d=S.d,j={...raw};delete j.at;if(d.w)j.w=d.w;j.set=d.set;const was=JSON.stringify(d);if(Kod.empty())try{localStorage.setItem('pidstava-1',JSON.stringify(j));S.load();if(S.d.open===Math.min(N()+1,Kod.read0(raw).open)){S.save();return}}catch(e){}S.d=JSON.parse(was);
  // той самий рівень, пройдений і тут, і там, приводить людей лише раз; кого звати на ім'я, лишаються завжди
  const nm=Object.values(G.P.NAMED),mine=S.d.band,up=Kod.read0(raw).band,cut=(few,many)=>{const L=new Set(many.map(z=>z.l)),h=new Set(many.map(z=>z.p));return few.filter(z=>!L.has(z.l)||nm.includes(z.p)&&!h.has(z.p))};
  if(up.length>mine.length){S.d.band=cut(mine,up);S.save()}else j.band=raw.band.filter((z,i)=>cut([up[i]],mine).length);S.sync(JSON.stringify(j));S.save()},
 read0:raw=>G.Moves.up(JSON.parse(JSON.stringify(raw)))};
// ---- буфер обміну. Не дали, показуємо поле, з якого можна взяти рукою ----
const doc=()=>globalThis.document&&document.createElement&&document.body?document:null;
function copy(t,ok,no){const old=()=>{const D=doc();if(!D)return no();const a=D.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;left:0;top:0;opacity:0;font-size:16px;user-select:text;-webkit-user-select:text';D.body.appendChild(a);a.focus({preventScroll:true});a.select();a.setSelectionRange(0,t.length);let r=false;try{r=D.execCommand('copy')}catch(e){}a.remove();r?ok():no()};try{navigator.clipboard.writeText(t).then(ok,old)}catch(e){old()}}
// ---- справжнє поле для тексту поверх полотна: лише в ньому телефон дає вставити. inputmode=none: клавіатура не вискакує ----
let el=null,rect=null;const drop=()=>{if(el){el.remove();el=null}rect=null};
function field(s,ro){const D=doc();if(!D||!rect)return;if(!el){el=D.createElement('textarea');el.id='kod';el.setAttribute('aria-label',ro?G.T('kod.kod-hry'):G.T('kod.vstav-siudy-kod'));el.placeholder=ro?'':G.T('kod.natysny-i-trymai-shchob');el.inputMode='none';el.autocomplete='off';el.spellcheck=false;el.setAttribute('autocapitalize','off');if(ro){el.readOnly=true;el.value=s.code}
   el.style.cssText='position:fixed;z-index:3;box-sizing:border-box;margin:0;border:0;outline:0;resize:none;background:transparent;color:#fff;font:600 16px ui-monospace,Menlo,Consolas,monospace;line-height:1.3;padding:10px 12px;touch-action:auto;user-select:text;-webkit-user-select:text;-webkit-touch-callout:default;word-break:break-all;overflow:auto';
   for(const n of['touchstart','touchmove','touchend','contextmenu','dblclick','gesturestart','pointerdown','keyup'])el.addEventListener(n,e=>e.stopPropagation());
   el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){el.blur();M.back()}else if(e.key==='Enter'){e.preventDefault();if(!ro)look(el.value)}});el.addEventListener('input',()=>{if(!ro&&el.value.length>20)look(el.value)});
   D.body.appendChild(el);if(ro){el.focus({preventScroll:true});el.select()}else if(globalThis.matchMedia&&matchMedia('(pointer:fine)').matches)el.focus({preventScroll:true})}
 const[a,b,w,h]=rect;Object.assign(el.style,{left:a+'px',top:b+'px',width:w+'px',height:h+'px',opacity:s.v>.95?1:0})}
const ERR=G.T.list('kod.err');
function look(t){const s=Scr.sheet;if(!s||s.k!=='kodv')return;const r=Kod.read(t);if(r.e){s.err=r.e;return}drop();Scr.open({k:'kodp',from:s.from,q:r.q,raw:r.raw})}
Kod.look=look;
const goto=(k,x={})=>()=>Scr.open({k,from:(Scr.sheet||{}).from,...x});
const lvl=i=>G.T(i.won?'kod.usia':'kod.riven',{l:i.l,m:i.m});
const sheet=M.sheet;M.sheet=function(x){const s=Scr.sheet;if(!s||s.k.slice(0,3)!=='kod')return sheet(x);return K.side(()=>{draw(x,s);return true})};
const lines=(x,t,c='#e6dcff')=>{const f=15.5;return{h:0,f:(cx,cy,w)=>U.wrap(x,t,cx,cy,f,w-10*V.u,{c,mid:1}),need:w=>U.wrap(x,t,0,0,f,w-10*V.u,{dry:1,w:600})+6*V.u}};
function draw(x,s){const u=V.u,w=K.width(),T=(t,c)=>{const l=lines(x,t,c);l.h=l.need(w);return l},box=(L,t)=>K.box(x,s,L,t),row=(...a)=>K.row(x,...a),e=Kod.empty();
 if(s.k==='kod'){const cp=row('kcopy',s.ok?G.T('kod.skopiiuvaty-shche-raz'):G.T('kod.skopiiuvaty-kod'),s.ok?'check':'copy',()=>{let c;try{c=Kod.make()}catch(q){return}copy(c,()=>{if(Scr.sheet===s)s.ok=1},()=>{if(Scr.sheet===s)goto('kodc',{code:c})()})},'gold',54),
   ps=row('kpaste',G.T('kod.vstavyty-kod'),'paste',goto('kodv'),e?'gold':'dark',e?54:44);
  return box(e?[T(G.T('kod.tam-de-vzhe-hraiesh')),ps]:[T(s.ok?G.T('kod.kod-skopiiovano-na-inshomu'):G.T('kod.kod-zabere-rivni-liudei'),s.ok?'#8ff0b5':undefined),ps,cp],G.T('kod.perenesty-hru'))}
 if(s.k==='kodc'){box([T(G.T('kod.brauzer-ne-dav-skopiiuvaty')),{h:92*u,f:slot(x)},row('kback',G.T('kod.hotovo'),undefined,()=>M.back(),'gold',54)],G.T('kod.tvii-kod'));field(s,1);return true}
 if(s.k==='kodv'){const nav=globalThis.navigator&&navigator.clipboard,can=nav&&nav.readText;const L=[T(s.err?ERR[s.err]:G.T('kod.vstav-siudy-kod-iz'),s.err?'#ff9db8':undefined),{h:76*u,f:slot(x)}];
  L.push(row('kread',can?G.T('kod.vstavyty'):G.T('kod.pereviryty'),can?'paste':'check',()=>{if(can)nav.readText().then(t=>{if(Scr.sheet===s){if(el)el.value=t;look(t)}},()=>{if(Scr.sheet===s){s.hand=1;if(el){el.focus();look(el.value||' ')}}});else look(el?el.value:'')},'gold',54));box(L,G.T('kod.vstavyty-kod'));field(s,0);return true}
 if(s.k==='kodp'){const a=Kod.info(s.q),b=Kod.info(S.d),m=Kod.more(s.q),L=[T(G.T('kod.u-kodi',{lvl:lvl(a)}),'#ffe07a')];if(!e)L.push(T(G.T('kod.tut',{lvl:lvl(b)})));
  if(!m)return box([...L,T(G.T('kod.use-shcho-ie-v')),row('kno',G.T('kod.harazd'),undefined,()=>Scr.close(),'gold',54)],G.T('kod.novoho-nema'));
  L.push(T(e?G.T('kod.nalashtuvannia-lyshatsia-tuteshni'):G.T('kod.lyshytsia-naikrashche-z-obokh')),row('kno',G.T('kod.ne-treba'),undefined,()=>M.back()),row('kyes',G.T('kod.perenesty-siudy'),'check',()=>{const raw=s.raw;Scr.go(()=>{K.enter();Kod.take(raw);K.enter();Scr.open({k:'kodd'})},{x:V.w/2,y:V.h/2})},'gold',54));return box(L,G.T('kod.perenesty-hru'))}
 return box([T(G.T('kod.teper-tut',{lvl:lvl(Kod.info(S.d))})),row('kfin',G.T('kod.dali'),'play',()=>Scr.close(),'gold',54)],G.T('kod.hotovo-2'))}
const slot=x=>(cx,cy,w,h)=>{x.fillStyle='#170d2b';x.beginPath();Art.rr(x,cx-w/2,cy-h/2,w,h,12*V.u);x.fill();x.strokeStyle='#4b3a7a';x.lineWidth=2;x.stroke();rect=[cx-w/2,cy-h/2,w,h];if(!doc())return;U.hit('kfield',...rect,()=>{if(el)el.focus()},{quiet:1,exact:1})};
{const b=M.back;M.back=function(){const s=Scr.sheet;if(!s||Scr.wipe)return b();const up={kod:'set',kodc:'kod',kodv:'kod',kodp:'kodv'}[s.k];if(!up)return b();drop();Scr.open({k:up,from:s.from});return true}}
{const st=Scr.step;Scr.step=function(dt){st(dt);const k=Scr.sheet&&Scr.sheet.k;if(el&&(k!=='kodv'&&k!=='kodc'||Scr.wipe))drop()}}
{const ic=U.icon;U.icon=function(x,n,a,b,r,c='#fff'){if(!['copy','paste','phones'].includes(n))return ic(x,n,a,b,r,c);x.save();x.translate(a,b);x.scale(r,r);x.strokeStyle=x.fillStyle=c;x.lineWidth=.22;x.lineCap=x.lineJoin='round';x.beginPath();
 if(n==='copy'){Art.rr(x,-.35,-.4,1.1,1.25,.2);x.fill();x.beginPath();x.moveTo(-.72,.3);x.lineTo(-.72,-.65);x.quadraticCurveTo(-.72,-.85,-.52,-.85);x.lineTo(.3,-.85);x.stroke()}
 else if(n==='paste'){Art.rr(x,-.7,-.7,1.4,1.55,.2);x.stroke();x.beginPath();Art.rr(x,-.34,-.95,.68,.42,.12);x.fill();x.lineWidth=.18;x.beginPath();x.moveTo(-.32,0);x.lineTo(.32,0);x.moveTo(-.32,.4);x.lineTo(.15,.4);x.stroke()}
 else{Art.rr(x,-.98,-.75,.72,1.5,.16);x.stroke();x.beginPath();Art.rr(x,.3,-.75,.72,1.5,.16);x.fill();x.lineWidth=.18;x.beginPath();x.moveTo(-.5,0);x.lineTo(.02,0);x.moveTo(-.16,-.2);x.lineTo(.06,0);x.lineTo(-.16,.2);x.stroke()}x.restore()}}
// ---- просимо браузер не викидати збереження. Firefox питає про це вікном, тож його не чіпаємо; інші вирішують мовчки ----
let asked=false;function keep(){if(asked||!S.d.done[1])return;asked=true;try{const n=navigator,s=n.storage;if(!s||!s.persist||/firefox/i.test(n.userAgent||''))return;s.persisted().then(y=>{if(!y)return s.persist()}).catch(()=>{})}catch(e){}}
{const w=G.won;G.won=function(){w();keep()}}
{const st=G.start;G.start=function(){st();addEventListener('pointerup',keep)}}
G.Kod=Kod})(globalThis.PID=globalThis.PID||{});

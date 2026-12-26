// Спільне для сервера й сторінки: бій на двох сталим кроком, знімок бою, черга пальця. Без мережі й без малювання.
(function(G){'use strict';const K=G.KP,W=K.BW;
const TPS=30,DT=1/TPS,H=76,MEZHA=180*TPS,LIUDY=130,MISTSIA=['zyma','osin','lid','speka'];
// --- палець: одне число. 0 відпущений, інакше 1 + x·50 + y·50·2048, а понад те RZ: цим кроком палець перейшов чужу шийку (riz() у palets.js)
const RZ=2048*4096,rz=v=>v>RZ,bez=v=>v>RZ?v-RZ:v,zrz=v=>v&&v<=RZ?v+RZ:v;
const pal=(on,x,y)=>on?1+Math.max(0,Math.min(2000,Math.round(x*50)))+2048*Math.max(0,Math.min(H*50,Math.round(y*50))):0;
const okPal=v=>{if(!Number.isInteger(v)||v<0)return false;const q=bez(v);return q<=1+2000+2048*H*50&&(q===0?v===0:(q-1)%2048<=2000)};
const px=v=>(v-1)%2048/50,py=v=>Math.floor((v-1)/2048)%4096/50;
const daleko=(a,b)=>a===b?0:!a||!b?99:Math.sqrt((px(a)-px(b))**2+(py(a)-py(b))**2);

// --- знімок: усе, від чого залежить бій далі. Чернетки кроку не беремо
const SKIP=new Set(['g','A','B','lab','nb','st','q','wt','wg','cum','bsw','f0','w0','R','cs','sk','ev','own','op','op2','mob','geo']);
function deep(v,m){if(!v||typeof v!=='object')return v;let r=m.get(v);if(r)return r;if(ArrayBuffer.isView(v)){m.set(v,r=v.slice());return r}
 if(Array.isArray(v)){r=new Array(v.length);m.set(v,r);for(let i=0;i<v.length;i++)r[i]=deep(v[i],m);return r}r={};m.set(v,r);for(const k in v){const q=v[k];r[k]=q&&typeof q==='object'?deep(q,m):q}return r}
function copy(d,s){const m=new Map;if(s.L)m.set(s.L,s.L);for(const k of Object.keys(s)){if(SKIP.has(k))continue;if(k==='f'){d.f.set(s.f);continue}const v=s[k];d[k]=v&&typeof v==='object'?deep(v,m):v}for(const k of Object.keys(d))if(!SKIP.has(k)&&!(k in s))d[k]=undefined;d.ev.length=0}
// у рядок для мережі: об'єкти за номерами, бо на одну людину дивляться і лінія, і стріла
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)},un64=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u};
function pack(b){const T=[],m=new Map,go=v=>{if(v===undefined)return{u:1};if(!v||typeof v!=='object')return v;if(m.has(v))return{r:m.get(v)};const n=T.length;m.set(v,n);T.push(0);if(v instanceof Float32Array)T[n]={f:b64(new Uint8Array(v.buffer,v.byteOffset,v.byteLength))};else if(Array.isArray(v))T[n]=v.map(go);else{const o={};for(const k in v)if(v[k]!==undefined)o[k]=go(v[k]);T[n]={o}}return{r:n}};
 const o={};for(const k of Object.keys(b))if(!SKIP.has(k)&&b[k]!==undefined)o[k]=go(b[k]);return{o,T}}
function unpack(d,{o,T}){const R=[],go=v=>{if(!v||typeof v!=='object')return v;if(v.u)return undefined;const n=v.r;if(R[n])return R[n];const t=T[n];if(Array.isArray(t)){const a=R[n]=new Array(t.length);t.forEach((q,i)=>a[i]=go(q));return a}if(t.f!==undefined)return R[n]=new Float32Array(un64(t.f).buffer);const a=R[n]={};for(const k in t.o)a[k]=go(t.o[k]);return a};
 const s={};for(const k in o)s[k]=go(o[k]);copy(d,s)}
// відбиток бою: два однакові бої дають одне число
const F8=new Float64Array(1),U8=new Uint32Array(F8.buffer);
function hash(b){let h=2166136261;const u=new Uint32Array(b.f.buffer,b.f.byteOffset,b.f.length);for(let i=0;i<u.length;i++)h=Math.imul(h^u[i],16777619);const n=v=>{F8[0]=v+0;h=Math.imul(h^U8[0],16777619);h=Math.imul(h^U8[1],16777619)};for(const s of[0,1]){n(b.z[s].n);n(b.z[s].q);n(b.m[s].length);for(const p of b.m[s]){n(p.px);n(p.py)}}for(const v of b.sela){n(v.o);n(v.hot)}n(b.pryk.length);for(const c of b.pryk){n(c.t);n(c.x);n(c.y)}n(b.sid);return h>>>0}

class Duel{
 constructor(seed){this.seed=seed;this.k=0;let r=(Math.imul(seed^0x5bd1e995,48271)>>>0)%2147483646+1;const R=()=>(r=r*16807%2147483647,(r-1)/2147483646);for(let i=0;i<4;i++)R();
  // місцевість каже сам номер бою, споруди ставлять самі правила (place): дзеркально, нічия посередині
  const mis=this.mis=MISTSIA[seed%MISTSIA.length],b=this.b=new K.Bii({H,seed:r%1000003+1,mis,n:[LIUDY,LIUDY],own:[],own2:[]}),S=b.sela;
  if(S.length===3)Object.assign(S[2],{x:W/2,o:-1});// нічия рівно посередині, щоб до неї обом було однаково
  // замки посередині клітинки, щоб мури лежали дзеркально
  Object.assign(b.z[0],{x:W/2+.5,y:H-7.5});Object.assign(b.z[1],{x:W/2-.5,y:7.5});
  b.gen.cap=1e9;b.live=true;b.ev.length=0}
 // один крок: два пальці. Кажемо лише, куди веде рука (X,Y); саму точку правила ведуть туди не швидше за palV.
 // Це рахує й сервер, тому підправлений телефон межі не обійде
 step(a,c){const b=this.b;for(const s of[0,1]){const v=s?c:a,q=b.inp[s];if(v){q.X=px(v);q.Y=py(v);if(!q.on||q.vid){q.on=true;q.nw=1;q.vid=0;q.vt=0;q.x=q.X;q.y=q.Y}if(rz(v))q.rz=1}else if(q.on&&!q.vid){q.vid=1;q.vt=0}}
  b.step(DT);this.k++;if(!b.over&&this.k%3===0)b.necks();
  if(!b.over&&this.k>=MEZHA){let l=0;for(let i=0;i<b.f.length;i++)l+=b.f[i];const n=Math.ceil(b.z[0].n)-Math.ceil(b.z[1].n);b.over=(n||l)>=0?1:-1;b.ev.push({k:b.over>0?'win':'lose',chas:1})}
  if(b.dom)for(const p of b.dom)if(p.uid===undefined)p.uid=b.uid=(b.uid|0)+1;const e=b.ev;b.ev=[];return e}
 get over(){return this.b.over}
 copy(o){copy(this.b,o.b);this.k=o.k;return this}
 clone(){return new Duel(this.seed).copy(this)}
 pack(){return{k:this.k,...pack(this.b)}}
 unpack(p){unpack(this.b,p);this.k=p.k;return this}
 hash(){return hash(this.b)}}

// Черга пальця. Сервер і телефон споживають її однаково, тому телефон угадує сервер. Запізнілі рухи дограються втричі швидше, та натиск і відпускання не губляться ніколи
class Cherha{constructor(){this.a=[];this.v=0;this.n=-1;this.top=-1}
 push(n,v){if(n<=this.top)return false;this.top=n;this.a.push([n,v]);return true}
 take(T){const a=this.a;if(!a.length||a[0][0]>T)return this.v;let skip=0,z=false;while(skip<2&&a.length>1&&a[1][0]<=T&&!a[0][1]===!this.v&&!a[0][1]===!a[1][1]){z=rz(a.shift()[1])||z;skip++}const s=a.shift();this.n=s[0];this.v=bez(s[1]);return z||rz(s[1])?zrz(this.v):this.v}// розріз спрацьовує раз і не губиться, коли рухи запізнились
 clone(){const c=new Cherha;c.a=this.a.slice();c.v=this.v;c.n=this.n;c.top=this.top;return c}}
Object.assign(K,{TPS,DT,H,MEZHA,LIUDY,MISTSIA,pal,okPal,px,py,rz,bez,zrz,daleko,Duel,Cherha,hash,PROT:1});
})(typeof globalThis!=='undefined'?globalThis:window);

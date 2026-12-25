// Мова гри. Усі слова лежать у js/mova_uk.js і js/mova_en.js під сталими ключами, код питає їх через G.T.
//   G.T('ключ',{n:3,v:G.T.hto(u)})   рядок із підстановками
//   {n}                 значення
//   {n|хід|ходи|ходів}  слово за числом: 1, 2-4, 5+ (англійською два слова: {n|move|moves})
//   {v.acc} {^v.nom}    форма слова: nom хто, acc кого, gen кого нема, voc звертання; ^ робить першу літеру великою
//   {v~він|вона}        за родом того, про кого мова: чоловічий, жіночий, середній, усі разом
//   {k?так|ні}          є значення чи нема
// Списки: G.T.l('ключ') увесь, G.T.v('ключ',число) один із них, той самий для того самого числа.
// Таблиці, що складаються раз при запуску, тримають G.T.a, G.T.o, G.T.list: при зміні мови самі беруть нові слова.
(function(G){
'use strict';
const D={},KEEP='pidstava-mova',live=[],ons=[];let cur='uk';
const uk=n=>{n=Math.abs(n);if(n%1)return 1;const a=n%10,b=n%100;return a===1&&b!==11?0:a>1&&a<5&&(b<12||b>14)?1:2},en=n=>Math.abs(n)===1?0:1;
const PL={uk,en,ru:uk};
const get=k=>{const a=D[cur]&&D[cur][k];return a!==undefined&&a!==null&&a!==''?[a,cur]:[D.uk&&D.uk[k],'uk']};
const big=s=>s.charAt(0).toUpperCase()+s.slice(1),GN={m:0,f:1,n:2,p:3};
const form=(v,f)=>v&&typeof v==='object'?(v[f]!==undefined?v[f]:v.nom!==undefined?v.nom:''):v;
function fill(s,p,l){return s.indexOf('{')<0?s:s.replace(/\{([\^-]?)(\w+)(?:\.(\w+))?(?:([|~?])([^{}]*))?\}/g,(m,up,n,f,op,a)=>{const v=p?p[n]:undefined;if(v===undefined&&op!=='?')return'';let r;
 if(op){const w=a.split('|');r=op==='|'?w[Math.min(PL[l](+v||0),w.length-1)]:op==='?'?(v?w[0]:w[1]||''):w[Math.min(GN[v&&v.g||'m'],w.length-1)]}else r=form(v,f||'nom');r=String(r);return up==="^"?big(r):up==="-"?r.charAt(0).toLowerCase()+r.slice(1):r})}
const T=function(k,p){const[a,l]=get(k);if(a===undefined)return k;return fill(Array.isArray(a)?a[0]:String(a),p,l)};
T.l=k=>{const a=get(k)[0];return Array.isArray(a)?a:a===undefined?[k]:[a]};
T.v=(k,i=0,p)=>{const a=T.l(k);return fill(a[Math.abs(i|0)%a.length],p,get(k)[1])};
T.list=k=>{const a=T.l(k).slice();live.push(()=>{a.splice(0,a.length,...T.l(k))});return a};
T.a=T.o=(o,m)=>{const f=()=>{for(const k in m)o[k]=T(m[k])};f();live.push(f);return o};
T.re=f=>{f();live.push(f)};
// хто на полі: лицар за кольором, король, бочка, чернець або людина з ім'ям. Віддає слово з усіма формами
T.hto=u=>{if(!u)return{nom:''};if(u.name){const q=T.im(u.name);if(q.acc)return q}const k=u.k==='K'||u.k==='B'||u.k==='M'?u.k:u.c>=0&&u.c<5?u.c:'x',q=get('hto.'+k)[0];return q&&typeof q==='object'?q:{nom:q||''}};
T.kol=c=>get('hto.'+c)[0]||{nom:''};
// ім'я людини: у коді й збереженні воно завжди українське, на екрані таке, як у мові гри
T.im=n=>{const q=get('im.'+n)[0];return q===undefined?{nom:n}:typeof q==='object'?q:{nom:q}};
T.nm=(n,f)=>n?form(T.im(n),f||'nom'):'';
T.add=(l,t)=>{D[l]=Object.assign(D[l]||{},t)};
// мова є в налаштуваннях, коли в ній перекладено майже все
T.langs=()=>Object.keys(D).filter(l=>l==='uk'||Object.keys(D[l]).length>.9*Object.keys(D.uk).length);
T.on=f=>ons.push(f);
const doc=typeof document!=='undefined'?document:null;
const page=()=>{if(!doc||!doc.documentElement)return;doc.documentElement.lang=cur;doc.title=T('nazva');const c=doc.getElementById('gra');if(c)c.setAttribute('aria-label',T('mova.aria'))};
T.set=(l,save)=>{if(!D[l])l='uk';const was=cur;cur=l;if(save)try{localStorage.setItem(KEEP,l)}catch(e){}page();if(was!==l){for(const f of live)f();for(const f of ons)f(l,was)}return l};
// мова пристрою: українська, якщо вона є серед мов браузера, інакше англійська; вибір гравця важливіший
T.pick=()=>{let l=typeof process!=='undefined'&&process.env&&process.env.MOVA||null;if(!l)try{l=localStorage.getItem(KEEP)}catch(e){}if(l&&T.langs().includes(l))return l;if(!doc)return'uk';const n=typeof navigator!=='undefined'?navigator:{},a=(n.languages&&n.languages.length?n.languages:[n.language||'uk']).map(s=>String(s).toLowerCase());const L=T.langs(),f=a.map(s=>s.split(/[-_]/)[0]).find(s=>(s==='uk'||s==='ru')&&L.includes(s));return f||(L.includes('en')?'en':'uk')};
T.next=()=>{const a=T.langs();return T.set(a[(a.indexOf(cur)+1)%a.length],1)};
T.boot=()=>{T.set(T.pick())};
Object.defineProperty(T,'lang',{get:()=>cur});Object.defineProperty(T,'title',{get:()=>T('nazva')});
G.T=T;T.fill=fill})(globalThis.PID=globalThis.PID||{});

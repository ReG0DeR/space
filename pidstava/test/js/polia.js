// Дорога після трону: десять країв по десять полів, у кожного краю своя штука. Поле n завжди те саме.
// Номери вдалих розкладів і розв'язки знайдено заздалегідь (zasoby/skladach.cjs), тож поле відкривається одразу. Скінчиться список, далі складає старий road.js.
(function(G){
'use strict';const R=G.R,PER=10;
// край: назва, штука, вигляд поля, назви полів
const K=[
 G.T.o({n:'',k:'rivn',f:G.T.list('polia.k.0.f')},{n:'polia.k.0.n'}),
 G.T.o({n:'',k:'kin',f:G.T.list('polia.k.1.f')},{n:'polia.k.1.n'}),
 G.T.o({n:'',k:'son',f:G.T.list('polia.k.2.f')},{n:'polia.k.2.n'}),
 G.T.o({n:'',k:'shchyt',f:G.T.list('polia.k.3.f')},{n:'polia.k.3.n'}),
 G.T.o({n:'',k:'boch',f:G.T.list('polia.k.4.f')},{n:'polia.k.4.n'}),
 G.T.o({n:'',k:'love',f:G.T.list('polia.k.5.f')},{n:'polia.k.5.n'}),
 G.T.o({n:'',k:'sv',f:G.T.list('polia.k.6.f')},{n:'polia.k.6.n'}),
 G.T.o({n:'',k:'ob',f:G.T.list('polia.k.7.f')},{n:'polia.k.7.n'}),
 G.T.o({n:'',k:'nich',f:G.T.list('polia.k.8.f')},{n:'polia.k.8.n'}),
 G.T.o({n:'',k:'kor',f:G.T.list('polia.k.9.f')},{n:'polia.k.9.n'})];
const land=n=>Math.floor((n-1)/PER),at=n=>(n-1)%PER+1,krai=n=>K[land(n)%K.length];
// що саме стоїть на полі: спершу штука сама, далі разом із чимось іще
function spec(n){const c=Math.floor(land(n)/K.length),k=krai(n).k,i=at(n),big=i===10,hard=i===4&&k!=='kin'&&k!=='love'||i===7||big,mix=c>0||i>5;
 const t={s:i===1?[4,3,2]:i<4?[4,3,3]:big?[5,4,4]:hard?[4,3,3]:i%2?[5,4,3]:[4,4,3],x:hard?0:1,min:hard?3:2,hard,big},w=q=>t.w=(t.w||0)+q;
 if(k==='rivn'){if(i>2)w(1+(i>6));if(i>5||c)t[['S','Z','H'][(i+c)%3]]=1;if(big)w(1)}
 if(k==='kin'){t.H=i<3?1:big?4:2+(i>7);if(mix)i%2?w(2):t.S=1}
 if(k==='son'){t.Z=i<3?2:big?5:3+(i>7);if(mix)i%2?t.L=1:w(2);if(big)t.s=[5,4,4]}
 if(k==='shchyt'){t.S=i<3?1:big?4:2+(i>6);if(mix)i%2?t.H=1:w(1)}
 if(k==='boch'){t.B=i<3?1:big?3:2;if(mix)i%2?t.Z=2:t.S=1}
 if(k==='love'){t.L=i<3?1:2;if(big)w(2);else if(mix)i%2?w(2):t.Z=2}
 // із фокусом виходить на хід швидше, ніж без нього: чисто означає «зі свистком» чи «з обміном»
 if(k==='sv'||k==='ob'){t.tr=k;t.x=1;t.min=i<4||i===6?1:2;t.s=t.min===1?i===1?[4,3]:i<4?[4,3,2]:[4,3,3]:big?[5,4,3]:i%2?[4,4,3]:[4,3,3];t.hard=false;if(mix)i%3===0?t.S=1:i%3===1?w(1):t.H=1}
 if(k==='nich'){if(i%2===0||big){t.dawn=i<5?3:big?5:4;t.x=0;t.min=t.dawn;t.s=big?[4,4,4]:i<5?[4,4]:[4,4,3];t.hard=true;if(i>5)t.S=1;if(big||c)t.Z=2}else{t.A=i<4?2:3;if(mix)i===9?t.L=1:w(2)}}
 if(k==='kor'){t.K=1;t.hp=i<4?1+(i>1):big?3:2+(i===7);t.x=0;t.min=i<3?2:t.hp>2||hard?3:2;t.s=big?[4,4,3]:i<4?[3,3,2]:[4,3,3];if(mix)i%3===0?t.Z=2:i%3===1?t.S=2:w(2)}
 return t}
function make(seed,t){const r=G.rng(seed),used=new Set(['3,8']),hero=[3,8];const cell=f=>{for(let i=0;i<300;i++){const x=r()*7|0,y=r()*9|0;if(!used.has(x+','+y)&&Math.hypot(x-3,y-8)>1.4&&(!f||f(x,y))){used.add(x+','+y);return[x,y]}}return null};
 const L={hero,u:[],w:[],taps:0};for(let i=0;i<(t.w||0);i++){const p=cell((x,y)=>y>0&&y<8);if(!p)return null;L.w.push(p)}
 const sh=(seed%5+5)%5,col=c=>(c+sh)%5;if(t.K){const p=cell((x,y)=>y<=3&&x>0&&x<6);L.u.push({x:p[0],y:p[1],c:col(0),k:'K',hp:t.hp})}
 t.s.forEach((n,c)=>{for(let i=0;i<n;i++){const p=cell();if(p)L.u.push({x:p[0],y:p[1],c:col(c)})}});const pl=()=>{const a=L.u.filter(u=>!u.k&&!u.love);return a[r()*a.length|0]};
 for(const k of['S','H','A','Z'])for(let i=0;i<(t[k]||0);i++){const u=pl();if(!u)return null;u.k=k}for(let i=0;i<(t.B||0);i++){const p=cell((x,y)=>y>0&&y<8);if(p)L.u.push({x:p[0],y:p[1],c:-1,k:'B'})}
 for(let i=1;i<=(t.L||0);i++){const a=pl();if(!a)return null;a.love=i;const q=L.u.filter(u=>!u.k&&!u.love&&u.c!==a.c),b=q[r()*q.length|0];if(!b)return null;b.love=i}
 if(t.tr)L.trick=t.tr;if(t.dawn)L.goal={k:'dawn',n:t.dawn};return L}
const seedOf=(n,k)=>n*7919+k*37+5,cost=m=>m[0]==='ob'?0:1,len=q=>q.reduce((a,m)=>a+cost(m),0);
// готовий рівень із розкладу L, розв'язку sol і опису t
const fin=(L,sol,n,t)=>{const c=Math.floor(land(n)/K.length);return{...L,id:1000+n,name:krai(n).f[at(n)-1],ask:'',taps:t.K?0:len(sol)+(t.x||0),min:len(sol),sol,k:5000}};
let TB=null;const DATA='9jw.AH 9q4.EA 422.CI z9.AGD s1.KL 5bp.KI 31w.EFB 223.JB 1h.FL 1yq.BLE bzq.AD 1jd.FB 3p5.BC 4yj.KH 401.LC 5ep.CE 3kb.HIB 87x.BI 38w.GC 26c.AEM eok.AI cf0.HA 46e.HG bka.AEJ cr.LF 4.IJ lsw.ACB 1n.FI 4lb.FB 3s.ACH 3wg.AB 370.JI 1hi.EH nd.EFH wz.LH 5jc.JC max.ABH 39e.AJ 14o.KE 1v0.ADL 4.DB bz3.BA 294.ID 5ek.BCG 7x7.LA 1as.IF o4f.ABG 2w4.GE 3ob.JC b.FHJ 3sv.AE 4hc.GD bsk.AB io7.KA 30j.CF c1m.FA 8vl.ABG 9x7.BD q.FB fi.ADF ojo.sAE 2dc.sGA 23a.sBH 804.FsHD q5.KsBF yv.sAF 3vx.FsHB 78r.GsCJ 2nq.FsIE 353.sBHA d4q.oEAA 20c.oFAC 2o9.oEAB 6wc.oEAIH 1pd.oECIB 2el.oEAE w5.oEAJF u59.oFAHE 3jq.oGACD 30x.oFBFG y6p.AF vo.EFA ewc.AF 7pw.EFA 8cv.KA 1lk.ABCE 4pd.BFH 1yu.ABEG 53i.HC 61.IAAJK en0.BI 3lq.CD 1ct.DB 3ti.GDB 1hj.CD 4m0.DC 6yd.CBD 6f3.BE 43z.BE l5.BCD d6x.CB wd.IF 140.HA ea1.HIA 23g.LF 3hr.JD 12t.AIC 269.BG 24e.HG 8o.ADH 7a8.AE 4fg.HE iv.FJ 1gt.KD 1ge.IA 2dt.IH 920.BAI 1m5.JB 1gn.DK hw.BFG 8na.ED 3cw.FG w0.CI 17t.GFD 1we.FC ma.BA 8fo.ABH 1fd.AD 411.CL bi.CIG 3w1.CI 7qb.CJ 8zy.IF 3i0.CFI 46h.IG ou.BF yp.AJB 2ny.AC 1et.JE 2sz.ADJ hfk.CI 7xo.DB 208.AB pqs.AEF 3x.FD 1de.HC 8d0.AEB 2gw.JE 1l8.HB 3th.FHG 1da.HA 418.EH 64.CE 6hz.KE 1p4.CK 7ur.IC 67q.ABC 4w.EA 1ub.CA mk.FAH 3nz.sAG 3wq.sBG 38f.sFA sf.HsBE 5jz.JsAH 4z7.sDG ya.JsBE 4oc.FsAG 1a7.sACB 2q2.GsBF km.oGBD 179.oHEA 1j7.oIAG 3sx.oEAGE bj.oCAJF i7.oEAA g7.oEAEJ 6er.oEAIA 20u.oEADK k7.oFAHE 4zu.DG q9.EFA 69q.AF oy.EFA 1ne.FD 2jy.EBAC 6r0.ABJ 30g.ABJG 1pb.CB 4c.ABEFG 99k.HB 3r7.CD 3jy.DB b7t.IDE 320.BC m6.EC 6q.ICB w3.DH 1cf.JB hh.GDJ 19e.AC 20m.BC y0.BA 7a.ABI qc.GH 15z.IE 1q2.ADE uj.FH 171.AD 7s.BCA 1gb.BC 7s.IG 195.AD 5z8.JG j.AJ 2bc.JE 9ic.BDE 6d8.JG 9w.JD 5f.ABI 96e.FH 4t.IF 4u6.GI xo.EFA fn.JK j.FJ 5wj.FHD na.FB 13s.EH a3.BEA 4jd.HA ty.AC 3se.EJ 5f3.ACE 3gk.JE pu.KA 76m.HIA 1kk.GF 2sc.CJ tn.CDI 90j.IA 38s.EC 55l.BE a6o.AIG rc.FE yh.GJ 2cc.ACH 3so.CA 27c.JL 26b.ABA 2ub.DC q5.GJ 2x9.AC kd.HC 1l4.FG 2bq.AG aii.ADE 3w4.IC 1w4.CI 1xj.BIC 7l0.sBF 1kk.sBF 20u.sHA 2y6.EsAJ s8.IsBH 1pf.sGI 1i.sFHK 13e.EsBH ir.sGEA um.sDAG bzh.oEDA 83.oIEB 2dy.oGBF 2hn.oEAHJ 1mr.oECJI 135.oHFF 2c.oEAJE a5e.oEBIH 1ky.oECKI 1j5.oFACL 8q2.CD xr.EAB 35e.GB ce.EFA aw.KE 55s.AEGJ 2fq.BCE sh.BEFG na.AH h.ABCEF cn2.IB o3.CB 3lp.CD c3j.KBB qy.BE jz.CE 3wz.BDC 1dz.BC 243.CB btp.HEC';
// рядок: зерно в 36-й системі, крапка, ходи; хід це літера, фокус це s або o і дві літери
const dec=q=>{const[a,b]=q.split('.');const s=[];for(let i=0;i<b.length;i++){const c=b[i];if(c==='s'||c==='o'){s.push([c==='s'?'sv':'ob',b.charCodeAt(i+1)-65,b.charCodeAt(i+2)-65]);i+=2}else s.push(b.charCodeAt(i)-65)}return[parseInt(a,36),s]};
const enc=(k,s)=>k.toString(36)+'.'+s.map(m=>Array.isArray(m)?m[0][0]+String.fromCharCode(65+m[1],65+m[2]):String.fromCharCode(65+m)).join('');
const memo=new Map();
// поле n, перевірене правилами; null, якщо в списку нема чи правила змінились
function get(n){if(memo.has(n))return memo.get(n);TB=TB||(D.data===''?[]:D.data.split(' '));let L=null;const q=TB[n-1];if(q)try{const[k,sol]=dec(q),t=spec(n),M=make(seedOf(n,k),t);if(M){const Z=fin(M,sol,n,t);let s=R.init(Z);for(const m of sol){if(s.over||!R.acts(Z,s).some(a=>String(a)===String(m)))throw 0;s=R.act(Z,s,m)[0]}if(s.over==='win')L=Z}}catch(e){}if(memo.size>30)memo.clear();memo.set(n,L);return L}
const D={K,PER,land,at,krai,spec,make,seedOf,fin,len,dec,enc,get,data:DATA};
G.Polia=D})(globalThis.PID=globalThis.PID||{});

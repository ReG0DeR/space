// Рівнів побільшало, і старе збереження переїхало: один раз на меню кажемо, де тепер гравець і де нові рівні.
// Показуємо, доки не торкнуться: позначка seen.nov лежить у збереженні й зникає від дотику.
(function(G){
'use strict';
const{V,U,S,Scr,clamp}=G,M=G.Menu,N=()=>G.LEVELS.length;
// перший відкритий, але не пройдений рівень нижче за той, де гравець стоїть
const first=()=>{for(let i=1;i<Math.min(S.d.open,N()+1);i++)if(!S.d.done[i])return i;return 0};
{const up=G.Moves.up;G.Moves.up=q=>{const p=q&&typeof q==='object'?q.pk|0:-1,r=up(q);if(p>=0&&r&&(r.pk|0)!==p&&r.open>1)r.seen={...(r.seen&&typeof r.seen==='object'?r.seen:{}),nov:1};return r}}
const seen=()=>{if(S.d.seen.nov){delete S.d.seen.nov;S.save()}};
{const b=M.boot;M.boot=o=>{b(o);if(M.off||!S.d.seen.nov)return;if(first())Scr.open({k:'nov'});else seen()}}
{const c=Scr.close;Scr.close=()=>{if(Scr.sheet&&Scr.sheet.k==='nov')seen();c()}}
const sheet=M.sheet;M.sheet=function(x){const s=Scr.sheet;if(!s||s.k!=='nov')return sheet(x);
 const u=V.u,n=S.d.open,won=n>N(),id=first(),q=M.gold(0),pad=14*u,w=V.land?Math.min(360*u,V.w*.5):Math.min(V.w-16,400*u),tx=won?G.T('novi.hru-ty-vzhe-proishov'):G.T('novi.tvii-teper-i-a',{n:n}),th=U.wrap(x,tx,0,0,16.5,w*.74,{dry:1,w:600}),h=pad*2+36*u+th+14*u+54*u+8*u+44*u+4*u,cx=V.land?V.w-V.sa.r-22+pad-w/2:V.w/2,y=q.y+q.h/2+pad-h+(1-s.v)*60,bw=w-2*pad;
 const go=f=>()=>{const p={x:cx,y:q.y};Scr.close();f(p)};
 x.fillStyle='rgba(14,8,30,'+(.62*clamp(s.v,0,1)).toFixed(2)+')';x.fillRect(0,0,V.w,V.h);U.hit('veil',0,0,V.w,V.h,()=>{},{quiet:1,exact:1});x.save();x.globalAlpha=clamp(s.v*1.6,0,1);U.panel(x,cx-w/2,y,w,h,22*u);
 U.text(x,G.T('novi.rivniv-pobilshalo'),cx,y+pad+12*u,22,{w:800,c:'#ffe07a',max:w-30*u});U.wrap(x,tx,cx,y+pad+34*u,16.5,w*.74,{c:'#e6dcff',w:600});
 const b=y+pad+36*u+th+14*u;U.btn(x,'nov2',cx,b+22*u,bw,44*u,{label:won?G.T('novi.lyshytys-u-meniu'):G.T('novi.dali-z-ho',{n:n}),kind:'dark',fs:16.5,f:go(p=>{if(!won)M.level(n,p)})});
 U.btn(x,'nov1',cx,b+44*u+8*u+27*u,bw,54*u,{label:G.T('novi.do-novykh-rivniv'),icon:'play',kind:'gold',fs:17.5,f:go(p=>M.level(id,p))});x.restore();return true};
})(globalThis.PID=globalThis.PID||{});

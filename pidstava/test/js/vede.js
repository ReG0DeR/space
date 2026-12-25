// Лампа веде: після трьох поразок на рівні один дотик до лампи доводить до перемоги хід за ходом, без відео.
// Походив інакше, ніж показано, і лампа рахує вже звідти. Кінчається перемогою або коли відкрили інший рівень.
(function(G){
'use strict';
const{P,Scr}=G,N=3,Ve={id:0,st:null};G.Vede=Ve;
const ripe=()=>P.losses>=N||Ve.id===P.id&&Ve.id>0;
{const h=G.Ads.hint2;G.Ads.hint2=()=>!ripe()&&h()}
{const h=Scr.hint;Scr.hint=function(){if(!P.busy&&!P.over&&!G.School.on&&ripe()){Ve.id=P.id;Ve.st=P.st}h()}}
{const st=P.start;P.start=function(L,id,saved){if(id!==Ve.id)Ve.id=0;Ve.st=null;return st(L,id,saved)}}
{const w=G.won;G.won=function(){Ve.id=0;return w()}}
// показане зникло (торкнув когось і передумав) або хід зроблено: показуємо наступне самі. Глухий кут пояснює гра, туди не лізем
const quiet=()=>!P.busy&&!P.over&&!P.dead&&!P.down&&P.sel<0&&!P.mode&&P.hint<0&&!P.hintM&&!Scr.sheet&&!Scr.wipe&&!Scr.wantHint&&!(G.Chomu.re)&&!(G.Druh.m||G.Druh.ask||G.Druh.hint)&&!(G.Druh.doubt&&G.Druh.doubt===P.st);
{const s=Scr.step;Scr.step=function(dt){s(dt);if(!Ve.id||Ve.id!==P.id||Scr.at!=='play'||G.School.on||!quiet())return;if(P.idle<(Ve.st===P.st?900:250))return;if(!G.Solver.known(P.level(),P.st)){if(!G.Solver.busy())G.Solver.ask(P.level(),P.st);return}if(G.Solver.get(P.level(),P.st)===null)return;Ve.st=P.st;P.idle=0;Scr.hint()}}
})(globalThis.PID=globalThis.PID||{});

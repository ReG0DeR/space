// Нові частини до облич: зачіски й шапки 10-18, прикмети 9-15. Стиль і міра ті самі, що у faces.js: голова в (0,0), ступні внизу.
// s зачіска, f прикмета, c колір волосся, sk колір шкіри, m настрій
(function(G){'use strict';
const TAU=Math.PI*2,A=()=>G.Art,both=f=>{f(-1);f(1)};
// хустка, шапка й хутро: свій колір до кожного кольору волосся, щоб і вони різнились
const KH={'#4a2f22':'#f4583f','#d9822b':'#3f7fd9','#41365a':'#fff3dc','#efc765':'#3aa873','#9a96ab':'#8f5bd6','#7d3f22':'#ffc23d','#b8482f':'#5cc4d6'};
const VO={'#4a2f22':'#5cc4d6','#d9822b':'#8f5bd6','#41365a':'#f4583f','#efc765':'#e8568f','#9a96ab':'#3f7fd9','#7d3f22':'#3aa873','#b8482f':'#fff3dc'};
const FU={'#4a2f22':'#7a5238','#d9822b':'#e9dcc4','#41365a':'#574a70','#efc765':'#a8784c','#9a96ab':'#c9c4d6','#7d3f22':'#4a2f22','#b8482f':'#8d8799'};
const cap=(x,c,ex)=>A().sh(x,c,x=>{x.moveTo(-.272,0);x.bezierCurveTo(-.31,-.37,.31,-.37,.272,0);ex(x);x.closePath()},.04);
function hairBack(x,s,c){const{sh,el}=A();
 if(s===10)sh(x,KH[c],x=>{x.moveTo(-.29,.0);x.quadraticCurveTo(-.36,.3,-.2,.34);x.lineTo(.2,.34);x.quadraticCurveTo(.36,.3,.29,0);x.closePath()});
 if(s===11)sh(x,c,x=>{x.moveTo(-.28,-.1);x.bezierCurveTo(-.4,.08,-.28,.2,-.37,.36);x.quadraticCurveTo(-.2,.4,0,.34);x.quadraticCurveTo(.2,.4,.37,.36);x.bezierCurveTo(.28,.2,.4,.08,.28,-.1);x.closePath()});
 if(s===13)sh(x,c,x=>{x.moveTo(-.28,-.1);x.quadraticCurveTo(-.36,.1,-.345,.225);x.quadraticCurveTo(-.25,.26,-.18,.2);x.lineTo(.18,.2);x.quadraticCurveTo(.25,.26,.345,.225);x.quadraticCurveTo(.36,.1,.28,-.1);x.closePath()})}
function hairFront(x,s,c){const{sh,el}=A();
 if(s===10){const k=KH[c];sh(x,c,x=>{x.moveTo(-.225,-.03);x.quadraticCurveTo(-.12,-.2,0,-.2);x.quadraticCurveTo(.12,-.2,.225,-.03);x.quadraticCurveTo(.1,-.075,0,-.15);x.quadraticCurveTo(-.1,-.075,-.225,-.03);x.closePath()},.03);
  both(q=>sh(x,k,x=>{x.moveTo(0,.29);x.lineTo(q*.13,.285);x.lineTo(q*.115,.4);x.closePath()},.035));
  sh(x,k,x=>{x.moveTo(-.05,.31);x.quadraticCurveTo(-.32,.26,-.315,0);x.bezierCurveTo(-.33,-.4,.33,-.4,.315,0);x.quadraticCurveTo(.32,.26,.05,.31);x.quadraticCurveTo(.235,.19,.235,.03);x.quadraticCurveTo(.2,-.165,0,-.18);x.quadraticCurveTo(-.2,-.165,-.235,.03);x.quadraticCurveTo(-.235,.19,-.05,.31);x.closePath()},.04);
  x.fillStyle=k==='#fff3dc'?'#f4583f':'#fff3dc';for(const[a,b]of[[-.19,-.17],[-.07,-.235],[.07,-.235],[.19,-.17],[-.272,-.03],[.272,-.03]]){x.beginPath();x.arc(a,b,.02,0,TAU);x.fill()}}
 if(s===11){cap(x,c,x=>{x.quadraticCurveTo(.2,-.17,0,-.2);x.quadraticCurveTo(-.2,-.17,-.272,0)});
  for(const q of[-1,1])for(const a of[.3,.75])sh(x,'#4fae5a',el(q*Math.sin(a)*.32,-Math.cos(a)*.27-.005,.055,.032,q*a),.025);
  [['#ff5c7a',-1.05],['#fff3dc',-.53],['#ffc23d',0],['#fff3dc',.53],['#ff5c7a',1.05]].forEach(([k,a])=>{const p=Math.sin(a)*.3,r=-Math.cos(a)*.27-.0;sh(x,k,el(p,r,.066),.032);x.fillStyle=k==='#ffc23d'?'#f4583f':'#f0a020';x.beginPath();x.arc(p,r,.024,0,TAU);x.fill()})}
 if(s===12){cap(x,c,x=>{x.quadraticCurveTo(.24,-.1,.1,-.19);x.quadraticCurveTo(-.06,-.06,-.21,-.06);x.quadraticCurveTo(-.25,-.04,-.272,0)});
  sh(x,'#ff5c7a',x=>{x.moveTo(.2,.42);x.lineTo(.13,.53);x.lineTo(.27,.53);x.closePath()},.03);[[.275,.11],[.29,.2],[.265,.29],[.225,.37]].forEach(([a,b],i)=>sh(x,c,el(a,b,.075-.007*i,.062),.032));sh(x,'#ff5c7a',el(.2,.43,.045,.032),.026)}
 if(s===13)sh(x,c,x=>{x.moveTo(-.335,.12);x.bezierCurveTo(-.36,-.42,.36,-.42,.335,.12);x.lineTo(.225,.12);x.quadraticCurveTo(.25,.0,.215,-.065);x.quadraticCurveTo(0,-.1,-.215,-.065);x.quadraticCurveTo(-.25,0,-.225,.12);x.closePath()},.04);
 if(s===14){both(q=>sh(x,c,x=>{x.moveTo(q*.285,.05);x.lineTo(q*.3,-.13);x.lineTo(q*.18,-.13);x.quadraticCurveTo(q*.22,-.03,q*.285,.05);x.closePath()},.032));
  sh(x,'#f3d27a',el(0,-.14,.43,.082),.04);sh(x,'#f3d27a',x=>{x.moveTo(-.215,-.155);x.bezierCurveTo(-.23,-.47,.23,-.47,.215,-.155);x.quadraticCurveTo(0,-.105,-.215,-.155);x.closePath()},.04);
  sh(x,KH[c],x=>{x.moveTo(-.215,-.155);x.lineTo(-.208,-.225);x.quadraticCurveTo(0,-.175,.208,-.225);x.lineTo(.215,-.155);x.quadraticCurveTo(0,-.105,-.215,-.155);x.closePath()},.03);
  x.strokeStyle='rgba(150,95,25,.55)';x.lineWidth=.014;for(const d of[-.09,.0,.09]){x.beginPath();x.moveTo(d*1.2,-.225);x.lineTo(d*.8,-.345);x.stroke()}}
 if(s===15){const f=FU[c];both(q=>sh(x,c,x=>{x.moveTo(q*.285,.07);x.lineTo(q*.29,-.1);x.lineTo(q*.2,-.1);x.quadraticCurveTo(q*.22,0,q*.285,.07);x.closePath()},.032));
  sh(x,'#c8364e',x=>{x.moveTo(-.2,-.3);x.quadraticCurveTo(0,-.53,.2,-.3);x.closePath()},.038);
  sh(x,f,x=>{x.moveTo(-.29,-.09);const n=7;for(let i=0;i<n;i++)x.quadraticCurveTo(-.34+i*.0,-.13,-.3,-.17-.0*i);x.quadraticCurveTo(-.35,-.24,-.27,-.29);for(let i=0;i<5;i++)x.quadraticCurveTo(-.216+i*.108,-.4,-.162+i*.108,-.32);x.quadraticCurveTo(.35,-.28,.31,-.2);x.quadraticCurveTo(.35,-.13,.29,-.09);for(let i=0;i<5;i++)x.quadraticCurveTo(.232-i*.116,-.04,.174-i*.116,-.1);x.closePath()},.04);
  x.strokeStyle='rgba(43,29,58,.35)';x.lineWidth=.016;for(const[a,b]of[[-.17,-.2],[-.05,-.25],[.07,-.18],[.18,-.25]]){x.beginPath();x.moveTo(a,b);x.lineTo(a+.025,b+.045);x.stroke()}}
 if(s===16)sh(x,c,x=>{x.moveTo(-.1,-.225);x.bezierCurveTo(-.1,-.46,.3,-.46,.36,-.2);x.quadraticCurveTo(.4,0,.33,.12);x.quadraticCurveTo(.3,.0,.265,-.1);x.quadraticCurveTo(.2,-.27,.08,-.215);x.quadraticCurveTo(0,-.19,-.1,-.225);x.closePath()},.04);
 if(s===17)sh(x,c,x=>{x.moveTo(-.335,.0);x.bezierCurveTo(-.33,-.43,.33,-.43,.335,0);x.quadraticCurveTo(.3,.03,.25,.02);x.quadraticCurveTo(.23,-.07,.2,-.095);x.lineTo(-.2,-.095);x.quadraticCurveTo(-.23,-.07,-.25,.02);x.quadraticCurveTo(-.3,.03,-.335,0);x.closePath()},.04);
 if(s===18){const k=VO[c];both(q=>sh(x,c,x=>{x.moveTo(q*.285,.08);x.lineTo(q*.29,-.08);x.lineTo(q*.18,-.08);x.quadraticCurveTo(q*.21,0,q*.285,.08);x.closePath()},.032));
  sh(x,'#fff7e6',el(0,-.42,.082),.035);sh(x,k,x=>{x.moveTo(-.27,-.13);x.bezierCurveTo(-.27,-.46,.27,-.46,.27,-.13);x.closePath()},.04);x.save();x.beginPath();x.moveTo(-.25,-.14);x.bezierCurveTo(-.25,-.44,.25,-.44,.25,-.14);x.closePath();x.clip();x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=.03;x.beginPath();x.moveTo(-.3,-.24);for(let i=0;i<6;i++)x.lineTo(-.25+i*.1,i%2?-.23:-.29);x.stroke();x.restore();
  sh(x,'#fff7e6',x=>{A().rr(x,-.295,-.165,.59,.1,.05)},.036)}}
function ft(x,f,c,sk,m){const{sh,el}=A(),y=.145;
 if(f===9)both(q=>{sh(x,0,el(q*.283,.155,.042),.05);sh(x,0,el(q*.283,.155,.042),.022,'#ffd23e')});
 if(f===10){x.fillStyle='#4a2a24';x.beginPath();x.arc(.135,.115,.021,0,TAU);x.fill()}
 if(f===12)sh(x,c,x=>{x.moveTo(-.075,y+.075);x.quadraticCurveTo(0,y+.05,.075,y+.075);x.quadraticCurveTo(.065,y+.18,0,y+.25);x.quadraticCurveTo(-.065,y+.18,-.075,y+.075);x.closePath()},.03);
 if(f===13)both(q=>sh(x,c,x=>{x.moveTo(q*.27,-.04);x.quadraticCurveTo(q*.33,.12,q*.235,.225);x.quadraticCurveTo(q*.17,.25,q*.13,.2);x.quadraticCurveTo(q*.215,.13,q*.215,-.02);x.closePath()},.032));
 if(f===14){const l=x=>{x.moveTo(.05,y+.02);x.quadraticCurveTo(.16,y+.03,.27,y-.03)};sh(x,0,l,.052);sh(x,0,l,.026,'#efc765');sh(x,'#efc765',el(.305,y-.05,.05,.026,-.5),.022)}
 if(f===15)both(q=>{x.save();x.translate(q*.178,.1);sh(x,'#ff4f7b',x=>{x.moveTo(0,.055);x.bezierCurveTo(-.1,-.01,-.045,-.075,0,-.03);x.bezierCurveTo(.045,-.075,.1,-.01,0,.055);x.closePath()},.0);x.restore()})}
// квітка за вухом: поверх волосся, тому окремо
function top(x,f){if(f!==11)return;const{sh,el}=A();x.save();x.translate(.285,-.075);sh(x,'#4fae5a',el(.05,.075,.06,.03,.7),.026);for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;sh(x,'#fff7e6',el(Math.cos(a)*.062,Math.sin(a)*.062,.046),.05)}
 x.fillStyle='#fff7e6';for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;x.beginPath();x.arc(Math.cos(a)*.062,Math.sin(a)*.062,.044,0,TAU);x.fill()}x.fillStyle='#ffb52e';x.beginPath();x.arc(0,0,.036,0,TAU);x.fill();x.restore()}
G.Chast={hairBack,hairFront,ft,top}})(globalThis.PID=globalThis.PID||{});

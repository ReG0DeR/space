// Малюнок: лицарі домів, блазень, речі. Усе кодом, розмір 1 = одна клітинка поля.
// Персонаж малюється навколо центру клітинки, ноги на y=+0.36.
(function(G){
'use strict';
const INK='#2b1d3a',STEEL='#dfe4f0',STEEL2='#a9b1c8',SKIN=['#ffd2a8','#f0b184','#c98a5e','#ffdcc0'],HAIR=['#5b3a24','#d9822b','#2f2a3a','#e8c46a'];
// дім: колір, темний, світлий і свій силует шолома, щоб читати й без кольору
const HOUSES=[
 {n:'Лис',gen:'Лисів',c:'#f2692a',d:'#b03d10',l:'#ffa268'},
 {n:'Щука',gen:'Щук',c:'#4c9bff',d:'#1f5fb8',l:'#9accff'},
 {n:'Крук',gen:'Круків',c:'#7440be',d:'#472380',l:'#b18cf0'},
 {n:'Олень',gen:'Оленів',c:'#2fc79a',d:'#157257',l:'#8cf0cf'},
 {n:'Ведмідь',gen:'Ведмедів',c:'#ffd23f',d:'#bd8a0a',l:'#ffeb9c'}];
const GREY={n:'',c:'#9a7b5b',d:'#6b513a',l:'#c9a985'};
const H=c=>HOUSES[c]||GREY;
const TAU=Math.PI*2;
function rr(x,a,b,w,h,r){r=Math.min(r,w/2,h/2);x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function sh(x,fill,path,lw=.045,ink=INK){x.beginPath();path(x);if(fill){x.fillStyle=fill;x.fill()}if(lw){x.lineWidth=lw;x.strokeStyle=ink;x.stroke()}}
const poly=(...p)=>x=>{x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath()};
const el=(a,b,r,q=r,t=0)=>x=>x.ellipse(a,b,r,q,t,0,TAU);

// --- герби: проста фігура дому, r = радіус
function emblem(x,c,r,col='#fff'){x.save();x.scale(r,r);x.fillStyle=col;x.beginPath();
 if(c===0){x.moveTo(-.9,-.85);x.lineTo(-.35,-.35);x.lineTo(.35,-.35);x.lineTo(.9,-.85);x.lineTo(.75,.15);x.lineTo(0,.95);x.lineTo(-.75,.15);x.closePath()}
 else if(c===1){x.moveTo(-.95,0);x.quadraticCurveTo(-.2,-.75,.45,-.05);x.lineTo(.95,-.55);x.lineTo(.95,.55);x.lineTo(.45,.05);x.quadraticCurveTo(-.2,.75,-.95,0);x.closePath()}
 else if(c===2){x.moveTo(-.95,-.55);x.quadraticCurveTo(-.2,-.5,0,.0);x.quadraticCurveTo(.2,-.5,.95,-.55);x.quadraticCurveTo(.75,.35,.25,.3);x.lineTo(0,.95);x.lineTo(-.25,.3);x.quadraticCurveTo(-.75,.35,-.95,-.55);x.closePath()}
 else if(c===3){x.lineWidth=.24;x.strokeStyle=col;x.lineCap='round';x.lineJoin='round';for(const s of[-1,1]){x.moveTo(0,.85);x.lineTo(s*.45,.05);x.lineTo(s*.8,-.8);x.moveTo(s*.45,.05);x.lineTo(s*.2,-.65);x.moveTo(s*.6,-.3);x.lineTo(s*.95,-.15)}x.stroke();x.beginPath()}
 else{x.arc(-.6,-.55,.36,0,TAU);x.closePath();x.moveTo(.96,-.55);x.arc(.6,-.55,.36,0,TAU);x.closePath();x.moveTo(.8,.15);x.arc(0,.15,.8,0,TAU)}
 x.fill();x.restore()}

// --- шолом з силуетом дому. (0,0) центр голови, радіус ~.3
function crestBack(x,c){const h=H(c);
 if(c===0)for(const s of[-1,1]){sh(x,h.c,poly(s*.05,-.2,s*.31,-.56,s*.32,-.06));sh(x,h.l,poly(s*.17,-.24,s*.27,-.44,s*.28,-.16),0)}
 if(c===1)sh(x,h.c,x=>{x.moveTo(-.2,-.2);x.quadraticCurveTo(-.12,-.5,.2,-.58);x.quadraticCurveTo(.1,-.4,.24,-.18);x.closePath()});
 if(c===2)for(const[a,l]of[[-.5,.3],[0,.36],[.5,.3]]){x.save();x.translate(a*.22,-.25);x.rotate(a*.9);sh(x,h.c,el(0,-l*.45,.085,l*.55));x.restore()}
 if(c===3)for(const s of[-1,1]){const p=x=>{x.moveTo(s*.12,-.22);x.lineTo(s*.27,-.42);x.lineTo(s*.25,-.62);x.moveTo(s*.27,-.42);x.lineTo(s*.42,-.54);x.moveTo(s*.2,-.33);x.lineTo(s*.09,-.48)};x.lineCap='round';x.lineJoin='round';sh(x,0,p,.155);sh(x,0,p,.075,'#f3e2bd')}
 if(c===4)for(const s of[-1,1]){sh(x,h.c,el(s*.245,-.255,.135));sh(x,h.l,el(s*.245,-.25,.065),0)}}
function helmet(x,c){const h=H(c);
 sh(x,STEEL,x=>{x.moveTo(-.31,.02);x.bezierCurveTo(-.33,-.42,.33,-.42,.31,.02);x.lineTo(.28,.2);x.quadraticCurveTo(0,.33,-.28,.2);x.closePath()});
 x.save();x.beginPath();x.moveTo(-.31,.02);x.bezierCurveTo(-.33,-.42,.33,-.42,.31,.02);x.lineTo(.28,.2);x.quadraticCurveTo(0,.33,-.28,.2);x.closePath();x.clip();
 x.fillStyle=STEEL2;x.beginPath();x.ellipse(.24,.12,.2,.42,.25,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(-.17,-.19,.05,.1,.6,0,TAU);x.fill();
 x.fillStyle=h.c;x.fillRect(-.05,-.4,.1,.3);x.restore();
 sh(x,h.c,x=>rr(x,-.325,-.155,.65,.085,.04),.035);
 sh(x,'#231733',x=>rr(x,-.25,-.075,.5,.185,.09),.03);
 for(const s of[-.09,0,.09]){x.fillStyle='#6d7590';x.beginPath();x.arc(s,.185,.02,0,TAU);x.fill()}
 if(c===2)sh(x,'#ffcf4a',poly(-.075,.08,.075,.08,0,.26),.035)}
function boots(x,col='#4a3550'){for(const s of[-1,1])sh(x,col,el(s*.115,.335,.1,.065))}
function torso(x,h,c){sh(x,h.c,x=>{x.moveTo(-.15,-.02);x.lineTo(.15,-.02);x.quadraticCurveTo(.27,.1,.265,.29);x.quadraticCurveTo(0,.37,-.265,.29);x.quadraticCurveTo(-.27,.1,-.15,-.02);x.closePath()});
 x.fillStyle=h.d;x.beginPath();x.moveTo(.13,0);x.quadraticCurveTo(.25,.1,.245,.28);x.quadraticCurveTo(.2,.31,.12,.32);x.closePath();x.fill();
 if(c>=0){sh(x,'#fff7e6',el(0,.16,.105),0);x.save();x.translate(0,.165);emblem(x,c,.075,h.d);x.restore()}}
const HY=-.235; // центр голови над центром клітинки

// основа стоячого бійця без очей і лука
function base(x,k,c){const h=H(c);
 if(k==='B')return barrel(x);
 if(k==='H'){pony(x,h,c);x.translate(-.07,-.24);x.scale(.86,.86)}
 else boots(x);
 if(k==='M'){sh(x,'#8a6242',x=>{x.moveTo(-.16,-.05);x.lineTo(.16,-.05);x.quadraticCurveTo(.3,.15,.28,.32);x.lineTo(-.28,.32);x.quadraticCurveTo(-.3,.15,-.16,-.05);x.closePath()});
  sh(x,0,x=>{x.moveTo(-.24,.13);x.quadraticCurveTo(0,.2,.24,.13)},.05,'#f4e3b5');
  x.save();x.translate(0,HY);sh(x,'#6f4c31',el(0,.0,.33,.33));sh(x,SKIN[0],el(0,.04,.245,.235),.03);
  sh(x,'#5b3a24',x=>{x.arc(0,.03,.25,Math.PI*1.02,-.02);x.arc(0,-.07,.17,-.2,Math.PI*1.07,true);x.closePath()},.025);x.restore();
  x.fillStyle='rgba(255,210,110,.3)';x.beginPath();x.arc(.2,-.02,.17,0,TAU);x.fill();sh(x,'#fff6dc',x=>rr(x,.155,.02,.09,.2,.02),.03);sh(x,'#ffc53d',x=>{x.moveTo(.2,-.13);x.quadraticCurveTo(.26,-.03,.2,.01);x.quadraticCurveTo(.14,-.03,.2,-.13);x.closePath()},.025);return}
 if(k==='K'){sh(x,h.d,x=>{x.moveTo(-.17,-.05);x.lineTo(.17,-.05);x.quadraticCurveTo(.4,.15,.38,.34);x.lineTo(-.38,.34);x.quadraticCurveTo(-.4,.15,-.17,-.05);x.closePath()});
  sh(x,h.c,x=>rr(x,-.17,-.03,.34,.36,.06),.03);sh(x,'#fff',x=>rr(x,-.4,.27,.8,.09,.045),.035);for(const s of[-.28,-.1,.1,.28]){x.fillStyle=INK;x.beginPath();x.arc(s,.315,.017,0,TAU);x.fill()}
  sh(x,'#fff',el(0,.0,.24,.075),.035);
  x.save();x.translate(0,HY);sh(x,SKIN[1],el(0,0,.28,.27));
  sh(x,'#f5f0e6',x=>{x.moveTo(-.28,.02);x.quadraticCurveTo(-.27,.34,0,.4);x.quadraticCurveTo(.27,.34,.28,.02);x.quadraticCurveTo(.12,.15,0,.12);x.quadraticCurveTo(-.12,.15,-.28,.02);x.closePath()},.035);
  sh(x,'#ffc933',poly(-.29,-.13,-.34,-.46,-.16,-.31,0,-.52,.16,-.31,.34,-.46,.29,-.13));sh(x,'#e2a20e',x=>rr(x,-.3,-.19,.6,.085,.03),.03);
  for(const[a,b]of[[-.34,-.46],[0,-.52],[.34,-.46]])sh(x,h.l,el(a,b,.045),.025);x.restore();return}
 if(k==='H'){}
 if(k==='F')return friend(x);
 torso(x,h,c);x.save();x.translate(0,HY);crestBack(x,c);helmet(x,c);x.restore()}
function pony(x,h){ // низенький кінь боком, з гривою й попоною
 sh(x,'#5a3318',x=>{x.moveTo(-.4,.0);x.quadraticCurveTo(-.56,.02,-.5,.27);x.quadraticCurveTo(-.42,.2,-.36,.1);x.closePath()},.035);
 for(const a of[-.3,-.16,.14,.27])sh(x,'#8a5630',x=>rr(x,a-.05,.14,.11,.24,.04),.035);
 sh(x,'#a86f3f',x=>{x.moveTo(-.42,.02);x.quadraticCurveTo(-.4,-.12,-.2,-.1);x.lineTo(.16,-.12);x.quadraticCurveTo(.24,-.3,.36,-.36);x.lineTo(.42,-.45);x.lineTo(.47,-.34);x.quadraticCurveTo(.6,-.2,.62,-.1);x.quadraticCurveTo(.6,-.02,.5,-.05);x.lineTo(.41,-.1);x.quadraticCurveTo(.4,.1,.33,.2);x.quadraticCurveTo(0,.3,-.36,.2);x.closePath()},.04);
 sh(x,'#5a3318',x=>{x.moveTo(.17,-.14);x.quadraticCurveTo(.2,-.36,.38,-.42);x.quadraticCurveTo(.34,-.26,.27,-.08);x.closePath()},.03);
 x.fillStyle=INK;x.beginPath();x.arc(.47,-.22,.03,0,TAU);x.fill();x.beginPath();x.arc(.575,-.1,.015,0,TAU);x.fill();
 sh(x,h.d,x=>{x.moveTo(-.33,-.12);x.lineTo(.16,-.13);x.lineTo(.2,.22);for(let i=0;i<4;i++)x.quadraticCurveTo(.2-(i+.5)*.14,.31,.2-(i+1)*.14,.22);x.closePath()},.035);sh(x,h.l,el(-.07,.08,.08),.025)}
function barrel(x){sh(x,'#a4602f',x=>{x.moveTo(-.24,-.22);x.quadraticCurveTo(-.36,.05,-.24,.34);x.quadraticCurveTo(0,.42,.24,.34);x.quadraticCurveTo(.36,.05,.24,-.22);x.closePath()});
 x.fillStyle='#7c431b';x.beginPath();x.moveTo(.1,-.2);x.lineTo(.23,-.2);x.quadraticCurveTo(.34,.05,.23,.33);x.lineTo(.1,.36);x.closePath();x.fill();
 for(const y of[-.1,.22])sh(x,'#5b6178',x=>{x.moveTo(-.295,y);x.quadraticCurveTo(0,y+.08,.295,y);x.lineTo(.3,y+.07);x.quadraticCurveTo(0,y+.15,-.3,y+.07);x.closePath()},.028);
 sh(x,'#c9874d',el(0,-.22,.24,.075));sh(x,0,x=>{x.moveTo(0,-.22);x.quadraticCurveTo(.02,-.38,.13,-.4)},.045,'#efe0b8');
 // полум'я-знак
 sh(x,'#ffcc33',x=>{x.moveTo(0,-.05);x.quadraticCurveTo(.13,.06,.08,.15);x.quadraticCurveTo(0,.22,-.08,.15);x.quadraticCurveTo(-.12,.07,-.04,.04);x.closePath()},.03)}

// блазень: без зброї, з бубонцями
function jester(x,o={}){const A='#ff3f86',A2='#c71f5e',B='#fff3dc',T='#19b5a5';
 boots(x,A2);for(const s of[-1,1])sh(x,'#ffd23e',el(s*.2,.31,.035),.025);
 sh(x,B,x=>{x.moveTo(-.14,-.02);x.lineTo(.14,-.02);x.quadraticCurveTo(.26,.1,.24,.29);x.quadraticCurveTo(0,.36,-.24,.29);x.quadraticCurveTo(-.26,.1,-.14,-.02);x.closePath()});
 x.save();x.beginPath();x.moveTo(-.14,-.02);x.lineTo(.14,-.02);x.quadraticCurveTo(.26,.1,.24,.29);x.quadraticCurveTo(0,.36,-.24,.29);x.quadraticCurveTo(-.26,.1,-.14,-.02);x.closePath();x.clip();
 x.fillStyle=T;for(let i=-2;i<3;i++)for(let j=0;j<4;j++)if((i+j)&1){x.beginPath();poly(i*.11,j*.1-.08,i*.11+.11,j*.1+.02,i*.11,j*.1+.12,i*.11-.11,j*.1+.02)(x);x.fill()}x.restore();
 for(const[s,q]of[[-1,A],[0,'#ffd23e'],[1,T]])sh(x,q,poly(s*.13-.09,-.03,s*.13+.09,-.03,s*.16,.1),.03);
 x.save();x.translate(0,HY);
 sh(x,SKIN[3],el(0,.03,.27,.255));x.fillStyle='rgba(255,90,110,.45)';for(const s of[-1,1]){x.beginPath();x.ellipse(s*.17,.12,.055,.035,0,0,TAU);x.fill()}
 // ковпак із трьома рогами
 const w=o.w||0;
 sh(x,T,x=>{x.moveTo(.02,-.13);x.quadraticCurveTo(.16,-.46,.43,-.3+w);x.quadraticCurveTo(.3,-.24,.285,-.03);x.closePath()});
 sh(x,A,x=>{x.moveTo(-.02,-.13);x.quadraticCurveTo(-.16,-.46,-.43,-.3-w);x.quadraticCurveTo(-.3,-.24,-.285,-.03);x.closePath()});
 sh(x,'#ffd23e',x=>{x.moveTo(-.17,-.14);x.quadraticCurveTo(-.14,-.42,.03+w,-.56);x.quadraticCurveTo(.15,-.42,.17,-.14);x.closePath()});
 sh(x,A2,x=>{x.moveTo(-.29,-.02);x.quadraticCurveTo(0,-.2,.29,-.02);x.lineTo(.285,-.09);x.quadraticCurveTo(0,-.29,-.285,-.09);x.closePath()},.035);
 for(const[a,b]of[[.43,-.27+w],[-.43,-.27-w],[.03+w,-.57]])sh(x,'#ffe27a',el(a,b,.052),.03);
 x.restore()}

// зв'язаний друг: кольори блазня, мотузка й кляп
function friend(x){sh(x,'#ff3f86',x=>{x.moveTo(-.15,-.02);x.lineTo(.15,-.02);x.quadraticCurveTo(.27,.1,.25,.3);x.quadraticCurveTo(0,.37,-.25,.3);x.quadraticCurveTo(-.27,.1,-.15,-.02);x.closePath()});
 for(const y of[.06,.15,.24])sh(x,0,x=>{x.moveTo(-.24,y);x.quadraticCurveTo(0,y+.06,.24,y)},.06,INK),sh(x,0,x=>{x.moveTo(-.24,y);x.quadraticCurveTo(0,y+.06,.24,y)},.03,'#e9cf98');
 x.save();x.translate(0,HY);sh(x,'#d9822b',el(0,-.1,.29,.23));sh(x,SKIN[3],el(0,.03,.26,.24));sh(x,'#d9822b',x=>{x.moveTo(-.26,-.02);x.quadraticCurveTo(-.1,-.1,-.05,-.21);x.quadraticCurveTo(.08,-.06,.26,-.02);x.quadraticCurveTo(.24,-.27,0,-.27);x.quadraticCurveTo(-.24,-.27,-.26,-.02);x.closePath()},.03);
 sh(x,'#fff',x=>rr(x,-.13,.1,.26,.09,.03),.03);x.restore()}
function nightcap(x){x.save();x.translate(0,HY);sh(x,'#f7f3ff',x=>{x.moveTo(-.3,-.1);x.quadraticCurveTo(-.2,-.5,.12,-.5);x.quadraticCurveTo(.44,-.44,.42,-.12);x.quadraticCurveTo(.32,-.28,.26,-.1);x.closePath()});for(const a of[-.12,.06,.24]){x.strokeStyle='#8fa4ff';x.lineWidth=.04;x.beginPath();x.moveTo(a,-.42+Math.abs(a-.06)*.3);x.lineTo(a-.03,-.14);x.stroke()}sh(x,'#fff',x=>rr(x,-.33,-.17,.63,.11,.05),.035);sh(x,'#ffe27a',el(.42,-.1,.06),.03);x.restore()}
// повалений лицар: сидить, шолом злетів, волосся сторч
function sitter(x,k,c,v){const h=H(c);
 if(k==='B')return;
 for(const s of[-1,1]){x.save();x.translate(s*.17,.3);x.rotate(s*.5);sh(x,'#4a3550',el(s*.06,0,.12,.07));x.restore()}
 const rob=k==='M'?'#8a6242':h.c;
 sh(x,rob,x=>{x.moveTo(-.15,.0);x.lineTo(.15,.0);x.quadraticCurveTo(.27,.14,.24,.3);x.quadraticCurveTo(0,.38,-.24,.3);x.quadraticCurveTo(-.27,.14,-.15,.0);x.closePath()});
 if(c>=0){sh(x,'#fff7e6',el(0,.17,.09),0);x.save();x.translate(0,.175);emblem(x,c,.065,h.d);x.restore()}
 x.save();x.translate(0,-.14);x.rotate(.1);const s=SKIN[v%4],r=HAIR[(v*3+1)%4];
 const hv=v%4;
 if(hv===0)sh(x,r,x=>{for(let i=0;i<=10;i++){const a=Math.PI*(1.08-.0+i*.084),q=i%2?.29:.42;x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q+.03)}x.closePath()});
 if(hv===1){sh(x,r,el(-.2,-.12,.12));sh(x,r,el(.2,-.12,.12));sh(x,r,el(0,-.2,.16))}
 if(hv===2)sh(x,r,x=>{x.moveTo(-.28,.02);x.quadraticCurveTo(-.3,-.34,.02,-.3);x.quadraticCurveTo(.02,-.42,.12,-.42);x.quadraticCurveTo(.08,-.34,.12,-.29);x.quadraticCurveTo(.3,-.24,.28,.02);x.closePath()});
 sh(x,s,el(0,.02,.255,.24));
 if(hv===3){sh(x,0,x=>{x.moveTo(-.02,-.21);x.quadraticCurveTo(-.06,-.34,.04,-.36);x.moveTo(.02,-.21);x.quadraticCurveTo(.06,-.3,.13,-.28)},.035)}
 if(hv===1)sh(x,r,x=>{x.moveTo(-.13,.11);x.quadraticCurveTo(0,.04,.13,.11);x.quadraticCurveTo(.1,.16,0,.12);x.quadraticCurveTo(-.1,.16,-.13,.11);x.closePath()},.02);
 // очі-хрестики й рот
 x.strokeStyle=INK;x.lineWidth=.026;x.lineCap='round';for(const q of[-.105,.105]){x.fillStyle='#fff';x.beginPath();x.arc(q,.0,.075,0,TAU);x.fill();x.stroke();x.beginPath();for(let i=0;i<=20;i++){const a=i*.62*Math.sign(q),r=.006+i*.0027;x[i?'lineTo':'moveTo'](q+Math.cos(a)*r,Math.sin(a)*r)}x.stroke()}
 if(hv!==1){x.fillStyle='#7b2b3a';x.beginPath();x.ellipse(0,.135,.05,.035,0,0,TAU);x.fill()}
 x.fillStyle='rgba(255,90,90,.4)';for(const q of[-.17,.17]){x.beginPath();x.ellipse(q,.09,.045,.03,0,0,TAU);x.fill()}
 x.restore()}
function helmOff(x,k,c){if(k==='M'||k==='B')return;if(k==='K'){sh(x,'#ffc933',poly(-.29,.13,-.34,-.2,-.16,-.05,0,-.26,.16,-.05,.34,-.2,.29,.13));return}crestBack(x,c);helmet(x,c)}
function shield(x,c){const h=H(c);sh(x,'#f4ecd8',x=>{x.moveTo(-.21,-.2);x.quadraticCurveTo(0,-.27,.21,-.2);x.lineTo(.21,.04);x.quadraticCurveTo(.17,.22,0,.3);x.quadraticCurveTo(-.17,.22,-.21,.04);x.closePath()},.05);
 sh(x,h.c,x=>{x.moveTo(-.145,-.14);x.quadraticCurveTo(0,-.19,.145,-.14);x.lineTo(.145,.03);x.quadraticCurveTo(.12,.15,0,.21);x.quadraticCurveTo(-.12,.15,-.145,.03);x.closePath()},.025);
 x.save();x.translate(0,.0);emblem(x,c,.095,'#fff');x.restore()}
// стіна скрізь однакова обрисом, міняється лише погода на ній: 0 мох, 1 мокра в дощ, 2 тепла з сіном на Ярмарку
const WC=[['#8d91a6',['#b9bccb','#a3a7ba','#cfd2dd'],'#dfe2ea'],['#5d6c8c',['#8c9dbd','#798bad','#a3b3cf'],'#c4d4ea'],['#9a6f45',['#d9b07c','#c99d69','#e8c696'],'#f3dcae']];
function wall(x,v){const w=v%3,[bg,G,cap]=WC[w];sh(x,bg,x=>rr(x,-.46,-.3,.92,.72,.08));let i=0;for(const[a,b,q]of[[-.43,-.27,.42],[.01,-.27,.42],[-.43,-.05,.24],[-.17,-.05,.36],[.21,-.05,.22],[-.43,.17,.42],[.01,.17,.42]]){sh(x,G[(i++*7+v)%3],x=>rr(x,a,b,q-.02,.2,.04),.022)}
 sh(x,cap,x=>rr(x,-.48,-.44,.96,.18,.06));
 if(w===0){x.fillStyle='#6fae4c';for(const[a,r]of[[-.3,.07],[-.2,.05],[.3,.06]]){x.beginPath();x.ellipse(a,-.3,r,r*.7,0,0,TAU);x.fill()}}
 else if(w===1){x.lineCap='round';x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=.035;x.beginPath();x.moveTo(-.38,-.38);x.lineTo(-.12,-.38);x.moveTo(-.02,-.38);x.lineTo(.03,-.38);x.stroke();x.fillStyle='#8fd0ff';for(const[a,b]of[[-.27,-.2],[.12,-.17],[.33,.02]]){x.beginPath();x.moveTo(a,b-.07);x.quadraticCurveTo(a+.06,b+.03,a,b+.05);x.quadraticCurveTo(a-.06,b+.03,a,b-.07);x.fill()}}
 else{x.lineCap='round';for(const[q,l]of[[INK,.075],['#f2c23f',.04]]){x.strokeStyle=q;x.lineWidth=l;x.beginPath();for(const[a,b,c,e]of[[-.36,-.36,-.42,-.2],[-.3,-.38,-.29,-.17],[-.24,-.36,-.17,-.21],[.24,-.36,.19,-.21],[.31,-.38,.33,-.18]]){x.moveTo(a,b);x.lineTo(c,e)}x.stroke()}}}
// арбалет: лежить поперек, товстий болт
function xbow(x,a,p,c){const h=H(c);x.save();x.rotate(a);x.lineCap='round';const st=(q,w,...l)=>{x.strokeStyle=q;x.lineWidth=w;x.beginPath();x.moveTo(l[0],l[1]);for(let i=2;i<l.length;i+=2)x.lineTo(l[i],l[i+1]);x.stroke()};const b=.36-p*.05;
 for(const[q,w]of[[INK,.14],['#7a4a26',.085]])st(q,w,.02,0,.42,0);for(const[q,w]of[[INK,.12],[h.l,.065]]){x.strokeStyle=q;x.lineWidth=w;x.beginPath();x.moveTo(b-.06,-.26);x.quadraticCurveTo(b+.14,0,b-.06,.26);x.stroke()}
 st('#fffbe8',.025,b-.06,-.26,.24-p*.14,0,b-.06,.26);for(const[q,w]of[[INK,.09],['#eef2fb',.05]])st(q,w,.26-p*.14,0,.62-p*.06,0);sh(x,'#eef2fb',poly(.74-p*.06,0,.6-p*.06,-.08,.6-p*.06,.08),.03);sh(x,h.l,el(.1,0,.06),.03);x.restore()}
// лук: малюємо щокадру, бо тятива натягується. a кут, p натяг 0..1
function bow(x,a,p,c,arrow=true){const h=H(c);x.save();x.rotate(a);x.lineCap='round';x.lineJoin='round';const bx=.3,pull=.02+p*.17,tip=.24-p*.035,tx=bx-.09-p*.03;
 x.strokeStyle='#fffbe8';x.lineWidth=.022;x.beginPath();x.moveTo(tx,-tip);x.lineTo(bx-.09-pull,0);x.lineTo(tx,tip);x.stroke();
 const arc=()=>{x.beginPath();x.moveTo(tx,-tip);x.quadraticCurveTo(bx+.1,-.1,bx+.05,0);x.quadraticCurveTo(bx+.1,.1,tx,tip);x.stroke()};
 x.strokeStyle=INK;x.lineWidth=.1;arc();x.strokeStyle='#c98242';x.lineWidth=.05;arc();
 if(arrow){const s=bx-.09-pull;x.strokeStyle=INK;x.lineWidth=.065;x.beginPath();x.moveTo(s,0);x.lineTo(s+.42,0);x.stroke();x.strokeStyle='#ffe9b0';x.lineWidth=.03;x.beginPath();x.moveTo(s,0);x.lineTo(s+.42,0);x.stroke();
  x.fillStyle='#eef2fb';x.strokeStyle=INK;x.lineWidth=.028;x.beginPath();x.moveTo(s+.52,0);x.lineTo(s+.4,-.06);x.lineTo(s+.4,.06);x.closePath();x.fill();x.stroke()}
 x.fillStyle=h.l;x.strokeStyle=INK;x.lineWidth=.03;x.beginPath();x.arc(bx+.03,0,.06,0,TAU);x.fill();x.stroke();x.beginPath();x.arc(bx-.09-pull,0,.055,0,TAU);x.fill();x.stroke();x.restore()}
function arrowShape(x,c,l=.62){const h=H(c);x.lineCap='round';x.strokeStyle=INK;x.lineWidth=.1;x.beginPath();x.moveTo(-l,0);x.lineTo(0,0);x.stroke();x.strokeStyle='#ffe9b0';x.lineWidth=.045;x.beginPath();x.moveTo(-l,0);x.lineTo(0,0);x.stroke();
 for(const s of[-1,1])sh(x,h.c,poly(-l+.02,0,-l-.1,s*.1,-l+.1,s*.1,-l+.18,0),.025);sh(x,'#fff',poly(.12,0,-.05,-.085,-.05,.085),.035)}

// --- кеш картинок: один раз на розмір екрана
let cache={},px=60,made=0;
function make(w,h){if(G.makeCanvas)return G.makeCanvas(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function sprite(key,size,fn){const k=key;let s=cache[k];if(!s){if(++made>260){cache={};made=0}const w=Math.max(4,Math.ceil(size*px));s=make(w,w);const x=s.getContext('2d');x.translate(w/2,w/2);x.scale(px,px);x.lineJoin='round';fn(x);s.sz=w/px;cache[k]=s}return s}
const Art={INK,HOUSES,H,SKIN,rr,sh,el,poly,emblem,HY,make,
 setPx(p){p=Math.round(p);if(p!==px||!Art.ready){px=p;cache={};made=0;Art.ready=true}},
 blit(x,s,a=0,b=0){x.drawImage(s,a-s.sz/2,b-s.sz/2,s.sz,s.sz)},
 unit:(k,c)=>sprite('u'+k+c,2.1,x=>base(x,k,c)),
 sit:(k,c,v)=>sprite('s'+k+c+v,1.7,x=>sitter(x,k,c,v)),
 helm:(k,c)=>sprite('h'+k+c,1.6,x=>helmOff(x,k,c)),
 shield:c=>sprite('sh'+c,1,x=>shield(x,c)),
 wall:v=>sprite('w'+v,1.2,x=>wall(x,v)),
 buddy:(id,c,m,arms)=>sprite('b'+id%60+'_'+c+m+arms,2.1,x=>G.Oblychchya.person(x,c,id,{mood:m,arms})),
 face1:(id,c,m)=>sprite('f'+id%60+'_'+m,1.2,x=>G.Oblychchya.head(x,c,id,{mood:m})),
 sprite,
 cap:()=>sprite('cap',2.1,nightcap),
 pony:c=>sprite('pony'+c,2,x=>pony(x,H(c))),
 crown:()=>sprite('crown',1,x=>{sh(x,'#ffc933',poly(-.3,.2,-.36,-.2,-.16,-.02,0,-.28,.16,-.02,.36,-.2,.3,.2));sh(x,'#ff5b7f',el(0,.08,.06),.03)}),
 xbow,
 arrow:c=>sprite('a'+c,2,x=>arrowShape(x,c)),
 hero:w=>sprite('hero'+w,2.1,x=>jester(x,{w:w*.03})),
 shadow:()=>sprite('shadow',1.2,x=>{x.fillStyle='rgba(20,14,40,.28)';x.beginPath();x.ellipse(0,0,.33,.12,0,0,TAU);x.fill()}),
 bolt:c=>sprite('bolt'+c,2,x=>{x.scale(1.25,1.5);arrowShape(x,c)}),
 crest:c=>sprite('c'+c,.9,x=>{sh(x,H(c).c,el(0,0,.36),.05);emblem(x,c,.22,'#fff')}),
 bow,
 // живі очі в прорізі: погляд (lx,ly) -1..1, настрій
 eyes(x,k,lx,ly,mood,blink){const y=HY,sx=k==='M'||k==='K'?.095:.105,yy=y+(k==='M'?.045:k==='K'?-.01:.018),r=k==='M'||k==='K'?.058:.066;
  let ry=blink?.012:mood==='wide'?r*1.28:mood==='angry'?r*.82:r;const rx=mood==='wide'?r*1.12:r;
  for(const s of[-1,1]){const cx=s*sx;x.fillStyle='#fff';x.beginPath();x.ellipse(cx,yy,rx,ry,0,0,TAU);x.fill();
   if(!blink){x.fillStyle=INK;x.beginPath();x.arc(cx+lx*.026,yy+ly*.022,mood==='wide'?.024:.034,0,TAU);x.fill()}
   if(mood==='angry'){x.strokeStyle=k==='M'||k==='K'?INK:'#ff6a4d';x.lineWidth=.04;x.lineCap='round';x.beginPath();x.moveTo(cx+s*.075,yy-.095);x.lineTo(cx-s*.055,yy-.045);x.stroke()}
   if(mood==='sorry'){x.strokeStyle='#cfd8ff';x.lineWidth=.03;x.lineCap='round';x.beginPath();x.moveTo(cx+s*.07,yy-.05);x.lineTo(cx-s*.04,yy-.09);x.stroke()}}},
 face(x,lx,ly,mood,blink){const y=HY+.045;x.lineCap='round';for(const s of[-1,1]){const cx=s*.1;if(blink||mood==='joy'){x.strokeStyle=INK;x.lineWidth=.035;x.beginPath();x.arc(cx,y+.02,.045,Math.PI,0,mood!=='joy'&&blink);x.stroke()}else{x.fillStyle=INK;x.beginPath();x.ellipse(cx+lx*.02,y+ly*.02,.04,mood==='wide'?.065:.052,0,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx+lx*.02+.013,y+ly*.02-.02,.015,0,TAU);x.fill()}}
  if(mood==='wide'){x.fillStyle='#7b2b3a';x.beginPath();x.ellipse(0,y+.125,.035,.045,0,0,TAU);x.fill()}
  else if(mood==='sad'){x.strokeStyle=INK;x.lineWidth=.032;x.beginPath();x.arc(0,y+.17,.06,Math.PI*1.15,-Math.PI*.15);x.stroke()}
  else if(mood==='joy'){x.fillStyle='#7b2b3a';x.strokeStyle=INK;x.lineWidth=.025;x.beginPath();x.moveTo(-.085,y+.085);x.quadraticCurveTo(0,y+.21,.085,y+.085);x.closePath();x.fill();x.stroke()}
  else{x.strokeStyle=INK;x.lineWidth=.032;x.beginPath();x.moveTo(-.07,y+.09);x.quadraticCurveTo(.03,y+.16,.09,y+.075);x.stroke()}}
};
G.Art=Art})(globalThis.PID=globalThis.PID||{});

// Обличчя тих, хто перейшов: 60 різних людей у стилі gra/js/art.js. Розмір 1 = клітинка, (0,0) центр клітинки, ступні y=+.36.
// Oblychchya.person(x,c,id,{mood,lx,ly,arms,helm,step}) повний зріст;  .head(x,c,id,{mood,lx,ly}) лише голова, центр (0,0)
// mood: ok | wide | shut | joy | shy | sad.  arms: 0 вниз, 1 вгору, 2 розведені.  helm:1 шолом під пахвою
(function(g){'use strict';
const INK='#2b1d3a',TAU=Math.PI*2,A=()=>g.PID.Art;
const SK=['#ffd9b5','#f2bd8e','#d9a072','#ffe6cf','#a96f49','#c98a5e'],HC=['#4a2f22','#d9822b','#41365a','#efc765','#9a96ab','#7d3f22','#b8482f'];
const NAMES=['Гнат','Мотря','Лука','Одарка','Сава','Явдоха','Остап','Килина','Панас','Уляна','Юхим','Мелашка','Захар','Настя','Тиміш','Горпина','Омелько','Христя','Кузьма','Параска','Свирид','Орися','Левко','Пріська','Андрій','Ганна','Микола','Соломія','Грицько','Марта','Ярема','Зінька','Данило','Катря','Федір','Стеха','Лаврін','Докія','Матвій','Оленка','Хома','Василина','Гордій','Тетяна','Корній','Ївга','Роман','Маруся','Семен','Текля','Устим','Варка','Антін','Фрося','Кирило','Галя','Назар','Леся','Борис','Зоя'];
// 60 людей, підібраних так, щоб сусіди за номером відрізнялись щонайменше зачіскою, прикметою й кольором.
// шість цифр: шкіра, колір волосся, зачіска, прикмета (8 нема), брови, ширина голови
const T='545115 332806 428024 014505 160714 201324 557206 349624 123411 436523 062115 118805 305026 254722 530302 441204 267616 009702 213220 552523 238410 326803 144004 519326 420311 061820 055615 308522 437701 102223 553112 116626 324323 369200 040421 221606 165505 548725 517026 406305 212406 234823 350011 039524 263716 128204 415125 542821 007111 056224 164604 351725 423001 159800 368316 246500 505411 432625 010716 514221'.split(' ');
const spec=id=>{const q=g.PID.Liudy.code(id)||T[id%60];return{skin:+q[0],hc:+q[1],hair:+q[2],ft:+q[3],brow:+q[4],w:1+(+q[5]-3)*.018,name:NAMES[id%60]}};
const both=f=>{f(-1);f(1)};
function hairBack(x,s,c){const{sh,el,rr}=A();
 if(s===1)both(q=>{sh(x,c,x=>{x.moveTo(q*.2,-.02);x.quadraticCurveTo(q*.42,.12,q*.31,.4);x.quadraticCurveTo(q*.2,.34,q*.17,.12);x.closePath()});sh(x,'#ff5c7a',el(q*.3,.3,.045,.03),.025)});
 if(s===4)sh(x,c,x=>{x.moveTo(-.29,-.08);x.quadraticCurveTo(-.4,.2,-.27,.33);x.lineTo(.27,.33);x.quadraticCurveTo(.4,.2,.29,-.08);x.closePath()});
 if(s===6)sh(x,c,el(0,-.33,.13,.12));if(s===8)for(let i=0;i<9;i++){const a=Math.PI*(1-.06+i*.14);sh(x,c,el(Math.cos(a)*.27,Math.sin(a)*.27-.02,.1))}
 if(s===9)both(q=>sh(x,c,el(q*.27,-.17,.115)))}
function hairFront(x,s,c){const{sh,el}=A();
 const cap=(d,ex)=>sh(x,c,x=>{x.moveTo(-.272,-.0);x.bezierCurveTo(-.31,-.37,.31,-.37,.272,-.0);ex(x);x.closePath()},.04);
 if(s===0)sh(x,c,x=>{x.moveTo(-.285,.03);x.quadraticCurveTo(-.33,-.1,-.27,-.2);[[-.27,-.33,-.17,-.275],[-.13,-.42,-.03,-.31],[.06,-.425,.1,-.29],[.24,-.36,.21,-.22],[.35,-.22,.285,.03]].forEach(([a,b,d,e],i)=>{x.quadraticCurveTo(a-.05,b+.05,a,b);x.quadraticCurveTo(a+.01,b+.07,d,e)});for(const[a,b]of[[.225,-.085],[.17,-.04],[.1,-.125],[.03,-.05],[-.05,-.13],[-.12,-.045],[-.205,-.1]])x.lineTo(a,b);x.closePath()},.04);
 if(s===1)cap(0,x=>{x.quadraticCurveTo(.2,-.17,0,-.2);x.quadraticCurveTo(-.2,-.17,-.272,0)});
 if(s===2)cap(0,x=>{x.quadraticCurveTo(.22,-.12,.12,-.15);x.quadraticCurveTo(-.08,-.02,-.2,-.09);x.quadraticCurveTo(-.24,-.06,-.272,0)});
 if(s===3)sh(x,0,x=>{x.moveTo(-.03,-.24);x.quadraticCurveTo(-.08,-.38,.05,-.39);x.moveTo(.03,-.24);x.quadraticCurveTo(.07,-.33,.15,-.31)},.04,c);
 if(s===4)cap(0,x=>{x.lineTo(.26,-.08);x.quadraticCurveTo(0,-.13,-.26,-.08)});
 if(s===5)sh(x,c,x=>{x.moveTo(-.1,-.2);x.quadraticCurveTo(-.17,-.46,.02,-.43);x.quadraticCurveTo(.2,-.44,.11,-.2);x.quadraticCurveTo(0,-.15,-.1,-.2);x.closePath()},.04);
 if(s===6)cap(0,x=>{x.quadraticCurveTo(.13,-.16,0,-.2);x.quadraticCurveTo(-.13,-.16,-.272,0)});
 if(s===7)both(q=>sh(x,c,x=>{x.moveTo(q*.285,.07);x.quadraticCurveTo(q*.34,-.1,q*.2,-.17);x.quadraticCurveTo(q*.21,-.02,q*.235,.08);x.closePath()},.035));
 if(s===8)for(let i=0;i<5;i++)sh(x,c,el(-.18+i*.09,-.185-Math.sin(i/4*Math.PI)*.03,.075),.03);
 if(s===9)cap(0,x=>{x.quadraticCurveTo(.16,-.04,.09,-.12);x.quadraticCurveTo(.02,-.04,-.04,-.12);x.quadraticCurveTo(-.12,-.04,-.272,0)})}
function head(x,c,id,o){o=o||{};const{sh,el,H}=A(),p=spec(id),h=HC[p.hc],s=SK[p.skin],m=o.mood||'ok',lx=o.lx||0,ly=o.ly||0;x.save();x.scale(p.w,1/p.w);x.lineCap=x.lineJoin='round';
 (p.hair>9?g.PID.Chast:{hairBack}).hairBack(x,p.hair,h);both(q=>sh(x,s,el(q*.262,.05,.055,.065),.04));sh(x,s,el(0,.02,.268,.252));
 x.fillStyle='rgba(255,84,100,'+(m==='shy'?.62:.36)+')';both(q=>{x.beginPath();x.ellipse(q*.172,.105,.052,.034,0,0,TAU);x.fill()});
 if(p.ft===2){x.fillStyle='rgba(150,70,40,.75)';for(const[a,b]of[[-.2,.05],[-.155,.075],[-.125,.045],[.2,.05],[.155,.075],[.125,.045]]){x.beginPath();x.arc(a,b,.0125,0,TAU);x.fill()}}
 if(p.ft===1)sh(x,h,x=>{x.moveTo(-.262,.05);x.quadraticCurveTo(-.24,.36,0,.38);x.quadraticCurveTo(.24,.36,.262,.05);x.quadraticCurveTo(.15,.115,0,.095);x.quadraticCurveTo(-.15,.115,-.262,.05);x.closePath()},.04);
 // очі
 both(q=>{const cx=q*.1,y=.012;x.strokeStyle=x.fillStyle=INK;
  if(m==='joy'){x.lineWidth=.036;x.beginPath();x.arc(cx,y+.022,.046,Math.PI,0);x.stroke()}else if(m==='shut'){x.lineWidth=.034;x.beginPath();x.arc(cx,y-.012,.046,0,Math.PI);x.stroke()}
  else{const w=m==='wide'?1.28:1;x.beginPath();x.ellipse(cx+lx*.02,y+ly*.02,.042*w,.056*w,0,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx+lx*.02-.013,y+ly*.02-.021,.0175*w,0,TAU);x.fill();x.beginPath();x.arc(cx+lx*.02+.014,y+ly*.02+.02,.008*w,0,TAU);x.fill()}
  const up=m==='wide'?-.03:m==='sad'?-.005:0;x.strokeStyle=h==='#efc765'?'#b58a2e':h==='#9a96ab'?'#6d6980':h;x.lineWidth=[.034,.052,.026][p.brow];x.beginPath();if(m==='sad'||m==='shy'){x.moveTo(q*.055,-.095+up);x.lineTo(q*.15,-.07+up)}else{x.moveTo(q*.05,-.078+up);x.quadraticCurveTo(q*.1,-.112+up,q*.155,-.075+up)}x.stroke()});
 // ніс
 sh(x,p.ft===6?'#ff8f7a':'rgba(190,90,70,.55)',el(0,.07,p.ft===6?.042:.022,p.ft===6?.036:.016),p.ft===6?.025:0);
 if(p.ft===3){both(q=>{sh(x,'rgba(255,255,255,.25)',el(q*.1,.014,.082,.08),.026)});sh(x,0,x=>{x.moveTo(-.02,.0);x.lineTo(.02,.0)},.026)}
 if(p.ft===7){sh(x,'#3b2a4d',el(.1,.012,.07,.066),.02);sh(x,0,x=>{x.moveTo(-.25,-.13);x.lineTo(.27,.02)},.026)}
 // рот
 const y=p.ft===1?.17:.145;x.strokeStyle=INK;
 if(m==='joy'){sh(x,'#7b2b3a',x=>{x.moveTo(-.09,y-.02);x.quadraticCurveTo(0,y,.09,y-.02);x.quadraticCurveTo(.07,y+.09,0,y+.09);x.quadraticCurveTo(-.07,y+.09,-.09,y-.02);x.closePath()},.028);if(p.ft===5){x.fillStyle='#fff';x.fillRect(-.022,y-.012,.044,.032)}else{x.fillStyle='#ff8d8d';x.beginPath();x.ellipse(0,y+.062,.042,.02,0,0,TAU);x.fill()}}
 else if(m==='wide')sh(x,'#7b2b3a',el(0,y+.02,.034,.044),.028);
 else if(m==='shut')sh(x,0,x=>{x.moveTo(-.03,y+.012);x.lineTo(.03,y+.012)},.03);
 else if(m==='sad')sh(x,0,x=>{x.moveTo(-.05,y+.03);x.quadraticCurveTo(0,y-.012,.05,y+.03)},.03);
 else if(m==='shy')sh(x,0,x=>{x.moveTo(-.045,y+.005);x.quadraticCurveTo(.01,y+.05,.05,y-.004)},.03);
 else{sh(x,0,x=>{x.moveTo(-.07,y-.005);x.quadraticCurveTo(0,y+.06,.07,y-.005)},.032);if(p.ft===5){x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=.016;x.beginPath();x.rect(-.02,y+.025,.04,.03);x.fill();x.stroke()}}
 if(p.ft===0||p.ft===4)both(q=>sh(x,h,x=>{const L=p.ft===4?.2:.125,d=p.ft===4?.1:.0;x.moveTo(0,y-.045);x.quadraticCurveTo(q*L*.6,y-.075,q*L,y-.02+d);x.quadraticCurveTo(q*L*.5,y+.0,0,y-.01);x.closePath()},.025));
 if(p.ft>8)g.PID.Chast.ft(x,p.ft,h,s,m);(p.hair>9?g.PID.Chast:{hairFront}).hairFront(x,p.hair,h);if(p.ft>8)g.PID.Chast.top(x,p.ft);x.restore()}
function person(x,c,id,o){o=o||{};const{sh,el,H,emblem}=A(),h=H(c),s=SK[spec(id).skin],st=o.step||0;x.save();x.lineCap=x.lineJoin='round';
 both(q=>sh(x,'#4a3550',el(q*.115,.335+q*st*.04,.1,.065)));
 const up=o.arms||0;const arm=q=>{const e=up===1?[q*.36,-.3]:up===2?[q*.44,.0]:o.helm&&q>0?[.2,.2]:[q*.27,.2];const f=x=>{x.moveTo(q*.17,.04);x.quadraticCurveTo(q*.3,up?.06:.08,e[0],e[1])};sh(x,0,f,.155);sh(x,0,f,.08,h.c);sh(x,s,el(e[0],e[1],.052),.032)};
 if(up)both(arm);
 sh(x,h.c,x=>{x.moveTo(-.15,-.02);x.lineTo(.15,-.02);x.quadraticCurveTo(.27,.1,.265,.29);x.quadraticCurveTo(0,.37,-.265,.29);x.quadraticCurveTo(-.27,.1,-.15,-.02);x.closePath()});
 x.fillStyle=h.d;x.beginPath();x.moveTo(.13,0);x.quadraticCurveTo(.25,.1,.245,.28);x.quadraticCurveTo(.2,.31,.12,.32);x.closePath();x.fill();
 sh(x,'#fff7e6',el(0,.16,.105),0);x.save();x.translate(0,.165);emblem(x,c,.075,h.d);x.restore();
 if(!up){if(o.helm){x.save();x.translate(.27,.17);x.scale(.62,.62);x.rotate(.15);A().blit(x,A().helm('',c));x.restore()}both(arm)}
 // хустка кольорів блазня: тепер свій
 if(o.own!==0){sh(x,'#ff3f86',x=>{x.moveTo(-.17,-.035);x.quadraticCurveTo(0,.07,.17,-.035);x.lineTo(.15,.03);x.quadraticCurveTo(0,.12,-.15,.03);x.closePath()},.032)}
 x.save();x.translate(0,-.2);x.rotate(o.tilt||0);head(x,c,id,o);x.restore();x.restore()}
const O={person,head,spec,NAMES};(g.PID=g.PID||{}).Oblychchya=O;
})(typeof globalThis!=='undefined'?globalThis:this);

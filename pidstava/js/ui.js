// Кнопки, значки й плашки. Усе малюється на полотні й щокадру каже, де його можна натиснути.
(function(G){
'use strict';
const{V,E,A,Art,clamp}=G,rr=Art.rr,INK=Art.INK,TAU=Math.PI*2;
let hits=[],press=null;const an={};
// кольори кнопок: верх, губа, напис. Вимкнена просто спокійніша, а не прозора
const OUT='#170d2b';
const KIND={gold:['#ffd23e','#c98a12',INK],dark:['#46367a',OUT,'#fff'],pink:['#ff4f93','#b81f5e','#fff'],ghost:['#33265a',OUT,'#fff']},
 DIS={gold:['#7c6c46','#4d4230','#fff1c9'],dark:['#332a50',OUT,'#9a91bd'],pink:['#7d3f60','#4d2439','#f0c3d6'],ghost:['#2f264b',OUT,'#8c83ad']};
const U={begin(){hits=[]},
 // область дотику; f викликається при відпусканні
 hit(id,x,y,w,h,f,o={}){const m=44-Math.min(w,h);if(m>0&&!o.exact){const mx=Math.max(0,44-w)/2,my=Math.max(0,44-h)/2;x-=mx;y-=my;w+=mx*2;h+=my*2}hits.push({id,x,y,w,h,f,...o})},
 find(px,py){for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(px>=h.x&&px<=h.x+h.w&&py>=h.y&&py<=h.y+h.h)return h}return null},
 hits:()=>hits,
 down(px,py){const h=U.find(px,py);press=h;if(h&&h.f){an[h.id]={d:1,t:0};if(!h.quiet){A.btn();A.vib(6)}if(h.hold)h.hold(true)}return h},
 move(px,py){if(!press)return;const i=px>=press.x-20&&px<=press.x+press.w+20&&py>=press.y-20&&py<=press.y+press.h+20;if(an[press.id])an[press.id].d=i?1:0;if(press.drag)press.drag(px,py)},
 up(px,py,cancel){const p=press;press=null;if(!p)return false;if(an[p.id])an[p.id].d=0;if(p.hold)p.hold(false);if(!cancel&&p.f&&px>=p.x-20&&px<=p.x+p.w+20&&py>=p.y-20&&py<=p.y+p.h+20){p.f();return true}return true},
 pressed:()=>press,
 k(id){const a=an[id];return a?a.v||0:0},
 step(dt){for(const i in an){const a=an[i];a.v=a.v||0;a.s=(a.s||0)+((a.d-a.v)*.0022-(a.s||0)*.024)*dt;a.v+=a.s*dt*.5;if(!a.d&&Math.abs(a.v)<.004&&Math.abs(a.s)<.0005)delete an[i]}},
 text(x,s,a,b,px,o={}){let f=px*(o.raw?1:V.u);x.font=G.font(f,o.w||700);x.textAlign=o.al||'center';x.textBaseline='middle';if(o.max){const m=x.measureText(s).width;if(m>o.max){f*=o.max/m;x.font=G.font(f,o.w||700)}}if(o.st){x.lineJoin='round';x.strokeStyle=o.st;x.lineWidth=f*(o.sw||.24);x.strokeText(s,a,b)}x.fillStyle=o.c||'#fff';x.fillText(s,a,b)},
 // перенос рядків; повертає висоту
 wrap(x,s,a,b,px,w,o={}){const f=px*V.u;x.font=G.font(f,o.w||600);const L=[];for(const part of s.split('\n')){let q='';for(const t of part.split(' ')){const n=q?q+' '+t:t;if(x.measureText(n).width>w&&q){L.push(q);q=t}else q=n}L.push(q)}const lh=f*1.32;if(!o.dry)L.forEach((l,i)=>U.text(x,l,a,b+(i+.5)*lh-(o.mid?L.length*lh/2:0),px,{...o,max:0}));return L.length*lh},
 panel(x,a,b,w,h,r=20,c='#2a1d47',e='#4b3a7a'){x.fillStyle='rgba(10,6,24,.4)';x.beginPath();rr(x,a,b+5,w,h,r);x.fill();x.fillStyle=e;x.beginPath();rr(x,a,b,w,h,r);x.fill();x.fillStyle=c;x.beginPath();rr(x,a+2.5,b+2.5,w-5,h-5,r-2);x.fill()},
 // опукла кнопка: один непрозорий силует, один контур, знизу темніша губа. kind: gold | dark | pink | ghost
 btn(x,id,cx,cy,w,h,o={}){const k=U.k(id),kd=o.kind||'dark',K=(o.dis?DIS:KIND)[kd],lip=o.flat?2:4*V.u,s=1-k*.05+(o.pulse&&!G.S.d.set.calm?Math.sin(G.ui.now*.006)*.025:0);
  x.save();x.translate(cx,cy);x.scale(s,s);const r=o.r===undefined?Math.min(h/2,18*V.u):o.r,a=-w/2,b=-h/2,dn=clamp(k,0,1)*lip*.9;x.translate(0,dn);
  x.fillStyle=OUT;x.beginPath();rr(x,a-2.5,b-2.5,w+5,h+5+lip-dn,r+2.5);x.fill();x.fillStyle=K[1];x.beginPath();rr(x,a,b,w,h+lip-dn,r);x.fill();x.fillStyle=K[0];x.beginPath();rr(x,a,b,w,h,r);x.fill();
  if(o.ring){x.strokeStyle='#fff';x.lineWidth=3.5;x.beginPath();rr(x,a+1,b+1,w-2,h-2,r);x.stroke()}const c=o.dis?K[2]:o.c||K[2];let fs=o.fs||17,two=null;if(o.label){const av=(w-(o.icon?h*.54+30:20))/V.u;x.font=G.font(fs*V.u,800);const m=x.measureText(o.label).width/V.u;if(m>av&&fs*av/m*V.u<12.5&&h>=36*V.u&&o.label.includes(' ')){const t=o.label.split(' ');let best=1e9;for(let i=1;i<t.length;i++){const q=[t.slice(0,i).join(' '),t.slice(i).join(' ')],k=Math.max(...q.map(z=>x.measureText(z).width))/V.u;if(k<best){best=k;two=q}}fs=Math.min(fs,14,fs*av/best)}}if(two){const ic=o.icon?h*.27:0,tw=Math.max(...two.map(z=>(x.font=G.font(fs*V.u,800),x.measureText(z).width))),l=-(tw+(ic?ic*2+7:0))/2;if(ic)U.icon(x,o.icon,l+ic,0,ic,c);two.forEach((z,i)=>U.text(x,z,l+(ic?ic*2+7:0)+tw/2,(i-.5)*fs*1.16*V.u+1,fs,{c,w:800}))}else if(o.icon&&o.label){const ic=h*.27;x.font=G.font(fs*V.u,800);const tw=Math.min(x.measureText(o.label).width,w-ic*2-30),tot=ic*2+9+tw;U.icon(x,o.icon,-tot/2+ic,0,ic,c);U.text(x,o.label,-tot/2+ic*2+9,1,fs,{al:'left',c,w:800,max:w-ic*2-30})}else if(o.icon)U.icon(x,o.icon,0,0,o.is||h*.26,c);else U.text(x,o.label,0,1,fs,{c,w:800,max:w-20});
  if(o.sub){}if(o.badge!==undefined){x.fillStyle='#ff4f93';x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.arc(w/2-4,-h/2+4,9*V.u,0,TAU);x.fill();x.stroke();if(o.badge==='▶')U.icon(x,'play',w/2-3.5,-h/2+4,4.5*V.u,'#fff');else U.text(x,o.badge,w/2-4,-h/2+4.5,11.5,{w:800})}
  x.restore();if(!o.dis||o.f2)U.hit(id,cx-w/2,cy-h/2,w,h+lip,o.dis?o.f2:o.f,{hold:o.hold})},
 icon(x,n,a,b,r,c='#fff'){x.save();x.translate(a,b);x.scale(r,r);x.strokeStyle=x.fillStyle=c;x.lineWidth=.32;x.lineCap=x.lineJoin='round';x.beginPath();
  if(n==='hlobus'){x.lineWidth=.2;x.arc(0,0,.78,0,TAU);x.stroke();x.lineWidth=.15;x.beginPath();x.ellipse(0,0,.36,.78,0,0,TAU);x.moveTo(-.76,0);x.lineTo(.76,0);x.stroke()}
  else if(n==='back'){x.arc(.12,.06,.68,-2.3,1.9);x.stroke();x.lineWidth=.14;x.beginPath();x.moveTo(-.8,-.7);x.lineTo(-.02,-.22);x.lineTo(-.82,.12);x.closePath();x.fill();x.stroke()}
  else if(n==='trail'){x.moveTo(-.75,.6);x.lineTo(-.05,-.55);x.lineTo(.8,.45);x.stroke();for(const[p,q]of[[-.75,.6],[-.05,-.55],[.8,.45]]){x.beginPath();x.arc(p,q,.27,0,TAU);x.fill()}}
  else if(n==='bulb'){x.arc(0,-.25,.62,2.5,Math.PI*2+.64);x.lineTo(.3,.4);x.lineTo(-.3,.4);x.closePath();x.stroke();x.beginPath();x.moveTo(-.25,.78);x.lineTo(.25,.78);x.stroke()}
  else if(n==='pause'){x.lineWidth=.42;x.moveTo(-.38,-.55);x.lineTo(-.38,.55);x.moveTo(.38,-.55);x.lineTo(.38,.55);x.stroke()}
  else if(n==='play'){x.moveTo(-.5,-.75);x.lineTo(.8,0);x.lineTo(-.5,.75);x.closePath();x.fill();x.stroke()}
  else if(n==='close'){x.moveTo(-.6,-.6);x.lineTo(.6,.6);x.moveTo(.6,-.6);x.lineTo(-.6,.6);x.stroke()}
  else if(n==='again'){x.arc(-.12,.06,.68,1.24,5.44);x.stroke();x.lineWidth=.14;x.beginPath();x.moveTo(.8,-.7);x.lineTo(.02,-.22);x.lineTo(.82,.12);x.closePath();x.fill();x.stroke()}
  else if(n==='map'){x.moveTo(-.85,-.55);x.lineTo(-.3,-.8);x.lineTo(.3,-.5);x.lineTo(.85,-.78);x.lineTo(.85,.55);x.lineTo(.3,.8);x.lineTo(-.3,.5);x.lineTo(-.85,.78);x.closePath();x.moveTo(-.3,-.75);x.lineTo(-.3,.5);x.moveTo(.3,-.5);x.lineTo(.3,.75);x.lineWidth=.22;x.stroke()}
  else if(n==='snd'){x.moveTo(-.85,-.3);x.lineTo(-.45,-.3);x.lineTo(0,-.7);x.lineTo(0,.7);x.lineTo(-.45,.3);x.lineTo(-.85,.3);x.closePath();x.fill();x.lineWidth=.2;x.beginPath();x.arc(.1,0,.42,-.8,.8);x.stroke();x.beginPath();x.arc(.1,0,.78,-.8,.8);x.stroke()}
  else if(n==='mus'){x.lineWidth=.22;x.moveTo(-.35,.55);x.lineTo(-.35,-.65);x.lineTo(.6,-.85);x.lineTo(.6,.35);x.stroke();x.beginPath();x.ellipse(-.58,.58,.28,.21,-.3,0,TAU);x.fill();x.beginPath();x.ellipse(.37,.38,.28,.21,-.3,0,TAU);x.fill()}
  else if(n==='vib'){x.lineWidth=.22;rr(x,-.4,-.8,.8,1.6,.18);x.moveTo(-.8,-.35);x.lineTo(-.8,.35);x.moveTo(.8,-.35);x.lineTo(.8,.35);x.stroke()}
  else if(n==='calm'){x.lineWidth=.24;for(const y of[-.45,.0,.45]){x.moveTo(-.8,y);x.quadraticCurveTo(-.4,y-.3,0,y);x.quadraticCurveTo(.4,y+.3,.8,y)}x.stroke()}
  else if(n==='lock'){x.lineWidth=.24;x.arc(0,-.2,.4,Math.PI,0);x.stroke();x.beginPath();rr(x,-.62,-.15,1.24,.95,.2);x.fill()}
  else if(n==='next'){x.lineWidth=.36;x.moveTo(-.7,0);x.lineTo(.6,0);x.moveTo(.1,-.55);x.lineTo(.68,0);x.lineTo(.1,.55);x.stroke()}
  else if(n==='whistle'){x.translate(.04,.12);x.scale(1.12,1.12);x.moveTo(-.95,-.42);x.lineTo(-.3,-.42);x.lineTo(-.14,-.12);x.lineTo(.02,-.42);x.lineTo(.3,-.42);x.arc(.3,.16,.58,-Math.PI/2,Math.PI*.98);x.lineTo(-.34,.02);x.lineTo(-.95,.02);x.closePath();x.moveTo(.5,.16);x.arc(.3,.16,.2,0,TAU,true);x.fill('evenodd');x.lineWidth=.17;x.beginPath();x.moveTo(-.14,-.62);x.lineTo(-.14,-.98);x.moveTo(-.5,-.62);x.lineTo(-.68,-.9);x.moveTo(.22,-.62);x.lineTo(.4,-.9);x.stroke()}
  else if(n==='trade'){x.lineWidth=.26;x.moveTo(-.8,-.35);x.lineTo(.55,-.35);x.moveTo(.8,.35);x.lineTo(-.55,.35);x.stroke();x.beginPath();x.moveTo(.95,-.35);x.lineTo(.4,-.75);x.lineTo(.4,.05);x.closePath();x.moveTo(-.95,.35);x.lineTo(-.4,-.05);x.lineTo(-.4,.75);x.closePath();x.fill()}
  else if(n==='ask'){x.lineWidth=.34;x.arc(0,-.32,.46,Math.PI*1.02,Math.PI*2.35);x.quadraticCurveTo(.02,.05,0,.32);x.stroke();x.beginPath();x.arc(0,.8,.2,0,TAU);x.fill()}
  else if(n==='check'){x.lineWidth=.36;x.moveTo(-.65,.05);x.lineTo(-.15,.55);x.lineTo(.75,-.5);x.stroke()}
  x.restore()},
 // рука з підказкою
 hand(x,a,b,s,k=0){const low=b+(k<0?.2*s:0)+1.14*s>V.h,flip=a+(low?1.16:.96)*s>V.w;x.save();x.translate(a,b+k*4);if(flip)x.scale(-1,1);x.rotate(low?-1.35:-.35);x.scale(s,s);x.lineJoin='round';const p=()=>{x.beginPath();x.moveTo(-.1,.0);x.quadraticCurveTo(0,-.12,.1,0);x.lineTo(.11,.42);x.quadraticCurveTo(.2,.34,.28,.43);x.quadraticCurveTo(.37,.36,.44,.47);x.quadraticCurveTo(.54,.43,.56,.56);x.quadraticCurveTo(.6,.95,.4,1.12);x.lineTo(.02,1.12);x.quadraticCurveTo(-.16,.9,-.3,.68);x.quadraticCurveTo(-.33,.55,-.2,.55);x.lineTo(-.1,.66);x.closePath()};p();x.strokeStyle=INK;x.lineWidth=.13;x.stroke();x.fillStyle='#fff';x.fill();x.strokeStyle='#c9bfe0';x.lineWidth=.035;x.beginPath();x.moveTo(.11,.45);x.lineTo(.11,.62);x.moveTo(.28,.47);x.lineTo(.28,.64);x.moveTo(.44,.51);x.lineTo(.44,.66);x.stroke();x.restore()}
};
G.U=U})(globalThis.PID=globalThis.PID||{});

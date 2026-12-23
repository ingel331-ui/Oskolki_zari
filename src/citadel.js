'use strict';
// The northern gate and the arena have separate encounter lists and collision.
const stormGate=points.find(o=>o.k==='altar'&&o.id===3&&o.hunt==null);
stormGate.label='Врата грозы';
const throne=shrines[3],ringRX=340,ringRY=244;
function outsideRing(x,y){return ((x-throne.x)/ringRX)**2+((y-throne.y)/ringRY)**2>1}
function arenaPoint(x,y,r=.82){
 let dx=x-throne.x,dy=y-throne.y,f=max(1,hypot(dx/ringRX,dy/ringRY)/r);
 return {x:throne.x+dx/f,y:throne.y+dy/f}
}
function setStage(inArena){
 stopTrial();P.arena=inArena;P.x=throne.x;P.y=throne.y+(inArena?139:0);
 P.walk=P.step=P.cd=P.swing=P.hurt=P.dash=0;P.heading=inArena?0:4;P.inv=1.2;
 mark=hover=null;trail=[];aimAt=null;nt=shake=blood=0;zone=area(P);zt=inArena?0:2.4;
 resetWolf();camera={x:P.x,y:P.y};transition('play')
}
function enterCitadel(){
 if(!P||P.arena||P.seals.length!==3||dist(P,stormGate)>64)return;
 setStage(true);resetPowers();bullets=[];fx=[];fields=[];drops=[];floaters=[];gemFX=[];recentGem=[];
 let e=enemyAt({...seeds[3],x:throne.x,y:throne.y-90});
 Object.assign(e,{locked:true,phase:1,stage:'rest',pattern:'',clock:1.55,volley:0,heading:PI*.5,flash:0,alt:0,airborne:false,rotor:0});
 mobs=[e];rest();tone(170,46,1.3,.065,'triangle')
}
function leaveCitadel(){
 if(!P?.arena)return;
 setStage(false);respawn();rest()
}
const attacks={fan:'Веерный залп',sweep:'Огненная очередь',leap:'Удар с высоты',rain:'Грозовой обстрел',spiral:'Вихрь молний',lances:'Небесные копья'};
function telegraph(e){
 let cycle=['fan','sweep','leap','spiral','rain','lances','fan','leap','sweep','spiral','lances','rain'];
 e.pattern=cycle[e.serial++%cycle.length];e.stage='warn';
 e.clock=e.span=e.pattern==='leap'?1.28:e.pattern==='rain'?.69:e.pattern==='lances'?1.02:e.pattern==='spiral'?1:.88-(e.phase-1)*.08;
 e.volley=0;e.burst=0;e.aim=angle(e,P);e.side=e.serial%2?1:-1;
 e.heading=e.aim;e.landing=arenaPoint(P.x,P.y,.85);
 e.arms=3+e.phase;
 if(e.pattern==='lances'){
  const dmg=foes.lord[2]*e.strength*1.04;
  e.origin={x:P.x,y:P.y};
  for(let i=0;i<2+e.phase;i++){
   const at=e.span+i*(.79-.04*e.phase);
   sealStrike(e,e.origin,'lane',29,at,dmg,{length:465,angle:e.aim+i*e.side*PI/(2+e.phase),show:i===0?e.span:.66})
  }
 }
 tone(255,450,.31,.032,'triangle')
}
function coolRoc(e){
 e.stage='rest';e.clock=(e.pattern==='leap'?1.45:1.02)-(e.phase-1)*.16;
 e.airborne=false;e.alt=0;e.heading=angle(e,P)
}
function rocBolt(e,a,speed,fraction){
 let o={x:e.x+cos(a)*24,y:e.y+sin(a)*24};
 shot(o,a,speed,bossImpact(e,foes.lord[2]*e.strength*fraction),true,e.phase===3?'#ff6960':'#ffae3c',3.25,'bolt');
 e.flash=.078
}
function updateRoc(e,dt){
 // Keep the hero outside the grounded cannon's blind spot. Dashing can cross it.
 if(!e.airborne&&P.step<=0&&dist(e,P)<33){
  let a=angle(e,P),p=arenaPoint(e.x+33*cos(a),e.y+33*sin(a),.998);
  P.x=p.x;P.y=p.y
 }
 for(let k of ['hurt','guardBreak','flash'])e[k]=max(0,e[k]-dt);
 let phase=bossPhase(e);
 if(phase>e.phase){e.phase=phase;startMarks(e);num(e,'Фаза '+phase,'#ffca76');blast(e,'#ff8d37',22);tone(130,46,.68,.09)}
 phaseMarks(e,dt,true);
 let hit=foes.lord[2]*e.strength;
 e.clock-=dt;e.rotor+=dt*(e.stage==='fire'?17:e.stage==='warn'?8:1.35);
 if(e.stage==='rest'){
  e.heading=angle(e,P);
  if(e.clock<=0)telegraph(e);
  return
 }
 if(e.stage==='warn'){
  if(e.pattern==='leap'){
   let n=clamp(1-e.clock/e.span,0,1);
   if(n>=.29&&!e.airborne){e.airborne=true;e.from={x:e.x,y:e.y};blast(e,'#66e7ff',14)}
   if(e.airborne){
    let p=clamp((n-.29)/.71,0,1),q=p*p*(3-2*p);
    e.x=mix(e.from.x,e.landing.x,q);e.y=mix(e.from.y,e.landing.y,q);e.alt=90*sin(p*PI)
   }
  }
  if(e.clock>0)return;
  if(e.pattern==='leap'){
   let size=71+4*phase;
   effect('wave',e.x,e.y,'#ff9856',.41,0,size);
   shake=5;blast(e,'#ffb145',24);tone(130,35,.41,.12,'triangle');
   if(wolfAlive()&&dist(e,wolf)<size)hurtWolf(bossImpact(e,hit*1.12));
   if(dist(e,P)<size)damage(bossImpact(e,hit*1.12));
   for(let i=0;i<8+2*phase;i++)rocBolt(e,e.aim+i*TAU/(8+2*phase),154,.69);
   coolRoc(e);return
  }
  e.stage='fire';e.burst=0
 }
 if(e.stage!=='fire')return;
 e.burst-=dt;if(e.burst>0)return;
 let k=e.volley++,speed=193+phase*20;
 if(e.pattern==='spiral'){
  const n=e.arms;
  e.heading=e.aim+e.side*k*.174;
  for(let i=0;i<n;i++)rocBolt(e,e.heading+i*TAU/n,154+phase*10,.66);
  if(k%3===0)tone(350,76,.12,.041,'triangle');
  e.burst=.17-.012*phase;
  if(k>=9+phase*2)coolRoc(e);
  return
 }
 if(e.pattern==='lances'){
  // One narrow burst per lane, rotating with the floor markings.
  e.heading=e.aim+k*e.side*PI/(e.arms-1);
  for(let i=-1;i<=1;i++)rocBolt(e,e.heading+i*.28,speed,.68);
  tone(230,41,.12,.042,'triangle');
  e.burst=.79-.04*(e.arms-3);
  if(k>=e.arms-2)coolRoc(e);
  return
 }
 if(e.pattern==='sweep'){
  let count=15+phase*4;
  // The last phase sweeps back over the sector instead of pausing.
  if(phase===3&&k>=count){
   const pass=k-count;
   e.heading=e.aim+e.side*(1.04-2.08*pass/16);
   rocBolt(e,e.heading,speed+33,.78);
   e.burst=.088;
   if(pass%2===0)tone(222,53,.08,.047,'triangle');
   if(pass===16)coolRoc(e);
   return
  }
  e.heading=e.aim+e.side*(-1.04+2.08*k/(count-1));
  rocBolt(e,e.heading,speed+33,.78);
  if(phase>=2&&k%4===0)rocBolt(e,e.heading-e.side*.37,speed,.68);
  e.burst=.104-phase*.009;
  if(k%2===0)tone(218,51,.09,.053,'triangle');
  if(k+1>=count&&phase<3)coolRoc(e)
 }else if(e.pattern==='fan'){
  let count=7+phase*2;
  if(k>0&&phase>=2){
   const d=angle(e,P)-e.aim;
   e.aim+=clamp(atan2(sin(d),cos(d)),-.32,.32);
   e.heading=e.aim
  }
  for(let i=0;i<count;i++)rocBolt(e,e.aim+(i-(count-1)/2+(k%2?.5:0))*.212,speed,.86);
  e.burst=.52-phase*.04;tone(174,42,.18,.08,'triangle');
  if(k>=1+phase)coolRoc(e)
 }else{
  let p=arenaPoint(P.x,P.y,.97);
  hazard(p.x,p.y,48,.98,bossImpact(e,hit*.96));
  if(phase>1){
   let a=e.aim+k*2.4,q=arenaPoint(p.x+114*cos(a),p.y+114*sin(a),.93);
   hazard(q.x,q.y,39,1.14,bossImpact(e,hit*.72))
  }
  tone(390,160,.32,.033);e.burst=.52-phase*.04;
  if(k>=3+phase)coolRoc(e)
 }
}

// The crown gate, set in the old northern sanctuary.
function gateImage(open){
 return painting('storm-gate.'+open,184,166,2,(a,r,p,l,o,g)=>{
  const metal=g(-6,-50,10,-45,'#4c3433','#b6793c','#ffe3a1','#75452d'),lit=open?'#89faff':'#f88448';
  for(let i=4;i>=0;i--){
   o('#0c0a18',0,i*2-4,75-i*3,15);o(g(-65,-2,66,-3,'#121725','#635060','#354558','#171828'),0,i*2-5,73-i*3,13)
  }
  p('#0d1221',-43,0,-43,-76,-27,-99,0,-121,27,-99,43,-76,43,0);
  for(let j=0;j<5;j++){
   let w=43-j*3,h=120-3.5*j;
   l(['#12121c','#97603d','#2e344a','#c89556','#141324'][j],4,-w,-3,-w,-h*.64,-w*.62,-h*.83,0,-h,w*.62,-h*.83,w,-h*.64,w,-3);
  }
  for(let d of [-1,1]){
   a.save();a.scale(d,1);
   for(let j=0;j<8;j++){
    let x=44,y=-j*11;
    p('#131420',x-6,y,x+16,y,x+14,y-11,x-6,y-12);
    p(g(x-6,y,x+14,y,'#1f2837','#6d7182','#293343','#151522'),x-5,y-1,x+14,y-1,x+13,y-11,x-5,y-11);
    l('#e3aa69',.9,x-4,y-1,x+6,y-2)
   }
   for(let y of [-85,-73,-19,-7])l('#af7748',4,36,y,62,y);
   p('#241a2c',35,-87,52,-126,62,-87);p(metal,40,-88,52,-123,53,-90);
   for(let i=0;i<4;i++){
    let x=52+i*5,y=-56-i*8;
    p('#14202d',x,y-7,86-i,-101+i*9,80-i,y+9,49,y+16);
    l('#d79954',1.7,x,y-8,85-i,-102+i*9,77-i,y+7)
   }
   l('#2c1f2c',6,49,-67,49,-26);l(lit,1.5,49,-64,49,-27);
   a.restore()
  }
  if(!open){
   for(let i=-3;i<=3;i++){
    let y=-91+abs(i)*7;
    l('#48465a',6,i*8,-2,i*8,y);l('#998576',1,i*8-2,-1,i*8-2,y)
   }
   for(let d of [-1,1]){l('#271920',6,-30,-40+20*d,30,-40-20*d);l('#b78855',2,-30,-41+20*d,30,-41-20*d)}
   p('#641a20',-12,-45,0,-61,12,-45,0,-29);l('#f0bc66',2,-12,-45,0,-61,12,-45,0,-29,-12,-45)
  }else{
   p(g(-30,-20,30,-20,'#83f3f2','#244374','#161334','#244374','#81ffed'),-30,0,-30,-67,0,-102,30,-67,30,0);
   l(lit,2,-30,-1,-30,-67,0,-102,30,-67,30,-1)
  }
  p('#331f30',-17,-108,0,-139,17,-108,0,-88);l('#efbb64',2,-17,-108,0,-139,17,-108,0,-88,-17,-108);
  p(lit,-8,-110,0,-129,8,-110,0,-98)
 })
}
function paintGate(x,y,lights){
 let open=P.seals.length===3,c=open?'#66ffff':'#ff8857';
 drawSprite(gateImage(open),x,y);
 for(let i=0;i<3;i++){
  let u=x+(i-1)*23,z=y-84+abs(i-1)*10;
  poly('#211523',u-7,z,u,z-10,u+7,z,u,z+10);
  poly(P.seals.includes(i)?'#ffe584':'#675051',u-4,z,u,z-7,u+4,z,u,z+7);
 }
 if(open){
  for(let j=0;j<34;j++){
   let t=(tick*.43+j*.618)%1,u=x+sin(6*j+t*6)*19,z=y-2-t*70;
   box('#b4fff8',u,z,1,1+(j%4))
  }
  for(let i=0;i<3;i++)ellipse(x,y-35,(16-4*i)*(1+.12*sin(tick*3)),29-i*6,null,'#82fff680',1.6);
  ellipse(x,y,32,6,'#76f3ff80')
 }
 lights.push([x,y-44,78,c,open?.44:.21],[x,y-111,33,c,.45]);
}
let floorArt;
function citadelStone(){
 // Segmented basalt with a carved compass, inlaid metal and radiating seams.
 let im=canvas(1840,1200),a=im.getContext('2d'),r=rng(8541);
 a.scale(2,2);a.translate(460,300);
 const disk=(rx,ry,col,stroke,w=1)=>{
  a.beginPath();a.ellipse(0,0,rx,ry,0,0,TAU);
  if(col){a.fillStyle=col;a.fill()}if(stroke){a.strokeStyle=stroke;a.lineWidth=w;a.stroke()}
 };
 let rr=ringRY*YS/ringRX;
 for(let h=62;h>=2;h-=2){
  a.save();a.translate(0,h);
  disk(369,369*rr,h===62?'#060915':h%16?'#15192b':'#60463f','#201c27');a.restore()
 }
 a.scale(1,rr);disk(371,371,'#182133','#cf9452',2);
 for(let k=0;k<8;k++){
  let rad=18+44*k,ct=8+8*k,shift=r(TAU);
  for(let j=0;j<ct;j++){
   let a0=shift+TAU*j/ct,a1=shift+TAU*(j+1)/ct;
   a.beginPath();a.arc(0,0,rad+43,a0,a1);a.arc(0,0,rad,a1,a0,true);a.closePath();
   a.fillStyle=['#293041','#32394a','#303745','#2d3547','#343843','#283446'][floor(r(6))];
   a.fill();a.lineWidth=1.55;a.strokeStyle='#141827';a.stroke();
   a.beginPath();a.arc(0,0,rad+1,a0,a1);a.lineWidth=.87;a.strokeStyle='#8f93a353';a.stroke()
  }
 }
 for(let j=0;j<23500;j++){
  let u=r(716)-358,z=r(716)-358;if(hypot(u,z)>357)continue;
  a.fillStyle=j%2?'#03081521':'#d4ecff0f';a.fillRect(u,z,r(5)+.4,r(2)+.45)
 }
 for(let u of [30,40,86,91,135,139,293,298,325,330,344,355,365]){
  disk(u,u,null,'#151423',4.8);disk(u,u,null,u===344?'#53d4df':'#a0794b',u===344?3:1.4)
 }
 function seal(x,y,w,h,c){
  a.beginPath();a.moveTo(x-w,y);a.lineTo(x,y-h);a.lineTo(x+w,y);a.lineTo(x,y+h);a.closePath();
  a.fillStyle=c;a.fill();a.strokeStyle='#cb965a';a.lineWidth=1.2;a.stroke()
 }
 for(let i=0;i<32;i++){
  a.rotate(TAU/32);seal(0,-311,7,12,i%4===0?'#96e6e6':'#1a2236');
  if(i%2)continue;
  seal(0,-87,14,i%4===0?86:45,'#172531');seal(0,-84,5,38,'#775537');
  a.beginPath();a.moveTo(0,-176);a.lineTo(0,-288);a.strokeStyle='#b2885145';a.stroke();
 }
 disk(59,59,'#182637','#b48040',2);seal(0,0,26,55,'#654727');seal(0,0,21,49,'#222c41');seal(0,0,7,32,'#579792');
 return im
}
function drawCitadel(){
 let x=sx(throne.x),y=sy(throne.y);
 let sky=v.createRadialGradient(x,y,106,x,y,526);
 sky.addColorStop(0,'#403968');sky.addColorStop(.72,'#19213e');sky.addColorStop(1,'#090a1c');
 v.fillStyle=sky;v.fillRect(0,0,VW,VH);
 for(let i=0;i<340;i++){
  let u=(i*319.18+5*sin(tick+i))%VW,z=(i*167.41+tick*3)%VH;
  box(i%6?'#98baf17a':'#fff3c9',u,z,1+(i%2),1)
 }
 for(let d of [-1,1])spot(x+343*d,y-85,209,'#3578cc',.22);
 if(!floorArt)floorArt=citadelStone();
 v.drawImage(floorArt,x-460,y-300,920,600);
 for(let i=0;i<12;i++){
  let a=i*TAU/12,u=x+cos(a)*357,z=y+sin(a)*201;
  ellipse(u,z,13,6,'#181524','#c59057',1);
  if(sin(a)>.1){spot(u,z,18,'#6dfdff',.49);ellipse(u,z,6,3,'#75f4ff');continue}
  let h=i%3?41:68;
  poly('#141522',u-12,z,u-8,z-h,u,z-h-21,u+8,z-h,u+12,z);
  poly('#555473',u-9,z-4,u,z-h-13,u,z-2);
  for(let l of [7,h-4])ln('#b88645',u-11,z-l,u+11,z-l,3);
  crystal(u,z-h+3,25,1);spot(u,z-h-10,45,'#56eaff',.47)
 }
}
// Sky-forged raptor with articulated, bladed pinions and a rotating storm cannon.
function rocPortrait(stage,frame){
 return painting('thunderwing.'+stage+'.'+frame,268,188,2,(a,r,p,l,o,g)=>{
  const ink='#090c1c',light='#ffe8a5',gold='#d7964a',c=stage===3?'#ff5d38':stage===2?'#ffb63e':'#4ce8f1';
  const brass=(x,y,w)=>g(x,y,x+w,y+4,'#532b2b','#f0b44e','#f9df93','#b65728','#4a2031');
  const steel=(x,y,w)=>g(x,y,x+w,y+6,'#111929','#375475','#8ca2b4','#334159','#14152c');
  function cut(x,y,u,v,col){
   p(ink,x-u-2,y,x,y-v-2,x+u+2,y,x,y+v+2);
   p(col,x-u,y,x,y-v,x+u,y,x,y+v);
   p('#17285082',x,y-v,x+u,y,x,y+v);l('#fff9b7',1.2,x-u,y,x,y-v)
  }
  let flap=sin(frame*TAU/8);
  for(let d of [-1,1]){
   a.save();a.scale(d,1);a.translate(17,-57);a.rotate(.145*flap);
   for(let j=8;j>=0;j--){
    let u=95-5.6*j,v=-62+j*12,mid=23+j*1.75;
    p(ink,0,-10,22,-42+j*4,u+9,v-4,u-6,v+21,30,j*4+2,1,6);
    p(g(13,-38,u,v,'#14213b','#29526a','#131c36',c),4,-4,24,-39+j*4,u+6,v-1,u-6,v+17,mid,j*3,4,5);
    l('#4190ad',1.25,22,-34+j*4,u+4,v,u-6,v+16);
    l(c,1.45,u-16,v+9,u+4,v);l('#172338',2,4,0,u-6,v+12)
   }
   p(ink,-5,4,7,-44,43,-73,78,-82,54,-58,29,-35,27,-9);
   p(brass(6,-39,63),-4,2,10,-42,44,-70,73,-80,42,-53,27,-33,24,-10);
   p('#243447',3,-10,13,-41,46,-65,24,-39,19,-16);
   l(light,1.4,8,-42,44,-71,72,-80);cut(23,-43,5,10,c);
   for(let j=0;j<3;j++){
    let u=9+j*8,v=-27+j*5;
    p(steel(u,v,29),u-12,v,u+2,v-13,u+19,v-17,u+13,v,u,v+11);
    l(gold,1.6,u-12,v,u,v+11,u+13,v)
   }
   a.restore()
  }
  for(let j=-3;j<=3;j++)p(g(0,-40,0,3,'#9d3b2b','#211729','#09b9cc'),j*4-6,-39,j*12,-3-abs(j)*3,j*4+6,-39);
  for(let d of [-1,1]){
   a.save();a.scale(d,1);
   l(ink,12,16,-37,24,-17,18,-10);l(gold,7,16,-37,24,-17,18,-10);
   for(let j=0;j<3;j++){
    let x=11+j*7;
    p(ink,18,-16,x+6,-9,x+2,-1,x-1,-9);
    p(light,18,-14,x+5,-9,x+2,-3,x+1,-9)
   }
   a.restore()
  }
  o(ink,0,-52,30,34);o(steel(-28,-53,56),0,-54,27,30);
  for(let d of [-1,1]){
   a.save();a.scale(d,1);
   for(let i=0;i<3;i++){
    let y=-54+i*8;
    p(ink,0,y,27,y-14,24,y-1,0,y+12);
    p(brass(2,y,21),0,y+2,25,y-11,22,y-2,0,y+9)
   }
   a.restore()
  }
  cut(0,-49,9,13,c);
  // Crown, crest and a deeply hooked beak.
  for(let d of [-1,1]){
   a.save();a.scale(d,1);
   p(ink,0,-74,7,-112,19,-127,16,-103,30,-111,24,-84,38,-86,17,-58);
   p(g(1,-126,3,-69,'#ffbf51','#be2533','#351c3e'),0,-74,8,-111,17,-123,13,-98,28,-108,20,-80,34,-84,16,-61);
   l('#ffd08c',1,9,-111,17,-123,13,-98);
   p(steel(-2,-84,28),0,-103,19,-93,25,-72,33,-62,14,-65,18,-55,0,-66);
   p(ink,1,-84,23,-91,12,-73,3,-70);
   p(c,4,-81,19,-86,11,-78,5,-77);
   l(gold,3,2,-85,13,-91,26,-94,32,-103);l(light,.9,1,-87,26,-95);
   l('#b9eeff',1.4,9,-72,20,-67,17,-72);a.restore()
  }
  cut(0,-97,6,14,c);
  p(ink,-10,-75,0,-84,13,-74,10,-63,1,-55,3,-65,-8,-68);
  p(brass(-9,-74,21),-8,-75,0,-82,11,-73,9,-64,3,-59,5,-67,-6,-69);
  l('#fff39a',1.2,0,-81,6,-73,6,-67);o('#512327',-2,-74,1.7,1)
 })
}
function drawRoc(e,x,y){
 let phase=e.phase,u=e.heading,dx=cos(u),dy=sin(u)*YS;
 let t=tick*(e.airborne?2.7:1.08),z=y-e.alt+3*sin(t*TAU);
 let image=rocPortrait(phase,floor(t*8)%8);
 let tint=phase===1?'#7ff4ff':phase===2?'#ffbe44':'#ff553c';
 ellipse(x,y,46-e.alt*.2,14,'#04061794');
 for(let d of [-1,1])spot(x+d*54,z-77,74,tint,.16);
 drawSprite(image,x,z,1,1,1,e.hurt>.085);
 let ax=x+dx*11,ay=z-31,bx=ax+dx*37,by=ay+dy*34+5;
 ln('#0d101b',ax,ay,bx,by,29);
 // Revolving barrel cluster and visible firing flash.
 for(let i=0;i<6;i++){
  let a=e.rotor+i*TAU/6,ox=cos(a)*9,oy=sin(a)*8;
  ln('#1c2233',ax+ox,ay+oy,bx+ox,by+oy,7);
  ln('#8794a2',ax+ox-1,ay+oy-1,bx+ox-1,by+oy-1,2)
 }
 for(let i of [.1,.76,1]){
  let xx=mix(ax,bx,i),yy=mix(ay,by,i);
  ellipse(xx,yy,15,13,'#222637','#b47d44',2);
  ellipse(xx,yy,12,11,'#111523','#ffd581',1.4)
 }
 for(let i=0;i<6;i++){
  let a=e.rotor+i*TAU/6,xx=bx+cos(a)*8,yy=by+sin(a)*7;
  ellipse(xx,yy,3.3,3.1,'#030817','#8294a6',1);
  ellipse(xx,yy,1.8,1.7,e.stage==='fire'?'#ff9037':tint)
 }
 ellipse(bx,by,3,3,tint);
 if(e.flash>0){
  spot(bx,by,39,'#ffae3f',.83);
  for(let i=0;i<7;i++){let h=TAU*i/7+tick*15;ln('#ffed94',bx,by,bx+17*cos(h),by+15*sin(h),2)}
  ellipse(bx,by,9,9,'#fff8d1')
 }
}
function rocWarning(e){
 if(!e||e.health<=0||e.stage!=='warn')return;
 let n=clamp(1-e.clock/e.span,0,1),x=sx(e.x),y=sy(e.y);
 if(e.pattern==='lances')return;
 if(e.pattern==='spiral'){
  for(let i=0;i<e.arms;i++){
   let a=e.aim+i*TAU/e.arms;
   ln('#ff9256b2',x,y-17,x+260*cos(a),y-17+260*YS*sin(a),1.6);
   for(let j=0;j<8;j++){
    let h=a+j*.098*e.side,r=95+j*3;
    ellipse(x+r*cos(h),y-17+YS*r*sin(h),j<8*n?3.6:2,2.6,j<8*n?'#ffeb9d':'#fb6436')
   }
  }
 }else if(e.pattern==='leap'){
  let xx=sx(e.landing.x),yy=sy(e.landing.y),r=71+4*e.phase;
  ellipse(xx,yy,r,r*YS,'#ff202f39','#ff7257',2);
  ellipse(xx,yy,r*n,r*n*YS,'#ff623847','#ffe98d',2);
  for(let d of [-1,1]){ln('#ffcea1',xx+12*d,yy,xx+47*d,yy,2);ln('#ffcea1',xx,yy+8*d,xx,yy+36*d,2)}
 }else if(e.pattern==='rain'){
  ellipse(sx(P.x),sy(P.y),46,46*YS,null,'#ffb966',2)
 }else{
  let count=e.pattern==='fan'?7+e.phase*2:2;
  for(let j=0;j<count;j++){
   let h=e.aim+(e.pattern==='fan'?(j-(count-1)/2)*.212:j===0?-1.04:1.04);
   ln('#ff815bae',x,y-17,x+345*cos(h),y-17+345*YS*sin(h),1.2);
   ln('#ffe088',x,y-17,x+180*n*cos(h),y-17+180*n*YS*sin(h),1.6)
  }
  if(e.pattern==='sweep'){
   for(let j=0;j<32;j++){let a=e.aim+e.side*(j/15.5-1)*1.04;ellipse(x+158*cos(a),y-17+158*YS*sin(a),j<=n*31?3:1.5,2,j<=n*31?'#ffe090':'#ff804c')}
  }
 }
}
function rocHUD(e){
 let label=e.stage==='rest'?(e.serial?'Перегрев  ·  Урон по боссу +18%':'К бою!'):attacks[e.pattern];
 if(e.stage!=='rest'&&e.pattern==='sweep'&&e.phase===3)label=e.volley>=27?'Обратная очередь':'Двойная очередь';
 if(e.stage!=='rest'&&e.pattern==='fan'&&e.phase>=2)label='Веер с доводкой';
 let c=e.stage==='rest'?mint:e.stage==='warn'?sand:'#ff9273';
 plate(W/2-185,79,370,32,'#070b15e6','#59445b',5);
 center('Фаза '+e.phase+'   ◆   '+label,W/2,95,16,c,false,true,353);
 for(let n of [.65,.30])rect(W/2-197+n*394,55,2,10,'#fff7cd')
}
function gatePanel(){
 const open=P.seals.length===3;
 let [x,y]=panel(760,514,'Врата грозы'),cx=W/2;
 center('Небесная цитадель   ◆   Громокрыл, царь гроз   ◆   Ур. 80',cx,y+115,21,sand,true,true);
 for(let i=0;i<3;i++){
  let u=x+47+224*i,v=y+148,done=P.seals.includes(i),c=done?mint:faint;
  plate(u,v,216,89,done?'#123237':'#191d2a',done?mint:'#545062');
  diamond(u+108,v+17,8,done?mint:ink,c);
  center(shrines[i].name,u+108,v+42,17,c,true,true);
  center(done?'Осколок получен':'Страж  ·  Ур. '+storyLevels[i],u+108,v+68,16,done?mint:sand)
 }
 if(open&&!P.won)button(cx-216,y+252,432,40,'Голос из Звонцов  ·  Прочесть [C]',()=>readPage('truth'),taleUnread('truth'));
 else center(P.won?'За повторную победу вы получите «Перо грозы».':'Соберите все три осколка, чтобы открыть проход.',cx,y+274,20,open?mint:cream,true,true);
 center('Ваш уровень — '+P.level+'. Перед боем восстановятся здоровье и мана.',cx,y+317,17,cream);
 center('Покинуть арену можно клавишей E. Следующая попытка начнётся заново.',cx,y+348,16,faint);
 button(x+53,y+407,247,53,'Назад',closePanel);
 button(x+319,y+407,387,53,P.won?'Сразиться ещё раз':open?'Войти в цитадель':'Показать стражей на карте',open?enterCitadel:()=>openTab('map'),true)
}
function retreatPanel(){
 message('Покинуть цитадель?',['Вы вернётесь к Вратам грозы с тремя осколками.','При повторном входе Громокрыл восстановит здоровье.'],closePanel,'Продолжить бой',leaveCitadel,'Выйти к воротам')
}

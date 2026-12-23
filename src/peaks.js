'use strict';
// The pass lives in its own coordinate range, with a separate visit and kill ledger.
// Trial, valley and colosseum IDs therefore stay independent.
const peakBase=17000,peakHome={x:peakBase,y:2930,k:'peak',p:0,label:'Приют перевала',name:'Приют перевала'};
const peakNodes=[peakHome,
 {x:peakBase-1190,y:1700,k:'peak',p:1,label:'Склеп караула',name:'Склеп караула'},
 {x:peakBase+1310,y:140,k:'peak',p:2,label:'Колокол скорби',name:'Колокол скорби'},
 {x:peakBase-1130,y:-1420,k:'peak',p:3,label:'Чёрный собор',name:'Чёрный собор'},
 {x:peakBase,y:-2900,k:'peak',p:4,label:'Врата дракона',name:'Врата дракона'}];
const peakLords=['marrow','widow','archlich','frostwyrm'],peakRanks=[130,170,210,250];
const peakNames=['Долина костей','Плачущий ледник','Предел лича','Венец мёртвых'];
const peakTypes=['relicguard','gravebow','wraith','ossuary','coldpriest','reaper'];
Object.assign(foes,{
 relicguard:['Костяной пехотинец',1.07,1.05,82,43,1],
 gravebow:['Мёртвый дозорный',.83,.99,68,215,1],
 wraith:['Леденящая тень',.84,.91,115,42,1],
 ossuary:['Сшитый из костей',1.62,1.37,53,58,1],
 coldpriest:['Жрец могильного льда',.93,1.04,59,194,1],
 reaper:['Жнец душ',1.15,1.13,93,55,1],
 marrow:['Ротгар, страж склепа',0,980,84,68,1],
 widow:['Иллира, плакальщица',0,1310,78,185,1],
 archlich:['Севран, архилич',0,1670,70,189,1],
 frostwyrm:['Морвейн, дракон-нежить',0,2020,73,92,1]
});
Object.assign(techniques,{marrow:['Раскол хребта','#ffae5f'],widow:['Траурный звон','#e599ff'],archlich:['Крест праха','#81ffbd'],frostwyrm:['Дыхание смерти','#84f8ff']});
function peakRegion(y){return y>1230?0:y>-340?1:y>-1900?2:3}
function peakLevel(x,y){return 100+round(150*clamp((2870-y)/5660,0,1))}
function peakWidth(y){return 2210-460*clamp((abs(y)-2320)/830,0,1)+115*sin(y*.004)}
function peakEdge(x,y){return abs(y)>3150||abs(x-peakBase)>peakWidth(y)}
const peakProps=[],peakRocks=[],peakSeeds=[];
function peakSolid(x,y){
 if(peakEdge(x,y))return true;
 for(const a of peakRocks)if(abs(x-a.x)<a.r&&abs(y-a.y)<a.r&&(x-a.x)**2+(y-a.y)**2<a.r*a.r)return true;
 return false
}
function peakClear(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy;
 if(!L)return true;
 for(const t of peakRocks){
  if(abs(t.x-a.x)>abs(dx)+t.r||abs(t.y-a.y)>abs(dy)+t.r)continue;
  const q=clamp(((t.x-a.x)*dx+(t.y-a.y)*dy)/L,0,1);
  if((a.x+q*dx-t.x)**2+(a.y+q*dy-t.y)**2<t.r*t.r)return false
 }
 if(abs(a.x-peakBase)>1570||abs(b.x-peakBase)>1570)for(let k=0;k<=1;k+=.1)if(peakEdge(a.x+dx*k,a.y+dy*k))return false;
 return true
}
function peakRoad(y){
 for(let j=1;j<5;j++){
  let a=peakNodes[j-1],b=peakNodes[j];
  if(y>=b.y){let t=clamp((a.y-y)/(a.y-b.y),0,1);return mix(a.x,b.x,t*t*(3-2*t))+sin(t*TAU)*87}
 }
 return peakBase
}
function buildPeaks(){
 let r=rng(7822221);
 for(let i=0;i<520;i++){
  let y=r(6100)-3050,x=peakBase+(r(2)-1)*(peakWidth(y)-100),b=floor(r(9));
  if(peakNodes.some(q=>dist(q,{x,y})<385)||abs(peakRoad(y)-x)<93)continue;
  if(b<3&&peakRocks.some(q=>dist(q,{x,y})<206))continue;
  let o={x,y,b,k:'iceprop',r:b<3?22+b*4:0};
  peakProps.push(o);if(o.r)peakRocks.push(o)
 }
 for(let i=0;i<3;i++){
  const a=peakNodes[i+1];peakSeeds.push({t:peakLords[i],x:a.x,y:a.y+74,boss:true,peak:true,id:i,lv:peakRanks[i]})
 }
 // Small, passable trail markers and graveyards. Keep the central lane clear.
 {const r=rng(16574);for(let y=-3030,j=0;y<3050;y+=111,j++){
  let d=j%2?1:-1,x=peakRoad(y)+d*(64+r(42));
  if(peakNodes.some(a=>dist(a,{x,y})<120))continue;
  peakProps.push({x,y,b:j%3===0?9:3+j%6,k:'iceprop',r:0})
 }
 for(let i=0;i<550;i++){
  let x=peakBase+r(4260)-2130,y=r(6180)-3090;
  if(peakEdge(x,y)||abs(peakRoad(y)-x)<125||peakNodes.some(a=>dist(a,{x,y})<180))continue;
  peakProps.push({x,y,b:10+i%4,k:'iceprop',r:0})
 }
 }let count=0;
 for(let j=0;j<22;j++)for(let i=-7;i<=7;i++){
  const y=2830-j*270+r(86)-43,x=peakBase+i*286+r(108)-54;
  if(abs(x-peakBase)>peakWidth(y)-132||peakNodes.some(q=>dist(q,{x,y})<(q.p===4?256:415)))continue;
  const n=3+floor(r(3)),z=peakRegion(y),elite=r()<.33;
  for(let k=0;k<n;k++){
   const a=k*TAU/n+r(.5),d=31+r(50),xx=x+cos(a)*d,yy=y+sin(a)*d;
   if(peakSolid(xx,yy)||peakNodes.some(q=>dist(q,{x:xx,y:yy})<(q.p===4?190:367)))continue;
   let t=peakTypes[(k+floor(r(3))+z)%6];
   peakSeeds.push({id:3+count++,x:xx,y:yy,peak:true,t,elite:elite&&!k,lv:peakLevel(xx,yy)})
  }
 }
}
buildPeaks();
function peakStats(s){
 const lv=s.lv,n=(lv-100)/150,cy=P.ascent;
 if(s.boss)return {lv,maxHp:[435000,668000,985000,2090000][s.id],strength:1,speed:1,trait:''};
 return {lv,maxHp:round((2480+6050*n+2350*n*n)*foes[s.t][1]*(s.elite?1.65:1)*(1+cy*.036)),
 strength:(248+445*n)*(s.elite?1.16:1)*(1+cy*.025),speed:1.10+.14*n,trait:s.elite?['Панцирь','Стужа','Взрыв'][s.id%3]:''}
}
function peakAnchors(p=P){return peakNodes.filter(a=>!a.p||a.p<4&&p.frost.includes(a.p-1))}
function peakArrival(p=P){return peakAnchors(p).find(a=>a.p===p.refuge)||peakHome}
function peakSafe(){return !P.arena&&peakAnchors().some(o=>dist(P,o)<131)}
function peakDefaults(){return {peaks:false,peakKills:[],frost:[],refuge:0,ascent:0,slainWyrm:false,climbs:0,legacy:Array(36).fill(0)}}
function readPeaks(n){
 n.peakKills=n.peakKills.filter(i=>i>=3&&i<peakSeeds.length);
 n.frost=n.frost.filter(i=>i<3);
 n.ascent=clamp(floor(n.ascent),0,8);
 n.climbs=floor(n.climbs);n.slainWyrm=n.slainWyrm&&n.frost.length===3;
 n.refuge=peakArrival(n).p;
 if(n.peaks&&peakSolid(n.x,n.y)){const a=peakArrival(n);n.x=a.x;n.y=a.y+39}
}
function peakSpawn(){
 let killed=new Set(P.peakKills);
 mobs=peakSeeds.filter(s=>s.boss?!P.frost.includes(s.id):!killed.has(s.id)).map(enemyAt)
}
function peakTravel(a){
 if(P.arena||!a||a!==camp&&!peakAnchors().includes(a))return;
 stopTrial();P.peaks=a!==camp;
 if(P.peaks)P.refuge=a.p;
 P.x=a.x-(P.peaks?0:12);P.y=a.y+(P.peaks?43:28);
 questTarget=mark=null;resetPass();respawn();rest()
}
function resetPass(){
 P.inv=1.35;P.walk=P.step=P.swing=P.cd=0;P.flask=0;
 camera={x:P.x,y:P.y};zone=area(P);zt=2.4;nt=blood=shake=0;aimAt=hover=mark=null;trail=[];
 resetWolf();resetPowers();bullets=[];fields=[];fx=[];drops=[];floaters=[];gemFX=[];recentGem=[];
 gearFlash=[];gearToast=stoneToast=null;transition('play')
}
function peakUse(o){
 if(o.p===4){transition('icegate');return}
 if(o.p&&!P.frost.includes(o.p-1)){notifyHero('Сначала победите стража печати');return}
 P.refuge=o.p;rest();transition('refuge')
}
function peakHunt(){
 if(mode!=='risen'||!P.peakKills.length)return;
 P.ascent=min(8,P.ascent+1);P.peakKills=[];peakTravel(peakArrival(P));notifyHero('Нежить вернулась в горы')
}
function enterWyrm(){
 if(!P.peaks||P.arena||P.frost.length!==3||dist(P,peakNodes[4])>64)return;
 P.arena=true;P.x=throne.x;P.y=throne.y+153;resetPass();
 mobs=[enemyAt({t:'frostwyrm',x:throne.x,y:throne.y-22,id:3,boss:true,peak:true,lv:250})];
 Object.assign(mobs[0],{locked:true,phase:1,cd:1.48,pattern:'Взлёт',serial:0});
 rest()
}
function exitWyrm(){
 if(!P?.peaks||!P.arena)return;
 P.arena=false;P.x=peakBase;P.y=peakNodes[4].y+46;resetPass();respawn();rest()
}
function peakXP(e){
 const gap=clamp(1-max(0,P.level-e.lv-10)*.014,.25,1);
 const reward=e.boss?(e.id===3?(P.slainWyrm?1.35:4):2.7):(e.elite?.289:.147);
 return round(nextLevelCost(e.lv)*reward*(e.boss?1:gap)*(P.slainWyrm&&!e.boss?1.6:1))
}
function peakReward(e){
 if(target===e){target=null;mouse.down=false}
 if(arms(4))recoverLife(arms(4));
 awardWolfXP(e);rollEquipment(e,false,1+P.ascent+P.climbs);gemReward(e);grant(huntXP(e));
 blast(e,'#7affde',14);tone(231,44,.22,.048);
 if(e.boss){
  fields=fields.filter(f=>f.owner!==e);
  bossStoneDrop(e);
  P.gold+=e.lv*11;P.hp=hpMax();P.mp=mpMax();P.potions+=2;ring();mark=null;
  if(e.id===3){
   P.slainWyrm=true;P.climbs++;bullets=[];fields=[];transition('summit')
  }else{
   P.frost.push(e.id);P.refuge=e.id+1;
   notifyHero(P.frost.length===3?'Три печати собраны   ·   Врата дракона открыты':'Печать получена   ·   '+P.frost.length+' / 3   ·   Открыт приют')
  }
 }else{
  if(e.trait==='Взрыв')hazard(e.x,e.y,63,.99,1.2*e.strength);
  P.peakKills.push(e.id);P.gold+=coinReward(e)+(e.elite?18:6);
  if(e.id%6===0)drops.push({x:e.x,y:e.y,life:55})
 }
 save()
}
// Shape telegraphs are shared with the valley. A ring always leaves an
// inner refuge. Breath moves along a fixed aim recorded at cast time.
function peakStrike(e,style,loc,r,delay,scale,more={}){
 sealStrike(e,loc,style,r,delay,foes[e.t][2]*scale,more)
}
function peakPattern(e){
 let stage=e.phase,n=e.serial++,a=angle(e,P),loc={x:P.x,y:P.y},side=n%2?1:-1;
 const lane=(o,a,r,t,m=1)=>peakStrike(e,'lane',o,r,t,m,{length:e.id===3?430:319,angle:a});
 const circle=(o,r,t,m=1,inner=0)=>peakStrike(e,'disc',o,r,t,m,{inner});
 const star=(o,n,t,r)=>{for(let j=0;j<n;j++)lane(o,a+j*PI/n,r,t)};
 const volley=(number,speed,fan=TAU)=>{
  for(let i=0;i<number;i++){
   const dir=fan===TAU?a+TAU*i/number:a+fan*(i/(number-1)-.5);
   shot(e,dir,speed,bossImpact(e,foes[e.t][2]*.78),true,techniques[e.t][1],3,'frost')
  }
 };
 let next=2.08-stage*.13;
 if(e.id===0){
  switch(n%3){
   case 0:e.pattern='Раскол хребта';lane(e,a,51,.79);if(stage>=2)lane(e,a+PI/2,45,1.25);break;
   case 1:e.pattern='Погребальный круг';circle(e,182,.91,1,57);if(stage===3)circle(e,69,1.54);break;
   case 2:e.pattern='Мечи караула';star(loc,1+stage,1,26);volley(7+stage*2,137);break
  }
 }else if(e.id===1){
  if(n%3===0){e.pattern='Траурный звон';circle(e,314,.94,1,119);circle(e,122,1.68);next=2.4}
  if(n%3===1){e.pattern='Хор теней';volley(6+2*stage,162,1.8);circle(loc,68,.97)}
  if(n%3===2){e.pattern='Расколотый лёд';for(let i=-stage;i<=stage;i++)lane({x:loc.x+i*97,y:loc.y},PI/2,25,.94+abs(i)*.17)}
 }else if(e.id===2){
  if(n%3===0){e.pattern='Крест праха';star(loc,2,.85,32);star(loc,2,1.51,19);circle(e,108,1.32)}
  if(n%3===1){e.pattern='Костяная темница';circle(loc,188,.76,1,60);circle(loc,70,1.51);volley(10+stage*3,145)}
  if(n%3===2){e.pattern='Жатва душ';for(let i=0;i<=stage;i++)lane(e,a+i*.65*side,26,.82+i*.37);next=2.35}
 }else{
  next=2.45-stage*.18;
  switch(n%5){
   case 0:
    e.pattern='Дыхание смерти';
    for(let j=0;j<3+stage;j++)lane(e,a+side*(j-1)*.29,32,.93+.245*j,1);
    e.roar=1.77;next=2.56;break;
   case 1:
    e.pattern='Взмах крыльев';circle(e,325,.92,1.06,99);circle(e,99,1.68,1.05);
    if(stage>=2)volley(10+stage*2,146);next=2.38;break;
   case 2:
    e.pattern='Град надгробий';circle(loc,77,.87);
    for(let j=0;j<4+stage;j++){
     let b=a+j*TAU/(4+stage);circle({x:loc.x+131*cos(b),y:loc.y+131*sin(b)},56,1.32+.06*j,.87)
    }break;
   case 3:
    e.pattern='Метель душ';volley(15+stage*3,169);star(loc,1+stage,1,29);break;
   case 4:
    e.pattern='Ледяное погребение';circle(e,113,.83);circle(e,238,1.46,.96,113);
    if(stage===3)circle(e,430,2.06,1.02,238);
    next=2.65;break
  }
 }
 // A delayed curse targets the hero's later position. Keep moving through the volley.
 if(e.id===3||stage>=2||n%2===0)e.curse=.54;
 if(e.id===3||stage===3)circle(loc,60,.72,.96);
 if(e.id===3&&stage>=2)e.novaTime=1.23;
 e.cd=next;e.swing=.45;e.freezeMove=e.id===3?1.62:.77;tone(119+e.id*24,34,.42,.065,'triangle')
}
function peakBossStep(e,dt){
 if(e.health<=0)return;
 const d=dist(e,P),dragon=e.id===3;
 if(!dragon&&(d>425||dist(P,{x:e.sx,y:e.sy})>636||peakSafe()||e.returning)){
  if(e.locked){fields=fields.filter(f=>f.owner!==e);e.health=e.maxHp;e.serial=0;e.pattern='';e.curse=0;e.phase=1}
  if(e.locked||e.returning)returnHome(e,dt);
  return
 }
 if(!e.locked&&d>285)return;
 if(!e.locked){e.locked=true;e.cd=.93}
 for(const k of ['hurt','cd','slow','guardBreak','roar','swing','freezeMove'])e[k]=max(0,(e[k]||0)-dt);
 e.face=P.x<e.x?-1:1;
 const ph=bossPhase(e);
 if(e.phase!==ph){
  e.phase=ph;e.roar=1;blast(e,techniques[e.t][1],30);shake=4;
  num(e,'Фаза '+ph,'#ffdca3');e.cd=max(e.cd,.55)
 }
 const sight=clearWay(e,P);
 if(e.curse>0&&(e.curse-=dt)<=0&&sight)peakStrike(e,'disc',P,64,.75,.99);
 if(e.novaTime>0&&(e.novaTime-=dt)<=0)peakStrike(e,'disc',P,53,.69,.92);
 if(e.cd<=0&&sight&&d<=(dragon?530:355))peakPattern(e);
 if(!e.freezeMove&&(dragon||dist(e,{x:e.sx,y:e.sy})<280||dist(P,{x:e.sx,y:e.sy})<280||!sight)&&(d>(dragon?101:e.id===0?46:147)||!sight)){
  if(chaseStep(e,P,foes[e.t][3]*(1+.08*ph)*dt,sight))e.walk+=dt*9
 }else e.walk=0
}


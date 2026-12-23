'use strict';
// Keep original encounter IDs so imported campaign progress remains valid.
function reinforce(){
 const roll=rng(29885),bases=seeds.slice(4),groups=[];
 for(let e of bases)if(groups.every(q=>dist(e,q)>110))groups.push(e);
 let choices=[
  ['spider','archer','ram','guard','bomber','shaman'],
  ['archer','spider','shaman','bomber','ram','guard'],
  ['guard','archer','ram','bomber','shaman','spider'],
  ['spider','shaman','bomber','archer','guard','ram'],
  ['ram','guard','shaman','archer','bomber','spider']
 ];
 for(let i=0;i<1700&&seeds.length<260;i++){
  const j=i%groups.length,base=groups[j],pass=floor(i/groups.length);
  if(hypot(base.x,base.y)<500&&pass>0)continue;
  let t=choices[biome(base.x,base.y)][(j+pass*2)%6];
  for(let n=0;n<38;n++){
   let a=roll(TAU),d=39+roll(79),x=base.x+cos(a)*d,y=base.y+sin(a)*d;
   if(solid(null,x,y)||hypot(x,y)<340||abs(x)>WX-35||abs(y)>WY-35||shrines.some(q=>hypot(q.x-x,q.y-y)<203))continue;
   if(seeds.some(e=>hypot(e.x-x,e.y-y)<37))continue;
   let id=seeds.length;
   seeds.push({id,x,y,t,boss:false,elite:id%8===0&&hypot(x,y)>830});break
  }
 }
}
reinforce();
// Unique ground attacks. All ranges are in world coordinates, including the
// inner safe circle and the half-width and half-length of a rectangular lane.
const techniques={
 warden:['Шипы рощи','#f2ac49'],colossus:['Ледяной разлом','#61dcff'],
 queen:['Затмение','#df89ff'],mireking:['Трясина','#d4ec60'],
 boneking:['Костяная клетка','#fff2bf'],siren:['Девятый вал','#6fefff'],
 forge:['Клеймо кузнеца','#ff8640'],lord:['Небесные копья','#ff8662']
};
function bossPhase(e){return e.health<e.maxHp*.30?3:e.health<e.maxHp*.65?2:1}
// A fixed limit per boss level, before armour, talents and barriers.
// Even on hunt VII a full-health hero of that level can take a heavy hit.
function bossImpact(e,raw){
 return min(raw,floor(.85*(96+9*(e.lv-1))))
}
function sealStrike(e,o,kind,r,at,damage,opts={}){
 const c=techniques[e.t][1];
 fields.push({kind:'hazard',shape:kind,x:o.x,y:o.y,r,owner:e,c,life:at,total:at,show:Math.min(1.05,at),dmg:bossImpact(e,damage),pulse:0,...opts})
}
function struckBy(f,p){
 if(f.shape==='lane'){
  const dx=p.x-f.x,dy=p.y-f.y,u=cos(f.angle),v=sin(f.angle);
  return abs(dx*u+dy*v)<=f.length&&abs(dy*u-dx*v)<=f.r
 }
 const d=dist(f,p);
 return d<f.r&&d>=(f.inner||0)
}
function resolveSeal(f){
 if(f.shape==='lane'){
  for(let i=-4;i<=4;i++){
   const o={x:f.x+i*.23*f.length*cos(f.angle),y:f.y+i*.23*f.length*sin(f.angle)};
   blast(o,f.c,4);effect('wave',o.x,o.y,f.c,.24,0,f.r)
  }
 }else{
  effect('wave',f.x,f.y,f.c,.34,0,f.r);
  if(f.inner)effect('wave',f.x,f.y,f.c,.34,0,f.inner);
  for(let i=0;i<12;i++)blast({x:f.x+.87*f.r*cos(i*PI/6),y:f.y+.87*f.r*sin(i*PI/6)},f.c,2)
 }
 if(wolfAlive()&&struckBy(f,wolf))hurtWolf(f.dmg);
 if(P.inv<=0&&struckBy(f,P)){
  if(f.slow)P.web=max(P.web,f.slow);
  damage(f.dmg)
 }
 if(!f.quiet){tone(180,39,.29,.06,'triangle');shake=max(shake,2)}
}
// Each mark locks the position at the start of its own warning.
// This leaves a path out on foot, even with the dash on cooldown.
function phaseMarks(e,dt,sight){
 if(!sight||e.marks<=0)return;
 e.markDelay-=dt;
 if(e.markDelay>0)return;
 const count=e.marks--;
 sealStrike(e,P,'disc',e.phase===3?54:47,.83,foes[e.t][2]*e.strength*.92,{show:.83});
 e.markDelay=1.06;
 if(count===1)tone(325,583,.17,.045)
}
function startMarks(e){
 e.marks=e.phase-1;e.markDelay=.12
}
function signature(e,hit){
 let a=angle(e,P),phase=e.phase,dir=e.signs++%2?1:-1,pace=1-.065*(phase-1);
 const offset=(p,n,u)=>({x:p.x+n*cos(u),y:p.y+n*sin(u)});
 const disc=(o,r,t,k=1,opts={})=>sealStrike(e,o,'disc',r,t*pace,k*hit,opts);
 const ring=(o,inner,r,t,k=1,opts={})=>disc(o,r,t,k,{inner,...opts});
 const lane=(o,u,r,len,t,k=1,opts={})=>sealStrike(e,o,'lane',r,t*pace,k*hit,{angle:u,length:len,...opts});
 const mid={x:(P.x+e.x)/2,y:(P.y+e.y)/2};
 switch(e.t){
  case 'warden':
   // Cross the first thorn trail, then sidestep the second one.
   lane(P,a,31,170,.95,.96);
   lane(P,a+PI/2,30,155,1.69,1.04);
   if(phase===3)disc(P,58,2.38,.87);
   break;
  case 'colossus':
   lane(mid,a,40,213,1.04,1.04,{slow:.65});
   for(let d of [-1,1])lane(offset(mid,82*d,a+PI/2),a,36,203,1.88,.94,{slow:.68,quiet:d<0});
   if(phase===3)lane(P,a+PI/2,37,184,2.6,1);
   break;
  case 'queen':
   // A safe centre, followed by a marked detonation in that centre.
   ring(P,58,154,1.09,.98);
   disc(P,74,1.98,1.08);
   if(phase===3)ring(P,96,175,2.86,.92);
   break;
  case 'mireking':
   for(let i=0;i<5;i++)disc(offset(P,88,a+i*TAU/5),38,1.01+i*.16,.72,{slow:.75,quiet:i%2===1});
   disc(P,61,2.11,1.1,{slow:.83});
   if(phase===3)ring(P,72,133,2.96,.8);
   break;
  case 'boneking':
   lane(P,a+.72*dir,26,163,.97,.96);
   lane(P,a-.72*dir,26,163,1.47,.96);
   ring(P,51,132,2.37,.99);
   break;
  case 'siren':
   for(let i=0;i<3;i++)lane(offset(P,(i-1)*70*dir,a),a+PI/2,32,182,.92+i*.55,.94);
   if(phase===3)lane(P,a,34,200,2.64,.86);
   break;
  case 'forge':
   disc(P,62,.96,1.14);ring(P,62,142,1.83,1.06);
   if(phase>=2)lane(P,a+dir*.8,35,178,2.62,1.01);
   break
 }
 tone(210,560,.26,.039,'triangle');blast(e,techniques[e.t][1],11);
 e.channel=1.07*pace;e.chant=phase===3?2.82:2.18;
 e.techCD=[0,5.45,4.55,3.96][phase];e.cd=max(.37,e.cd);e.walk=0
}
function combatBoss(){
 return mobs.find(e=>e.boss&&e.health>0&&(P.arena||e.locked&&dist(e,P)<425))
}

function enemyAt(s){
 const stats=monsterStats(s),maxHp=stats.maxHp;
 return {...s,...stats,sx:s.x,sy:s.y,health:maxHp,maxHp,cd:.47+.11*(s.id%4),wind:0,hurt:0,slow:0,face:1,walk:0,serial:0,locked:false,
  guardBreak:0,charge:0,heal:1.6,rage:false,kind:'',shift:0,shout:0,mend:0,curse:0,...(s.boss?{marks:0,markDelay:0,techCD:1.20,phase:1,signs:0,channel:0,chant:0}:{})}
}
function guarding(e){return (e.t==='guard'||e.t==='stonewolf')&&e.guardBreak<=0&&!e.wind&&!e.slow}
function hazard(x,y,r,t,d){placeField('hazard',x,y,r,t,1,d,'#ff5e41')}
function aggro(e){
 if(e.locked||e.returning||atShelter(174))return;
 e.locked=true;
 for(let q of mobs)if(!q.boss&&!q.returning&&q.health>0&&abs(q.x-e.x)<136&&dist(e,q)<136)q.locked=true
}
function enemyUpdate(e,dt){
 if(e.peak&&e.boss)return peakBossStep(e,dt);
 if(e.health<=0)return;
 if(e.t==='lord'){updateRoc(e,dt);return}
 let d=hypot(P.x-e.x,P.y-e.y);
 if(!e.contest&&e.boss&&e.locked&&(d>425||dist(P,camp)<174||hypot(e.sx-e.x,e.sy-e.y)>330)){
  e.techCD=1.3;e.marks=0;e.channel=e.chant=0;
  fields=fields.filter(f=>f.owner!==e)
 }
 if(!e.contest&&d>500){
  if(e.locked||e.returning||e.wind||e.walk||e.charge){e.locked=e.returning=false;e.path=null;e.x=e.sx;e.y=e.sy;e.wind=e.walk=e.charge=e.slow=0}
  return
 }
 for(let k of ['hurt','slow','guardBreak','shout','mend'])if(e[k]>0)e[k]=max(0,e[k]-dt);
 if(e.slow>0)return;
 if(e.trait==='Стужа'&&e.locked&&d<92&&P.inv<=0&&clearWay(e,P))P.web=max(P.web,.15);
 const f=foes[e.t],a=angle(e,P),angry=e.boss&&e.health<e.maxHp*.5;
 if(e.returning){returnHome(e,dt);return}
 if(!e.locked&&d>(e.boss?269:e.t==='archer'?235:208)){e.walk=0;return}
 if(!e.contest&&(atShelter(174)||hypot(e.sx-e.x,e.sy-e.y)>(e.boss?330:370)||d>425)){
  returnHome(e,dt);return
 }
 const sight=clearWay(e,P);
 if(!sight&&!e.locked&&abs(e.x-river(e.y))<350&&(e.x-river(e.y))*(P.x-river(P.y))<0&&
    !bridges.some(y=>abs(y-e.y)<250&&abs(y-P.y)<250))return;
 if(!e.locked&&!sight&&throughStockade(e.x,e.y,P.x-e.x,P.y-e.y))return;
 if(!e.locked)aggro(e);
 e.face=cos(a)<0?-1:1;
 let hit=f[2]*e.strength*(e.elite?1.32:1)*(angry?1.12:1);
 if(e.boss){
  const phase=bossPhase(e);
  if(phase>e.phase){e.phase=phase;startMarks(e);e.techCD=min(e.techCD,1.1);blast(e,techniques[e.t][1],17);num(e,'Фаза '+phase,'#ffd58a')}
  phaseMarks(e,dt,sight);
  e.chant=max(0,e.chant-dt);e.techCD-=dt;
  if(e.channel>0){e.channel-=dt;return}
  if(sight&&e.techCD<=0&&e.wind<=0&&d<312){signature(e,hit*1.09);return}
 }
 if(e.boss)hit=bossImpact(e,hit);
 e.cd=max(0,e.cd-dt*e.speed*(e.elite?1.3:e.boss?1.14+.065*e.phase:1));
 if(e.elite&&(e.heal-=dt)<0){
  e.heal=5.7;e.shout=1.2;effect('wave',e.x,e.y,'#ffb43b',.55,0,122);
  for(let q of nearEnemies(e,122))q.shout=1.9
 }
 if(angry&&!e.rage){
  e.rage=true;num(e,'Ярость','#ff995a');
  for(let j=0;j<5;j++){let h=TAU*j/5;hazard(P.x+57*cos(h),P.y+57*sin(h),32,.86+j*.14,hit*.88)}
 }
 if(e.charge>0){
  e.charge-=dt;let u=e.x,w=e.y;
  move(e,cos(e.attack)*dt*370,sin(e.attack)*dt*370);
  if(wolfAlive()&&dist(e,wolf)<29&&clearWay(e,wolf))hurtWolf(hit);
  if(d<30&&sight){damage(hit);e.charge=0}
  if(hypot(e.x-u,e.y-w)<.1)e.charge=0;
  if(e.charge<=0){effect('wave',e.x,e.y,'#ff8657',.24,0,47);e.slow=.48}
  return
 }
 if(e.wind>0){
  e.wind=max(0,e.wind-dt);if(e.wind>0)return;
  if(!sight&&!(e.kind==='hit'&&wolfAlive()&&clearWay(e,wolf))){e.cd=.12;return}
  let b=e.attack;
  switch(e.kind){
   case 'howl':packHowl(e);break;
   case 'moon':moonHowl(e);break;
   case 'echo':
    effect('wave',e.x,e.y,'#fff194',.28,0,159);
    if(wolfAlive()&&dist(e,wolf)>=54&&dist(e,wolf)<159)hurtWolf(hit);
    if(d>=54&&d<159)damage(hit);
    tone(690,261,.48,.06);break;
   case 'thorns':
    for(let i=-1;i<=1;i++){
     let x=e.tx+54*i*cos(b),y=e.ty+54*i*sin(b);
     if(clearWay(e,{x,y}))hazard(x,y,36,.72+i*.14,hit)
    }
    break;
   case 'spark':
    for(let j=-1;j<=1;j++)shot(e,b+j*.24,201,hit,true,'#8defff',1.55,'orb');
    break;
   case 'storm':
    for(let j=-1;j<=1;j++)hazard(e.tx+j*58*cos(b),e.ty+j*58*sin(b),37,.72+.15*(j+1),hit);break;
   case 'frost':
    for(let j=0;j<9;j++)shot(e,b+j*TAU/9,168,hit,true,'#56dfff',2.2,'frost');break;
   case 'charge':e.charge=.49;break;
   case 'web':
    if(wolfAlive()&&hypot(wolf.x-e.tx,wolf.y-e.ty)<e.aoe+4)hurtWolf(hit);
    if(hypot(e.tx-P.x,e.ty-P.y)<e.aoe+4&&P.inv<=0){P.web=1.65;damage(hit);num(P,'Паутина','#e3d3ff')}
    effect('wave',e.tx,e.ty,'#dfbdff',.35,0,e.aoe);break;
   case 'heal':{
    const ally=nearEnemies(e,162).filter(o=>o!==e&&!o.boss&&o.health<o.maxHp).sort((u,v)=>u.health/u.maxHp-v.health/v.maxHp)[0];
    if(ally){
     ally.health=min(ally.maxHp,ally.health+round(31+e.lv*2.1));
     effect('drain',e.x,e.y,'#62ff81',.46,angle(e,ally),dist(ally,e));blast(ally,'#6bff92');num(ally,'Лечение','#95ff9b')
    }else shot(e,b,172,hit,true,'#b5ff68',1.85);break
   }
   case 'bomb':
    hazard(e.tx,e.ty,48,.78,hit);
    if(e.elite)hazard(e.tx+53*cos(b+1.57),e.ty+53*sin(b+1.57),39,.97,hit);
    break;
   case 'ring':{
    let phase=e.hunt??e.id;
    if(e.hunt!=null){
     if(phase===0)for(let j=0;j<3;j++)hazard(P.x+j*34*cos(b),P.y+j*34*sin(b),42,.78+j*.29,hit*.79);
     if(phase===1)for(let j=-2;j<=2;j++)shot(e,b+j*.19,245,hit,true,'#71deff',1.7,'frost');
     if(phase===2)for(let j=0;j<6;j++)hazard(P.x+86*cos(TAU*j/6),P.y+86*sin(TAU*j/6),41,.92,hit*.8);
     if(phase===3)for(let j=-2;j<=2;j++)hazard(P.x+j*55,P.y,38,1+j*.12,hit);
    }
    let n=[12,16,13,16][phase]+(angry?4:0);
    for(let i=0;i<n;i++)shot(e,b+i*TAU/n,[171,116,132,159][phase]+(angry?19:0),hit*.82,true,['#ff7c29','#70ceff','#b585ff','#fc4d79'][phase],2.65);
    if(e.id===1)hazard(P.x,P.y,56,1.1,hit);
    effect('wave',e.x,e.y,'#ff507b',.34,0,76);tone(195,61,.35);break
   }
   case 'shot':{
    let count=e.boss?(angry?2:1):e.t==='mage'||e.t==='archer'&&e.serial%2===0?1:0;
    let bow=e.t==='archer'||e.t==='gravebow';
    for(let j=-count;j<=count;j++)shot(e,b+j*(bow?.13:.22),bow?254:e.boss?192:161,hit,true,bow?'#ffa054':'#e483ff',2,bow?'arrow':'orb');
    break
   }
   default:
    effect('wave',e.tx,e.ty,'#ff7645',.24,0,e.aoe);
    const before=P.hp;
    if(wolfAlive()&&hypot(wolf.x-e.tx,wolf.y-e.ty)<e.aoe+5&&clearWay(e,wolf))hurtWolf(hit);
    if(sight&&hypot(P.x-e.tx,P.y-e.ty)<e.aoe+5){
     if((e.t==='frostwolf'||e.t==='wraith')&&P.inv<=0){P.web=max(P.web,1.4);blast(P,'#94e8ff',10)}
     damage(hit)
    }
    if(newWolves[e.t])wolfBite(e,before);
    if(e.t==='emberwolf')hazard(e.tx,e.ty,42,.82,hit*.78);
    if(e.t==="reaper"||e.t==="reaver"||e.boss&&angry)hazard(e.tx,e.ty,e.aoe,.69,hit*.7);
    if(e.t==='guard')e.guardBreak=1.1
  }
  e.cd=(e.boss?(angry?.39:.64):e.t==='bomber'?1.44:e.kind==='charge'?1.64:.93)+Math.random()*.27;return
 }
 if(sight&&!e.cd&&newWolves[e.t]&&wolfMagic(e,a,d))return;
 let special=e.boss&&e.serial%3===0;
 if(sight&&!e.cd&&e.t==='alphawolf'&&e.serial%4===0&&d<172){
  e.kind='howl';e.wind=e.delay=.63;e.attack=a;e.serial++;e.walk=0;e.aoe=60;e.tx=e.x;e.ty=e.y;return
 }
 const reach=e.t==='bellwolf'?43:f[4];
 // A nearby wolf can hold an ordinary melee attacker. The telegraphed
 // strike still lands at the marked point, so both actors can dodge it.
 if(!e.boss&&e.locked&&!e.cd&&reach<=100&&wolfAlive()&&dist(e,wolf)<min(d,reach)&&clearWay(e,wolf)){
  e.kind='hit';e.wind=e.delay=.43;e.attack=angle(e,wolf);e.serial++;e.walk=0;
  e.tx=wolf.x;e.ty=wolf.y;e.aoe=e.t==='guard'?37:28;return
 }
 if(sight&&(d<reach||special&&d<263)&&!e.cd){
  if(e.t==='fang'&&e.serial%2===0){
   let x=P.x+cos(a)*29,y=P.y+sin(a)*29;
   if(!solid(e,x,y)&&clearWay(e,{x,y})){blast(e,'#b6e8ff',6);e.x=x;e.y=y;blast(e,'#b6e8ff',6)}
  }
  e.kind=e.t==='coldpriest'?'frost':e.t==='ossuary'&&e.serial%2===0?'charge':e.t==='stormwolf'?'spark':e.t==='duskwolf'?'charge':special?'ring':e.t==='seer'?'storm':e.t==='revenant'?'frost':e.t==='ram'?'charge':e.t==='shaman'?'heal':e.t==='bomber'?'bomb':e.t==='spider'?'web':reach>100?'shot':'hit';
  e.wind=e.delay=e.boss?(angry?.44:.57):e.kind==='charge'?.64:e.kind==='shot'||e.kind==='spark'?.48:e.kind==='heal'?.55:.4;
  e.attack=a;e.serial++;e.walk=0;
  e.aoe=e.boss?[50,69,42,59][e.hunt??e.id]:e.kind==='web'?39:e.t==='ossuary'?53:e.t==='guard'?37:28;
  if(e.t==='fang'){e.tx=P.x;e.ty=P.y;e.aoe=35;return}
  if(e.t==='colossus'&&e.kind==='hit'){e.delay+=.06;e.wind=e.delay}
  let r=min(d,e.kind==='storm'||e.kind==='bomb'||e.kind==='web'?260:43);e.tx=e.x+cos(a)*r;e.ty=e.y+sin(a)*r;return
 }
 let ranged=reach>110&&e.t!=='ram'&&e.t!=='duskwolf',back=sight&&ranged&&d<96&&e.cd>.19;
 let side=sight&&ranged&&d<reach*.78&&e.cd>.14;
 if(!sight||d>reach*.78||back||side){
  const step=f[3]*e.speed*(angry?1.26:1)*(e.shout>0?1.4:1)*(back?.73:side?.55:1)*dt;
  let steer=null;
  if(sight){
   let dir=a;
   if(back)dir+=PI;else if(side)dir+=e.id%2?1.57:-1.57;
   else if(e.t==='hound'&&d>71)dir+=e.id%2?.56:-.56;
   let dx=cos(dir),dy=sin(dir);
   for(let q of mobs){
    if(q===e||abs(q.x-e.x)>31||abs(q.y-e.y)>31)continue;
    const l=dist(q,e);if(l<31&&l>0){dx+=(e.x-q.x)/l*.65;dy+=(e.y-q.y)/l*.65}
   }
   if(back||side||dx*cos(a)+dy*sin(a)>.28)steer={x:dx,y:dy}
  }
  if(chaseStep(e,P,step,sight,steer)){e.walk+=dt*9;e.blocked=0}
  else if((e.blocked=(e.blocked||0)+dt)>1.25){e.blocked=0;e.path=null;if(!e.contest)returnHome(e,dt)}
 }else e.walk=0
}

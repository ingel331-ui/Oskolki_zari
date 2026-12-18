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
function enemyAt(s){
 const stats=monsterStats(s),maxHp=stats.maxHp;
 return {...s,...stats,sx:s.x,sy:s.y,health:maxHp,maxHp,cd:.47+.11*(s.id%4),wind:0,hurt:0,slow:0,face:1,walk:0,serial:0,locked:false,
  hex:0,guardBreak:0,charge:0,heal:1.6,rage:false,kind:'',shift:0,shout:0,curse:0}
}
function guarding(e){return e.t==='guard'&&e.guardBreak<=0&&!e.wind&&!e.slow}
function hazard(x,y,r,t,d){placeField('hazard',x,y,r,t,1,d,'#ff5e41')}
function aggro(e){
 if(e.locked||dist(P,camp)<182)return;
 e.locked=true;
 for(let q of mobs)if(!q.boss&&q.health>0&&abs(q.x-e.x)<136&&dist(e,q)<136)q.locked=true
}
function enemyUpdate(e,dt){
 if(e.health<=0)return;
 let d=hypot(P.x-e.x,P.y-e.y);
 if(d>500){
  if(e.locked||e.wind||e.walk||e.charge){e.locked=false;e.x=e.sx;e.y=e.sy;e.wind=e.walk=e.charge=e.hex=e.slow=0}
  return
 }
 for(let k of ['hurt','slow','hex','guardBreak','shout'])if(e[k]>0)e[k]=max(0,e[k]-dt);
 if(e.slow>0)return;
 if(e.trait==='Стужа'&&e.locked&&d<92&&P.inv<=0)P.web=max(P.web,.15);
 const f=foes[e.t],a=angle(e,P),angry=e.boss&&e.health<e.maxHp*.5;
 if(!e.locked&&d>(e.boss?269:e.t==='archer'?235:208)){e.walk=0;return}
 let retreat=dist(P,camp)<174||hypot(e.sx-e.x,e.sy-e.y)>(e.boss?330:370)||d>425;
 if(retreat){
  let h=atan2(e.sy-e.y,e.sx-e.x);e.locked=false;e.wind=e.charge=0;
  if(hypot(e.sx-e.x,e.sy-e.y)>5)move(e,cos(h)*dt*101,sin(h)*dt*101);return
 }
 if(!e.locked)aggro(e);
 e.face=cos(a)<0?-1:1;
 let hit=f[2]*e.strength*(e.elite?1.32:1)*(angry?1.12:1);
 e.cd=max(0,e.cd-dt*e.speed*(e.elite?1.3:1));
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
  if(d<30){damage(hit);e.charge=0}
  if(hypot(e.x-u,e.y-w)<.1)e.charge=0;
  if(e.charge<=0){effect('wave',e.x,e.y,'#ff8657',.24,0,47);e.slow=.48}
  return
 }
 if(e.wind>0){
  e.wind-=dt;if(e.wind>0)return;
  let b=e.attack;
  switch(e.kind){
   case 'storm':
    for(let j=-1;j<=1;j++)hazard(e.tx+j*58*cos(b),e.ty+j*58*sin(b),37,.72+.15*(j+1),hit);break;
   case 'frost':
    for(let j=0;j<9;j++)shot(e,b+j*TAU/9,168,hit,true,'#56dfff',2.2,'frost');break;
   case 'charge':e.charge=.49;break;
   case 'web':
    if(hypot(e.tx-P.x,e.ty-P.y)<e.aoe+4&&P.inv<=0){P.web=1.65;damage(hit);num(P,'Паутина','#e3d3ff')}
    effect('wave',e.tx,e.ty,'#dfbdff',.35,0,e.aoe);break;
   case 'heal':{
    const ally=nearEnemies(e,162).filter(o=>o!==e&&!o.boss&&o.health<o.maxHp).sort((u,v)=>u.health/u.maxHp-v.health/v.maxHp)[0];
    if(ally){
     ally.health=min(ally.maxHp,ally.health+31);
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
    let n=[10,14,11,14][phase]+(angry?4:0);
    for(let i=0;i<n;i++)shot(e,b+i*TAU/n,[158,101,119,141][phase]+(angry?18:0),hit*.78,true,['#ff7c29','#70ceff','#b585ff','#fc4d79'][phase],2.65);
    if(e.id===3&&angry)for(let i=0;i<n;i++)shot(e,b+(i+.5)*TAU/n,83,hit*.62,true,'#ffb34e',3.25);
    if(e.id===1||e.id===3)hazard(P.x,P.y,56,1.1,hit);
    effect('wave',e.x,e.y,'#ff507b',.34,0,76);tone(195,61,.35);break
   }
   case 'shot':{
    let count=e.boss?(angry?2:1):e.t==='mage'||e.t==='archer'&&e.serial%2===0?1:0;
    let bow=e.t==='archer';
    for(let j=-count;j<=count;j++)shot(e,b+j*(bow?.13:.22),bow?254:161,hit,true,bow?'#ffa054':'#e483ff',2,bow?'arrow':'orb');
    break
   }
   default:
    effect('wave',e.tx,e.ty,'#ff7645',.24,0,e.aoe);
    if(hypot(P.x-e.tx,P.y-e.ty)<e.aoe+5)damage(hit);
    if(e.t==="reaver"||e.boss&&angry)hazard(e.tx,e.ty,e.aoe,.69,hit*.7);
    if(e.t==='guard')e.guardBreak=1.1
  }
  e.cd=(e.boss?(angry?.5:.76):e.t==='bomber'?1.44:e.t==='ram'?1.64:.93)+Math.random()*.27;return
 }
 let special=e.boss&&e.serial%3===0;
 if((d<f[4]||special&&d<263)&&!e.cd){
  if(e.t==='fang'&&e.serial%2===0){
   let x=P.x+cos(a)*29,y=P.y+sin(a)*29;
   if(!solid(e,x,y)){blast(e,'#b6e8ff',6);e.x=x;e.y=y;blast(e,'#b6e8ff',6)}
  }
  e.kind=special?'ring':e.t==='seer'?'storm':e.t==='revenant'?'frost':e.t==='ram'?'charge':e.t==='shaman'?'heal':e.t==='bomber'?'bomb':e.t==='spider'?'web':f[4]>100?'shot':'hit';
  e.wind=e.delay=e.boss?(angry?.48:.63):e.kind==='charge'?.64:e.kind==='shot'?.48:e.kind==='heal'?.55:.4;
  e.attack=a;e.serial++;e.walk=0;
  e.aoe=e.boss?[50,69,42,59][e.hunt??e.id]:e.kind==='web'?39:e.t==='guard'?37:28;
  if(e.t==='fang'){e.tx=P.x;e.ty=P.y;e.aoe=35;return}
  let r=min(d,e.kind==='storm'||e.kind==='bomb'||e.kind==='web'?260:43);e.tx=e.x+cos(a)*r;e.ty=e.y+sin(a)*r;return
 }
 let ranged=f[4]>110&&e.t!=='ram',back=ranged&&d<96&&e.cd>.19;
 let side=ranged&&d<f[4]*.78&&e.cd>.14;
 let dir=a;
 if(back)dir+=PI;else if(side)dir+=e.id%2?1.57:-1.57;
 else if(e.t==='hound'&&d>71)dir+=(e.id%2?.61:-.61);
 if(d>f[4]*.78||back||side){
  let v=f[3]*e.speed*(angry?1.26:1)*(e.shout>0?1.4:1)*(back?.73:side?.55:1)*dt,dx=cos(dir),dy=sin(dir);
  for(let q of mobs){if(q===e||abs(q.x-e.x)>33||abs(q.y-e.y)>33)continue;let l=dist(q,e);if(l<31&&l>0){dx+=(e.x-q.x)/l*.82;dy+=(e.y-q.y)/l*.82}}
  let x=e.x,y=e.y;move(e,dx*v,dy*v);if(abs(x-e.x)+abs(y-e.y)<v*.19)move(e,-dy*v,dx*v);
  e.walk+=dt*9
 }else e.walk=0
}

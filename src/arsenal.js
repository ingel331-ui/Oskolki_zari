'use strict';
// Two equipped abilities per class. The identifier follows the ability on cooldown.
const professions=[
 {name:'Воин',art:'hero',weapon:'Меч',basic:'hit',color:'#ffb568',theme:'#803325',
  hp:125,mp:72,range:53,speed:127,base:23,
  motto:'Мастер ближнего боя',passive:'Третий взмах бьёт сильнее и шире.',
  skills:[
   ['fire','Огненный шар',12,.62,'Взрыв обжигает врагов рядом с целью.','Урон по площади'],
   ['ice','Ледяная волна',28,4,'Замораживает врагов вокруг воина.','Контроль'],
   ['spin','Вихрь стали',22,2.8,'Наносит четыре круговых удара на ходу.','Ближний бой'],
   ['ward','Солнечный щит',20,6,'На 3 с снижает урон на 70% и даёт отпор.','Защита']
  ]},
 {name:'Стрелок',art:'ranger',weapon:'Лук',basic:'bow',color:'#86ebbe',theme:'#175747',
  hp:103,mp:84,range:265,speed:146,base:18,
  motto:'Охотник на дальней дистанции',passive:'Каждая четвёртая стрела пробивает ряд.',
  skills:[
   ['fan','Веер стрел',15,1.3,'Пять стрел летят в разные стороны.','Залп'],
   ['rain','Ливень стрел',27,4.5,'Шесть залпов накрывают выбранную область.','Урон по площади'],
   ['trap','Морозный капкан',18,3.6,'Ловушка под ногами замораживает группу.','Контроль'],
   ['snipe','Меткий выстрел',19,2.3,'Пробивает ряд и сбивает блок на 4 с.','Пробитие']
  ]}
];
const kit=()=>professions[P.job];
let fields=[],timers={},bufferedHint=0;
function resetPowers(){
 fields=[];timers={};P.windTime=P.windBuff=P.dashHaste=P.barrier=0;P.shield=P.spin=P.spinTime=P.web=P.turn=P.counter=0;P.fire=P.ice=0;bufferedHint=0
}
function changeJob(j,loadout){
 if(!Number.isInteger(j)||!professions[j])return;
 const old=P.job;
 P.job=j;P.loadout=loadout.slice();
 if(old!==j){resetWolf();P.combo=P.cd=P.swing=0;resetPowers();P.hp=hpMax();P.mp=mpMax()}
 syncPower();refreshQuests();transition('play');save()
}
function syncPower(){
 P.fire=timers[currentSkill(0)[0]]||0;P.ice=timers[currentSkill(1)[0]]||0
}
function recoverLife(amount){
 const n=min(hpMax()-P.hp,round(amount*(1+.02*arms(16)+.0125*legacyRank(4))*auraFactor('healing')*gearFactor('healing')));if(n<=0||P.hp<=0)return;
 P.hp+=n;num(P,'+'+n,'#73ffc4')
}
function projectile(o,a,speed,power,c,life,kind,extra={}){
 const safe=inSanctuary();
 if(safe&&nt<=0)notifyHero('Покиньте безопасную зону, чтобы наносить урон');
 bullets.push({safe,x:o.x,y:o.y,a,speed,damage:power,c,life,kind,enemy:false,struck:[],...extra})
}
function longStrike(a){
 P.turn++;P.swing=.21;
 let deep=P.turn%4===0;P.cd=.328/(1+.02*arms(3)+.01*legacyRank(6));
 if(deep){
  weaponCombo();
  if(arms(15))for(let i of [-1,1])projectile(P,a+i*.165,460,power()*.85,'#a7e67d',.8,'arrow',{pierce:true,weapon:true,breaks:arms(9)?4:0})
 }
 projectile(P,a,460,power()*(deep?1.6:1),deep?'#fcda72':'#9affc9',.8,'arrow',{pierce:deep,weapon:true,breaks:deep&&arms(9)?4:0});
 tone(590,150,.14,.035,'triangle')
}
function nearEnemies(o,r){return mobs.filter(e=>e.health>0&&abs(e.x-o.x)<r&&dist(e,o)<r).sort((a,b)=>dist(o,a)-dist(o,b))}
function placeField(kind,x,y,r,life,period,dmg,c){
 fields.push({kind,x,y,r,life,period,dmg,c,count:0,pulse:0,total:life})
}
function castSkill(slot){
 const [id,name,cost,cd]=equipped(slot);
 if(mode!=='play'||P.step>0||timers[id]>0)return;
 if(P.mp<cost){if(time>=bufferedHint){notifyHero('Нужно маны  •  '+cost);bufferedHint=time+1.6}return}
 const t=pointClick(),victim=t?.t?t:target?.t?target:null;
 const m=worldMouse(),aimed=victim||m,a=angle(P,aimed),len=min(245,dist(P,aimed));
 let x=P.x+len*cos(a),y=P.y+len*sin(a);
 const rune=craftRune(slot),wide=rune.perks.includes(6),strong=rune.perks.includes(24),master=rune.perks.includes(50);
 if(id==='rain'&&(!clearWay(P,{x,y})||victim&&!clearWay(P,victim))){
  notifyHero('Цель за укрытием');return
 }
 if(id==='flock'&&!accessibleEnemies(P,310).length){notifyHero('В пределах 31 м нет целей');return}
 const b0=bullets.length,f0=fields.length;
 if(rune.s[14])addBarrier(rune.s[14]);
 if(rune.s[17]){P.windBuff=rune.s[17];P.windTime=1.6}
 if(arts(4))addBarrier(.3*arts(4));
 if(rune.s[3])recoverLife(rune.s[3]);
 if(rune.s[5])P.barrier=min(round(hpMax()*.4),P.barrier+rune.s[5]);
 if(P.stoneBonus[4]>0)recoverLife(max(1,hpMax()*P.stoneBonus[4]/100));
 P.mp-=cost;timers[id]=cd;syncPower();aimHero(a);P.swing=.21;
 const dmg=magic()*rune.scale,body=power()*rune.scale,c=kit().color;
 switch(id){
 case 'fire':
  for(let i of master?[-1,0,1]:[0])projectile(P,a+i*.24,strong?435:322,dmg*1.13*(i?.35:1),'#ff872e',1.42,'fire',{splash:wide?77:59});tone(360,70,.22,.04,'sawtooth');break;
 case 'ice':
  effect('ice',P.x,P.y,'#80e2ff',.48,0,wide?162:133);
  for(let e of accessibleEnemies(P,wide?162:133))gemHit(e,dmg*1.35,strong?2.65:1.85,rune);
  if(master)aftershock(P,wide?162:133,dmg*1.35*.55,.5,rune,'#80e2ff');
  tone(530,1580,.37,.05,'triangle');break;
 case 'spin':
  P.spinRune=rune;P.spin=4+Number(strong)+(master?3:0);P.spinTime=0;break;
 case 'ward':
  P.guardRune=rune;P.shield=wide?3.6:3;blast(P,'#ffdb6c',15);effect('wave',P.x,P.y,'#ffdb6c',.39,0,88);tone(395,860,.65);break;
 case 'fan':
  for(let i=strong?-3:-2;i<=(strong?3:2);i++)projectile(P,a+i*.194,wide?536:412,dmg*.52+body*.3,'#94fdb7',.98,'arrow',{pierce:master});
  tone(722,155,.17,.05,'triangle');break;
 case 'rain':
  {
    const strikes=6+Number(strong)+(master?3:0),period=master?.265:.35;
    placeField(id,x,y,wide?108:86,period*strikes+.03,period,dmg*.46,'#ffc66f');fields[fields.length-1].strikes=strikes
  }tone(450,930,.26);break;
 case 'trap':
  placeField(id,P.x,P.y,wide?101:78,14,.1,dmg*1.76,'#83dfff');fields[fields.length-1].charges=master?2:1;tone(640,385,.21);break;
 case 'snipe':
  projectile(P,a,wide?710:555,body*1.6+dmg*1.8,'#ffd87c',.96,'snipe',{pierce:true,breaks:strong?7:4,splash:master?70:0});
  tone(540,55,.27,.072,'triangle');shake=2;break
 default:castExtra(id,a,x,y,dmg,rune,victim)
 }
 for(let j=b0;j<bullets.length;j++)if(!bullets[j].enemy)bullets[j].rune=rune;
 for(let j=f0;j<fields.length;j++)if(fields[j].kind!=='hazard')fields[j].rune=rune;
}
function updatePowers(dt){
 for(let k in timers)timers[k]=max(0,timers[k]-dt);
 P.windTime=max(0,P.windTime-dt);P.dashHaste=max(0,P.dashHaste-dt);
 syncPower();P.shield=max(0,P.shield-dt);P.web=max(0,P.web-dt);
 if(P.spin>0&&(P.spinTime-=dt)<=0){
  P.spin--;P.spinTime=P.spinRune.perks.includes(50)?.172:.245;P.swing=.2;P.attackDir=(P.attackDir+2)%8;P.heading=P.attackDir;
  for(let j=0;j<4;j++)effect('slash',P.x,P.y,'#ffc769',.24,PI*j/2,99);
  tone(490,120,.18,.055,'triangle');
  for(let e of accessibleEnemies(P,P.spinRune.perks.includes(6)?122:100))gemHit(e,(power()*.7+magic()*.22)*P.spinRune.scale,0,P.spinRune)
 }
 for(let f of fields){
  if(f.shape){
   if(f.owner.health<=0||!f.owner.locked){f.life=0;continue}
   f.life-=dt;
   if(f.life<=0)resolveSeal(f);
   continue
  }
  f.life-=dt;
  if(f.kind==='fault'){
   if(f.life<=0){for(let e of accessibleEnemies(f,f.r))gemHit(e,f.dmg,.46,f.rune);
    effect('wave',f.x,f.y,f.c,.36,0,f.r);blast(f,f.c,12);shake=3}
   continue
  }
  f.pulse-=dt;if(f.pulse>0)continue;
  if(f.kind==='hazard'){
   if(f.life<=0){effect('wave',f.x,f.y,'#ff633d',.3,0,f.r);blast(f,'#ff5d32',15);if(wolfAlive()&&dist(f,wolf)<f.r&&clearWay(f,wolf))hurtWolf(f.dmg);if(f.star)starStrike(f);else if((P.arena||!insideTown(P))&&dist(f,P)<f.r&&clearWay(f,P))damage(f.dmg);tone(130,46,.25)}
   continue
  }
  let list=accessibleEnemies(f,f.r);f.pulse=f.period;
  if(f.kind==='trap'){
   if(!list.some(e=>dist(e,f)<45))continue;
   if(--f.charges<=0)f.life=0;else f.pulse=.85;effect('ice',f.x,f.y,f.c,.46,0,f.r);tone(510,1050,.3);
   for(let e of list)gemHit(e,f.dmg,f.rune.perks.includes(24)?3.7:2.7,f.rune)
  }else{
   if(f.kind==='rain'&&f.count>=f.strikes)continue;
   f.count++;effect('wave',f.x,f.y,f.c,.32,0,f.r);
   if(f.kind==='rain')for(let j=0;j<10;j++){let a=j*2.4+f.life,r=13+j*7;effect('fall',f.x+cos(a)*r-23,f.y+sin(a)*r-123,f.c,.26,0,0,91,472)}
   for(let e of list)gemHit(e,f.dmg,0,f.rune)
  }
 }
 fields=fields.filter(f=>f.life>0)
}
function projectileHit(b){
 if(b.safe)return;
 if(b.enemy){
  if(!P.arena&&insideTown(P)){if(insideTown(b))b.life=0;return}
  if(wolfAlive()&&!b.bitWolf&&dist(b,wolf)<14&&clearWay(b,wolf)){hurtWolf(b.damage);b.bitWolf=true}
  if(clearWay(b,P)&&dist(b,P)<(b.kind==='bolt'?10:14)){
   if(b.kind==='frost'&&P.inv<=0)P.web=1.4;
   damage(b.damage);b.life=0
  }
  return
 }
 for(let e of mobs){
  if(e.health<=0||e.airborne||abs(e.x-b.x)>32||dist(e,b)>(e.boss?27:16)||b.struck.includes(e)||!clearWay(b,e))continue;
  b.struck.push(e);
  if(b.breaks)e.guardBreak=max(e.guardBreak,b.breaks);
  const hit=(q,d)=>b.weapon?weaponHit(q,d):gemHit(q,d,0,b.rune);
  if(b.splash){
   for(let q of accessibleEnemies(b,b.splash))hit(q,q===e?b.damage:b.damage*.61);
   blast(b,'#ff9e2e',18);effect('wave',b.x,b.y,'#ffad36',.21,0,b.splash)
  }else{hit(e,b.damage);blast(b,b.c,4)}
  if(!b.pierce){b.life=0;break}
 }
}

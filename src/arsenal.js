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
 {name:'Некромант',art:'necro',weapon:'Посох',basic:'bone',color:'#ceb1ff',theme:'#51366e',
  hp:96,mp:112,range:232,speed:122,base:19,
  motto:'Повелитель мёртвых',passive:'Каждый третий сгусток лечит на 5 ед.',
  skills:[
   ['raise','Костяной дозор',29,10,'Два скелета сражаются за вас 16 с.','Призыв'],
   ['siphon','Жатва душ',21,3.5,'Похищает здоровье у пяти ближайших врагов.','Вампиризм'],
   ['hex','Печать тлена',24,4.6,'Заражает землю на 5 с. Урон врагам +35%.','Проклятие'],
   ['lance','Костяные пики',15,1.4,'Три копья пронзают ряды врагов.','Пробитие']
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
let allies=[],fields=[],timers={},bufferedHint=0;
function resetPowers(){
 allies=[];fields=[];timers={};P.barrier=0;P.shield=P.spin=P.spinTime=P.web=P.turn=P.counter=0;P.fire=P.ice=0;bufferedHint=0
}
function changeJob(j,loadout){
 const old=P.job;
 P.job=j;P.loadout=loadout.slice();
 if(old!==j){P.combo=P.cd=P.swing=0;resetPowers();P.hp=hpMax();P.mp=mpMax()}
 syncPower();transition('play');save()
}
function syncPower(){
 P.fire=timers[equipped(0)[0]]||0;P.ice=timers[equipped(1)[0]]||0
}
function recoverLife(amount){
 const n=min(hpMax()-P.hp,round(amount));if(n<=0||P.hp<=0)return;
 P.hp+=n;num(P,'+'+n,'#73ffc4')
}
function projectile(o,a,speed,power,c,life,kind,extra={}){
 bullets.push({x:o.x,y:o.y,a,speed,damage:power,c,life,kind,enemy:false,struck:[],...extra})
}
function longStrike(a){
 P.turn++;P.swing=.21;
 if(P.job===2){
 let deep=P.turn%4===0;P.cd=.328;
 projectile(P,a,460,power()*(deep?1.6:1),deep?'#fcda72':'#9affc9',.8,'arrow',{pierce:deep});
 tone(590,150,.14,.035,'triangle')
 }else{
 P.cd=.41;
 projectile(P,a,305,power()+2+P.mind*2,'#9affd5',1.12,'soul',{leech:P.turn%3===0});
 tone(255,580,.23,.038,'triangle')
 }
}
function nearEnemies(o,r){return mobs.filter(e=>e.health>0&&abs(e.x-o.x)<r&&dist(e,o)<r).sort((a,b)=>dist(o,a)-dist(o,b))}
function placeField(kind,x,y,r,life,period,dmg,c){
 fields.push({kind,x,y,r,life,period,dmg,c,count:0,pulse:0,total:life})
}
function summon(){
 allies=[];for(let i of [-1,1]){
 let q={x:P.x+i*22,y:P.y+14,i,life:16,cd:.25,walk:0,t:'skeleton',face:i,ally:true,swing:0};
 allies.push(q);blast(q,'#88ffcf',20);effect('wave',q.x,q.y,'#a180fc',.4,0,36)
 }
}
function castSkill(slot){
 const [id,name,cost,cd]=equipped(slot);
 if(mode!=='play'||P.step>0||timers[id]>0)return;
 if(P.mp<cost){if(time>=bufferedHint){notifyHero('Нужно маны  •  '+cost);bufferedHint=time+1.6}return}
 const t=pointClick(),victim=t?.t?t:target?.t?target:null;
 const m=worldMouse(),aimed=victim||m,a=angle(P,aimed),len=min(245,dist(P,aimed));
 let x=P.x+len*cos(a),y=P.y+len*sin(a);
 if(id==='siphon'&&!nearEnemies(P,166).length){notifyHero('Подойдите к врагам ближе');return}
 if(id==='flock'&&!nearEnemies(P,310).length){notifyHero('В пределах 31 м нет целей');return}
 const rune=craftRune(slot),b0=bullets.length,f0=fields.length;
 if(rune.s[3])recoverLife(rune.s[3]);
 if(rune.s[5])P.barrier=min(round(hpMax()*.4),P.barrier+rune.s[5]);
 P.mp-=cost;timers[id]=cd;syncPower();aimHero(a);P.swing=.21;
 const dmg=magic()*rune.scale,body=power()*rune.scale,c=kit().color;
 switch(id){
 case 'fire':
  projectile(P,a,322,dmg*1.13,'#ff872e',1.42,'fire',{splash:59});tone(360,70,.22,.04,'sawtooth');break;
 case 'ice':
  effect('ice',P.x,P.y,'#80e2ff',.48,0,133);
  for(let e of nearEnemies(P,133))gemHit(e,dmg*1.35,1.85,rune);
  tone(530,1580,.37,.05,'triangle');break;
 case 'spin':
  P.spinRune=rune;P.spin=4;P.spinTime=0;break;
 case 'ward':
  P.guardRune=rune;P.shield=3;blast(P,'#ffdb6c',15);effect('wave',P.x,P.y,'#ffdb6c',.39,0,88);tone(395,860,.65);break;
 case 'raise':
  summon();for(let s of allies)s.rune=rune;tone(123,362,.9,.07,'triangle');tone(184,543,.8);break;
 case 'siphon':{
  let crowd=nearEnemies(P,166).slice(0,5);
  for(let e of crowd){
   effect('drain',e.x,e.y,'#87ffb4',.44,angle(e,P),dist(e,P));gemHit(e,dmg*1.42,0,rune)
  }
  recoverLife(9+crowd.length*6+P.mind*2);blast(P,'#84ffae');tone(190,770,.45);break}
 case 'hex':
  placeField(id,x,y,89,5,.75,dmg*.47,'#c99cff');tone(414,57,.63,.055,'triangle');break;
 case 'lance':
  for(let i=-1;i<=1;i++)projectile(P,a+i*.24,365,dmg*.92,'#d9bcff',1.2,'lance',{pierce:true});
  tone(840,156,.3,.043,'triangle');break;
 case 'fan':
  for(let i=-2;i<=2;i++)projectile(P,a+i*.194,412,dmg*.52+body*.3,'#94fdb7',.98,'arrow');
  tone(722,155,.17,.05,'triangle');break;
 case 'rain':
  placeField(id,x,y,86,2.13,.35,dmg*.46,'#ffc66f');tone(450,930,.26);break;
 case 'trap':
  placeField(id,P.x,P.y,78,14,.1,dmg*1.76,'#83dfff');tone(640,385,.21);break;
 case 'snipe':
  projectile(P,a,555,body*1.6+dmg*1.8,'#ffd87c',.96,'snipe',{pierce:true,breaks:true});
  tone(540,55,.27,.072,'triangle');shake=2;break
 default:castExtra(id,a,x,y,dmg,rune,victim)
 }
 for(let j=b0;j<bullets.length;j++)if(!bullets[j].enemy)bullets[j].rune=rune;
 for(let j=f0;j<fields.length;j++)if(fields[j].kind!=='hazard')fields[j].rune=rune;
}
function updatePowers(dt){
 for(let k in timers)timers[k]=max(0,timers[k]-dt);
 syncPower();P.shield=max(0,P.shield-dt);P.web=max(0,P.web-dt);
 if(P.spin>0&&(P.spinTime-=dt)<=0){
  P.spin--;P.spinTime=.245;P.swing=.2;P.attackDir=(P.attackDir+2)%8;P.heading=P.attackDir;
  for(let j=0;j<4;j++)effect('slash',P.x,P.y,'#ffc769',.24,PI*j/2,99);
  tone(490,120,.18,.055,'triangle');
  for(let e of nearEnemies(P,100))gemHit(e,(power()*.7+magic()*.22)*P.spinRune.scale,0,P.spinRune)
 }
 for(let s of allies){
  s.life-=dt;s.cd-=dt;s.swing=max(0,s.swing-dt);
  let e=target?.t&&target.health>0&&dist(target,P)<295?target:nearEnemies(s,208).find(e=>dist(P,e)<258);
  let goal=e||{x:P.x+s.i*31,y:P.y+22},a=angle(s,goal),l=dist(s,goal);
  if(dist(P,s)>310){s.x=P.x;s.y=P.y;blast(s,'#ad88ff')}
  s.face=cos(a)<0?-1:1;
  if(l>(e?31:9)){let v=dt*(e?189:165);s.x+=cos(a)*v;s.y+=sin(a)*v;s.walk+=dt*11}
  else{s.walk=0;if(e&&s.cd<=0){s.cd=.74;s.swing=.22;effect('slash',s.x,s.y,'#a7ffd0',.22,a,40);gemHit(e,(magic()*.42+P.blade*1.3)*s.rune.scale,0,s.rune)}}
  if(s.life<=0)blast(s,'#9769ca')
 }
 allies=allies.filter(s=>s.life>0);
 for(let f of fields){
  if(f.shape){
   if(f.owner.health<=0||!f.owner.locked){f.life=0;continue}
   f.life-=dt;
   if(f.life<=0)resolveSeal(f);
   continue
  }
  if(f.follow?.health>0){f.x=f.follow.x;f.y=f.follow.y}
  f.life-=dt;
  if(f.kind==='fault'){
   if(f.life<=0){for(let e of nearEnemies(f,f.r))gemHit(e,f.dmg,.46,f.rune);
    effect('wave',f.x,f.y,f.c,.36,0,f.r);blast(f,f.c,12);shake=3}
   continue
  }
  f.pulse-=dt;if(f.pulse>0)continue;
  if(f.kind==='hazard'){
   if(f.life<=0){effect('wave',f.x,f.y,'#ff633d',.3,0,f.r);blast(f,'#ff5d32',15);if(dist(f,P)<f.r)damage(f.dmg);tone(130,46,.25)}
   continue
  }
  let list=nearEnemies(f,f.r);f.pulse=f.period;
  if(f.kind==='trap'){
   if(!list.some(e=>dist(e,f)<45))continue;
   f.life=0;effect('ice',f.x,f.y,f.c,.46,0,f.r);tone(510,1050,.3);
   for(let e of list)gemHit(e,f.dmg,2.7,f.rune)
  }else{
   if(f.kind==='rain'&&f.count>=6)continue;
   f.count++;effect('wave',f.x,f.y,f.c,.32,0,f.r);
   if(f.kind==='rain')for(let j=0;j<10;j++){let a=j*2.4+f.life,r=13+j*7;effect('fall',f.x+cos(a)*r-23,f.y+sin(a)*r-123,f.c,.26,0,0,91,472)}
   for(let e of list){if(f.kind==='hex')e.hex=1.08;gemHit(e,f.dmg,0,f.rune)}
  }
 }
 fields=fields.filter(f=>f.life>0)
}
function projectileHit(b){
 if(b.enemy){
  if(dist(b,P)<(b.kind==='bolt'?10:14)){if(b.kind==='frost'&&P.inv<=0)P.web=1.4;damage(b.damage);b.life=0}
  return
 }
 for(let e of mobs){
  if(e.health<=0||e.airborne||abs(e.x-b.x)>32||dist(e,b)>(e.boss?27:16)||b.struck.includes(e))continue;
  b.struck.push(e);
  if(b.breaks)e.guardBreak=4;
  if(b.leech)recoverLife(5);
  if(b.splash){
   for(let q of nearEnemies(b,b.splash))gemHit(q,q===e?b.damage:b.damage*.61,0,b.rune);
   blast(b,'#ff9e2e',18);effect('wave',b.x,b.y,'#ffad36',.21,0,b.splash)
  }else{gemHit(e,b.damage,0,b.rune);blast(b,b.c,4)}
  if(!b.pierce){b.life=0;break}
 }
}

'use strict';
const SAVE='embers.dawn.v413',cv=document.getElementById('game'),ctx=cv.getContext('2d');
let P,mobs=[],fx=[],bullets=[],drops=[],floaters=[],time=0,tick=0,mode='title',keys={},mouse={x:-5,y:-5,down:false,right:false},zoom=1;
let camera={x:0,y:0},target=null,route=null,mark=null,hover=null,shake=0,blood=0,notice='',nt=0,zone='',zt=0,saveWarn=false,saveDelay=0,realSave=0,importErr='';
const foes={
 hound:['Пепельная гончая',58,12,103,29,18],knight:['Изгнанник',94,18,66,39,24],
 wisp:['Блуждающий глаз',53,11,61,161,18],mage:['Заклинатель',75,13,55,177,24],
 guard:['Щитоносец',115,20,53,46,34],shaman:['Шаман',73,10,63,164,28],
 ram:['Таран',124,23,74,135,35],spider:['Ткачиха',58,9,91,89,20],
 archer:['Егерь',70,13,67,206,24],bomber:['Подрывник',77,22,54,174,26],
 warden:['Хранитель рощи',16560,162,65,56,125],queen:['Владычица сумерек',72220,464,71,176,140],
 colossus:['Ледяной исполин',39330,313,69,60,145],lord:['Громокрыл, царь гроз',144900,613,81,245,300]};
function ring(){[392,494,587,784].forEach((n,i)=>tone(n,n,1,.06,'sine',i*.09))}
function notifyHero(s){notice=s;nt=3.25}
function fresh(job=0){
 return {v:413,knock:false,answer:0,seenTales:[],...newJournal(),...newProgress(),...peakDefaults(),...marketDefaults(),...emptyGear(),...emptyInlays(),feats:[],drills:[],visited:[],posts:[],completed:[],history:[],tracked:0,job,loadout:[0,1,0,1],x:8,y:37,hp:professions[job].hp,mp:professions[job].mp,level:1,xp:0,gold:0,potions:3,points:0,force:0,mind:0,vital:0,blade:0,armor:0,seals:[],kills:[],opened:[],plants:[],rune:0,talk:false,won:false,elapsed:0}
}
function recover(o){
 let n=fresh();
 if(o&&o.v!==413)throw Error('oldVersion');
 if(!o||o.v!==413||!Array.isArray(o.seals))throw Error('bad format');
 for(let k in n){
 if(['grades','links','trees','legacy','tricks','bossBag','mounts'].includes(k)||k==='v'||k==='job'||k==='loadout')continue;
 if(typeof n[k]==='number'&&Number.isFinite(o[k]))n[k]=clamp(o[k],k==='x'?-WX:k==='y'?-WY:0,k==='x'?(o.peaks===true?20000:WX):k==='y'?WY:1e6);
 if(typeof n[k]==='boolean')n[k]=o[k]===true;
 if(Array.isArray(n[k])&&Array.isArray(o[k]))n[k]=[...new Set(o[k].filter(id=>Number.isInteger(id)&&id>=0&&id<(k==='seals'?3:k==='hunts'?4:5000)))]
 }
 {
 readJournal(n,o);
  if(!Number.isInteger(o.job)||!professions[o.job]||!Array.isArray(o.loadout)||o.loadout.length!==professions.length*2||!o.loadout.every((v,i)=>Number.isInteger(v)&&v>=0&&v<6&&n.grades[floor(i/2)*6+v]>=0&&v!==o.loadout[i^1]))throw Error('class');
  n.job=o.job;n.loadout=o.loadout.slice()
 }
 for(let [key,end] of [['visited',monuments.length],['posts',posts.length],['completed',quests.length],['history',seeds.length]])n[key]=n[key].filter(id=>id<end);
 n.feats=n.feats.filter(id=>[20,21,22,23,24,25,26,29,30].includes(id));n.drills=n.drills.filter(k=>k<professions.length);
 if(!Number.isInteger(n.tracked)||n.tracked>quests.length||n.completed.includes(n.tracked-1))n.tracked=0;
 n.armor=min(4,floor(n.armor));n.blade=min(4,floor(n.blade));
 readMarket(n,o);readGear(n,o);readInlays(n,o);
 n.answer=n.won&&n.knock&&[1,2].includes(n.answer)?n.answer:0;
 n.seenTales=n.seenTales.filter(i=>i<Object.keys(leaves49).length);
 if(!n.peaks&&(water(n.x,n.y)||wallBuilt&&onStockade(n.x,n.y)))Object.assign(n,{x:0,y:30});
 n.level=clamp(floor(n.level),1,300);
 n.xp=n.level===300?0:min(nextLevelCost(n.level)-1,floor(n.xp));
 readProgress(n,o);readPeaks(n);readLegacy(n,o);
 return n
}
function snapshot(){let o=fresh();for(let k in o)o[k]=P[k];if(P.arena){const back=P.peaks?{x:peakBase,y:peakNodes[4].y+46}:P.duel||shrines[3];o.x=back.x;o.y=back.y}return JSON.stringify(o)}
function read(){try{let s=localStorage.getItem(SAVE);return s?recover(JSON.parse(s)):null}catch{return null}}
let saved=null;
function save(){
 if(!P||mode==='title'||P.hp<=0)return;
 saved=recover(JSON.parse(snapshot()));saveDelay=0;realSave=0;
 try{localStorage.setItem(SAVE,snapshot());saveWarn=false}catch{saveWarn=true}
}
function maxLifeFor(i){return round((kit().hp+(P.level-1)*9+P.vital*22+P.equip.hp)*auraFactor('life',i))}
const hpMax=()=>maxLifeFor(P.aura),mpMax=()=>kit().mp+P.equip.mana+P.mind*14+(P.rune===2?20:0);
const power=()=>kit().base+P.force*5+P.blade*6+(P.level-1)*2,magic=()=>32+P.mind*9+(P.level-1)*3;
function nextLevelCost(level){
 if(level>=100){const d=level-100;return round(11269+132*d+.40*d*d)}
 const n=level-1;
 return 60+36*n+round(.78*n*n)
}
const limit=()=>nextLevelCost(P.level);
function grant(xp){
 if(P.level>=300)return;
 P.xp+=xp;
 while(P.level<300&&P.xp>=limit()){P.xp-=limit();P.level++;P.points++;P.hp=hpMax();P.mp=mpMax();notifyHero('Уровень '+P.level+(P.level<=100?'   •   +2 очка мастерства [T]':P.level===300?'   •   Выберите венец [T]':'   •   +1 очко наследия [T]'));blast(P,'#ffdf83',30);ring()}
 if(P.level===300)P.xp=0;saveDelay=.45
}
function alive(s){if(s.hunt!=null)return !P.hunts.includes(s.hunt);return s.boss?s.id===3?false:!P.seals.includes(s.id):!P.kills.includes(s.id)}
function respawn(){
 trial=null;puzzle=null;
 if(P.peaks)peakSpawn();else mobs=seeds.filter(alive).map(enemyAt);gemFX=[];recentGem=[];
 resetPowers();bullets=[];fx=[];drops=[];floaters=[];refreshQuests()
}
function transition(m){
 mode=m;mouse.down=mouse.right=false;keys={};target=null;route=null;
 if(m==='play')importErr=''
}
function start(obj){
 const data=recover(obj);
 P=Object.assign(data,{arena:false,flask:0,swing:0,step:0,dx:0,dy:0,face:1,heading:4,attackDir:4,a:0,walk:0,combo:0,last:0,cd:0,fire:0,ice:0,dash:0,inv:0,hurt:0});
 P.equip=gearTotals();P.stoneBonus=socketPower();stoneLast=-1;stoneUnread=false;stoneToast=null;armPick=max(0,P.outfit.findIndex(Boolean));newArm=false;gearToast=null;gearFlash=[];
 P.hp=clamp(P.hp,1,hpMax());P.mp=clamp(P.mp,0,mpMax());camera={x:P.x,y:P.y};resetWolf();mark=null;time=0;shake=blood=nt=0;zone=area(P);zt=2.4;
 respawn();selectQuest();transition('play');save()
}
function backTitle(){save();transition('title');camera={x:-61,y:-68};P=null}
function writable(){
 if(P.arena)return [];
 if(P.peaks)return peakNodes;
 return points.filter(o=>o.k==='trial'?trialHint(o):!(o.k==='quest'&&P.visited.includes(o.id)||o.k==='chest'&&P.opened.includes(o.id)||o.k==='relic'&&P.rune!==0||o.k==='flower'&&P.plants.includes(o.id)))
}
function nearby(){
 let best=null,d=61;
 for(let o of writable()){if(abs(P.x-o.x)>d)continue;let a=dist(P,o);if(a<d&&!throughStockade(P.x,P.y,o.x-P.x,o.y-P.y)){d=a;best=o}}
 return best
}
function use(o=nearby()){
 if(P.arena){openTab('retreat');return}
 if(!o||dist(P,o)>64||throughStockade(P.x,P.y,o.x-P.x,o.y-P.y)){notifyHero('Подойдите ближе');return}
 target=null;route=null;
 if(P.peaks)return peakUse(o);
 if(o.k==='trial')return useStation(o);
 if(o===belfry)return bellVisit();
 if(o.k==='baker'||o.k==='mail'){transition(o.k);return}
 if(o.k==='sage'){
 const first=!P.talk;P.talk=true;
 if(first&&!P.won&&!P.seals.length&&!P.tracked&&!P.opened.includes(0)){P.tracked=1;mark=null}if(P.rune===1){P.rune=2;P.mp=mpMax();P.gold+=65;grant(60);ring();transition('gift')}else transition('sage')
 }else if(o.k==='smith')openMarket();
 else if(o.k==='quest'){
  if(P.visited.includes(o.id))return;
  if(o.id===28&&questState[19].current?.kind!=='visited'){
   notifyHero('Огонь запечатан  ·  Завершите цели задания «Последний маяк» [F]');return
  }
  P.visited.push(o.id);blast(o,'#fddd74',21);ring();notifyHero('Запись в журнале  ·  '+quests.find(q=>q.goals.some(g=>g.objects.includes(o))).name)
 }else if(o.k==='fire'){
  if(o.post!=null&&!P.posts.includes(o.post)){P.posts.push(o.post);blast(o,'#6becd1',22)}
  rest();transition('camp')
 }
 else if(o.k==='altar'){
 if(o.hunt!=null){if(P.hunts.includes(o.hunt)){rest();transition('camp')}else notifyHero('Победите цель охоты')}
 else if(P.seals.includes(o.id)){rest();transition('camp')}
 else if(o.id===3)transition('gate');
 else notifyHero('Победите стража святилища')
 }else if(o.k==='chest'){
 if(P.opened.includes(o.id))return;P.opened.push(o.id);P.survey=P.survey.filter(id=>id!==o.id);if(mark?.surveyId===o.id)mark=null;let n=o.id===0?24:28+(o.id*37)%43;P.gold+=n;P.potions++;grant(12);rollEquipment(o,true);notifyHero('Сундук  •  +'+n+' монет, +1 зелье');blast(o,'#ffbf49',19);ring()
 }else if(o.k==='flower'){if(P.plants.includes(o.id))return;P.plants.push(o.id);P.potions++;notifyHero('Златоцвет  •  +1 зелье');tone(570,890,.3)}
 else if(o.k==='relic'){P.rune=1;notifyHero('Лунная руна  •  Вернитесь к Нэрис');ring();mark={...camp}}
 refreshQuests();save()
}
function rest(){if(wolfAlive())P.wolfLife=1;P.flask=0;P.hp=hpMax();P.mp=mpMax();P.potions=max(P.potions,3);ring();save()}
function travel(site){
 const h=hunts.indexOf(site);
 if(site!==camp&&!(posts.includes(site)?P.posts.includes(site.post):h>=0?P.hunts.includes(h):P.seals.includes(shrines.indexOf(site))))return;
 stopTrial('Перемещение прервало испытание');
 P.x=site.x;P.y=site.y+(h>=0?-5:22);resetWolf();P.step=0;P.inv=1.5;camera={x:P.x,y:P.y};bullets=[];fx=[];resetPowers();mark=null;refreshQuests();transition('play');rest()
}
function revive(){
 if(P.peaks)return P.arena?exitWyrm():peakTravel(peakArrival(P));
 if(P.duel)return leaveDuel();
 if(P.arena){leaveCitadel();notifyHero('Вы вернулись к Вратам грозы');return}
 P.x=0;P.y=30;resetWolf();P.step=P.swing=P.ice=P.dash=P.fire=P.cd=0;P.inv=1;camera={x:P.x,y:P.y};respawn();transition('play');rest();notifyHero('Вы вернулись в Звонцы')
}
function solid(o,x,y){
 if(P?.arena)return outsideRing(x,y);
 if(P?.peaks)return peakSolid(x,y);
 if(abs(x)>WX||abs(y)>WY||water(x,y)||wallBuilt&&onStockade(x,y))return true;
 let stop=false;around(x,y,64,q=>{
 if(q.r&&(x-q.x)**2+(y-q.y)**2<(q.r+7)**2)stop=true;
 if(q.k==='arch'&&(abs(x-q.x)-41)**2+(y-q.y)**2<16**2)stop=true
 });return stop
}
function move(o,dx,dy){
 if(!solid(o,o.x+dx,o.y)&&(!wallBuilt||!throughStockade(o.x,o.y,dx,0)))o.x+=dx;
 if(!solid(o,o.x,o.y+dy)&&(!wallBuilt||!throughStockade(o.x,o.y,0,dy)))o.y+=dy
}
function effect(k,x,y,c,ttl,a=0,r=0,vx=0,vy=0){fx.push({k,x,y,c,life:ttl,ttl,a,r,vx,vy})}
function blast(o,c,n=9){for(let j=0;j<n;j++){let a=Math.random()*TAU,r=25+Math.random()*85;effect('dust',o.x,o.y-24,c,.23+Math.random()*.44,a,1+Math.random()*2,cos(a)*r,sin(a)*r-39)}}
function num(o,v,c){floaters.push({x:o.x+Math.random()*14-7,y:o.y-(o.boss?104:53),s:String(v),c,life:.82})}
function hurt(e,d,stun=0,critChance=0,critDamage=0){
 if(e.health<=0||e.airborne||e.peak&&e.returning)return;
 aggro(e);
 if(guarding(e)&&!stun){d*=.48;if(e.hurt<=0)num({...e,y:e.y-22},'Блок','#a8daff')}
 if(e.t==='lord'&&e.stage==='rest'&&e.serial>0)d*=1.18;
 if(e.trait==='Панцирь'&&!e.guardBreak&&e.health>e.maxHp*.55)d*=.68;
 if(e.health<e.maxHp*.35)d*=1+.03*arms(8);
 d*=auraFactor('out')*(e.boss||e.elite?auraFactor('hunt')*gearFactor('hunt'):1);
 let crit=Math.random()<min(1,critRate()/100+critChance);
 d=round(d*(crit?1.65+.03*arms(17)+critDamage:1));e.health-=d;e.hurt=.14;e.slow=max(e.slow,e.t==='lord'?0:e.boss?min(.17,stun*.22):stun);
 num(e,d+(crit?'!':''),crit?'#ffcd58':'#fff4db');blast(e,stun?'#a8faff':'#ffae5a',crit?12:6);
 if(e.health>0)return;
 if(e.peak)return peakReward(e);
 if(e.contest)return winDuel(e);
 if(e.boss)bossStoneDrop(e);
 if(e.t==='lord'&&P.won){
  blast(e,'#fff2ac',18);P.hp=hpMax();P.mp=mpMax();transition('win');ring();save();return
 }
 if(e.t==='ashwolf')hazard(e.x,e.y,69,.94,21*e.strength);
 if(e.trialUnit){if(target===e)target=null;blast(e,'#a8faff');return}
 if(e.trait==='Взрыв')hazard(e.x,e.y,62,.91,20*e.strength);
 if(arms(4))recoverLife(arms(4));
 awardWolfXP(e);
 rollEquipment(e);gemReward(e);grant(huntXP(e));blast(e,'#fff2ac',18);tone(215,42,.32,.07,'triangle');
 if(e.hunt!=null)huntClear(e);
 else if(e.boss){
 P.gold+=e.lv*10;P.potions+=2;P.hp=hpMax();P.mp=mpMax();ring();
 if(e.id!==3){P.seals.push(e.id);if(mark&&dist(mark,shrines[e.id])<200)mark=null;
 notifyHero('Осколок зари  ·  '+P.seals.length+' из 3  ·  Новая запись [C]');
 if(P.seals.length===3){mark={...shrines[3]};notifyHero('Врата открыты  ·  Голос из Звонцов [C]')}}
 else {P.won=true;mark=null;transition('win')}
 }else {P.kills.push(e.id);let val=coinReward(e);P.gold+=val;num({...e,y:e.y+36},'+'+val,'#ffcf65');if(e.id%5===0)drops.push({x:e.x,y:e.y,life:55})}
 if(target===e){target=null;mouse.down=false}refreshQuests();save()
}
function armorPercent(){return P.armor*8}
function damage(v){
 if(P.inv>0||mode!=='play')return;
 let n=max(1,round(v*damageTaken()*(P.shield>0?(P.guardRune.perks.includes(50)?.15:.30):1)));let ward=min(P.barrier||0,n);P.barrier-=ward;n-=ward;P.hp=max(0,P.hp-n);P.inv=.39;P.hurt=.2;blood=.32;shake=3;
 if(n>0&&trial?.id===24)stopTrial('Колба разбита. Возьмите новую на западном берегу');
 tone(128,37,.2,.085,'triangle');blast(P,'#fa5346');num(P,'−'+n,'#ff7e68');
 if(P.shield>0&&P.hp>0){const r=P.guardRune.perks.includes(24)?129:92;effect('wave',P.x,P.y,'#ffda67',.27,0,r);for(let e of accessibleEnemies(P,r))gemHit(e,power()*.73*P.guardRune.scale,0,P.guardRune)}
 if(P.hp<=0){transition('dead');tone(240,40,1,.08)}
}
function angle(a,b){return atan2(b.y-a.y,b.x-a.x)}
function diff(a,b){return abs(atan2(sin(a-b),cos(a-b)))}
function aim(){
 let m=worldMouse(),best=90,e=null;
 for(let q of mobs){if(q.health<=0||abs(q.x-P.x)>383||abs(q.y-P.y)>383||dist(P,q)>383)continue;
 let d=hypot(m.x-q.x,m.y-q.y+(q.boss?52:26));if(d<best){best=d;e=q}}
 return angle(P,e||m)
}
function strike(a){
 if(P.cd>0||P.step>0)return;
 aimHero(a);
 if(P.job!==0){longStrike(a);return}
 P.combo=(time-P.last<.79?P.combo%3+1:1);P.last=time;let heavy=P.combo===3;
 P.cd=(heavy?.47:.307)/(1+.02*arms(3)+.01*legacyRank(6));P.swing=.22;
 let reach=heavy?78:65;
 if(heavy){
  weaponCombo();
  if(arms(9))effect('wave',P.x,P.y,'#88f9eb',.28,0,reach);
  if(arms(15))for(let i=-1;i<=1;i++)projectile(P,a+i*.34,289,power()*.64,'#ffb451',1,'hammer',{pierce:true,weapon:true})
 }
 effect('slash',P.x,P.y,'#b6fff1',.23,a,reach);
 tone(heavy?340:540,70,.14,.05,'triangle');
 for(let e of mobs)if(e.health>0&&abs(e.x-P.x)<reach+12&&dist(e,P)<reach+(e.boss?11:0)&&clearWay(P,e)&&(heavy&&arms(9)||dist(e,P)<24||diff(angle(P,e),a)<(heavy?1.68:1.23))){
 weaponHit(e,power()*(heavy?1.5:1));shake=heavy?2.3:.9;tone(800,250,.09,.028,'square')
 }
}
function shot(o,a,speed,damage,enemy,c,life=1.5,kind='orb'){bullets.push({x:o.x,y:o.y,a,speed,damage,enemy,c,life,kind})}
function cast(){castSkill(0)}
function nova(){castSkill(1)}
function motion(){let x=+(keys.KeyD||keys.ArrowRight||0)-+(keys.KeyA||keys.ArrowLeft||0),y=+(keys.KeyS||keys.ArrowDown||0)-+(keys.KeyW||keys.ArrowUp||0);return{x,y}}
function dash(){
 if(P.dash>0)return;
 let m=motion(),a=m.x||m.y?atan2(m.y,m.x):aim();
 P.step=.175;if(legacyRank(7))addBarrier(.35*legacyRank(7));P.dash=dashDelay();P.inv=.33+.04*arms(10);P.dx=cos(a);P.dy=sin(a);turnHero(P.dx,P.dy);
 if(arms(13)){
  if(P.job===0){effect('wave',P.x,P.y,'#ffc78b',.25,0,88);for(let e of accessibleEnemies(P,88))if(!e.airborne&&e.t!=='lord')e.slow=max(e.slow,e.boss?.14:.72)}
  if(P.job===1)P.dashHaste=2
 }
 target=route=null;tone(300,55,.19,.04,'triangle')
}
function potion(){
 if(P.flask>0&&combatBoss())return;
 if(P.hp===hpMax()){notifyHero('Здоровье уже восстановлено');return}
 if(P.potions===0){notifyHero('Соберите златоцвет или отдохните у огня');return}
 let n=min(hpMax()-P.hp,round(.56*hpMax()));P.hp+=n;P.potions--;P.flask=combatBoss()?4:0;num(P,'+'+n,'#76ffbb');blast(P,'#57ffb2');tone(330,660,.32);save()
}
// Find a walkable route around solid scenery for a single click.
// Hold the button to steer continuously, or use the movement keys.
function routeAround(goal,range,agent=P,unit=dist(agent,goal)<88?4:12,budget=3800){
 // A short click across the palisade may need to go all the way to a gate.
 if(wallBuilt&&throughStockade(agent.x,agent.y,goal.x-agent.x,goal.y-agent.y)){
  unit=12;budget=max(budget,6500)
 }
 const sx=agent.x,sy=agent.y,cols=8192,tag=(a,b)=>a+cols*b;
 let pq=[],lookup=new Map();
 function push(n){
  let i=pq.length;pq.push(n);
  while(i){let j=(i-1)>>1;if(pq[j].score<=n.score)break;pq[i]=pq[j];i=j}
  pq[i]=n
 }
 function pop(){
  let n=pq[0],q=pq.pop();if(!pq.length)return n;
  let j=0;while(2*j+1<pq.length){let h=2*j+1;if(h+1<pq.length&&pq[h+1].score<pq[h].score)h++;if(pq[h].score>=q.score)break;pq[j]=pq[h];j=h}
  pq[j]=q;return n
 }
 let first={x:sx,y:sy,i:0,j:0,cost:0,score:0},best=first,bestD=dist(first,goal);
 push(first);lookup.set(0,first);
 for(let n=0;n<budget&&pq.length;n++){
  let cur=pop();if(cur.checked)continue;cur.checked=true;
  let d=dist(cur,goal);if(d<bestD){bestD=d;best=cur}
  if(d<=max(.72*unit,range)&&!throughStockade(cur.x,cur.y,goal.x-cur.x,goal.y-cur.y)&&(!(goal.t||agent!==P)||clearWay(cur,goal))){best=cur;break}
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   if(!a&&!b)continue;
   let i=cur.i+a,j=cur.j+b,k=tag(i,j),old=lookup.get(k),cost=cur.cost+unit*(a&&b?1.4142:1);
   if(old&&(old.checked||old.cost<=cost))continue;
   let x=sx+i*unit,y=sy+j*unit;
   if(!old&&solid(agent,x,y)){lookup.set(k,{checked:true});continue}
   if(!clearWay(cur,{x,y}))continue;
   let q={i,j,x,y,cost,score:cost+1.09*hypot(x-goal.x,y-goal.y),prev:cur};
   lookup.set(k,q);push(q)
  }
 }
 let path=[];for(let q=best;q.prev;q=q.prev)path.push({x:q.x,y:q.y});
 return path.reverse()
}
let trail=[],aimAt=null,nextPlan=0;
function planTo(o,reach){
 trail=[];aimAt=o;nextPlan=time+.45;
 if(throughStockade(P.x,P.y,o.x-P.x,o.y-P.y)||o.t&&!clearWay(P,o)){trail=routeAround(o,reach);return}
 let n=dist(P,o),ux=(o.x-P.x)/n,uy=(o.y-P.y)/n;
 for(let t=2;t<n-reach;t+=n<100?2:5)if(solid(P,P.x+ux*t,P.y+uy*t)){trail=routeAround(o,reach);break}
}
function walkTo(o,click=false){
 let d=dist(P,o),a=angle(P,o);
 if(click&&o.t&&d<kit().range&&clearWay(P,o)&&!inSanctuary()){P.walk=0;strike(a);return false}
 if(click&&o.k&&d<51&&!throughStockade(P.x,P.y,o.x-P.x,o.y-P.y)){use(o);return false}
 if(d<3)return false;
 let reach=click?(o.t?kit().range-6:46):0;
 if(o.t&&inSanctuary())reach=5;
 if(aimAt!==o||time>=nextPlan&&o.t)planTo(o,reach);
 // Reach the actual corner before turning. Even a one-pixel shortcut can
 // push a diagonal step inside a tree and cancel an otherwise valid path.
 while(trail.length&&dist(P,trail[0])<.04)trail.shift();
 if(trail.length)a=angle(P,trail[0]);
 let old={x:P.x,y:P.y};
 advance(cos(a),sin(a),trail[0]);
 if(dist(old,P)<.025){
  if(!trail.length||time>=nextPlan){trail=routeAround(o,reach);nextPlan=time+.42;if(trail.length)return true}
  else if(dist(P,trail[0])<4){trail.shift();return true}
  if(!mouse.down){target=route=null;notifyHero('Путь преграждает препятствие')}
  return false
 }
 return true
}
function advance(x,y,corner){
 let v=runSpeed()*(1+max(P.dashHaste>0?.2:0,P.windTime>0?P.windBuff/100:0))*(P.web>0?.52:1)*stepDt/(hypot(x,y)||1);
 if(corner){
  const end=dist(P,corner)<=v?corner:{x:P.x+x*v,y:P.y+y*v};
  if(clearWay(P,end)&&!solid(P,end.x,end.y)){P.x=end.x;P.y=end.y}
 }else move(P,x*v,y*v);
 turnHero(x,y);P.walk+=stepDt*10
}
let stepDt=0;
function playerUpdate(dt){
 stepDt=dt;
 if(P.flask>0)P.flask=combatBoss()?max(0,P.flask-dt):0;
 for(let k of ['cd','dash','swing','inv','hurt'])P[k]=max(0,P[k]-dt);
 P.mp=min(mpMax(),P.mp+dt*manaPerSec());
 let m=motion();
 if(P.step>0){P.step-=dt;move(P,P.dx*dt*470,P.dy*dt*470);effect('dust',P.x,P.y-12,'#78fce0',.25,0,4);return}
 if(m.x||m.y){advance(m.x,m.y);target=route=null}
 else if(target){
 if(target.health<=0||target.k&&!writable().includes(target))target=null;
 else walkTo(target,true)
 }else if(route){if(!walkTo(route))route=null}
 else P.walk=0;
 if(keys.KeyJ||keys.ShiftLeft&&mouse.down||mouse.down&&(m.x||m.y))strike(aim());
 if(mouse.right||keys.KeyK)cast();
 if(mouse.down&&!target&&!(m.x||m.y)&&!keys.ShiftLeft){let c=worldMouse();if(hypot(c.x-P.x,c.y-P.y)>25){if(!route||dist(route,c)>17)route=c;}else {strike(aim());route=null}}
 if(mark&&dist(P,mark)<58){mark=null;questTarget=nextObjective(P.tracked-1)}
}
function update(dt){
 time+=dt;P.elapsed+=dt;tick+=dt;nt=max(0,nt-dt);zt=max(0,zt-dt);blood=max(0,blood-dt);shake=max(0,shake-16*dt);
 updatePowers(dt);if(mode!=='play')return;playerUpdate(dt);if(mode!=='play')return;
 updateWolf(dt);if(mode!=='play')return;
 for(let e of mobs)if(abs(P.x-e.x)<510&&abs(P.y-e.y)<510||e.locked||e.returning)enemyUpdate(e,dt);
 advanceTrial(dt);
 tickGems(dt);gearUpdate(dt);if(stoneToast&&(stoneToast.life-=dt)<=0)stoneToast=null;
 for(let b of bullets){
 if(b.follow?.health>0)b.a=angle(b,b.follow);
 b.life-=dt;
 const next={x:b.x+cos(b.a)*dt*b.speed,y:b.y+sin(b.a)*dt*b.speed};
 if(!clearWay(b,next)){b.life=0;blast(b,b.c,4);continue}
 b.x=next.x;b.y=next.y;
 projectileHit(b);if(mode!=='play')break
 }
 for(let t of drops){t.life-=dt;if(dist(t,P)<38){P.potions++;t.life=0;num(P,'+1 зелье','#ffb9ae')}}
 for(let t of fx){t.life-=dt;t.x+=t.vx*dt;t.y+=t.vy*dt}
 for(let t of floaters){t.life-=dt;t.y-=dt*40}
 fx=fx.filter(e=>e.life>0);floaters=floaters.filter(e=>e.life>0);drops=drops.filter(e=>e.life>0);
 mobs=mobs.filter(e=>e.health>0);bullets=bullets.filter(e=>e.life>0);
 camera.x=mix(camera.x,P.x,min(1,dt*9));camera.y=mix(camera.y,P.y,min(1,dt*9));
 let a=area(P);if(zone!==a){zone=a;zt=2.5}
 if(saveDelay>0){saveDelay-=dt;if(saveDelay<=0)save()}
 realSave+=dt;if(realSave>6)save()
}
function pointClick(){
 let m=worldMouse(),q=null,best=40;
 for(let e of mobs){
 if(abs(e.x-m.x)>(e.t==='frostwyrm'?108:74))continue;
 let dy=(e.y-m.y)*YS,d=hypot(m.x-e.x,dy-clamp(dy,e.boss?34:16,e.t==='frostwyrm'?112:e.t==='lord'?99:e.boss?60:31))-(e.t==='frostwyrm'?46:e.t==='lord'?28:e.boss?10:0);
 if(d<best&&e.health>0){q=e;best=d}}
 if(!q)for(let o of writable()){
 if(abs(o.x-m.x)>28)continue;
 let dy=(o.y-m.y)*YS,d=hypot(m.x-o.x,dy-(o===stormGate||o.k==='peak'?clamp(dy,0,90):o.k==='bell'?clamp(dy,0,71):o.k==='sage'||o.k==='smith'||o.name?clamp(dy,14,51):o.k==='quest'||o.k==='trial'?clamp(dy,0,65):o.k==='altar'?clamp(dy,12,31):6));
 if(d<min(best,26)){q=o;best=d}}
 return q
}
function leftClick(){
 let q=pointClick(),m=worldMouse();target=route=null;
 if(keys.ShiftLeft||keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD){strike(aim());return}
 if(q){if(q.k&&dist(P,q)<56){mouse.down=false;use(q)}else{target=q;if(q.t&&dist(P,q)<kit().range&&clearWay(P,q)&&!inSanctuary())strike(angle(P,q))}}
 else if(dist(P,m)<57)strike(aim());else {route=m;effect('wave',m.x,m.y,'#f6e4a6',.3,0,14)}
}

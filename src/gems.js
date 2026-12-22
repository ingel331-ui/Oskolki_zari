'use strict';
// Active stones are indexed by class, supports share the collection.
// Store the best copy and recycle redundant drops into dust.
const rarity=['Обычный','Необычный','Редкий','Эпический','Легендарный'];
const jewelColors=['#c4d6e5','#81ebac','#61bcff','#d29aff','#ffb552'];
const cuts=[0,12,27,46,72],polish=[4,10,22,45];
const runestones=[
 ['Ярость',14,6,'к урону умения','%'],
 ['Быстрый такт',12,4,'к скорости восстановления','%'],
 ['Тихий омут',18,7,'к экономии маны','%'],
 ['Красная нить',5,2,'здоровья за применение',''],
 ['Грозовая жила',28,9,'урона на соседнюю цель','%'],
 ['Горный хрусталь',8,3,'щита за применение',''],
 ['Пепел',14,5,'доп. урона огнём за 2 с','%'],
 ['Иней',25,10,'с заморозки при ударе','']
];
const unlocks=[2,5,8];
const pathsOfPower=[
 [['Точный глаз','Шанс крита +11 п. п.'],['Закалка','Входящий урон снижен на 13%'],['Поток','Мана восстанавливается на 4 ед./с быстрее']],
 [['Трофей','Убийство лечит на 4 ед.'],['Мираж','У рывка дольше защита и короче откат'],['Огранщик','За каждый выпавший камень +1 пыль']],
 [['Приговор','Урон +40% по целям со здоровьем ниже 35%'],['Сталь','Сила оружия +14'],['Мастер рун','Урон всех умений +22%']]
];
const extraSkills=[
 [['fault','Разлом земли',20,2.8,'Три удара расходятся по линии перед воином.','Удар'],['tempest','Молотопад',26,4.1,'Восемь огненных молотов летят сквозь врагов.','Пробитие']],
 [['plague','Сад праха',23,4.2,'Ядовитое облако следует за выбранной целью.','Мор'],['requiem','Колокол душ',25,3.7,'От каждого скелета и героя расходится ударная волна.','Призыв']],
 [['flock','Соколиный зов',21,2.2,'Стрелы летят в пять ближайших противников.','Залп'],['sun','Солнечный шип',22,2.6,'Стрела пробивает цель и взрывается при каждом попадании.','Огонь']]
];
professions.forEach((p,i)=>p.skills.push(...extraSkills[i]));
// Shared supports keep their original IDs. Four additional supports are exclusive to each profession.
runestones.push(
 ['Охотник',12,4,'урона элите и боссам','%'],
 ['Отсечка',18,6,'урона при здоровье цели ниже 35%','%'],
 ['Отлив',2,1,'маны за первое попадание',''],
 ['Азарт',4,2,'к шансу критического удара','%'],
 ['Натиск',10,4,'урона в пределах 9 м','%'],
 ['Раскол',18,6,'урона по соседям при первом ударе','%'],
 ['Бастион',1,.5,'от макс. здоровья в щит при применении','%'],
 ['Разгон',25,10,'с к восстановлению рывка при попадании',''],
 ['Кровопийца',1,.5,'здоровья при первом попадании','%'],
 ['Порча',45,15,'с проклятия при первом ударе (+35% урона)',''],
 ['Легион',12,4,'урона, пока жив хотя бы один скелет','%'],
 ['Эктоплазма',24,7,'урона сгустком при первом ударе','%'],
 ['Дальнобой',12,4,'урона с дистанции от 13 м','%'],
 ['Попутный ветер',10,4,'скорости на 1,6 с после применения','%'],
 ['Рикошет',18,6,'урона ещё двум целям при первом ударе','%'],
 ['Первая кровь',18,6,'урона при здоровье цели выше 70%','%']
);
const socketLevels=[1,4,30];
const socketIndex=(job,slot,k)=>k===2?12+job*2+slot:job*4+slot*2+k;
const supportFor=(job,i)=>i>=0&&i<runestones.length&&(i<12||floor((i-12)/4)===job);
const supportPool=professions.map((_,j)=>runestones.map((_,i)=>i).filter(i=>supportFor(j,i)));
const masteryLevels=Array.from({length:10},(_,i)=>(i+1)*10);
function chosen(lv){return P.mastery?.[P.job*10+lv/10-1]??-1}
function focused(lv,slot){return P.level>=lv&&chosen(lv)===slot}
function trained(lv){return focused(lv,2)}
function currentSkill(slot){return kit().skills[P.loadout[2*P.job+slot]]}
function pickMastery(lv,n){
 if(!masteryLevels.includes(lv)||P.level<lv||![0,1,2].includes(n))return;
 P.mastery[P.job*10+lv/10-1]=n;save();tone(374,741,.24)
}
// Each skill has its own upgrades at 10, 40 and 100. The other rows
// specialise one of the two hotkeys or the profession's weapon.
const disciplines={
 fire:['Взрыв на 30% шире','Скорость шара +35%','Два боковых шара с 35% урона'],
 ice:['Радиус волны +22%','Заморозка дольше на 0,8 с','Повторная волна с 55% урона'],
 spin:['Радиус вихря +22%','Ещё один взмах','Ещё 3 быстрых взмаха'],
 ward:['Щит действует на 0,6 с дольше','Радиус отпора +40%','Щит поглощает 85% урона'],
 fault:['Радиус разлома +25%','Четвёртый удар по линии','Второй разлом с 50% урона'],
 tempest:['Ещё два молота','Скорость молотов +35%','Второе кольцо с 55% урона'],
 raise:['Скелеты живут ещё 6 с','Скелеты бьют на 20% чаще','Третий скелет в отряде'],
 siphon:['Радиус жатвы +25%','Лечение усилено на 35%','Вторая жатва с 55% урона'],
 hex:['Радиус печати +25%','Печать держится ещё 1,5 с','Печать следует за целью'],
 lance:['Скорость копий +30%','Копья снимают блок на 3 с','Ещё два пробивающих копья'],
 plague:['Радиус облака +25%','Облако держится ещё 1,2 с','Облако бьёт на 50% чаще'],
 requiem:['Радиус звона +25%','Оглушение дольше на 0,5 с','Второй звон с 55% урона'],
 fan:['Скорость стрел +30%','Ещё две стрелы','Стрелы пробивают врагов'],
 rain:['Радиус ливня +25%','Ещё один залп','Ещё 3 быстрых залпа'],
 trap:['Радиус взрыва +30%','Заморозка дольше на 1 с','Капкан срабатывает дважды'],
 snipe:['Скорость стрелы +28%','Блок снят ещё на 3 с','Взрыв на 7 м при попадании'],
 flock:['До семи целей за залп','Скорость соколов +35%','По два сокола с 80% урона'],
 sun:['Радиус взрыва +25%','Шип снимает блок на 3 с','Два боковых шипа с 35% урона']
};
const skillSteps={20:'Расход маны −18%',30:'Скорость восстановления +12%',50:'Шанс крита +10 п. п.',60:'При применении щит на 1,5% ОЗ',70:'Урон по элите и боссам +15%',90:'Урон +18%, если у цели <50% ОЗ'};
const weaponSteps=[
 ['Урон мечом +15%','Третий взмах даёт 5 маны','Скорость ударов мечом +12%','Третий взмах бьёт по кругу','Шанс крита мечом +10 п. п.','Третий взмах даёт щит на 3% ОЗ','Меч бьёт элиту и боссов на 15% сильнее','Рывок оглушает врагов вблизи','Меч наносит +18% урона целям с <50% ОЗ','Третий взмах выпускает 3 молота'],
 ['Урон посохом +15%','Третий сгусток даёт 7 маны','Скорость посоха +12%','Третий сгусток лечит ещё на 2% ОЗ','Шанс крита посохом +10 п. п.','Третий сгусток даёт щит на 3% ОЗ','Посох бьёт элиту и боссов на 15% сильнее','Рывок возвращает 12 маны','Посох наносит +18% урона целям с <50% ОЗ','Третий сгусток взрывается в радиусе 9 м'],
 ['Урон луком +15%','Четвёртая стрела даёт 6 маны','Скорость стрельбы +12%','Четвёртая стрела сбивает блок на 4 с','Шанс крита луком +10 п. п.','Четвёртая стрела даёт щит на 3% ОЗ','Лук бьёт элиту и боссов на 15% сильнее','После рывка +20% скорости на 2 с','Лук наносит +18% урона целям с <50% ОЗ','Четвёртый выстрел пускает 3 стрелы']
];
const techniqueNames={
 fire:['Пламя горна','Огненный след','Тройная вспышка'],ice:['Белая мгла','Вечная стужа','Эхо зимы'],
 spin:['Великая дуга','Пятый взмах','Стальная буря'],ward:['Свет зари','Дальний отпор','Стена солнца'],
 fault:['Гул земли','Четвёртый толчок','Двойной разлом'],tempest:['Град молотов','Размах','Двойная корона'],
 raise:['Долгий дозор','Рвение мёртвых','Третий часовой'],siphon:['Зов могил','Пир душ','Двойная жатва'],
 hex:['Круг тлена','Долгая печать','Неотступная тень'],lance:['Бросок кости','Пролом','Частокол'],
 plague:['Споры','Цветение','Чёрный сад'],requiem:['Дальний звон','Оцепенение','Набат'],
 fan:['Ветер в спину','Семь струн','Сквозной залп'],rain:['Широкий фронт','Седьмой залп','Свинцовая туча'],
 trap:['Ледяная крошка','Глубокая заморозка','Вторая пружина'],snipe:['Молния','Брешь','Разрывная стрела'],
 flock:['Семь соколов','Пикирование','Парная охота'],sun:['Вспышка','Раскол щита','Три луча']
};
const weaponNames=[
 ['Острый клинок','Ритм стали','Быстрая рука','Круговая сеча','Лезвие','Живая броня','Крушитель','Натиск','Последний взмах','Молот кузни'],
 ['Тёмный посох','Зов маны','Шёпот духов','Кровавый дар','Око праха','Костяной покров','Жнец','Поток душ','Погребение','Взрыв душ'],
 ['Тугая тетива','Звон тетивы','Скорострельность','Сбитый щит','Соколиный глаз','Лёгкая броня','Трофейный лук','Быстрые ноги','Верный выстрел','Тройной выстрел']
];
function masteryName(lv,n){
 if(n===2)return weaponNames[P.job][lv/10-1];
 const unique=[10,40,100].indexOf(lv);
 if(unique>=0)return techniqueNames[currentSkill(n)[0]][unique];
 return {20:'Экономия',30:'Темп',50:'Точность',60:'Защита',70:'Охота',80:['Сотрясение','Жизненная сила','Засада'][P.job],90:'Добивание'}[lv]
}
function masteryTip(lv,n){
 if(n===2)return weaponSteps[P.job][lv/10-1];
 if(lv===80)return ['Первый удар оглушает на 0,9 с','Первый удар лечит на 2% ОЗ','Первый удар наносит +30% урона'][P.job];
 return skillSteps[lv]||disciplines[currentSkill(n)[0]][[10,40,100].indexOf(lv)]
}
function addBarrier(pct){P.barrier=min(round(hpMax()*.4),P.barrier+round(hpMax()*pct/100))}
function boostMana(v){P.mp=min(mpMax(),P.mp+v)}
function weaponCombo(){
 if(trained(20))boostMana([5,7,6][P.job]);
 if(trained(60))addBarrier(3)
}
function weaponHit(e,d){
 if(inSanctuary())return;
 d*=auraFactor('weapon')*gearFactor('weapon');
 if(trained(10))d*=1.15;
 if(trained(70)&&(e.boss||e.elite))d*=1.15;
 if(trained(90)&&e.health<e.maxHp*.5)d*=1.18;
 hurt(e,d,0,trained(50)?.1:0)
}
function newJournal(){
 return {grades:Array.from({length:18+runestones.length},(_,i)=>i<18&&i%6<4?0:-1),links:Array(18).fill(-1),talents:[-1,-1,-1],
 mastery:Array(30).fill(-1),dust:0,gemCount:0,pity:0,cycle:0,defeated:0,hunts:[]}
}
function readJournal(n,o){
 if(o.v!==49)return;
 for(let i=0;i<n.grades.length;i++)if(Number.isInteger(o.grades?.[i]))n.grades[i]=clamp(o.grades[i],n.grades[i],4);
 for(let j=0;j<3;j++){
  let seen=new Set();
  for(let k=0;k<3;k++)for(let slot=0;slot<2;slot++){
   let pos=socketIndex(j,slot,k),v=o.links?.[pos];
   if(n.level>=socketLevels[k]&&Number.isInteger(v)&&supportFor(j,v)&&n.grades[18+v]>=0&&!seen.has(v)){
    n.links[pos]=v;seen.add(v)
   }
  }
 }
 n.talents=unlocks.map((lv,i)=>n.level>=lv&&[0,1,2].includes(o.talents?.[i])?o.talents[i]:-1);
 n.mastery=n.mastery.map((_,i)=>n.level>=masteryLevels[i%10]&&[0,1,2].includes(o.mastery?.[i])?o.mastery[i]:-1);
 n.cycle=min(6,floor(n.cycle));n.dust=floor(n.dust)
}
function talent(t,n){return P?.level>=unlocks[t]&&P.talents[t]===n}
function supportValue(i){return runestones[i][1]+max(0,P.grades[18+i])*runestones[i][2]}
function gemIndex(slot){return P.job*6+P.loadout[P.job*2+slot]}
function craftRune(slot){
 let s=Array(runestones.length).fill(0);
 for(let k=0;k<3&&P.level>=socketLevels[k];k++){
  let i=P.links[socketIndex(P.job,slot,k)];
  if(supportFor(P.job,i))s[i]=supportValue(i)
 }
 let perks=masteryLevels.filter(lv=>focused(lv,slot));
 return {slot,s,perks,first:true,scale:(1+cuts[P.grades[gemIndex(slot)]]/100)*(1+s[0]/100)*(talent(2,2)?1.22:1)}
}
function equipped(slot){
 let spec=currentSkill(slot).slice(),{s}=craftRune(slot);
 spec[2]=Math.ceil(spec[2]*(1-s[2]/100)*(focused(20,slot)?.82:1));
 spec[2]=round(spec[2]*(1-P.stoneBonus[6]/100)*100)/100;
 spec[3]=round(spec[3]/(1+s[1]/100)/(focused(30,slot)?1.12:1)*(1-P.stoneBonus[1]/100)*100)/100;
 return spec
}
let gemFX=[],recentGem=[],gemSide=0,pickSocket=0,focusStone=-1,stonePage=0;
function setStone(i){
 if(!supportFor(P.job,i)||P.grades[18+i]<0||P.level<socketLevels[pickSocket])return;
 const pos=socketIndex(P.job,gemSide,pickSocket),prev=P.links[pos];
 for(let a=0;a<2;a++)for(let k=0;k<3;k++){
  let index=socketIndex(P.job,a,k);if(P.links[index]===i)P.links[index]=-1
 }
 P.links[pos]=prev===i?-1:i;focusStone=i+18;
 tone(440,885,.25);save()
}
function polishStone(i){
 let t=P.grades[i];if(t<0||t>=4||P.dust<polish[t])return;
 P.dust-=polish[t];P.grades[i]++;ring();save()
}
function stoneName(i){return i<18?professions[floor(i/6)].skills[i%6][1]:runestones[i-18][0]}
// Change only the width of the blue band after the minimum grade is applied.
// Rare support rolls are 90% as frequent. Epic and legendary bands stay fixed.
function stoneRoll(e,support=false,minimum=0,r=Math.random()){
 const luck=min(.26,(e.lv||1)*.0028+P.cycle*.019+(e.elite?.055:0));
 const legendary=.009+luck*.13,epic=.062+luck*.5;
 if(minimum===4||r<legendary)return 4;
 if(minimum===3||r<epic)return 3;
 const upper=minimum===2?1:.23+luck;
 const rareEnd=support?epic+.9*(upper-epic):upper;
 if(r<rareEnd)return 2;
 return minimum>=1||r<.57+luck?1:0
}
function gemReward(e){
 P.pity++;
 if(!e.elite&&!e.boss&&P.gemCount>=2&&P.pity<9&&Math.random()>.245)return;
 let extra=[4,5].map(i=>P.job*6+i).filter(i=>P.grades[i]<0);
 let idx=P.gemCount===0?4+18:extra.length&&(P.gemCount===1||P.gemCount===5||e.boss)?extra[0]:
  Math.random()<.54?18+supportPool[P.job][floor(Math.random()*supportPool[P.job].length)]:P.job*6+floor(Math.random()*6);
 let minimum=max(P.gemCount<=1?1:0,e.boss?e.t==='lord'?4:e.hunt!=null||e.id===2?3:2:e.elite?1:0);
 let quality=stoneRoll(e,idx>=18,minimum);
 P.gemCount++;P.pity=0;
 let previous=P.grades[idx],dust=(previous>=0?[1,2,4,8,16][min(quality,previous)]:0)+(talent(1,2)?1:0);
 if(P.sifting>0){P.sifting--;dust+=2;if(!P.sifting)notifyHero('Заказ «Сборщик пыли» завершён')}
 P.grades[idx]=max(quality,previous);P.dust+=dust;
 let col=jewelColors[quality],tag=previous<0?'Новый':previous<quality?'Улучшен':'Повтор';
 recentGem.unshift({idx,quality,dust,tag,life:4.4});recentGem.length=min(3,recentGem.length);
 gemFX.push({x:e.x,y:e.y,life:1.25,quality,idx});effect('wave',e.x,e.y,col,.41,0,33);tone(499+quality*90,910+quality*170,.36,.04)
}
// Resolve at impact so summoned allies and lingering effects always use
// the equipped sigil. Secondary hits receive the modifier only once.
function skillHit(e,d,stun=0,crit=0,slot=-1){
 hurt(e,d*auraFactor('spell')*gearFactor('spell')*stoneDamage(slot,e),stun,crit+P.stoneBonus[3]/100)
}
function tickGems(dt){
 for(let r of recentGem)r.life-=dt;
 recentGem=recentGem.filter(r=>r.life>0);for(let q of gemFX)q.life-=dt;gemFX=gemFX.filter(q=>q.life>0);
 for(let e of mobs)if(e.burn>0&&e.health>0){
  e.burn-=dt;if((e.ember-=dt)<=0){e.ember=.5;skillHit(e,e.burnPower,0,0,e.burnSlot);blast(e,'#ff6831',3)}
 }
}
function gemHit(e,d,stun=0,m){
 if(inSanctuary())return;
 if(!m||m.echo||e.health<=0||e.airborne)return skillHit(e,d,stun,0,m?.slot);
 let s=m.s,first=m.first,skill=lv=>m.perks.includes(lv);
 // The rune is shared by all hits, summons and delayed effects of one cast.
 m.first=false;
 if(first){
  if(s[10])boostMana(s[10]);
  if(s[15])P.dash=max(0,P.dash-s[15]/100);
  if(s[16])recoverLife(hpMax()*s[16]/100);
  if(s[17])e.hex=max(e.hex,s[17]/100);
  if(skill(80)){
   if(P.job===0)stun+=.9;
   if(P.job===1)recoverLife(.02*hpMax());
   if(P.job===2)d*=1.3
  }
 }
 let bonus=0;
 if(e.boss||e.elite)bonus+=s[8]+(skill(70)?15:0);
 if(e.health<e.maxHp*.35)bonus+=s[9];
 if(e.health<e.maxHp*.50&&skill(90))bonus+=18;
 if(s[12]&&dist(P,e)<=90)bonus+=s[12];
 if(s[18]&&allies.some(a=>a.life>0))bonus+=s[18];
 if(s[20]&&dist(P,e)>=130)bonus+=s[20];
 if(e.health>e.maxHp*.70)bonus+=s[23];
 d*=1+bonus/100;
 if(s[6]){e.burnSlot=m.slot;e.burn=2;e.ember=.48;e.burnPower=max(1,s[6]*d/400)}
 skillHit(e,d,max(stun,s[7]*.01),s[11]*.01+(skill(50)?.1:0),m.slot);
 if(first&&s[19]&&e.health>0)
  projectile(P,angle(P,e),363,d*s[19]*.01,'#90f1eb',1.55,'soul',{follow:e,rune:{slot:m.slot,echo:true}});
 if(first&&s[13]){
  effect('wave',e.x,e.y,'#ffbf69',.32,0,93);
  for(let q of accessibleEnemies(e,93))if(q!==e)skillHit(q,d*s[13]/100,0,0,m.slot)
 }
 if(s[4]||first&&s[22]){
  let group=accessibleEnemies(e,first&&s[22]?156:121).filter(q=>q!==e&&!q.airborne);
  if(s[4]&&group[0]&&dist(group[0],e)<121){
   const q=group[0];effect('arc',e.x,e.y,'#71dbff',.19,angle(e,q),dist(e,q));skillHit(q,d*s[4]*.01,0,0,m.slot)
  }
  if(first&&s[22])for(let q of group.filter(v=>v.health>0).slice(0,2)){
   effect('arc',e.x,e.y,'#8effb6',.24,angle(e,q),dist(e,q));skillHit(q,d*s[22]*.01,0,0,m.slot)
  }
 }
}
function aftershock(o,r,dmg,wait,rune,c){
 fields.push({kind:'fault',x:o.x,y:o.y,r,total:wait,life:wait,c,dmg,rune,pulse:0})
}
function castExtra(id,a,x,y,dmg,rune,victim){
 const wide=rune.perks.includes(10),strong=rune.perks.includes(40),master=rune.perks.includes(100);
 if(id==='fault'){
  for(let j=0;j<(strong?4:3);j++){
   let d=44+64*j,p={x:P.x+cos(a)*d,y:P.y+sin(a)*d},r=wide?69:55;
   if(!clearWay(P,p))break;
   aftershock(p,r,dmg*1.28,.16+j*.2,rune,'#ffad46');
   if(master)aftershock(p,r,dmg*.64,.68+j*.2,rune,'#ff6938')
  }
 }else if(id==='tempest'){
  const n=wide?10:8;
  for(let j=0;j<n;j++){
   projectile(P,a+TAU*j/n,strong?355:263,dmg*1.46,'#ff8e34',1.08,'hammer',{pierce:true,rune});
   if(master)projectile(P,a+TAU*(j+.5)/n,strong?296:220,dmg*1.46*.55,'#ffcc64',1.3,'hammer',{pierce:true,rune})
  }
 }else if(id==='plague'){
  placeField('plague',x,y,wide?99:79,strong?5:3.8,master?.62/1.5:.62,dmg*.48,'#a1ff69');
  let f=fields[fields.length-1];f.follow=victim||accessibleEnemies({x,y},90)[0];f.rune=rune
 }else if(id==='requiem'){
  for(let s of [P,...allies]){
   let r=wide?170:136,hit=dmg*(s===P?1.62:.81);
   effect('wave',s.x,s.y,'#b791ff',.53,0,r);
   for(let e of accessibleEnemies(s,r))gemHit(e,hit,strong?.99:.49,rune);
   if(master)aftershock(s,r,hit*.55,.46,rune,'#b791ff')
  }
 }else if(id==='flock'){
  let flock=accessibleEnemies(P,310).slice(0,wide?7:5);
  for(let e of flock)for(let extra=0;extra<(master?2:1);extra++)
   projectile(P,angle(P,e),(strong?525:389)*(extra?.76:1),dmg*1.42*(master?.8:1),'#a9ffe1',1.55,'arrow',{rune,follow:e})
 }else if(id==='sun'){
  for(let j of master?[-1,0,1]:[0])projectile(P,a+j*.225,410,dmg*1.59*(j?.35:1),'#ffb553',1.18,'snipe',{pierce:true,splash:wide?93:74,rune,breaks:strong?3:0})
 }
 tone(620,124,.37,.068,'triangle')
}
// Cut and light each gem in a little metal setting, with a distinct sign for each support.
function jewel(x,y,r,id,q){
 let c=q<0?'#606373':jewelColors[q],type=id<18?6:8;
 ctx.save();ctx.translate(x,y);glow(0,0,r*1.7,c+'42');
 let p=(i,k=1)=>[cos(TAU*i/type-PI/2)*r*k,sin(TAU*i/type-PI/2)*r*k*1.08];
 function facet(pts,col,stroke){
  ctx.beginPath();for(let v of pts)ctx.lineTo(...v);ctx.closePath();ctx.fillStyle=col;ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}
 }
 let sides=Array.from({length:type},(_,i)=>i);
 facet(sides.map(i=>p(i,1.14)),'#101219','#ac8151');
 for(let i of sides){
  let a=p(i),b=p(i+1),t=p(i+.5,.64),v=p(i-.5,.64);
  facet([a,b,t],c);facet([a,b,t],['#ffffff26','#19222e72','#091b32aa','#00071388','#2924379a','#ffffff62','#fff2db6b','#ffffff90'][i]);
  facet([t,a,v],i%2?c:'#1d3542','#07182899')
 }
 facet(sides.map(i=>p(i+.5,.64)),grad(-r,-r,r,r,c,'#112035','#030812'),c+'ad');
 ctx.strokeStyle='#f8f6cc';ctx.lineWidth=1.6;
 if(q<0){center('?',0,0,r*.85,faint,true,true)}
 else if(id<18)drawIcon(professions[floor(id/6)].skills[id%6][0],0,-2,r*1.28);
 else{
  ctx.scale(r/20,r/20);
  let marks=[[[0,-10],[3,-3],[9,0],[3,3],[0,10],[-3,3],[-9,0],[-3,-3]],[[-8,-7],[-2,0],[-8,7],[-1,7],[7,0],[0,-7]],[[0,-10],[7,2],[5,7],[0,9],[-5,7],[-7,2]],[[-8,-6],[-4,-9],[0,-5],[5,-9],[9,-5],[8,1],[0,9],[-9,-1]],[[4,-11],[-7,1],[-1,1],[-4,11],[8,-3],[1,-3]],[[-8,-7],[0,-10],[8,-7],[7,4],[0,11],[-7,4]],[[0,-11],[7,0],[8,6],[3,9],[-4,9],[-8,2],[-5,-5],[-3,0]],[[0,-11],[2,-3],[9,-6],[4,0],[10,6],[2,3],[0,11],[-2,3],[-10,6],[-4,0],[-9,-6],[-2,-3]]];
  if(id<26)facet(marks[id-18],'#fff2be','#a08359')
  else{
   const symbols=['-9,8 0,-9 9,8 0,3','-7,-8 6,-8 -6,8 7,8','8,-4 2,-9 -7,-5 -7,5 0,9 7,4 1,1',
    '-9,-7 9,7 0,0 8,-8 -8,8','-9,8 0,-8 9,8 0,1 -9,8','-9,0 -1,-9 -3,-1 8,-5 0,9 2,1 -9,0',
    '-8,-3 0,-9 8,-3 8,6 0,10 -8,6 -8,-3','-8,6 -2,-6 2,6 8,-6','0,-9 -7,3 -3,9 3,9 7,3 0,-9',
    '-8,-6 0,8 8,-6 0,-2 -8,-6','-8,-8 -8,6 0,9 8,6 8,-8 0,1 -8,-8','-8,5 -3,-7 3,-7 8,5 0,2 -8,5',
    '-8,-8 7,0 -8,8 0,0 -8,-8','-8,8 0,0 -8,-8 0,0 8,0 2,6','-8,-7 -3,8 8,-6 2,-6 8,-6 8,0','-7,7 0,-9 7,7 0,3 -7,7'];
   ctx.beginPath();ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=2.25;
   for(let point of symbols[id-26].split(' '))ctx.lineTo(...point.split(',').map(Number));
   ctx.stroke()
  }
 }
 ctx.restore()
}
function extraIcon(id){
 if(id==='fault')for(let j=0;j<3;j++){let x=(j-1)*9;poly('#e47131',x-5,10,x+3,-14+4*abs(j-1),x+4,8);ln('#ffdf7d',x-5,9,x+3,-13+4*abs(j-1),2)}
 if(id==='tempest'){for(let i=0;i<4;i++){let a=i*PI/2;g.save();g.rotate(a);ln('#ffb663',0,0,10,-5,2);box('#ffdf99',9,-10,5,10);g.restore()}}
 if(id==='plague'){for(let i=0;i<6;i++)oval('#67a450',8*cos(i),8*sin(i),6,6);skull(0,0,1,'#d0ffa3')}
 if(id==='requiem'){oval('#f0c474',0,8,4,4);poly('#ba83ff',-13,8,-8,2,-7,-9,0,-13,7,-9,8,2,13,8);box('#ffe1a1',-11,6,23,3);box(bone,-2,-14,5,3)}
 if(id==='flock')for(let d of [-1,1])for(let i=0;i<4;i++)ln(i%2?'#a1f4e6':'#faf6cc',0,11-i*4,d*(8+i*2),-2-i*4,2);
 if(id==='sun'){oval('#ff931c',0,0,9,9);oval('#fff8b1',0,0,5,5);ln('#fffad1',-12,12,12,-12,3);box(bone,6,-13,8,2);box(bone,12,-13,2,8)}
}
function polishButton(id,x,y,w){
 let q=P.grades[id],cost=polish[q];
 button(x,y,w,34,q<0?'Не найден':q===4?'Высшая редкость':'Улучшить  ·  '+cost+' пыли',()=>polishStone(id),false,q<0||q===4||P.dust<cost)
}
function gemPage(){
 const [x,y]=panel(1130,666,'Грани силы'),j=P.job;
 
 center('Выберите гнездо, затем камень справа. Повторный щелчок снимает камень.',W/2,y+103,17,faint);
 text('АКТИВНЫЕ КАМНИ',x+38,y+135,15,sand,'left',false,true);
 for(let tab=0;tab<2;tab++){
  let count=supportPool[j].slice(8*tab,8*tab+8).filter(i=>P.grades[18+i]>=0).length;
  button(x+561+tab*201,y+119,191,32,(tab?'Новые':'Базовые')+'   '+count+' / 8',()=>stonePage=tab,tab===stonePage)
 }
 text('Пыль   '+P.dust,x+1092,y+140,17,mint,'right',false,true);
 for(let a=0;a<2;a++){
  let u=x+36,v=y+160+191*a,id=gemIndex(a),q=P.grades[id],c=jewelColors[q],s=equipped(a),r=craftRune(a);
  plate(u,v,496,179,grad(u,v,u+490,v+130,gemSide===a?'#243845':'#1b222a','#0d1017'),a===gemSide?sand:'#4b4751');
  hot(u,v,496,179,()=>{gemSide=a;pickSocket=0;focusStone=id});
  jewel(u+54,v+52,35,id,q);
  text((a?'R':'ПКМ')+'   ·   '+s[1],u+104,v+30,22,c,'left',true,true,true,365);
  text(rarity[q]+'    ·    '+statNumber(s[2])+' маны    ·    '+statNumber(s[3])+' с',u+104,v+60,16,cream);
  text('Урон  +'+round(100*(r.scale*auraFactor('spell')*gearFactor('spell')*auraFactor('out')*stoneDamage(a)-1))+'%',u+104,v+86,16,mint);
  for(let i=0;i<3;i++){
   let locked=P.level<socketLevels[i],idx=P.links[socketIndex(j,a,i)],sel=a===gemSide&&i===pickSocket,w=u+17+i*156,z=v+130;
   if(!locked)hot(w,z-22,148,54,()=>{gemSide=a;pickSocket=i;focusStone=idx<0?id:18+idx;if(idx>=0)stonePage=idx<8?0:1});
   plate(w,z-22,148,54,sel?'#483524':'#090e15',sel?sand:'#454754');
   if(!locked&&idx>=0)jewel(w+22,z+5,15,idx+18,P.grades[idx+18]);else diamond(w+22,z+5,9,null,locked?faint:sand);
   text(locked?'С уровня '+socketLevels[i]:idx<0?'Вставить':runestones[idx][0],w+43,z+5,15,locked?faint:sel?sand:cream,'left',false,true,true,98)
  }
 }
 for(let cell=0;cell<8;cell++){
  let i=supportPool[j][8*stonePage+cell],u=x+560+(cell%2)*273,v=y+160+floor(cell/2)*95,id=i+18,q=P.grades[id],c=q<0?'#9595a5':jewelColors[q];
  let slot=-1;
  for(let a=0;a<2;a++)if(socketLevels.some((lv,k)=>P.links[socketIndex(j,a,k)]===i))slot=a;
  let over=hot(u,v,261,84,()=>{if(q>=0)setStone(i)},(q<0?'Не найден':rarity[q])+'   ·   '+describeSupport(i));
  plate(u,v,261,84,grad(u,v,u+250,v+55,slot>=0?'#273740':i>=12?kit().theme:'#1d222a','#0b1016'),over?cream:slot>=0?c:i>=12?kit().color:'#514b4c');
  jewel(u+34,v+41,23,id,q);
  text(runestones[i][0],u+67,v+21,17,c,'left',true,true,true,slot>=0?135:176);
  if(slot>=0)text(slot===0?'ПКМ':'R',u+247,v+22,13,sand,'right',false,true);
  text(q<0?'Ещё не найден':describeSupport(i,true),u+67,v+46,15,q<0?faint:cream,'left',false,false,true,183);
  if(q>=0)for(let k=0;k<=q;k++)diamond(u+70+k*10,v+67,3,c);
  if(i>=12)text(kit().name,u+247,v+66,13,kit().color,'right',false,true)
 }
 let id=focusStone>=0?focusStone:gemIndex(gemSide),q=P.grades[id];
 plate(x+37,y+541,1056,48,'#100f14','#5f5141');
 text(stoneName(id)+'   ·   '+rarity[q],x+52,y+565,18,jewelColors[q],'left',true,true,true,346);
 text(id<18?'Бонус камня к урону  +'+cuts[q]+'%':describeSupport(id-18),x+429,y+565,16,cream,'left',false,false,true,358);
 polishButton(id,x+823,y+548,254);
 button(x+36,y+605,255,40,'Умения  [B]',()=>beginPicking('play'));
 button(W/2-188,y+605,376,40,'Камни боссов   ·   Экипировка  [I]',()=>showGear());
 button(x+840,y+605,253,40,'В бой  [G]',closePanel,true)
}
function describeSupport(i,brief=false){
 const names=['элите и боссам','при ОЗ цели <35%','маны за 1-й удар','к шансу крита','вблизи','по соседям','ОЗ в щит','с к рывку','ОЗ за 1-й удар','с проклятия','со скелетами','вторым ударом','издали','скорости','по двум целям','при ОЗ цели >70%'];
 const n=supportValue(i)/([7,15,17].includes(i)?100:1);
 return '+'+n.toLocaleString('ru-RU')+runestones[i][4]+' '+(brief&&i>=8?names[i-8]:runestones[i][3])
}
function gemOpen(){stonePage=0;gemSide=0;pickSocket=0;focusStone=-1;openTab('gems')}
let masteryPage=0;
const talentGroups=[unlocks,masteryLevels.slice(0,5),masteryLevels.slice(5)];
function selectedTalent(lv){return lv<10?P.talents[unlocks.indexOf(lv)]:chosen(lv)}
function pendingGroup(page){return talentGroups[page].some(lv=>P.level>=lv&&selectedTalent(lv)<0)}
function unlockAvailable(){return talentGroups.some((_,i)=>pendingGroup(i))}
function showNextTalents(){
 const group=talentGroups.findIndex((_,i)=>pendingGroup(i));
 masteryPage=group<0?(P.level>=60?2:P.level>=10?1:0):group
}
function talentPage(){
 const [x,y]=panel(1140,676,'Пути героя   ·   '+kit().name+'   ·   Ур. '+P.level);
 const base=masteryPage===0,rows=talentGroups[masteryPage];
 for(let i=0;i<3;i++){
  let u=x+39+i*356,page=talentGroups[i],picked=page.filter(lv=>selectedTalent(lv)>=0).length;
  let label=['Основы   2–8','Мастерство   10–50','Вершина   60–100'][i];
  button(u,y+101,348,39,label+'      '+picked+' / '+page.length,()=>masteryPage=i,i===masteryPage);
  if(pendingGroup(i))diamond(u+23,y+120,6,'#ffce6c','#fff5bc')
 }
 if(!base){
  for(let j=0;j<3;j++){
   const name=j===2?'Оружие   ·   '+kit().weapon:(j?'R':'ПКМ')+'   ·   '+currentSkill(j)[1],u=x+126+326*j;
   drawIcon(j===2?kit().basic:currentSkill(j)[0],u+29,y+177,34);
   text(name,u+60,y+177,19,kit().color,'left',true,true,true,247)
  }
 }else center('Эти таланты общие для всех классов. Выберите один в каждом ряду.',W/2,y+177,18,faint);
 for(let [i,lv] of rows.entries()){
  const enabled=P.level>=lv,v=y+203+i*(base?116:76),h=base?103:68;
  const value=selectedTalent(lv),tag=enabled?(value>=0?mint:sand):faint;
  center('Ур. '+lv,x+72,v+h*.5,19,tag,true,true);
  for(let j=0;j<3;j++){
   const [name,tip]=base?pathsOfPower[i][j]:[masteryName(lv,j),masteryTip(lv,j)];
   let u=x+126+j*326,sel=value===j;
   let over=hot(u,v,317,h,()=>{
    if(!enabled)return;
    if(!base)return pickMastery(lv,j);
    P.talents[i]=j;save();tone(374,741,.24)
   },!enabled?'Откроется на уровне '+lv:'');
   let active=over&&enabled;
   plate(u,v,317,h,grad(u,v,u+300,v+50,sel?'#164848':active?'#383132':'#1a2430',sel?'#102625':'#0d1019'),sel?mint:active?sand:'#4d4a58');
   if(sel)rect(u+3,v+10,3,h-20,mint);
   diamond(u+22,v+(base?31:20),6,sel?mint:null,sel?mint:faint);
   text(name,u+40,v+(base?31:20),base?21:17,!enabled?faint:sel?mint:active?sand:cream,'left',true,true,true,266);
   center(tip,u+158,v+(base?69:46),16,enabled?cream:'#acaab8',false,false,297)
  }
 }
 center(base?'Выбор можно бесплатно изменить в любой момент.':'Усиления привязаны к кнопкам ПКМ и R. Смена умения меняет эффект. Выбор сохраняется для каждого класса.',W/2,y+595,16,faint,false,false,1050);
 button(x+40,y+617,288,37,'Умения   [B]',()=>beginPicking('play'));
 button(x+426,y+617,288,37,'Камни   [G]',gemOpen);
 button(x+812,y+617,288,37,'В бой   [T]',closePanel,true)
}
function gemDropsHUD(){
 let y=H-173;
 for(let [i,r] of recentGem.entries()){
  let c=jewelColors[r.quality],u=W-318,v=y-66*i;
  ctx.globalAlpha=min(1,r.life*2);
  plate(u,v,299,58,'#0b0d18e3',c,6);
  jewel(u+33,v+29,20,r.idx,r.quality);
  text(stoneName(r.idx),u+65,v+19,18,c,'left',true,true,true,217);
  text(r.tag+'   ·   '+rarity[r.quality]+(r.dust?'   +'+r.dust+' пыли':''),u+65,v+41,14,cream,'left',false,false,true,218);
  hot(u,v,299,58,r.idx<18?()=>beginPicking('play'):()=>{gemOpen();stonePage=r.idx>=26?1:0;focusStone=r.idx});ctx.globalAlpha=1
 }
}
function drawGemDrops(){
 for(let t of gemFX){
  let q=clamp(1-t.life/.8,0,1)**2,c=jewelColors[t.quality],x=sx(mix(t.x,P.x,q)),y=sy(mix(t.y,P.y,q))-13-26*sin(q*PI);
  if(q===0){for(let i=0;i<4;i++)box(c+'31',x-i,y-56+i*7,2*i+1,53-i*7);ellipse(x,y+11,12,5,null,c)}
  spot(x,y,28,c,.45);poly(c,x-6,y,x,y-12,x+6,y,x,y+8);ln('#fffceb',x-5,y,x,y-10,2);ln('#fffbd7',x,y-9,x,y+4)
 }
}


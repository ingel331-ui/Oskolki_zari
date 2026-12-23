'use strict';
// Station positions are resolved after all legacy world generation. Only
// milestones persist. The live challenge is reset by travel or reloading.
let trial=null,puzzle=null;
const stations=[],itinerary={};
function station(id,x,y,label){
 const path=itinerary[id]??=[],stage=path.length;
 let best,score=Infinity;
 for(let a=-12;a<=12;a++)for(let b=-12;b<=12;b++){
  let p={x:x+a*12,y:y+b*12},d=hypot(a,b)*12;
  if(d>=score||solid(null,p.x,p.y)||stations.some(t=>dist(t,p)<110)||points.some(q=>dist(q,p)<74))continue;
  let blocked=false;
  around(p.x,p.y,120,q=>{
   if(q.r&&dist(q,p)<q.r+35||q.k==='tree'&&abs(q.x-p.x)<50&&q.y-p.y>0&&q.y-p.y<110)blocked=true
  });
  if(blocked)continue;
  let gap=220;
  for(const s of seeds)if(abs(s.x-p.x)<gap)gap=min(gap,dist(s,p));
  d+=max(0,200-gap)*.85;
  if(d<score){score=d;best=p}
 }
 if(!best)throw Error('No free station '+id);
 const t=put('trial',best.x,best.y,biome(best.x,best.y),0,0,{id,label,stage});
 stations.push(t);path.push(t);return t
}
station(20,-270,0,'Сыграть на камнях');
station(21,425,-330,'Взвесить руду');
station(22,-990,-511,'Повернуть диски');
station(23,1605,-447,'Зажечь маяк');
station(24,657,-330,'Взять хрупкую колбу');
station(24,1490,-605,'Передать колбу');
station(25,-1475,-73,'Позвать волчонка');
station(25,-1450,587,'Вернуть волчонка');
station(26,-60,337,'Начать забег');
station(26,132,600,'Ворота I');
station(26,99,1010,'Ворота II');
station(26,408,1300,'Финиш');
station(28,315,-72,'Вызвать духа');
station(29,2840,540,'Начать испытание');
station(30,-2914,-1015,'Зажечь костёр дозора');

function newStories(task,goal){
 const feat=(i,label)=>goal(label,'feats',[itinerary[i][0]]);
 task(1,'Песня трёх рун','Нэрис  ·  Западные камни',
  ['Старая колыбельная открывает тайник у развилки.','Нажмите E у камней и повторите мелодию по вспышкам.'],feat(20,'Повторить четыре ноты'));
 task(5,'Весы Торена','Торен  ·  Восточная дорога',
  ['Для закалки нужен слиток точного веса. У кузнеца','осталось пять гирь. Соберите нужный вес на чаше.'],feat(21,'Уравновесить весы'));
 task(12,'Лунный замок','Нэрис  ·  Янтарная роща',
  ['Диски древнего замка вращаются попарно. Поставьте','три светлых камня под меткой на вершине замка.'],feat(22,'Совместить знаки на дисках'));
 task(19,'Поймать рассвет','Нэрис  ·  Лазурные скалы',
  ['В маяке уцелели три фитиля. Каждый раз ловите искру,','когда она проходит через золотое окно.'],feat(23,'Зажечь три фитиля'));
 task(12,'Хрупкий груз','Торен  ·  Каменный мост',
  ['Донесите через мост колбу, не теряя здоровья. Если','стекло треснет, вернитесь к стойке за новой колбой.'],feat(24,'Доставить колбу за реку'));
 task(17,'Маленький след','Следопыт  ·  Янтарная роща',
  ['Волчонок потерялся у тракта. Позовите его и доведите','до южного логова. Не уходите дальше чем на 20 м.'],feat(25,'Проводить волчонка'));
 task(15,'Гонец юга','Нэрис  ·  Южный тракт',
  ['Запустите песочные часы у развилки. За 17 секунд','пройдите три светящихся створа по порядку.'],feat(26,'Пройти ворота на время'));
 task(30,'Следы четырнадцати','Следопыт  ·  Все земли',
  ['Узнайте повадки стаи в бою. Для зачёта важны разные','виды. В бестиарии [H] отмечены ваши победы.'],
  goal('Победить разные виды волков','species',seeds.filter(e=>isWolf(e.t)),10));
 task(6,'Меч и лук','Торен  ·  Круг у деревни',
  ['Одолейте духа воином и стрелком в любом порядке.','Сменить героя можно у костра в Звонцах.'],
  goal('Победить духа разными классами','drills',[itinerary[28][0]],professions.length));
 task(40,'Звёздный ливень','Нэрис  ·  Восточный круг',
  ['Продержитесь 16 секунд в кольце, уклоняясь от звёзд.','Три попадания или выход за границу прервут попытку.'],feat(29,'Выдержать звёздный ливень'));
 task(44,'Последний караул','Следопыт  ·  Западный рубеж',
  ['Зажгите сторожевой костёр и отбейте три волны волков.','Оставайтесь в светлом круге, пока стая не отступит.'],feat(30,'Отбить три волны стаи'));
 task(56,'Хозяева Пограничья','Торен  ·  Четыре маяка',
  ['За каждым маяком стоит древний властитель. Разбейте','всех четверых. Прежние победы уже учтены.'],
  goal('Победить четырёх властителей','hunts',hunts));
}
function trialHint(o){
 const id=o.id;
 if(P.completed.includes(id)||P.feats.includes(id)||id===28&&P.drills.length>=professions.length)return false;
 if(!trial)return o.stage===0;
 return id===trial.id&&(id===24||id===25)&&o.stage===1
}
function finishTrial(id){
 if(id!==28&&!P.feats.includes(id))P.feats.push(id);
 if(id===28&&!P.drills.includes(P.job))P.drills.push(P.job);
 stopTrial();puzzle=null;transition('play');refreshQuests();
 if(questState[id].ready){
  notifyHero('Задание выполнено  ·  Заберите награду [F]');ring()
 }else notifyHero(kit().name+'  ·  Победа! Смените класс у костра');
 blast(P,'#8affcc',20);save()
}
function stopTrial(msg){
 if(!trial)return;
 const a=trial;trial=null;
 for(const e of mobs)if(e.trialUnit)e.health=0;
 if(target?.trialUnit)target=null;
 if(a.id===29)fields=fields.filter(f=>!f.star);
 if(P?.tracked===a.id+1)questTarget=itinerary[a.id][0];
 if(msg)notifyHero(msg)
}
function useStation(o){
 if(!trialHint(o))return;
 if(o.stage===1){
  if(o.id===25&&dist(trial.cub,o)>95){notifyHero('Подождите волчонка у логова');return}
  return finishTrial(o.id)
 }
 if(o.id===28&&P.drills.includes(P.job)){notifyHero('Этот класс уже победил. Выберите другой у костра');return}
 P.tracked=o.id+1;mark=null;zt=0;nt=0;
 if(o.id<24){refreshQuests();return beginPuzzle(o.id)}
 trial={id:o.id,origin:o,stage:1,elapsed:0,next:.65,wave:0,misses:0};
 if(o.id===25)trial.cub={x:o.x,y:o.y,walk:0,face:1};
 refreshQuests();tone(355,710,.38,.05);save()
}
function spawnTrialWave(a){
 const group=a.id===28?['stonewolf']:[['windwolf','redwolf'],['briarwolf','moonwolf','stonewolf'],['bellwolf','ashwolf','alphawolf','windwolf']][a.wave];
 group.forEach((t,i)=>{
  let q=a.origin;
  for(let n=0;n<36;n++){
   let u=TAU*(i/group.length+n/36)+a.wave*.7;
   let p={x:a.origin.x+127*cos(u),y:a.origin.y+127*sin(u)};
   if(!solid(null,p.x,p.y)&&clearWay(a.origin,p)&&dist(P,p)>64){q=p;break}
  }
  const e=enemyAt({id:4100+10*a.wave+i,t,x:q.x,y:q.y,boss:false,elite:false});
  const lv=quests[a.id].level;
  e.trialUnit=true;e.locked=true;e.lv=lv;e.strength=(1+.105*(lv-1))*(1+.36*clamp((lv-3)/57,0,1))*(1+.095*P.cycle);
  e.health=e.maxHp=round(foes[t][1]*(1+.135*(lv-1))*(1+.16*P.cycle)*(a.id===28?1.5:1));
  mobs.push(e);blast(e,'#a9e3ff',12)
 });
 a.wave++;a.next=0;tone(390,121,.36,.045)
}
function advanceTrial(dt){
 const a=trial;if(!a||P.arena)return;
 const path=itinerary[a.id],o=a.origin;
 a.elapsed+=dt;
 if(a.id===24)return;
 if(a.id===25){
  const c=a.cub,d=dist(P,c);
  if(d>200)return stopTrial('Волчонок вернулся к началу тропы');
  if(d>31||!clearWay(c,P)){
   c.face=P.x<c.x?-1:1;
   if(chaseStep(c,P,dt*137,clearWay(c,P)))c.walk+=dt*10
  }else c.walk=0;
  return
 }
 if(a.id===26){
  if(a.elapsed>17)return stopTrial('Время вышло. Вернитесь к песочным часам');
  if(dist(P,path[a.stage])<61){
   blast(path[a.stage],'#ffdf85');tone(440,660,.19,.04);
   if(++a.stage===path.length)return finishTrial(a.id);
   if(P.tracked===a.id+1)questTarget=path[a.stage]
  }
  return
 }
 if(dist(P,o)>trialRadius(a.id))return stopTrial('Вы вышли из круга. Попытку можно повторить');
 if(a.id===29){
  if(a.elapsed>=16)return finishTrial(29);
  if(a.elapsed>=a.next){
   const n=a.elapsed>10?3:a.elapsed>5?2:1;
   for(let i=0;i<n;i++){
    const x=P.x+(i?80*cos(2.4*a.wave+i*PI):0),y=P.y+(i?80*sin(2.4*a.wave+i*PI):0);
    fields.push({kind:'hazard',star:true,x,y,r:39,total:.84,life:.84,dmg:0,pulse:0,c:'#ed9bff'})
   }
   a.wave++;a.next=a.elapsed+1.08
  }
  return
 }
 if(mobs.some(e=>e.trialUnit&&e.health>0))return;
 if(a.wave===(a.id===28?1:3))return finishTrial(a.id);
 if(!a.next)a.next=a.elapsed+1.3;
 if(a.elapsed>=a.next)spawnTrialWave(a)
}
function starStrike(f){
 if(!trial||trial.id!==29||P.inv>0||dist(f,P)>=f.r)return;
 trial.misses++;P.inv=.45;num(P,'Попадание','#ff9867');shake=3;
 if(trial.misses>=3)stopTrial('Три попадания. Зажгите круг для новой попытки')
}
function trialRadius(id){return id===29?161:218}
function trialReadout(a){
 if(a.id===24)return 'Колба цела  ·  Избегайте урона';
 if(a.id===25)return 'До волчонка  '+Math.ceil(dist(P,a.cub)/10)+' / 20 м';
 if(a.id===26)return 'Ворота  '+(a.stage-1)+' / 3     ·     '+(17-a.elapsed).toFixed(1)+' с';
 if(a.id===28)return 'Дух круга   ·   '+kit().name;
 if(a.id===29)return (16-a.elapsed).toFixed(1)+' с    ·    Попадания  '+a.misses+' / 3';
 return 'Волна  '+max(1,a.wave)+' / 3   ·   Держитесь в круге'
}

function showStation(o){
 if(!P||P.arena)return false;
 if(trial&&trial.id===o.id)return !o.stage||o.stage===trial.stage;
 return !o.stage&&!P.feats.includes(o.id)&&!(o.id===28&&P.drills.length>=professions.length)&&!P.completed.includes(o.id)
}
function paintStation(o,x,y,lights){
 const active=trial?.id===o.id,c=active?'#ffe593':'#72f1e2',z=y-45+sin(tick*2.5+o.id)*2;
 if(active&&o.id>=28){
  const r=trialRadius(o.id);
  ellipse(x,y,r,r*YS,'#5effff09','#90ecd791',1.4);
  for(let i=0;i<28;i++){
   let a=i*TAU/28;box('#bbf7dd',x+r*cos(a)-2,y+r*YS*sin(a)-2,4,4)
  }
 }
 ellipse(x,y,24,11,'#10122099',c+'84');
 oval('#1a242d',x,y,17,6);box('#475262',x-14,y-7,28,7);box('#c9a25f',x-15,y-7,30,2);
 if(o.id===26&&o.stage){
  for(let d of [-1,1]){
   box('#765240',x+30*d-3,y-63,6,62);box(c,x+30*d-2,y-69,3,24);
   poly(c,x+30*d,y-58,x+10*d,y-50,x+30*d,y-39)
  }
  ellipse(x,y,53,26,'#fdbe4011',c,2)
 }else if(o.id===25&&!active){
  drawSprite(actor('fang',0),x,y-6,1,1,.64)
 }else{
  for(let d of [-1,1]){
   poly('#213542',x+14*d,y-8,x+8*d,z+7,x,z+17,x,y-8);
   ln('#66968a',x+9*d,y-10,x+7*d,z+11,2)
  }
  box('#dcac62',x-12,z+13,24,4);
  if(o.id===24){
   box('#caffee',x-4,z-8,8,12);box('#a86842',x-5,z-10,10,4);
   oval('#caffee',x,z+6,8,7);oval('#419ed2',x,z+7,6,5);box('#ffffff',x-4,z+4,3,3)
  }else if(o.id===30)flame(x,z+10,7);
  else{
   poly(c,x-10,z,x,z-15,x+10,z,x,z+12);
   poly('#167c8f',x-7,z,x,z-12,x,z+9);
   box('#fffcd3',x-2,z-7,4,13)
  }
 }
 lights.push([x,z,62,c,.35])
}
function trialHud(){
 const a=trial,x=W/2-204,y=15;
 plate(x,y,408,60,'#07171cef','#a98958');
 center(quests[a.id].name,x+186,y+17,18,sand,true,true,325);
 center(trialReadout(a),x+185,y+40,16,cream,false,true,326);
 button(x+359,y+11,39,37,'X',()=>stopTrial('Попытка прервана. Вернитесь к началу'));
 if(inside(x+359,y+11,39,37))tooltip='Прервать попытку [X]';
 if(a.id===26||a.id===29)rect(x+11,y+54,386*clamp(1-a.elapsed/(a.id===26?17:16),0,1),3,mint)
}

'use strict';
// The journal derives progress from the same permanent IDs as world generation.
// A kill is credited only once, even if a later hunt revives that enemy.
const chapters=['Звонцы','Долина','Пограничье','Дальние земли','Три печати','Загадки','Тропы','Дозор'];
function buildQuests(){
 const list=[];
 function task(level,name,place,story,...goals){
  let id=list.length,tier=floor(id/4);
  list.push({id,level,name,place,story,goals,xp:round(nextLevelCost(level)*[.66,.73,.85,1,1.15,.55,.66,.87][tier]/5)*5,
    gold:25+level*2,dust:[1,3,5,8,12,2,4,7][tier]})
 }
 const goal=(label,kind,objects,need=objects.length)=>({label,kind,objects,need});
 const find=(label,...ids)=>goal(label,'visited',ids.map(i=>monuments[i]));
 const slay=(label,num,where)=>goal(label,'kills',seeds.filter(s=>!s.boss&&where(s,biome(s.x,s.y))),num);
 const fire=i=>goal('Открыть путевой огонь [E]','posts',[posts[i]]);
 const region=(i,kind)=> (s,b)=>b===i&&(!kind||s.t===kind);
 const elite=i=>(s,b)=>b===i&&s.elite;
 const supplies=(label,n,b)=>goal(label,'opened',chests.filter(p=>p.b===b),n);
 const flowers=(label,n,where)=>goal(label,'plants',herbs.filter(where),n);
 task(1,'Голос из кабины','Нэрис  ·  Звонцы',
  ['Нэрис нашла вас под звонницей. Узнайте, что она слышала,','и заберите припасы у восточной тропы.'],
  goal('Поговорить с Нэрис','talk',[points.find(p=>p.k==='sage')]),goal('Открыть сундук в деревне','opened',[chests[0]]));
 task(3,'Сорванная почта','Савва  ·  Почтовый тракт',
  ['В сумке гонца письмо на ваш домашний адрес. Ищите','на западном тракте и у развилки на востоке. Прочтите в [C].'],
  find('Вернуть депеши с двух дорог',0,1));
 task(5,'Травы для раненых','Нэрис  ·  Окрестности Звонцов',
  ['В лазарете закончилась мазь. Найдите златоцвет','в пределах ста метров от деревни. Зелья останутся у вас.'],
  flowers('Собрать златоцвет у деревни',3,s=>dist(camp,s)<1000));
 task(7,'Снять осаду','Яна  ·  Окрестности Звонцов',
  ['Яна печёт хлеб для беженцев. Расчистите им путь.','Разбейте отряды в радиусе 80 метров от костра.'],
  slay('Победить врагов у Звонцов',9,s=>dist(camp,s)<800));
 task(13,'Потерянный дозор','Нэрис  ·  Сумеречный дол',
  ['У развилки остался только пустой плащ. По запискам','дозорных можно восстановить их путь к часовне.'],
  find('Собрать записки дозорных',5,6),slay('Прогнать врагов из дола',8,region(3)));
 task(16,'Смола и пепел','Нэрис  ·  Янтарная роща',
  ['Пепел забил резьбу на двух камнях рощи.','Очистите оба и избавьтесь от тех, кто стережёт тропы.'],
  find('Очистить обелиски',2,3),slay('Разбить отряды в роще',10,region(1)));
 task(19,'Ледяной караван','Торен  ·  Лазурные скалы',
  ['Караван с инструментами замёрз на перевале.','Найдите ключ в снегу и обыщите сундуки на скалах.'],
  find('Найти ключ каравана',4),supplies('Открыть сундуки на скалах',2,2));
 task(23,'Огни перевала','Нэрис  ·  Северный тракт',
  ['Ночью через перевал пойдут люди. Зажгите три огня','на подступах к Вратам грозы и очистите дорогу.'],
  find('Зажечь сигнальные огни',7,8,9),slay('Победить врагов в землях Врат',8,region(4)));
 task(39,'Гул под скалой','Торен  ·  Южные утёсы',
  ['Под ногами гудит пустота. Заглушите зов Грозовиков','и позвоните в оба колокола над обрывом.'],
  slay('Уничтожить Грозовиков на утёсах',4,region(7,'seer')),find('Позвонить в колокола',13,14));
 task(44,'Болотная лихорадка','Нэрис  ·  Топи Эльна',
  ['Шаманы отравили западный источник. Снимите порчу','с двух камней, пока она не добралась до колодцев.'],
  slay('Победить шаманов в топях',5,region(5,'shaman')),find('Очистить камни источника',10,11));
 task(49,'Две кузни','Торен  ·  Пепельный венец',
  ['Кузни Венца давно погасли. Расправьтесь с охраной','и верните пламя в обе жаровни северного тракта.'],
  slay('Победить элиту Венца',3,elite(8)),find('Разжечь жаровни',15,16));
 task(54,'Чертёж под снегом','Торен  ·  Белый карст',
  ['На старой карте отмечены склады руды.','Разыщите её в горах и обыщите склады Белого карста.'],
  find('Забрать карту рудника',12),supplies('Открыть сундуки Белого карста',3,6),slay('Разгромить горные отряды',12,region(6)));
 task(63,'Путь домой','Нэрис  ·  Багряный берег',
  ['Суда с юга потеряли ориентиры. От берега до Звонцов','нужна цепь огней. Начните с костра у палатки.'],
  fire(2),find('Зажечь береговые маяки',21,22),slay('Победить подрывников на берегу',5,region(11,'bomber')));
 task(67,'Второе цветение','Нэрис  ·  Нефритовая чаща',
  ['Старое древо гибнет. Соберите его семена и найдите','златоцвет для новых саженцев на западе.'],
  fire(0),find('Найти семена древа',17,18),flowers('Собрать златоцвет в чаще',5,s=>s.b===9));
 task(71,'Доля старателя','Торен  ·  Золотой кряж',
  ['Хозяин прииска прятал записи на двух стоянках.','Верните страницы и найдите золото в тайниках кряжа.'],
  fire(1),find('Собрать журналы старателей',19,20),supplies('Обыскать сундуки кряжа',4,10));
 task(75,'Хор созвездий','Нэрис  ·  Звёздная тундра',
  ['Морозники сбивают колокола с верного тона.','Отгоните их и настройте колокола у леса и за рекой.'],
  fire(3),slay('Победить Морозников в тундре',12,region(12,'revenant')),find('Настроить звёздные колокола',23,24));
 task(85,'Печать корней','Северо-запад  ·  Храм корней',
  ['Корни скрывают первую печать. Расправьтесь с ткачихами','в радиусе 130 метров от северо-западного храма.'],
  slay('Убить ткачих у храма',4,s=>dist(s,monuments[25])<1300&&s.t==='spider'),find('Взять печать корней',25));
 task(90,'Печать солнца','Северо-восток  ·  Обсерватория',
  ['Стёкла обсерватории потемнели. Найдите осколки','в сундуках у башни и освободите вторую печать.'],
  goal('Открыть сундуки в радиусе 140 м','opened',chests.filter(p=>dist(p,monuments[26])<1400),2),
  slay('Победить стражу в радиусе 130 м',12,s=>dist(s,monuments[26])<1300),find('Взять печать солнца',26));
 task(95,'Печать прилива','Юго-восток  ·  Солёный мыс',
  ['Вода отступает на считаные минуты. Сразите командиров','на мысе и заберите последнюю печать.'],
  slay('Победить элиту в радиусе 130 м',4,s=>dist(s,monuments[27])<1300&&s.elite),find('Взять печать прилива',27));
 task(100,'Последний маяк','Юго-запад  ·  Край земли',
  ['Три печати откроют сердце маяка. Получите награды','за три предыдущих задания и зажгите огонь на краю земли.'],
  goal('Завершить задания трёх печатей','completed',[16,17,18].map(id=>({id}))),
  slay('Разбить отряды в радиусе 130 м',16,s=>dist(s,monuments[28])<1300),find('Зажечь огонь рассвета',28));
 newStories(task,goal);
 return list
}
const quests=buildQuests();
let questSelection=0,questState=[],questTarget=null,readyCount=0;
function selectQuest(){
 let ready=questState.findIndex(s=>s.ready);
 questSelection=ready>=0?ready:P.tracked?P.tracked-1:max(0,questState.findIndex(s=>!s.done))
}
function refreshQuests(){
 const sets={kills:new Set([...P.history,...P.kills])};
 for(const k of ['visited','posts','opened','plants','completed','feats','hunts'])sets[k]=new Set(P[k]);
 questState=quests.map(q=>{
  let done=sets.completed.has(q.id),goals=q.goals.map(g=>{
   if(g.kind==='species'){
    const species=new Set(g.objects.filter(o=>sets.kills.has(o.id)).map(o=>o.t));
    const count=min(g.need,species.size);
    return {...g,count,met:count===g.need,left:g.objects.filter(o=>!species.has(o.t))}
   }
   if(g.kind==='drills')return {...g,left:g.objects,count:P.drills.length,met:P.drills.length>=g.need};
   const left=g.objects.filter(o=>g.kind==='talk'?!P.talk:!sets[g.kind].has(g.kind==='posts'?o.post:o.id));
   const count=min(g.need,g.objects.length-left.length);
   return {...g,left,count,met:count===g.need}
  });
  const current=goals.find(g=>!g.met);
  return {goals,done,current,ready:!done&&!current}
 });
 readyCount=questState.filter(s=>s.ready).length;
 questTarget=nextObjective(P.tracked-1)
}
function nextObjective(i){
 const current=questState[i]?.current;
 if(!current)return null;
 if(i===28&&P.drills.includes(P.job))return points.find(o=>o.k==='fire'&&o.post==null);
 if(trial?.id===i)return itinerary[i][trial.stage]||trial.origin;
 if(current.kind==='completed')return nextObjective(current.left[0].id);
 let nearest=null;
 for(let p of current.left)if(!nearest||dist(P,p)<dist(P,nearest))nearest=p;
 return (current.kind==='kills'||current.kind==='species')&&nearest?mobs.find(e=>e.id===nearest.id&&e.health>0)||nearest:nearest
}
function activePin(){return !P||P.arena?null:P.peaks?mark||nextPeak():mark||questTarget}
function watchQuest(i,map=false){
 if(P.arena||questState[i].done)return;
 const stop=!map&&!mark&&P.tracked===i+1;
 mark=null;P.tracked=stop?0:i+1;
 refreshQuests();transition(map?'map':'play');save()
}
function collectQuest(i){
 if(P.arena||!questState[i]?.ready||P.completed.includes(i))return;
 const q=quests[i];P.completed.push(i);P.gold+=q.gold;P.dust+=q.dust;
 if(P.tracked===i+1)P.tracked=0;
 grant(q.xp);ring();refreshQuests();save();
 if(i===1||i===19&&P.answer)notifyHero('Открыта новая запись  ·  История [C]')
}
function questStatus(i){
 const s=questState[i];return s.done?'Награда получена':s.ready?'Забрать награду':P.tracked===i+1&&!mark?'Отслеживается':'Доступно'
}
const chapterColors=['#ffcd75','#a0e690','#eda18d','#79dfda','#c9b3ff','#ffe58c','#7ce1b6','#f8aa86'];
function journalPanel(){
 let [x,y]=panel(1128,670,'Журнал заданий'),i=questSelection,chapter=floor(i/4);
 const q=quests[i],s=questState[i],hue=chapterColors[chapter];
 text('Ур. '+P.level+'   ·   '+kit().name,x+42,y+49,17,kit().color,'left',true,true);
 text('Выполнено   '+P.completed.length+' / '+quests.length,x+1034,y+49,17,mint,'right',false,true);
 chapters.forEach((title,k)=>{
  let a=x+35+k*133,b=y+99,cc=chapterColors[k],group=questState.slice(4*k,4*k+4);
  let hoverTab=hot(a,b,127,44,()=>{
   const ready=group.findIndex(o=>o.ready),first=group.findIndex(o=>!o.done);
   questSelection=k*4+(ready>=0?ready:max(0,first))
  });
  plate(a,b,127,44,k===chapter?cc+'29':hoverTab?'#384151':'#151923',k===chapter?cc:'#504a5b',7);
  if(k===chapter)rect(a+12,b+41,103,2,cc);
  center(title,a+63,b+23,16,k===chapter?cc:cream,true,true,113);
  if(group.some(g=>g.ready))diamond(a+117,b+8,6,mint)
 });
 for(let j=0;j<4;j++){
  let id=4*chapter+j,a=x+35,b=y+165+j*103,r=quests[id],m=questState[id],selected=id===i;
  let over=hot(a,b,395,93,()=>questSelection=id);
  let col=m.ready||m.done?mint:selected?hue:faint;
  plate(a,b,395,93,grad(a,b,a+395,b,selected?hue+'36':over?'#323947':'#202530','#101420'),selected?hue:over?cream:'#494653');
  if(selected)rect(a+3,b+9,3,75,hue);
  diamond(a+46,b+46,28,'#101923',col);diamond(a+46,b+46,24,null,col+'68');
  center(r.level,a+46,b+47,18,col,true,true);
  text(r.name,a+88,b+28,21,selected?hue:cream,'left',true,true,true,283);
  text(questStatus(id),a+88,b+58,15,col,'left',false,true);
  m.goals.forEach((g,k)=>diamond(a+367-(m.goals.length-k-1)*17,b+57,5,g.met?mint:null,g.met?mint:'#857975'))
 }
 const a=x+450,b=y+165,w=642;
 plate(a,b,w,402,grad(a,b,a+w,b+402,'#19242f','#101621','#171621'),'#67596a',9);
 rect(a+5,b+4,w-10,98,grad(a,b,a+w,b,hue+'20',hue+'00'));
 text(q.place,a+27,b+29,16,hue,'left',false,true);
 text(q.name,a+27,b+71,30,cream,'left',true,true,true,445);
 symbol(a+541,b+55,.77);
 q.story.forEach((line,j)=>text(line,a+27,b+124+j*25,17,'#d9d6d0','left',false,false,true,585));
 line(a+24,b+175,a+w-24,b+175,'#594854');
 s.goals.forEach((g,j)=>{
  let t=b+202+44*j,c=g.met?mint:hue;
  diamond(a+36,t,8,'#121423',c);if(g.met)diamond(a+36,t,4,c);
  const label=g.kind==='drills'?'Победили   ·   '+(P.drills.map(k=>professions[k].name).join(', ')||'пока никто'):g.label;
  text(label,a+55,t,17,g.met?mint:cream,'left',false,false,true,453);
  text(g.count+' / '+g.need,a+w-28,t,16,c,'right',false,true);
  rect(a+55,t+16,558,3,'#3a3b4a');rect(a+55,t+16,558*g.count/g.need,3,c)
 });
 plate(a+20,b+336,w-40,47,'#0c111a','#443b48');
 text(s.done?'Получено':'Награда',a+38,b+360,17,s.done?mint:faint,'left',true,true);
 center(q.xp+' опыта',a+228,b+360,17,'#a7caff',false,true);
 center(q.gold+' монет',a+396,b+360,17,sand,false,true);
 center(q.dust+' ед. пыли',a+550,b+360,17,'#d3afff',false,true);
 let t=y+589;
 center('Число в ромбе — рекомендуемый уровень',x+232,t+24,16,faint,false,false,382);
 if(s.ready)button(a,t,w,48,'Забрать награду',()=>collectQuest(i),true);
 else if(s.done)button(a,t,w,48,'К следующему заданию',()=>{
  let step=1;while(step<quests.length&&questState[(i+step)%quests.length].done)step++;questSelection=(i+step)%quests.length
 },false,P.completed.length===quests.length);
 else if(!nextObjective(i))button(a,t,w,48,'Перейти к награде за печать',()=>questSelection=s.current.left[0].id,true);
 else{
  button(a,t,305,48,'Показать на карте',()=>watchQuest(i,true));
  button(a+321,t,321,48,P.tracked===i+1&&!mark?'Снять отслеживание':'Отслеживать',()=>watchQuest(i),true)
 }
}

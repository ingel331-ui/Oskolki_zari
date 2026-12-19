'use strict';
let pickJob=0,draftSkills=[],pickFrom='title';
function beginPicking(from='title'){
 pickFrom=from;pickJob=P?P.job:0;
 draftSkills=(P||fresh()).loadout.slice();
 transition(from==='play'?'skills':'classes')
}
function newOrResume(){if(saved)start(saved);else beginPicking()}
function chooseJob(id){
 pickJob=id;transition('skills');tone(390+id*50,550,.25)
}
function assignAbility(id,slot){
 const pos=pickJob*2+slot,other=pos^1;
 if(draftSkills[other]===id)draftSkills[other]=draftSkills[pos];
 draftSkills[pos]=id;tone(520,750,.13)
}
function acceptSkills(){
 if(pickFrom==='title')start({...fresh(pickJob),loadout:draftSkills.slice()});
 else changeJob(pickJob,draftSkills);
 tone(385,686,.34);if(pickFrom!=='title')notifyHero(kit().name+'    •    '+equipped(0)[1]+'   /   '+equipped(1)[1])
}
function leavePicker(){
 if(mode==='skills'&&pickFrom!=='play')transition('classes');else transition(pickFrom)
}
function classCards(){
 let [x,y]=panel(1136,650,pickFrom==='title'?'Выберите класс':'Смена класса');
 center(pickFrom==='title'?'Выберите героя, затем назначьте два умения.':'Уровень, снаряжение и задания сохранятся.',W/2,y+105,18,faint);
 for(let [j,p] of professions.entries()){
  let l=x+39+j*359,t=y+136,w=340,h=453,u=l+w/2;
  let over=hot(l,t,w,h,()=>chooseJob(j)),c=p.color;
  plate(l,t,w,h,grad(0,t,0,t+h,p.theme+'ab','#10212c','#0b1921'),over?cream:c,12);
  plate(l+5,t+5,w-10,h-10,null,over?c:c+'49',9);
  for(let d of [-1,1]){
   diamond(u+147*d,t+23,3,c);line(u+147*d,t+33,u+147*d,t+129,grad(0,t+35,0,t+129,c+'94',c+'00'));
  }
  center(p.name,u,t+37,29,c,true,true);center(p.motto,u,t+64,17,cream,true,false,300);
  let a=t+183;
  glow(u,a,105,p.theme+'aa');circle(u,a,87,'#0716217a',c+'55',1);circle(u,a,79,null,c+'48');
  for(let i=0;i<20;i++){
   let z=TAU*i/20;diamond(u+86*cos(z),a+86*sin(z),i%5?2:5,i%5?c+'ad':c)
  }
  glow(u,a+8,94,c+'43');
  ctx.drawImage(actor(p.art),u-133,a-147,266,246);
  center('Здоровье  '+p.hp+'      ◆      Мана  '+p.mp,u,t+294,16,c,false,true);
  center(p.passive,u,t+325,16,cream,false,false,302);
  for(let i=0;i<6;i++){let xx=u+(i-2.5)*47;plate(xx-20,t+345,40,38,'#0a171d',c+'79',4);drawIcon(p.skills[i][0],xx,t+364,37)}
  button(l+37,t+393,w-74,43,P&&P.job===j?'Текущий класс':'Выбрать',()=>chooseJob(j),over)
 }
 center('1  /  2  /  3    Выбрать класс             Esc    Назад',W/2,y+619,16,sand);
}
function skillCards(){
 let p=professions[pickJob],b=pickJob*2;
 let [x,y]=panel(1124,668,p.name+'   ·   Камни умений');
 center('Назначьте два камня на ПКМ и R. Ещё два умения можно найти у противников.',W/2,y+105,18,faint);
 let book=P||fresh(pickJob);
 for(let [j,[id,name,cost,cd,desc,kind]] of p.skills.entries()){
  let u=x+37+j%2*535,v=y+132+132*floor(j/2),idx=pickJob*6+j,q=book.grades[idx],l=q<0,sl=draftSkills[b]===j?0:draftSkills[b+1]===j?1:-1;
  let c=l?'#92919a':jewelColors[q];
  plate(u,v,515,120,grad(u,v,u+500,v+110,sl>=0?p.theme:'#1a2130','#0c1019'),sl>=0?sand:l?'#3c3940':'#73604d');
  jewel(u+51,v+58,34,idx,q);
  text(name,u+103,v+23,22,c,'left',true,true,true,248);
  text(l?'Найти в бою':rarity[q],u+491,v+23,15,c,'right',false,true);
  text(desc,u+103,v+51,16,l?faint:cream,'left',false,false,true,393);
  text(l?kind:cost+' маны  ·  '+cd.toLocaleString('ru-RU')+' с  ·  +'+cuts[q]+'%',u+103,v+89,15,faint,'left',false,false,true,195);
  for(let i=0;i<2;i++)button(u+307+i*96,v+73,87,32,(sl===i?'◆ ':'')+(i?'R':'ПКМ'),()=>assignAbility(j,i),sl===i,l)
 }
 let labels=[0,1].map(i=>(i?'R':'ПКМ')+'     '+p.skills[draftSkills[b+i]][1]);
 center(labels.join('      ✦      '),W/2,y+546,20,sand,true,true);
 button(x+37,y+583,271,50,pickFrom==='play'?'Отмена':'Назад к классам',leavePicker);
 if(pickFrom==='play')button(x+398,y+583,329,50,'Применить и открыть поддержку',()=>{acceptSkills();gemOpen()});
 else center('Улучшайте камни в игре клавишей G',W/2,y+607,17,faint);
 button(x+815,y+583,272,50,pickFrom==='title'?'Начать игру':'Применить',acceptSkills,true)
}
const almanac=[
 ['guard','Блокирует 52% урона. Бейте сразу после удара.'],
 ['shaman','Лечит союзников. Устраните его первым.'],
 ['ram','Бросается вперёд. Уходите вбок, затем бейте.'],
 ['archer','Отступает и стреляет веером через раз.'],
 ['bomber','Взрывает отмеченную зону с задержкой.'],
 ['spider','Замедляет паутиной. Рывок сохраняет скорость.'],
 ['hound','Заходит сбоку. Встречайте круговой атакой.'],
 ['knight','Сильно бьёт вблизи. Отойдите перед ударом.'],
 ['wisp','Кружит и стреляет. Меняйте направление.'],
 ['mage','Бьёт тремя снарядами. Ищите просвет между ними.']
];
function fieldGuide(){
 let [x,y]=panel(1090,660,'Бестиарий');
 center('Золотая корона отмечает элитного врага. Он ускоряет ближайших союзников.',W/2,y+106,17,sand);
 [...almanac,...extraGuide].forEach(([id,tip],i)=>{
  let l=x+32+i%2*518,t=y+127+floor(i/2)*67;
  plate(l,t,508,62,'#10232c','#33444a',7);
  circle(l+46,t+31,26,'#08161f','#806648');ctx.drawImage(actor(id),l+3,t-15-(['spider','hound','fang'].includes(id)?10:0),86,81);
  text(foes[id][0],l+85,t+19,19,cream,'left',true,true);
  text(tip,l+85,t+44,15,faint,'left',false,false,true,398)
 });
 center(P.arena?'Атакуйте Громокрыла во время перегрева. Он получает на 18% больше урона.':'Уходите с цветных полос. В бою с боссом между приёмами зелья проходит 4 с.',W/2,y+614,17,sand);
}

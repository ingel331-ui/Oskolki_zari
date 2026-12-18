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
  center(p.name,u,t+37,29,c,true,true);center(p.motto,u,t+69,17,cream,true,false,300);
  let a=t+183;
  glow(u,a,105,p.theme+'aa');circle(u,a,87,'#0716217a',c+'55',1);circle(u,a,79,null,c+'48');
  for(let i=0;i<20;i++){
   let z=TAU*i/20;diamond(u+86*cos(z),a+86*sin(z),i%5?2:5,i%5?c+'ad':c)
  }
  glow(u,a+8,94,c+'43');
  ctx.drawImage(actor(p.art),u-152,a-176,304,281);
  center('Здоровье  '+p.hp+'      ◆      Мана  '+p.mp,u,t+294,16,c,false,true);
  center(p.passive,u,t+325,16,cream,false,false,302);
  for(let i=0;i<4;i++){let xx=u+(i-1.5)*50;plate(xx-20,t+345,40,38,'#0a171d',c+'79',4);drawIcon(p.skills[i][0],xx,t+364,37)}
  button(l+37,t+393,w-74,43,P&&P.job===j?'Текущий класс':'Выбрать',()=>chooseJob(j),over)
 }
 center('1  /  2  /  3    Выбрать класс             Esc    Назад',W/2,y+619,16,sand);
}
function skillCards(){
 const p=professions[pickJob],c=p.color,b=pickJob*2;
 let [x,y]=panel(1028,655,p.name+'  ·  Умения');
 center('Нажмите «ПКМ» или «R» под умением, чтобы назначить его на эту кнопку.',W/2,y+107,18,faint);
 for(let [j,[id,label,cost,cd,desc,kind]] of p.skills.entries()){
  let l=x+35+(j%2)*486,t=y+138+floor(j/2)*169,sl=draftSkills[b]===j?0:draftSkills[b+1]===j?1:-1;
  plate(l,t,469,153,sl>=0?grad(l,0,l+469,0,p.theme+'9a','#0e212a'):'#0d1d25',sl>=0?c:'#48575c',9);
  let xx=l+48,yy=t+46;
  diamond(xx,yy,36,'#09151e',sl<0?'#607178':c);glow(xx,yy,36,c+'4a');drawIcon(id,xx,yy,50);
  text(label,l+96,t+30,22,sl>=0?c:cream,'left',true,true);
  text(cost+' маны   /   '+cd.toLocaleString('ru-RU')+' с   /   '+kind,l+96,t+60,16,faint);
  text(desc,l+19,t+91,16,cream,'left',false,false,true,429);
  for(let i=0;i<2;i++)button(l+19+i*119,t+108,108,32,(sl===i?'◆  ':'')+(i?'R':'ПКМ'),()=>assignAbility(j,i),sl===i);
  if(sl>=0)text('Выбрано',l+441,t+125,16,c,'right',true,true)
 }
 plate(x+35,y+484,955,56,'#101e27','#776443',6);
 for(let i=0;i<2;i++){
  let u=x+59+i*482;
  text(i?'R':'ПКМ',u,y+513,17,sand,'left',false,true);
  drawIcon(p.skills[draftSkills[b+i]][0],u+85,y+511,41);
  text(p.skills[draftSkills[b+i]][1],u+125,y+512,19,c,'left',true,true)
 }
 button(x+35,y+559,274,49,pickFrom==='play'?'Отмена':'Назад к классам',leavePicker);
 button(x+659,y+559,331,49,pickFrom==='title'?'Начать игру':'Применить',acceptSkills,true);
 center('В игре нажмите B, чтобы сменить умения.',W/2,y+631,16,faint)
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
 almanac.forEach(([id,tip],i)=>{
  let l=x+32+i%2*518,t=y+132+floor(i/2)*91;
  plate(l,t,508,83,'#10232c','#33444a',7);
  circle(l+46,t+42,33,'#08161f','#806648');ctx.drawImage(actor(id),l-9,t-27-(['spider','hound'].includes(id)?10:0),110,104);
  text(foes[id][0],l+94,t+27,21,cream,'left',true,true);
  text(tip,l+94,t+56,16,faint,'left',false,false,true,398)
 });
 center('Если у босса осталось меньше половины здоровья, ждите серию взрывов.',W/2,y+614,17,sand);
}

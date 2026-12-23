'use strict';
// Per profession, two trees. The first entry in each is its mastery bar.
// The other 18 are addressed in rows of three, from the roots to the crown.
const steps412=[1,6,14,24,36,50];
const limits412=[
 [10,10,10, 6,6,4, 6,6,10, 1,6,8, 6,1,8, 1,10,10],
 [8,10,8, 1,5,1, 6,6,6, 1,8,1, 6,9,6, 1,1,1]
];
const treeOffset=(job,page)=>38*job+19*page;
const totalPoints=o=>2*min(100,floor(o.level));
function newProgress(){
 return {trees:Array(76).fill(0),wolfLevel:1,wolfXP:0,wolfLife:1,wolfRespawn:0,tricks:Array(5).fill(0)}
}
function readProgress(n,o){
 const readRank=(v,m)=>Number.isSafeInteger(v)?clamp(v,0,m):0;
 for(let job=0;job<2;job++){
  let budget=totalPoints(n);
  for(let page=0;page<2;page++){
   const base=treeOffset(job,page);
   const bar=n.trees[base]=readRank(o.trees?.[base],min(budget,50));
   budget-=bar;
   for(let i=0;i<18;i++){
    const pos=base+1+i;
    if(bar<steps412[floor(i/3)]||i>=3&&!n.trees[pos-3])continue;
    budget-=n.trees[pos]=readRank(o.trees?.[pos],min(budget,limits412[page][i]))
   }
  }
 }
 n.wolfLevel=clamp(floor(n.wolfLevel),1,30);
 n.wolfXP=n.wolfLevel>=30?0:clamp(floor(n.wolfXP),0,wolfThreshold(n.wolfLevel)-1);
 n.wolfRespawn=clamp(n.wolfRespawn,0,20);
 n.wolfLife=n.wolfRespawn?0:clamp(n.wolfLife,0,1)||1;
 let left=n.wolfLevel;
 for(let i=0;i<5;i++)left-=n.tricks[i]=readRank(o.tricks?.[i],min(10,left))
}
function arms(i){return P.trees[38*P.job+1+i]}
function arts(i){return P.trees[38*P.job+20+i]}
function weaponMastery(){return (1+.0025*P.trees[38*P.job]+.02*arms(0))*(1+.015*legacyRank(0))}
function spellMastery(slot){return (1+.0025*P.trees[38*P.job+19]+.02*(arts(1)+(slot==null?0:arts(slot*2))))*(1+.015*legacyRank(2))}
function freePoints(){
 let sum=0;
 for(let a=P.job*38,k=a;k<a+38;k++)sum+=P.trees[k];
 return totalPoints(P)-sum
}
function unlockAvailable(){return freePoints()>0||legacyFree()>0||P.job===1&&wolfPoints()>0}
let masteryPage=0,talentPick=0,resetPending=false;
function showNextTalents(){
 masteryPage=legacyFree()&&!freePoints()?3:P.trees[38*P.job]===50&&P.trees[38*P.job+19]<50?1:0;
 talentPick=0;resetPending=false
}
function setTree(page){
 if(!treeOrder().includes(page))return;
 masteryPage=page;resetPending=false;talentPick=0
}
function investBar(n){
 if(masteryPage>1||!Number.isInteger(n)||n<=0)return;
 const a=treeOffset(P.job,masteryPage),inc=min(n,freePoints(),50-P.trees[a]);
 if(inc<=0)return;
 P.trees[a]+=inc;resetPending=false;tone(330,660,.18,.045);save()
}
function availableNode(i){
 const base=treeOffset(P.job,masteryPage);
 return P.trees[base]>=steps412[floor(i/3)]&&(i<3||P.trees[base+1+i-3]>0)
}
function changeRank(i,d){
 if(masteryPage>1||!Number.isInteger(i)||i<0||i>=18||abs(d)!==1)return;
 const pos=treeOffset(P.job,masteryPage)+1+i;
 if(d>0&&(!freePoints()||!availableNode(i)||P.trees[pos]>=limits412[masteryPage][i]))return;
 if(d<0&&(!P.trees[pos]||P.trees[pos]===1&&i<15&&P.trees[pos+3]))return;
 P.trees[pos]+=d;resetPending=false;tone(375,d>0?815:217,.18,.055);save()
}
function resetBranch(){
 if(!resetPending){resetPending=true;return}
 if(masteryPage===3)P.legacy.fill(0,P.job*18,P.job*18+18);else if(masteryPage===2)P.tricks.fill(0);
 else{let b=treeOffset(P.job,masteryPage);P.trees.fill(0,b,b+19)}
 resetPending=false;talentPick=0;ring();save()
}
function talentKey(k){
 const order=treeOrder(),pages=order.length;
 if(k==='ArrowLeft'||k==='ArrowRight')return setTree(order[(order.indexOf(masteryPage)+(k==='ArrowLeft'?-1:1)+pages)%pages]);
 if(/^Digit[1234]$/.test(k))return setTree(order[+k[5]-1]);
 if(masteryPage===3)return legacyKey(k);
 if(masteryPage===2){
  if(k==='ArrowDown'||k==='ArrowUp')talentPick=(talentPick+(k==='ArrowDown'?1:4))%5;
  if(k==='Enter'||k==='Delete')changeTrick(talentPick,k==='Enter'?1:-1);
  return
 }
 if(k==='KeyM')investBar(1);
 if(k==='ArrowUp'||k==='ArrowDown')talentPick=(talentPick+(k==='ArrowUp'?1:17))%18;
 if(k==='Enter'||k==='Delete')changeRank(talentPick,k==='Enter'?1:-1)
}
function treeTitle(page){return (P.job?['Следопыт','Охота','Волк Рун']:['Закалка','Стихии'])[page]}
function nodeInfo(page,i){
 const r=P.job,w=kit().basic;
 // Name, icon, effect, signed amount per rank, unit.
 if(!page)return [
  [r?'Тугая тетива':'Клинок',''+w,'Урон оружием',2,'%'],
  ['Стойкость','ward','Входящий урон',-1,'%'],
  ['Точный глаз','snipe','Шанс критического удара',1,' п. п.'],
  [r?'Беглый огонь':'Натиск','fan','Скорость обычных атак',2,'%'],
  ['Трофей','dust','Лечение за победу',1,' ОЗ'],
  ['Исток','pot','Восстановление маны',1,'/с'],
  ['Ритм боя','gem',r?'Мана за четвёртую стрелу':'Мана за третий взмах',1,''],
  ['Манёвр','dash','Перезарядка рывка',-5,'%'],
  ['Приговор','fire','Урон при ОЗ цели ниже 35%',3,'%'],
  r?['Пробой','sun','Четвёртая стрела снимает блок на 4 с']:['Круговая сеча','spin','Третий взмах бьёт по кругу'],
  ['Мираж','ice','Защита при рывке',.04,' с'],
  ['Охотник','fault','Урон оружием по элите и боссам',2,'%'],
  ['Живая броня','ward',r?'Щит за четвёртую стрелу':'Щит за третий взмах',.5,'% ОЗ'],
  r?['Попутный ветер','dash','После рывка +20% скорости на 2 с']:['Сотрясение','fault','Рывок оглушает ближайших врагов'],
  ['Слабое место','snipe','Шанс крита оружием',1,' п. п.'],
  r?['Тройной выстрел','fan','Каждый четвёртый выстрел даёт 3 стрелы']:['Молот кузни','tempest','Третий взмах выпускает 3 молота'],
  ['Второе дыхание','dust','Лечение в бою без зелий',2,'%'],
  ['Последний удар','hit','Урон критического удара',3,' п. п.']
 ][i];
 const row=floor(i/3),col=i%3;
 if(col===1)return [
  ['Резонанс','gem','Урон обоих умений',2,'%'],
  ['Оберег','ward','Щит за применение',.3,'% ОЗ'],
  ['Сосредоточение','snipe','Шанс крита умений',1,' п. п.'],
  ['Великанобой','fault','Урон умений по элите и боссам',2,'%'],
  ['Добивание','sun','Урон умений при ОЗ цели <50%',2,'%'],
  r?['Засада','flock','Первый удар умения наносит +30% урона']:['Гул земли','fault','Первый удар умения оглушает на 0,9 с']
 ][row];
 const key=currentSkill(col/2)[0];
 if(row%2){const j=floor(row/2);return [techniqueNames[key][j],key,disciplines[key][j]]}
 return [['Усиление',key,'Урон умения',2,'%'],['Экономия','pot','Расход маны',-3,'%'],['Темп','dash','Скорость восстановления',2,'%']][row/2]
}
function rankText(info,n){
 return info[3]==null?(n?'Открыто':'Не изучено'):(n?(info[3]<0?'−':'+'):'')+statNumber(abs(info[3])*n)+info[4]
}
function talentPage(){
 const [x,y]=panel(1180,672,'Мастерство');
 const wolfTab=masteryPage===2,free=wolfTab?wolfPoints():masteryPage===3?legacyFree():freePoints();
 text(kit().name+'    ·    Ур. '+P.level,x+38,y+50,18,kit().color,'left',true,true);
 text((wolfTab?'Очки волка':'Свободно очков')+'    '+free,x+1083,y+50,18,sand,'right',true,true);
 const n=treeOrder().length;
 for(let j=0;j<n;j++){
  const size=1124/n;
  const page=treeOrder()[j];
  const label=page===3?'Наследие  '+(legacyFree()?'◆ +'+legacyFree():'101–300'):(page===2?'[P]   ':'')+treeTitle(page)+(page===2?'    ·    Ур. '+P.wolfLevel:'    '+P.trees[treeOffset(P.job,page)]+' / 50');
  button(x+28+j*size,y+94,size-7,39,label,()=>setTree(page),page===masteryPage)
 }
 if(wolfTab)return wolfPage(x,y);
 if(masteryPage===3)return legacyPage(x,y);
 const p=masteryPage,b=treeOffset(P.job,p),bar=P.trees[b],c=p?'#87ceff':kit().color;
 const L=x+78,B=y+531,D=x+814,C=D+169;
 const cols=p?['ПКМ   ·   '+currentSkill(0)[1],'Общие умения','R   ·   '+currentSkill(1)[1]]:[kit().weapon,'Выживание','Точность'];
 for(let col=0;col<3;col++)center(cols[col],L+col*243+114,y+159,16,c,true,true,228);
 line(x+48,B+26,x+48,B-324,'#42616a',3);
 for(let row=0;row<6;row++){
  const h=B-row*70,ok=bar>=steps412[row];
  diamond(x+48,h+26,18,ok?'#19413c':'#10222c',ok?mint:'#4c6570');
  center(steps412[row],x+48,h+26,14,ok?mint:faint,false,true);
  for(let k=0;k<3;k++){
   const i=row*3+k,u=L+243*k,t=nodeInfo(p,i),q=P.trees[b+1+i],cap=limits412[p][i],enable=availableNode(i),sel=talentPick===i;
   const hover=hot(u,h,228,52,()=>{talentPick=i;resetPending=false});
   const border=sel?sand:hover?cream:q?c:enable?'#7d8c88':'#314a56';
   if(row){
    const cc=enable?c:'#365361',m=u+114;
    line(m,h-16,m,h-2,cc,2);line(m-4,h-8,m,h-13,cc,2);line(m+4,h-8,m,h-13,cc,2)
   }
   plate(u,h,228,52,sel?'#403423':q?'#183a42':hover?'#243745':'#0c1d29',border,7);
   if(!enable&&!sel)ctx.globalAlpha=.56;
   plate(u+7,h+6,40,40,'#06141e',q?c+'ac':'#435765',6);drawIcon(t[1],u+27,h+25,36);
   text(t[0],u+56,h+17,16,sel?sand:cream,'left',true,true,true,163);
   text(q+' / '+cap,u+56,h+36,14,q?mint:faint,'left',false,true);
   const w=99/cap;
   for(let r=0;r<cap;r++)rect(u+117+r*w,h+33,w-2,6,r<q?c:'#345260');
   ctx.globalAlpha=1
  }
 }
 const i=talentPick,t=nodeInfo(p,i),q=P.trees[b+1+i],cap=limits412[p][i],tier=steps412[floor(i/3)],enable=availableNode(i);
 plate(D,y+150,338,433,grad(D,y+150,D,y+586,'#18303a','#0a1922'),c+'a5',11);
 glow(C,y+203,68,c+'67');diamond(C,y+203,44,'#081927',c);drawIcon(t[1],C,y+201,61);
 center(t[0],C,y+271,23,sand,true,true,310);
 center(cols[i%3]+'    ·    Ранг '+q+' / '+cap,C,y+299,15,c,false,true,303);
 rule(C,y+319,277);
 center(t[2],C,y+344,16,cream,false,true,304);
 center(rankText(t,q)+(q<cap?'   →   '+rankText(t,q+1):'   ◆'),C,y+374,19,mint,true,true,307);
 const prev=i>=3&&!P.trees[b+i-2];
 const hint=!bar&&free&&tier===1?'Сначала нажмите «+1» у шкалы [M]':bar<tier?'Нужно мастерство '+tier:prev?'Нужен талант «'+nodeInfo(p,i-3)[0]+'»':q===cap?'Высший ранг':!free?'Очков нет':'Цена повышения   ·   1 очко';
 center(hint,C,y+411,16,enable?cream:sand,false,false,312);
 const pinned=q===1&&i<15&&P.trees[b+4+i]>0;
 button(D+17,y+437,62,43,'−',()=>changeRank(i,-1),false,!q||pinned);
 button(D+88,y+437,233,43,q?'Повысить   +1':'Изучить   +1',()=>changeRank(i,1),true,!enable||!free||q>=cap);
 center(pinned?'Сначала снимите верхний ранг':p?'Улучшения привязаны к ПКМ и R':'Каждый уровень до 100-го даёт 2 очка',C,y+506,14,faint,false,false,309);
 button(D+17,y+525,304,39,resetPending?'Подтвердить сброс':'Сбросить ветвь',resetBranch,resetPending,bar===0);
 plate(x+28,y+593,771,58,'#112731','#455d62',8);
 text('Мастерство   '+bar+' / 50',x+44,y+611,17,cream,'left',true,true);
 text('Урон '+(p?'умений':'оружием')+'   +'+statNumber(bar*.25)+'%',x+517,y+612,15,c,'right',false,true);
 for(let j=0;j<50;j++)rect(x+44+9.5*j,y+629,8,9,j<bar?c:'#304953');
 button(x+535,y+602,143,40,'+1   [M]',()=>investBar(1),!bar,bar>=50||!free);
 button(x+687,y+602,97,40,'+5',()=>investBar(5),false,bar>45||free<5);
 button(D,y+599,338,46,'В бой   [T]',closePanel)
}

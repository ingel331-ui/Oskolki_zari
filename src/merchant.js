'use strict';
// Purchases belong to the hero, independently of class and hunt. Vouchers
// survive a failed attempt, but the live arena is never stored in a save.
const marketTabs=['Кузница','Огранка','Заказы','Сияния','Арена'];
// Percentage changes are attached to one equipped sigil. Ownership by
// itself has no combat effect. The same modifiers power the fitting room.
const sigils=[
 ['Без сияния',0,'#b0bec4',{},'Базовые параметры','Без бонусов и штрафов','Купленные сияния сохранятся.'],
 ['Янтарная пыль',900,'#ffac4c',{weapon:12},'Урон оружием +12%','Урон обычных атак +12%','Действует и на усиленные удары.'],
 ['Северный лёд',1600,'#78ddff',{taken:-9,speed:-6},'Входящий урон −9%','Входящий урон −9%','Скорость бега −6%'],
 ['Цветение',3000,'#95ec84',{life:6,healing:15},'Здоровье +6%','Максимум здоровья +6%','Лечение в бою +15% (кроме зелий)'],
 ['Звёздная ночь',5000,'#bc97ff',{spell:12,regen:-15},'Урон умений +12%','Урон умений +12%','Восстановление маны в секунду −15%'],
 ['Багровый след',7500,'#ff6073',{crit:9,speed:6},'Крит. шанс +9 п. п.','Шанс крита +9 п. п.','Скорость бега +6%'],
 ['Восход',10000,'#ffdc76',{out:13,taken:10},'Весь урон +13%','Весь наносимый урон +13%','Входящий урон +10%'],
 ['Венец восьми',0,'#71ffe1',{hunt:8,dash:-12},'Урон по элите и боссам +8%','Урон по боссам и элите +8%','Перезарядка рывка −12%']
];
function auraFactor(key,id=P.aura){return 1+(sigils[id]?.[3][key]||0)*.01}
function critRate(id=P.aura){return (12+arms(2))+P.equip.crit+(sigils[id][3].crit||0)}
function runSpeed(id=P.aura){return kit().speed*auraFactor('speed',id)*gearFactor('speed')}
function manaPerSec(id=P.aura){return (6.9+arms(5))*auraFactor('regen',id)*gearFactor('regen')}
function dashDelay(id=P.aura){return (1.45*((1-.05*arms(7))*(1-.01*legacyRank(13))))*auraFactor('dash',id)*gearFactor('dash')}
function damageTaken(id=P.aura){return (1-.0065*legacyRank(1))*(legacyRank(16)&&P.hp<hpMax()*.35?.8:1)*(1-.01*arms(1))*(1-armorPercent()*.01)*auraFactor('taken',id)*gearFactor('taken')}
function attackPreview(i=P.aura){
 return round(power()*weaponMastery()*auraFactor('weapon',i)*gearFactor('weapon')*auraFactor('out',i))
}
function skillPreview(i=P.aura){return round(magic()*spellMastery()*auraFactor('spell',i)*gearFactor('spell')*auraFactor('out',i))}
function statNumber(v){return String(round(v*100)/100).replace('.',',')}
function compareSigil(i){
 const a=P.aura;
 function show(name,fn,unit=''){
  let current=statNumber(fn(a)),next=statNumber(fn(i));
  return name+'   '+(current===next?'':current+unit+'  →  ')+next+unit
 }
 switch(i){
  case 0:return a?'Снимает «'+sigils[a][0]+'»':'Сияние не выбрано';
  case 1:return show('Атака',attackPreview);
  case 2:return show('Урон от удара в 100 ед.',v=>round(100*damageTaken(v)));
  case 3:return show('Здоровье',maxLifeFor);
  case 4:return show('Сила умений',skillPreview);
  case 5:return show('Базовый шанс крита',critRate,'%');
  case 6:return show('Атака',attackPreview)+'    ·    '+show('Умения',skillPreview);
  case 7:return P.looks.includes(7)?show('Рывок',dashDelay,' с'):'По 3 победы на арене   ·   '+P.victories.filter(n=>n>=3).length+' / 8'
 }
}
function equipSigil(i){
 if(!Number.isInteger(i)||!sigils[i]||i&&!P.looks.includes(i)||P.arena)return;
 const life=hpMax(),next=maxLifeFor(i);
 // Keep the life fraction when changing maximum health. Cycling gear
 // cannot refill a wounded character or stockpile a larger barrier.
 if(life!==next){
  P.hp=clamp(round(P.hp*next/life),1,next);
  P.barrier=min(P.barrier,round(next*.4))
 }
 P.aura=i
}
const echoes=seeds.filter(s=>s.boss);
const polishPrice=[160,400,880,1800];
const money=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const fee=n=>money(n)+' монет';
let shopPage=0,shopPick=0,shopConfirm='',shopMessage='',shopClock=0;
function marketDefaults(){
 return {looks:[],aura:0,lessons:0,sifting:0,survey:[],passes:[],victories:Array(8).fill(0)}
}
function readMarket(n,o){
 n.gold=floor(n.gold);
 n.lessons=min(100,floor(n.lessons));n.sifting=min(40,floor(n.sifting));
 n.survey=n.survey.filter(i=>i<chests.length&&!n.opened.includes(i)).slice(0,10);
 n.passes=n.passes.filter(i=>i<8);
 n.victories=echoes.map((_,i)=>Number.isSafeInteger(o.victories?.[i])?clamp(o.victories[i],0,9999):0);
 n.looks=n.looks.filter(i=>i>0&&i<=6);
 if(n.victories.every(q=>q>=3))n.looks.push(7);
 if(!n.looks.includes(n.aura))n.aura=0
}
function coinReward(e){
 const full=6+(e.id*41)%9;
 if(e.elite)return full*3;
 // Keep the starting area intact. Smoothly reach 60% at level 30.
 return round(full*(1-.4*clamp((e.lv-10)/20,0,1)))
}
function huntXP(e){
 let xp=rewardXP(e);
 if(!e.boss&&P.lessons>0){
  P.lessons--;xp=round(xp*1.30);
  if(!P.lessons)notifyHero('Заказ «Наставник» завершён')
 }
 return xp
}
function openMarket(k=0){
 if(!P||P.arena)return;
 transition('shop');shopClock=0;selectMarket(k)
}
function selectMarket(k,i){
 shopPage=k;shopPick=i??(k===1?P.loadout[P.job*2]:k===3?P.aura:k===4?max(0,echoes.findIndex(duelUnlocked)):0);
 shopMessage=shopConfirm=''
}
function pickLot(i){shopPick=i;shopMessage=shopConfirm=''}
function marketKey(k){
 if(k==='ArrowLeft'||k==='ArrowRight')selectMarket((shopPage+(k==='ArrowRight'?1:4))%5);
 if(k==='Enter')buyLot();
 if(/^Digit[1-5]$/.test(k))selectMarket(Number(k[5])-1)
}
function marketLots(){
 if(shopPage===0){
  const spent=P.force+P.mind+P.vital;
  return [
   {title:kit().weapon+'  +'+P.blade,icon:kit().basic,color:'#f8c882',cost:36+45*P.blade,desc:['+6 к урону оружием за ступень.','Заточка общая для обоих классов.'],locked:P.blade>=4?'Максимум':null,apply:()=>P.blade++},
   {title:'Доспехи  +'+P.armor,icon:'ward',color:'#87ceff',cost:48+45*P.armor,desc:['Защита сейчас   '+armorPercent()+'%','После улучшения   '+min(32,armorPercent()+8)+'%'],locked:P.armor>=4?'Максимум':null,apply:()=>P.armor++},
   {title:'Лечебное зелье',icon:'pot',color:'#ff8379',cost:14,desc:['Восстанавливает 56% здоровья.','В сумке   '+P.potions+' шт.'],apply:()=>P.potions++},
   {title:'Перераспределение',icon:'dash',color:'#7fe1c5',cost:360,desc:['Вернёт очки силы, магии и стойкости.','Очков к возврату   '+spent,'Распределите их заново в меню I.'],locked:!spent?'Нет вложенных очков':null,apply:()=>{
    P.points+=spent;P.force=P.mind=P.vital=0;P.hp=min(P.hp,hpMax());P.mp=min(P.mp,mpMax());P.barrier=min(P.barrier,round(hpMax()*.4))
   }}
  ]
 }
 if(shopPage===1){
  const ids=[...Array.from({length:6},(_,k)=>6*P.job+k),...supportPool[P.job].map(k=>supportStart+k)];
  return ids.map(id=>{
   const q=P.grades[id],cost=polishPrice[q]||0;
   return {title:stoneName(id),gem:id,q,cost,color:jewelColors[q]||faint,
    desc:q<0?['Сначала найдите камень в бою.']:q===4?['Легендарный камень.','Высшая ступень огранки.']:[rarity[q]+'  →  '+rarity[q+1],'Пыль останется у вас.','Через G можно потратить '+polish[q]+' пыли.'],
    locked:q<0?'Не найден':q===4?'Максимум':null,apply:()=>P.grades[id]++}
  })
 }
 if(shopPage===2){
  const remaining=chests.filter(c=>!P.opened.includes(c.id)).sort((a,b)=>dist(a,P)-dist(b,P)).slice(0,10);
  return [
   {title:'Наставник',cost:600,icon:'fire',color:'#ffc770',desc:['+30% опыта за следующие 100 побед','над обычными и элитными врагами.',P.lessons?'Осталось побед   '+P.lessons:'Награды за боссов не меняются.'],
    locked:P.lessons?'Заказ действует':null,apply:()=>P.lessons=100},
   {title:'Сборщик пыли',cost:900,icon:'dust',color:'#b098ff',desc:['+2 пыли за каждый из следующих','40 камней, выпавших в бою.',P.sifting?'Осталось камней   '+P.sifting:'Всего дополнительно   80 пыли'],
    locked:P.sifting?'Заказ действует':null,apply:()=>P.sifting=40},
   {title:'Разведка тайников',cost:30*remaining.length,icon:'snipe',color:'#86e9b8',
    desc:['Показать ближайшие сундуки на M.','Щёлкните по золотому знаку на карте.',P.survey.length?'Осталось тайников   '+P.survey.length:'Тайников   '+remaining.length+'   ·   по 30 монет'],
    locked:P.survey.length?'Заказ действует':remaining.length?null:'Все сундуки открыты',apply:()=>P.survey=remaining.map(o=>o.id)}
  ]
 }
 if(shopPage===3)return sigils.map(([title,cost,color,mods,tag,main,sub],i)=>{
  const owned=i===0||P.looks.includes(i);
  return {title,color,cost:owned?0:cost,sigil:i,tag,penalty:!!(mods.speed<0||mods.regen<0||mods.taken>0),free:owned?(i?'Надеть':'Снять сияние'):null,
   locked:P.aura===i?'Выбрано':i===7&&!owned?'Награда арены':null,
   desc:[main,sub,compareSigil(i)],
   apply:()=>{if(!owned)P.looks.push(i);equipSigil(i)}}
 });
 return echoes.map((s,i)=>{
  const duel=duelStats(i),owned=P.passes.includes(i),open=duelUnlocked(s);
  return {title:foes[s.t][0],opponent:s.t,color:open?['#f0a578','#abdafa','#ffe483'][duel.tier]:faint,
   cost:owned?0:duel.price,locked:!open?'Сначала победите в мире':trial?'Завершите испытание':null,
   note:open?'Побед   '+P.victories[i]:'Закрыто',free:'Повторить бой',start:i,
   desc:open?['Ур. '+duel.lv+'     ·     Здоровье '+money(duel.maxHp),'+'+duel.dust+' пыли   ·   '+bossStones.find(b=>b.type===s.t).name,'Билет действует до победы.']:['Сначала победите босса в мире.','Затем здесь появится его усиленная','версия для повторных поединков.'],
   apply:()=>{if(!owned)P.passes.push(i);beginDuel(i)}}
 })
}
function buyLot(){
 if(mode!=='shop'||P.arena)return;
 const lot=marketLots()[shopPick];
 if(!lot||lot.locked||P.gold<lot.cost)return;
 const key=[shopPage,shopPick,lot.title,lot.cost].join('/');
 if(lot.cost>0&&lot.icon!=='pot'&&shopConfirm!==key){shopConfirm=key;shopMessage='';return}
 shopConfirm='';P.gold-=lot.cost;lot.apply();
 shopMessage=lot.cost?'Потрачено   '+fee(lot.cost):P.aura?'Сияние надето':'Сияние снято';
 tone(441,887,.16,.065);save()
}
function duelUnlocked(s){return s.hunt!=null?P.hunts.includes(s.hunt):s.id===3?P.won:P.seals.includes(s.id)}
function duelStats(i){
 const s=echoes[i],base=monsterStats(s),wins=P.victories[i],tier=min(wins,2);
 const lv=max(base.lv,min(P.level,120)),scale=(lv+5)/(base.lv+5);
 const maxHp=round(base.maxHp*scale**1.48*(1.18+.19*tier+min(15,max(0,wins-2))*.04));
 return {lv,maxHp,tier,price:[400,900,1700][tier],dust:[15,32,60][tier],
  strength:base.strength*scale*(1.10+tier*.11),speed:base.speed*(1.04+.04*tier)}
}
function beginDuel(i){
 const s=echoes[i],stats=duelStats(i);
 P.duel={i,x:P.x,y:P.y,dust:stats.dust,paid:true};
 setStage(true);resetPowers();bullets=[];fx=[];fields=[];drops=[];floaters=[];gemFX=[];recentGem=[];
 let e=enemyAt({...s,x:throne.x,y:throne.y-90});
 Object.assign(e,stats,{health:stats.maxHp,locked:true,contest:true,stage:'rest',pattern:'',clock:1.30,volley:0,heading:PI*.5,flash:0,alt:0,airborne:false,rotor:0});
 mobs=[e];rest();tone(210,420,.28,.055)
}
function winDuel(e){
 const d=P.duel;
 if(!e.contest||e.health>0||!d?.paid||!P.passes.includes(d.i))return;
 d.paid=false;P.passes=P.passes.filter(i=>i!==d.i);
 P.victories[d.i]++;P.dust+=d.dust;
 d.stone=bossStoneDrop(e);
 if(P.victories[d.i]<=3)rollEquipment(e,false,P.victories[d.i]);
 if(!P.looks.includes(7)&&P.victories.every(v=>v>=3)){P.looks.push(7);d.prize=true}
 P.hp=hpMax();P.mp=mpMax();transition('duelWin');ring();save()
}
function leaveDuel(){
 const d=P.duel;if(!d)return;
 setStage(false);P.duel=null;P.x=d.x;P.y=d.y;resetWolf();camera={x:P.x,y:P.y};zone=area(P);
 respawn();rest();openMarket(4);pickLot(d.i);
 shopMessage=d.paid?'Билет сохранён':'Награда   +'+d.dust+' пыли'
}
function duelPanel(){
 const d=P.duel;
 if(mode==='duelWin')return message('Победа на арене',[foes[echoes[d.i].t][0]+'   ·   Побед  '+P.victories[d.i],'Награда   +'+d.dust+' пыли',stoneLabel(d.stone),d.prize?'Открыто сияние «Венец восьми»!':'Следующий бой можно заказать у Торена.'],leaveDuel,'Вернуться к Торену');
 if(mode==='dead')return message('Попытка окончена',['Билет остаётся у вас до победы.','Следующая попытка бесплатна.'],leaveDuel,'К Торену');
 message('Покинуть арену?',['Билет останется у вас.','Следующая попытка начнётся с полным здоровьем босса.'],closePanel,'Продолжить бой',leaveDuel,'К Торену')
}

// Draw the same ornaments in the fitting room and on the world canvas.
function drawSigil(a,x,y,scale,id,t){
 if(!id)return;
 const c=sigils[id][2],n=[0,14,6,9,7,2,12,8][id];
 a.save();a.translate(x,y);a.scale(scale,scale);
 const dot=(u,v,w,h,color)=>{a.fillStyle=color;a.fillRect(round(u),round(v),w,h)};
 const lineTo=(u,v,r,s,color,w=1)=>{a.strokeStyle=color;a.lineWidth=w;a.beginPath();a.moveTo(u,v);a.lineTo(r,s);a.stroke()};
 const shard=(u,v,w,h,col)=>{
  a.fillStyle=col;a.beginPath();a.moveTo(u-w,v);a.lineTo(u,v-h);a.lineTo(u+w,v);a.lineTo(u,v+h);a.fill()
 };
 let halo=a.createRadialGradient(0,-9,5,0,-9,35);
 halo.addColorStop(0,c+'49');halo.addColorStop(1,c+'00');a.fillStyle=halo;a.fillRect(-37,-47,74,78);
 a.beginPath();a.ellipse(0,0,24,10,0,0,TAU);a.lineWidth=1.1;a.strokeStyle=c+'bb';a.stroke();
 for(let k=0;k<n;k++){
  const z=t*(id===5?2:.77)+TAU*k/n,u=25*cos(z),v=10*sin(z),f=(t*.56+k*.613)%1;
  if(id===1){
   dot(u,v-39*f,2,3,f<.64?c:'#ffe7a0');dot(u,v-39*f+4,1,1,c+'99')
  }else if(id===2){
   const h=v-10+4*sin(k+t*3);shard(u,h,3.3,9,c);shard(u-1,h-2,1,5,'#e9ffff')
  }else if(id===3){
   a.save();a.translate(u,v-42*f);a.rotate(z+f*7);a.fillStyle=k%2?c:'#81d5af';
   a.beginPath();a.ellipse(0,0,2,5,0,0,TAU);a.fill();lineTo(0,-3,0,4,'#e3ffba');a.restore()
  }else if(id===4){
   let h=v-24+9*sin(2*z),b=z+TAU/n;
   lineTo(u,h,25*cos(b),10*sin(b)-24+9*sin(2*b),c+'87');
   shard(u,h,2,5,c);dot(u-3,h,7,1,'#f5f5ff')
  }else if(id===5){
   for(let i=12;i>=0;i--){
    let l=z-i*.085,s=1+floor((12-i)/4);
    dot(28*cos(l)-s*.5,13*sin(l)-15-7*cos(l),s,s,i<2?'#ffe5b2':i<7?c:'#b83462')
   }
  }else if(id===6){
   lineTo(18*cos(z),8*sin(z),30*cos(z),13*sin(z),c,1.5);
   shard(u,v-4,2,4,k%2?c:'#fff3ce');
   if(k%2===0)dot(u,v-18-14*f,2,2,'#fff3ac')
  }else{
   const h=-18+9*sin(z)+3*sin(4*z);
   shard(u,h,4,6,c);shard(u,h,2,3,'#fffacf');
   lineTo(24*cos(z),10*sin(z),25*cos(z),h,c+'8a')
  }
 }
 if(id===7){
  for(let k=-2;k<=2;k++)shard(k*5,-63+abs(k)*2,3,k?5:8,'#ffde79');
  dot(-10,-58,21,2,'#ffe998');dot(-1,-64,3,3,'#fffcec')
 }
 a.restore()
}
function displayLot(lot,x,y,r,big=false){
 let c=lot.color;
 if(lot.gem!=null){jewel(x,y,r*.77,lot.gem,lot.q);return}
 if(lot.opponent){
  const roc=lot.opponent==='lord',im=roc?rocPortrait(1,0):actor(lot.opponent);
  const h=r*(roc?1.74:2.15),w=h*im.width/im.height;
  ctx.drawImage(im,x-w/2,y-h*.55,w,h);return
 }
 if(lot.sigil!=null){
  if(big){
   const im=wornActor();
   drawSigil(ctx,x,y+46,lot.sigil===7?1.83:2.04,lot.sigil,shopClock);
   ctx.drawImage(im,x-108,y-130,216,200)
  }else if(lot.sigil)drawSigil(ctx,x,y+(lot.sigil===7?19:11),.86,lot.sigil,shopClock);
  else{circle(x,y,15,null,faint,2);line(x-12,y+12,x+12,y-12,faint,2)}
  return
 }
 drawIcon(lot.icon,x,y,r*1.55)
}
function showLotInfo(lot,x,y){
 const c=lot.color,cx=x+196,can=P.gold>=lot.cost;
 plate(x,y,392,437,grad(x,y,x+390,y+430,'#172c36','#0b1822','#101a23'),'#99784b',11);
 plate(x+6,y+6,380,425,null,c+'38',8);
 glow(cx,y+95,102,c+'44');
 circle(cx,y+95,70,'#07131d88',c+'80',1.6);
 circle(cx,y+95,64,null,'#ffe6ae30');
 displayLot(lot,cx,y+95,60,true);
 center(lot.title,cx,y+191,23,c,true,true,354);
 rule(cx,y+215,306);
 lot.desc.forEach((s,k)=>center(s,cx,y+242+25*k,16,lot.sigil!=null?(k===2?sand:k===1&&lot.penalty?'#ff9d88':k===0?mint:cream):k===0?cream:faint,false,k===0,348));
 const disabled=!!lot.locked||!can;
 const action=lot.locked||(lot.cost?(can?(shopPage===4?'В бой  ·  ':'Купить  ·  ')+fee(lot.cost):'Не хватает '+fee(lot.cost-P.gold)):lot.free);
 if(shopConfirm){
  center('Останется   '+fee(P.gold-lot.cost),cx,y+339,16,sand,false,true);
  button(x+24,y+364,215,48,'Оплатить   '+money(lot.cost),buyLot,true);
  button(x+249,y+364,119,48,'Отмена',()=>shopConfirm='')
 }else{
  const hint=shopMessage||(lot.locked?'':!can?'Цена   '+fee(lot.cost):lot.cost?'После покупки   '+fee(P.gold-lot.cost):'Без оплаты');
  center(hint,cx,y+335,16,shopMessage?mint:sand,false,true,341);
  button(x+24,y+364,344,48,action,buyLot,!disabled,disabled)
 }
}
function showGemGrid(lots,x,y){
 const groups=[['КАМНИ УМЕНИЙ',0,6,0],['ОБЩАЯ ПОДДЕРЖКА',6,12,116],['ПОДДЕРЖКА КЛАССА',18,4,328]];
 for(const [name,base,count,top] of groups){
  text(name,x+4,y+top+12,14,sand,'left',false,true);
  for(let k=0;k<count;k++){
   const i=base+k,l=lots[i],u=x+k%6*108,v=y+top+32+floor(k/6)*90,active=shopPick===i;
   const over=hot(u,v,101,78,()=>pickLot(i),l.title+'  ·  '+(l.locked||fee(l.cost)));
   plate(u,v,101,78,active?'#433322':over?'#1c3846':'#101f2a',active?sand:over?cream:l.color+'79',7);
   if(active)rect(u+14,v+75,73,2,sand);
   displayLot(l,u+50,v+28,24);
   center(l.title,u+50,v+61,13,l.q<0?'#8d97a1':l.color,false,true,94)
  }
 }
}
function shop(){
 const [x,y]=panel(1120,656,'Мастерская Торена'),lots=marketLots();
 const a=x+32,b=y+153,lot=lots[shopPick];
 text(kit().name+'    ·    Ур. '+P.level,x+37,y+48,17,kit().color,'left',true,true);
 const cash=x+1017;
 circle(cash-153,y+48,13,'#916124','#edc05c',2);circle(cash-153,y+48,8,'#d59533','#ffe399',1);
 diamond(cash-153,y+48,5,'#fff1ab');
 text(fee(P.gold),cash,y+48,18,sand,'right',false,true,true,134);
 marketTabs.forEach((s,k)=>button(a+k*213,y+95,204,41,s,()=>selectMarket(k),shopPage===k));
 if(shopPage===1)showGemGrid(lots,a,b);
 else{
  const grid=lots.length===8,w=grid?316:643,h=lots.length===3?133:101;
  lots.forEach((l,i)=>{
   const u=a+(grid?i%2*327:0),v=b+(grid?floor(i/2):i)*(h+(h===133?18:11)),c=l.color,active=i===shopPick;
   const over=hot(u,v,w,h,()=>pickLot(i));
   plate(u,v,w,h,grad(u,v,u+w,v,active?'#483720':over?'#2b4552':'#182e39','#0c1922'),active?sand:over?cream:'#4c5860',8);
   if(active)rect(u+4,v+8,3,h-16,sand);
   const cx=u+(grid?48:67),cy=v+h/2;
   circle(cx,cy,grid?35:40,'#071821',c+'88');
   glow(cx,cy,grid?40:53,c+'38');displayLot(l,cx,cy,grid?31:38);
   const tx=u+(grid?95:129);
   text(l.title,tx,cy-(l.tag?25:grid?16:15),grid?18:22,c,'left',true,true,true,grid?206:340);
   const status=l.locked||l.free||fee(l.cost);
   if(l.tag){
    text(l.tag,tx,cy,15,cream,'left',false,false,true,204);
    text(status,tx,cy+25,15,P.aura===i?mint:l.locked?faint:sand,'left',false,true,true,206)
   }else if(grid){
    text(l.note||status,tx,cy+16,15,active?cream:faint,'left',false,true,true,206);
    if(l.note&&!l.locked)text(l.cost?money(l.cost)+' мон.':'Билет',u+w-15,cy+16,15,sand,'right',false,true)
   }else{
    text(shopPage===2?['+30% опыта за 100 побед','+2 пыли за следующие 40 камней','Сундуки на карте мира [M]'][i]:l.desc[0],tx,cy+17,16,faint,'left',false,false,true,329);
    text(status,u+w-21,cy,17,l.locked?mint:sand,'right',false,true,true,154)
   }
  })
 }
 showLotInfo(lot,x+696,b);
 const notes=['Заточка общая для всех классов. Торен принимает заказы у любого костра.','Улучшайте найденные камни на одну ступень без траты пыли.','Заказы действуют вместе и сохраняются между охотами.','Действует одно сияние. Смена бесплатна. Сравнение с надетым сиянием.','Награды за бой не влияют на сюжет. Билет сохраняется при поражении.'];
 if(shopPage===0){
  button(a,y+599,191,38,'Экипировка  [I]',()=>showGear());
  text('Ковка вещей за золото и лом. Заточка общая для классов.',a+211,y+618,16,faint,'left',false,false,true,497)
 }else text(notes[shopPage],a+3,y+618,16,faint,'left',false,false,true,708);
 text('←   →    Разделы       Esc    Выход',x+1086,y+618,16,sand,'right',false,true)
}

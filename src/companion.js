'use strict';
// Runtime movement is transient. Progress, remaining life and the countdown
// belong to the character, so travel and class changes cannot skip a death.
let wolf=null;
const wolfThreshold=lv=>30+14*lv+3*lv*lv;
const wolfMax=()=>hpMax()*.30;
const wolfAlive=()=>!!P&&P.job===1&&P.wolfRespawn<=0&&P.wolfLife>0&&!!wolf;
const wolfPoints=()=>P.wolfLevel-P.tricks.reduce((a,b)=>a+b,0);
const wolfBitePower=()=>round((9+power()*.45+P.wolfLevel*1.4)*(1+.06*P.tricks[0]+.04*legacyRank(10)));
const wolfDelay=()=>.94/(1+.05*P.tricks[1]);
const wolfTricks=[
 ['Клыки','hit','Урон укуса',6,'%'],
 ['Погоня','dash','Скорость атак',5,'%'],
 ['Густая шерсть','ward','Входящий урон',-4,'%'],
 ['Живой след','dust','Восстановление ОЗ в секунду',.45,'%'],
 ['Волчья хватка','snipe','Шанс критического укуса',3,' п. п.']
];
function resetWolf(){
 wolf=null;
 if(!P||P.job!==1||P.wolfRespawn>0)return;
 let q={x:P.x-35*P.face,y:P.y+18};
 if(solid(null,q.x,q.y)||!clearWay(P,q))q={x:P.x,y:P.y};
 wolf={...q,t:'companion',walk:0,swing:0,face:P.face,cd:.23,inv:0,peace:0,stuck:0,path:null,hurt:0}
}
function awardWolfXP(e){
 if(!wolfAlive()||e.trialUnit||P.wolfLevel>=30)return;
 let gain=(e.boss?12:e.elite?3:1)*(4+floor((e.lv||1)*.7));
 P.wolfXP+=gain;
 while(P.wolfLevel<30&&P.wolfXP>=wolfThreshold(P.wolfLevel)){
  P.wolfXP-=wolfThreshold(P.wolfLevel++);
  if(P.wolfLevel===30)P.wolfXP=0;
  num(wolf,'Рун  '+P.wolfLevel+' ур.',mint);effect('wave',wolf.x,wolf.y,mint,.52,0,52);
  notifyHero('Рун   ·   Ур. '+P.wolfLevel+'   ·   Новое очко [P]')
 }
}
function hurtWolf(value){
 if(!wolfAlive()||wolf.inv>0||mode!=='play'||inSanctuary()||!Number.isFinite(value)||value<=0)return;
 const loss=max(1,round(value*(1-.04*P.tricks[2])*(1-.08*P.armor)));
 P.wolfLife=max(0,P.wolfLife-loss/wolfMax());
 wolf.inv=.44;wolf.hurt=.17;wolf.peace=0;
 num(wolf,'−'+loss,'#ffb4a3');
 if(!P.wolfLife){
  blast(wolf,'#75e4d7',17);effect('wave',wolf.x,wolf.y,'#97efed',.6,0,42);
  P.wolfRespawn=20;wolf=null;notifyHero('Рун вернётся через 20 с');save()
 }
}
function updateWolf(dt){
 if(P.wolfRespawn>0){
  P.wolfRespawn=max(0,P.wolfRespawn-dt);
  if(P.wolfRespawn>1e-8)return;
  P.wolfRespawn=0;P.wolfLife=1;resetWolf();
  if(wolf){blast(wolf,'#80ffd0',12);num(wolf,'Рун вернулся',mint);tone(330,780,.38,.04)}
  save()
 }
 if(P.job!==1)return;
 if(!wolf||dist(wolf,P)>325||wolf.stuck>1.6)resetWolf();
 if(!wolfAlive())return;
 const w=wolf;
 w.inv=max(0,w.inv-dt);w.swing=max(0,w.swing-dt);w.cd=max(0,w.cd-dt);w.hurt=max(0,w.hurt-dt);
 const safe=inSanctuary();
 // Prefer the archer's current opponent. Do not start fights unprompted.
 let foe=null;
 if(!safe){
  const ok=e=>e&&e.t&&e.health>0&&!e.airborne&&!e.returning&&(e.locked||e===target)&&dist(P,e)<=257;
  if(ok(target))foe=target;
  else if(ok(w.enemy))foe=w.enemy;
  else if((w.scan=(w.scan||0)-dt)<=0){
   w.scan=.14;
   let best=260;
   for(const e of mobs){
    if(!e.locked||abs(P.x-e.x)>260||abs(P.y-e.y)>260||!ok(e))continue;
    const d=dist(w,e);if(d<best){best=d;foe=e}
   }
  }
 }
 w.enemy=foe;
 w.peace=foe?0:w.peace+dt;
 P.wolfLife=min(1,P.wolfLife+dt*(.0045*P.tricks[3]+(safe?.2:w.peace>4?.06:0)));
 let goal=foe||{x:P.x-P.face*35,y:P.y+19};
 if(!foe&&(solid(w,goal.x,goal.y)||!clearWay(P,goal)))goal=P;
 const d=dist(w,goal),sight=clearWay(w,goal),range=foe?(foe.boss?38:27):goal===P?18:8;
 if(d>range||!sight){
  w.face=goal.x>=w.x?1:-1;
  const step=min(d,(foe?188:dist(w,P)>90?248:179)*dt);
  if(chaseStep(w,goal,step,sight)){w.walk+=dt*12;w.stuck=0}
  else w.stuck+=dt
 }else{
  w.walk=w.stuck=0;w.face=foe?(foe.x>w.x?1:-1):P.face;
  if(foe&&w.cd<=0&&sight){
   w.cd=wolfDelay();w.swing=.22;
   effect('slash',w.x,w.y,'#83ffd7',.2,angle(w,foe),35);
   hurt(foe,wolfBitePower(),0,.03*P.tricks[4]-critRate()/100+.05)
  }
 }
}
function wolfPortraitImage(){return wolfSprite('companion',0,0)}
function drawWolfPortrait(x,y,k){
 const im=wolfPortraitImage();ctx.drawImage(im,x-54*k,y-70*k,108*k,100*k)
}
function renderWolf(x,y){
 const w=wolf;
 ellipse(x,y,20,8,'#0c2728a6','#67ebce',1);
 drawSprite(wolfSprite('companion',w.walk?floor(w.walk)%4:0,w.swing>0?1:0),x,y,w.face,1,.89,w.hurt>.095);
 if(P.wolfLife<.999||w.enemy){
  box('#08171e',x-18,y-43,36,5);box('#78efc3',x-17,y-42,34*P.wolfLife,3)
 }
}
function changeTrick(i,d){
 if(P.job!==1||!Number.isInteger(i)||i<0||i>4||abs(d)!==1)return;
 if(d>0&&(!wolfPoints()||P.tricks[i]>=10)||d<0&&!P.tricks[i])return;
 P.tricks[i]+=d;talentPick=i;resetPending=false;tone(330,660,.2,.05);save()
}
function openCompanion(){
 if(P.job!==1)return;
 if(mode==='talents'&&masteryPage===2)return closePanel();
 if(mode!=='talents')openTab('talents');
 setTree(2)
}
function wolfStatus(){
 return P.wolfRespawn>0?'Возвращение через '+max(1,Math.ceil(P.wolfRespawn-1e-8))+' с':statNumber(Math.ceil(P.wolfLife*wolfMax()*10-1e-7)/10)+' / '+statNumber(wolfMax())+' ОЗ'
}
function wolfHUD(){
 const x=18,y=202,dead=P.wolfRespawn>0;
 const over=hot(x,y,271,56,openCompanion,'Спутник   ·   развитие и навыки [P]');
 plate(x,y,271,56,'#081c25ed',over?sand:dead?'#976e68':'#4e8d89',8);
 drawWolfPortrait(x+30,y+26,.68);
 text('Рун   ·   Ур. '+P.wolfLevel,x+60,y+15,15,mint,'left',true,true);
 text('[P]'+(wolfPoints()?'   +'+wolfPoints():''),x+257,y+15,14,sand,'right',false,true);
 text(wolfStatus(),x+60,y+33,14,dead?'#ffa685':cream);
 rect(x+60,y+44,197,5,'#243643');rect(x+60,y+44,197*(dead?1-P.wolfRespawn/20:P.wolfLife),5,dead?sand:mint)
}
function wolfPage(x,y){
 const l=x+28,m=l+199,r=x+443,free=wolfPoints();
 plate(l,y+151,398,433,grad(l,y+160,l,y+578,'#154044','#0b1822'),'#50827c',12);
 center('Рун    ·    Ур. '+P.wolfLevel,m,y+185,25,mint,true,true);
 glow(m,y+269,120,'#73fede38');circle(m,y+268,70,'#0b18297a','#53847d');
 drawWolfPortrait(m,y+274,2.75);
 center(wolfStatus(),m,y+364,18,P.wolfRespawn?sand:cream,false,true);
 center('30% от максимума здоровья стрелка',m,y+390,16,faint);
 rule(m,y+409,308);
 center('Укус  '+wolfBitePower()+'     ·     Интервал  '+statNumber(wolfDelay())+' с',m,y+434,18,cream,true,true);
 center('Крит  '+(5+3*P.tricks[4])+'%     ·     Броня героя  '+P.armor*8+'%',m,y+464,16,faint);
 const full=P.wolfLevel===30,need=wolfThreshold(P.wolfLevel);
 center(full?'Высший уровень':'Опыт    '+P.wolfXP+' / '+need,m,y+510,17,sand,false,true);
 rect(l+31,y+537,336,10,'#07141e');rect(l+31,y+537,336*(full?1:P.wolfXP/need),10,sand);
 for(let i=0;i<5;i++){
  const u=r,b=y+151+i*89,t=wolfTricks[i],q=P.tricks[i];
  const over=hot(u,b,707,77,()=>{talentPick=i;resetPending=false});
  plate(u,b,707,77,over?'#213e46':'#112732',i===talentPick?sand:'#43626b',9);
  diamond(u+42,b+38,30,'#081520','#538d8c');drawIcon(t[1],u+42,b+37,44);
  text(t[0],u+86,b+24,20,cream,'left',true,true);
  text(t[2]+'   '+rankText(t,q),u+86,b+53,15,faint,'left',false,false,true,306);
  center(q+' / 10',u+474,b+26,17,mint,false,true);
  for(let j=0;j<10;j++)rect(u+408+j*13,b+47,11,8,j<q?mint:'#304c56');
  button(u+568,b+18,52,42,'−',()=>changeTrick(i,-1),false,!q);
  button(u+631,b+18,56,42,'+',()=>changeTrick(i,1),true,!free||q>=10)
 }
 button(l,y+601,293,46,resetPending?'Подтвердить сброс':'Сбросить навыки',resetBranch,resetPending,free===P.wolfLevel);
 center('Рун получает опыт за победы рядом со стрелком.',x+580,y+613,16,cream);
 center('После гибели он возвращается через 20 секунд.',x+580,y+636,15,faint);
 button(x+844,y+601,306,46,'В бой   [P]',closePanel)
}

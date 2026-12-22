'use strict';
// One permanent cell for every (set,slot). Only the best roll in the
// cell is kept. Save a compact grade/level code, never derived stats.
const suits=[
 ['Пепельный дозор','пепла','#ff9262','#9d3c35','#582437','Урон оружием +4%','Урон элите и боссам +4%'],
 ['Глас прилива','прилива','#65ddff','#2877af','#213965','Урон умений +4%','Восстановление маны +12%'],
 ['Страж зари','рассвета','#ffda75','#b97a34','#61402d','Лечение в бою +10%','Входящий урон −4%'],
 ['Тропа теней','сумерек','#de9dff','#8152b3','#392451','Шанс крита +3 п. п.','Перезарядка рывка −8%']
];
const slotNames=['Оружие','Шлем','Доспех','Перчатки','Сапоги','Амулет'];
const gearKeys=['weapon','mana','hp','spell','speed','crit'];
const gearLow=[2,8,12,2,2,1],gearHigh=[8,44,90,6,6,4];
const bonusLabels={weapon:'Урон оружием',mana:'Мана',hp:'Здоровье',spell:'Урон умений',speed:'Скорость бега',crit:'Шанс крита',hunt:'Урон элите и боссам',regen:'Восст. маны',healing:'Лечение в бою',taken:'Входящий урон',dash:'Откат рывка'};
const gearTier=['Обычное','Необычное','Редкое','Эпическое','Легендарное'];
let armPick=0,armConfirm=false,gearToast=null,gearFlash=[],newArm=false;
function emptyGear(){return {outfit:Array(24).fill(0),attire:Array(6).fill(-1),ore:0}}
const family=i=>floor(i/6),gearLevel=k=>1+(k-1)%100,gearGrade=k=>floor((k-1)/100);
function pieceName(i){return (i%6?slotNames[i%6]:kit().weapon)+' '+suits[family(i)][1]}
function gearScore(k){return k?gearLevel(k)+17*gearGrade(k):0}
function gearValue(i,k){
 if(!k)return 0;
 const s=i%6;
 const scale=s===1||s===2?1:10;
 return gearLow[s]+round(scale*(gearHigh[s]-gearLow[s])*(gearScore(k)-1)/167)/scale
}
function gearUnit(k){return k==='crit'?' п. п.':k==='hp'||k==='mana'?'':'%'}
function gearLine(i,k){let key=gearKeys[i%6];return bonusLabels[key]+'  +'+statNumber(gearValue(i,k))+gearUnit(key)}
function readGear(n,o){
 n.ore=Number.isSafeInteger(o.ore)?clamp(o.ore,0,999999):0;
 n.outfit=Array.from({length:24},(_,i)=>{
  const k=o.outfit?.[i];return Number.isInteger(k)&&k>0&&k<=500?k:0
 });
 if(!Array.isArray(o.outfit)&&n.opened.includes(0)){n.outfit[0]=101;n.outfit[3]=1}
 n.attire=Array.from({length:6},(_,s)=>{
  const i=o.attire?.[s];return Number.isInteger(i)&&i>=0&&i<24&&i%6===s&&n.outfit[i]?i:-1
 })
}
function gearTotals(slots=P.attire,codes=P.outfit){
 const b={weapon:0,mana:0,hp:0,spell:0,speed:0,crit:0,hunt:0,regen:0,healing:0,taken:0,dash:0,sets:[0,0,0,0]};
 for(const i of slots)if(i>=0&&codes[i]){
  b.sets[family(i)]++;b[gearKeys[i%6]]+=gearValue(i,codes[i])
 }
 const [ash,sea,sun,shade]=b.sets;
 if(ash>=2)b.weapon+=4;if(ash>=4)b.hunt=4;
 if(sea>=2)b.spell+=4;if(sea>=4)b.regen=12;
 if(sun>=2)b.healing=10;if(sun>=4)b.taken=-4;
 if(shade>=2)b.crit+=3;if(shade>=4)b.dash=-8;
 return b
}
function gearFactor(k){return 1+P.equip[k]*.01}
function refreshEquipment(){
 const old=hpMax(),mp=mpMax();P.equip=gearTotals();P.stoneBonus=socketPower();
 // Do not turn a swap into a free potion or a source of extra barriers.
 if(hpMax()!==old)P.hp=clamp(floor(P.hp*hpMax()/old+1e-7),1,hpMax());
 if(mpMax()!==mp)P.mp=clamp(P.mp*mpMax()/mp,0,mpMax());
 P.barrier=min(P.barrier,round(hpMax()*.4))
}
function gainGear(i,k,o,silent=false){
 const old=P.outfit[i];
 // A rarer version survives a tie. A legendary blueprint is permanent.
 if(old&&gearGrade(old)===4&&gearGrade(k)<4&&gearScore(k)>gearScore(old))k=400+gearLevel(k);
 if(old&&gearGrade(k)===4&&gearGrade(old)<4&&gearScore(k)<gearScore(old))k=400+gearLevel(old);
 const replace=!old||gearScore(k)>gearScore(old)||gearScore(k)===gearScore(old)&&gearGrade(k)>gearGrade(old);
 const salvage=replace?old:k,ore=salvage?gearGrade(salvage)+1:0;
 P.ore+=ore;
 if(replace){
  P.outfit[i]=k;
  if(P.attire[i%6]===i)refreshEquipment();
  if(!silent){newArm=true;armPick=i}
 }
 if(!silent){
  const c=jewelColors[gearGrade(k)];
  if(replace||!gearToast||gearToast.scrap){
   gearToast={i,k,ore,scrap:!replace,tag:replace?old?'Улучшено':'Новая вещь':'Разобрано',life:replace?4.2:2.2}
  }
  if(o){
   gearFlash.push({x:o.x,y:o.y,life:1.05,i,c});
   if(gearFlash.length>5)gearFlash.shift()
  }
 }
 return replace
}
function rollEquipment(o,boxLoot=false,duel=0){
 if(o.trialUnit)return;
 if(boxLoot&&o.id===0){
  gainGear(3,1,o,true);gainGear(0,101,o);newArm=true;armPick=0;
  gearToast={i:0,k:101,ore:0,scrap:false,tag:'Оружие и перчатки',life:7};
  return
 }
 // Independent RNG avoids changing the sequence for critical strikes, AI and gems.
 const r=rng(Math.imul(o.id+97,1597334677)^Math.imul(P.cycle+41,381201581)^
    (boxLoot?397921:0)^Math.imul(duel+5,1186810291));
 if(!boxLoot&&!o.boss&&P.kills.length>0&&r()>(o.elite?.48:.105))return;
 const level=clamp(boxLoot?min(wildLevel(o.x,o.y),P.level+5):o.lv,1,100);
 const luck=level*.001+P.cycle*.007+(o.elite?.06:0)+(boxLoot?.05:0),v=r();
 let q=v<.007+luck*.09?4:v<.041+luck*.54?3:v<.17+luck?2:v<.52+luck?1:0;
 if(boxLoot||o.elite)q=max(1,q);
 if(o.boss)q=max(o.t==='lord'?4:o.hunt!=null||o.lv>=60?3:2,q);
 const i=floor(r(24));
 gainGear(i,q*100+level,o)
}
function gearUpdate(dt){
 if(gearToast&&(gearToast.life-=dt)<=0)gearToast=null;
 for(const p of gearFlash)p.life-=dt;
 if(gearFlash.length)gearFlash=gearFlash.filter(p=>p.life>0)
}
function renderGearDrops(){
 for(const p of gearFlash){
  const q=clamp(1-p.life/.8,0,1)**2,x=sx(mix(p.x,P.x,q)),y=sy(mix(p.y,P.y,q))-14-31*sin(PI*q);
  spot(x,y,22,p.c,.6);drawSprite(pieceSprite(p.i),x,y+11,1,1,.66)
 }
}
function showGear(i=armPick){
 if(!P||mode==='dead')return;
 if(mode==='gear')return closePanel();
 armPick=clamp(i,0,23);armConfirm=false;gearToast=null;newArm=false;openTab('gear')
}
function focusArm(i){if(i>=0&&i<24){armPick=i;armConfirm=false}}
function wearPiece(){
 if(mode!=='gear'||P.arena||!P.outfit[armPick])return;
 const s=armPick%6;
 P.attire[s]=P.attire[s]===armPick?-1:armPick;
 armConfirm=false;refreshEquipment();tone(330,700,.14,.048);save()
}
function smithOffer(i){
 const k=P.outfit[i],q=k?gearGrade(k):-1,l=k?gearLevel(k):0;
 // The best quality only drops in the world. The smith can bring a
 // legendary item up to the hero's level without changing its grade.
 const grade=q<0?1:q<3?q+1:q;
 let code=grade*100+max(l,min(100,P.level));
 if(k&&gearValue(i,code)===gearValue(i,k))code=k;
 const ore=[4,6,11,20,26][grade],cost=[90,140,360,780,1120][grade]+min(P.level,100)*4;
 const blocked=P.arena||!inSanctuary();
 return {ore,cost,code,blocked,can:!blocked&&code!==k&&P.ore>=ore&&P.gold>=cost}
}
function forgePiece(){
 if(mode!=='gear')return;
 const a=smithOffer(armPick);
 if(!a.can)return;
 if(!armConfirm){armConfirm=true;return}
 P.ore-=a.ore;P.gold-=a.cost;P.outfit[armPick]=a.code;
 if(P.attire[armPick%6]===armPick)refreshEquipment();
 armConfirm=false;ring();save()
}
function gearKey(k){
 if(armConfirm){if(k==='Enter')forgePiece();return}
 if(k==='KeyF')return openInlays();
 if(/^Digit[123]$/.test(k))return openInlays(+k[5]-1);
 if(k==='Enter'||k==='KeyE')wearPiece();
 if(k==='ArrowRight')focusArm((armPick+1)%24);
 if(k==='ArrowLeft')focusArm((armPick+23)%24);
 if(k==='ArrowDown')focusArm((armPick+6)%24);
 if(k==='ArrowUp')focusArm((armPick+18)%24)
}
// Pixel art uses the same palette on the field, in the bag and at the smith.
function pieceSprite(i){
 const slot=i%6,j=slot===0?P.job:0;
 return sprite('piece.'+i+'.'+j,50,54,()=>{
  g.translate(0,-18);
  const [,,a,b,d]=suits[family(i)],edge='#0b1423',hi='#fff2b5',metal='#c5d9e1',steel='#6f899e';
  function stone(x,y){
   poly(edge,x,y-5,x+5,y,x,y+5,x-5,y);
   poly(a,x,y-4,x+3,y,x,y+4,x-3,y);box(hi,x-1,y-2,2,2)
  }
  if(slot===0&&j===0){
   ln(edge,-14,14,12,-12,8);ln(d,-14,14,11,-11,5);ln(gold,-15,14,-6,6,2);
   poly(edge,-10,4,9,-15,17,-17,15,-9,-4,10);
   poly(steel,-8,4,10,-14,15,-15,14,-10,-4,8);
   poly(metal,-8,4,10,-14,15,-15,-5,7);ln('#ffffff',-7,4,11,-14,1);
   ln(a,-4,6,13,-11,2);ln(edge,-13,0,0,13,5);ln(gold,-13,0,0,13,3);ln(hi,-12,-1,1,12,1);
   stone(-6,6);box(a,-17,13,4,4)
  }else if(slot===0&&j===1){
   ln(edge,-12,16,8,-11,7);ln('#955134',-12,16,8,-11,4);ln(hi,-13,15,7,-12,1);
   poly(d,2,-18,6,-7,15,-8,18,-14,17,-2,6,-1,-2,-9);
   ln(gold,-1,-13,5,-3,3);ln(gold,5,-3,15,-5,3);ln(hi,15,-5,17,-12,2);stone(9,-12);stone(0,0)
  }else if(slot===0){
   ln(hi,-14,-17,11,17);ln(edge,-15,-17,-3,-15,5);ln(edge,-3,-15,11,-4,7);ln(edge,11,-4,11,17,5);
   ln(gold,-15,-17,-3,-15,3);ln(b,-3,-15,11,-4,5);ln(a,-4,-16,11,-5,2);ln(gold,11,-4,11,17,3);
   ln(metal,-15,13,15,-14,2);poly(a,18,-17,14,-8,9,-13);ln(a,-16,10,-11,10,3);stone(6,-8)
  }else if(slot===1){
   oval(edge,0,-3,14,14);oval(d,0,-3,12,12);oval(b,-2,-5,10,9);oval(a,-3,-8,6,4);
   for(const s of [-1,1]){
    poly(edge,s*14,-7,s*13,13,s*5,16,s*6,-2);
    poly(steel,s*13,-6,s*11,11,s*7,14,s*7,-1);ln(metal,s*12,-1,s*8,10,2);
    poly(gold,s*11,-5,s*18,-14,s*15,-3,s*9,2);
    ln(hi,s*12,-6,s*17,-13,1)
   }
   box(edge,-8,-2,17,12);box(gold,-11,-4,23,3);box(hi,-8,-4,15,1);
   box(steel,-2,-3,5,15);box(metal,-2,0,2,11);stone(0,-6)
  }else if(slot===2){
   poly(edge,-13,-11,-5,-16,0,-10,5,-16,13,-11,10,13,0,18,-11,13);
   for(const s of [-1,1]){
    poly(b,s*12,-10,s*6,-14,0,-8,0,15,s*9,11);
    for(let k=0;k<3;k++)ln(k===0?hi:a,s*9,-6+k*6,0,k*6,2);
    poly(edge,s*8,-13,s*16,-12,s*20,-3,s*14,0,s*7,-6);
    poly(steel,s*9,-12,s*15,-10,s*18,-4,s*14,-2,s*9,-6);
    ln(metal,s*9,-11,s*16,-9,2);ln(gold,s*9,-6,s*16,-2,2)
   }
   box(d,-9,8,19,4);box(gold,-8,9,17,2);stone(0,1)
  }else if(slot===3){
   for(let r=0;r<2;r++){
    g.save();g.translate(r?6:-8,r?2:-2);g.rotate(r?.32:-.34);
    box(edge,-7,-11,15,25);box(d,-6,-10,13,23);
    for(let k=-6;k<6;k+=3){box(edge,k,-15,5,13);box(metal,k+1,-14,3,10);box(steel,k+1,-10,2,5)}
    ln(edge,-10,-6,-4,4,6);ln(steel,-10,-6,-4,4,4);
    box(b,-6,-3,13,9);box(gold,-7,6,15,3);box(hi,-7,6,13);stone(0,0);g.restore()
   }
  }else if(slot===4){
   for(const s of [-1,1]){
    g.save();g.scale(s,1);
    poly(edge,1,-14,13,-14,14,5,19,9,19,15,1,15);
    poly(d,2,-12,12,-12,12,6,17,10,17,13,3,13);
    box(b,3,-10,9,14);box(a,4,-9,2,11);box(steel,6,6,7,5);
    box(gold,1,-14,14,4);box(hi,1,-14,14);box(gold,3,11,15,2);
    stone(8,-4);g.restore()
   }
  }else{
   for(let s of [-1,1]){
    ln(edge,s*15,-14,0,3,4);ln(gold,s*15,-14,0,3,2);
    for(let k=0;k<4;k++)box(hi,s*(14-k*3)-1,-14+4*k,3,3)
   }
   poly(gold,0,-8,11,3,0,18,-11,3);poly(d,0,-5,8,3,0,15,-8,3);
   poly(b,0,-4,6,3,0,12,-6,3);poly(a,0,-4,0,12,-6,3);
   box('#fffbd6',-3,1,3,3);box(hi,-1,-8,3,3)
  }
  const mark=family(i);
  if(mark===1||mark===3)for(let s of [-1,1]){
   box(a,15*s,-3,1,6);box(hi,15*s-2,-1,5,1)
  }
 })
}
function gearIcon(i,x,y,w){
 const im=pieceSprite(i);
 ctx.drawImage(im,x-w/2,y-w*26/50,w,w*54/50)
}
function gearNotice(){
 const item=gearToast;
 if(!item)return;
 const c=jewelColors[gearGrade(item.k)],x=18,y=H-235;
 plate(x,y,290,65,'#071621f2',c);
 gearIcon(item.i,x+32,y+32,56);
 text(item.tag==='Оружие и перчатки'?item.tag:pieceName(item.i),x+64,y+20,17,c,'left',true,true,true,215);
 text((item.tag==='Оружие и перчатки'?'Две вещи дозора':item.tag)+(item.ore?'  +'+item.ore+' лома':'')+'  ·  [I]',x+64,y+44,15,cream,'left',false,false,true,212);
 hot(x,y,290,65,()=>showGear(item.i))
}
function gearCompare(i){
 const slots=P.attire.slice(),s=i%6;
 slots[s]=slots[s]===i?-1:i;
 const next=gearTotals(slots),delta=[];
 for(const k of Object.keys(bonusLabels)){
  const d=round((next[k]-P.equip[k])*10)/10;
  if(d)delta.push([bonusLabels[k],(d>0?'+':'−')+statNumber(abs(d))+gearUnit(k),(k==='dash'||k==='taken'?d<0:d>0)?mint:'#ff9385'])
 }
 return delta
}
function gearPanel(){
 const [x,y]=panel(1180,670,'Экипировка');
 const L=x+28,M=x+355,D=x+811,j=armPick,s=j%6,gp=family(j),suit=suits[gp],
  code=P.outfit[j],eq=P.attire[s]===j,offer=smithOffer(j),hue=code?jewelColors[gearGrade(code)]:faint;
 text(kit().name+'    ·    Ур. '+P.level,x+37,y+49,18,kit().color,'left',true,true);
 text(money(P.gold)+' монет    ◆    Лом  '+P.ore,x+1084,y+49,17,sand,'right',false,true,true,317);
 // Equipped pieces surround the actual in-game sprite.
 plate(L,y+101,310,495,grad(L,y+104,L,y+600,'#182f37','#0a1923','#10242c'),'#51606a',11);
 const cx=L+155;
 center('На герое    '+P.attire.filter(k=>k>=0).length+' / 6',cx,y+128,19,sand,true,true);
 glow(cx,y+262,110,kit().color+'31');circle(cx,y+262,73,'#07182170','#8a7454',1.4);
 circle(cx,y+262,67,null,'#f7d7843a');
 if(P.aura)drawSigil(ctx,cx,y+322,2.23,P.aura,tick);
 ctx.drawImage(wornActor(),cx-157,y+61,314,291);
 for(let l=0;l<6;l++){
  const i=P.attire[l],a=L+16+220*floor(l/3),b=y+158+(l%3)*80,sel=i===j;
  const over=hot(a,b,58,61,()=>focusArm(i>=0?i:gp*6+l),i<0?slotNames[l]+'   ·   Пусто':pieceName(i)+'   ·   '+gearLine(i,P.outfit[i]));
  const c=i<0?'#60717b':jewelColors[gearGrade(P.outfit[i])];
  plate(a,b,58,61,over?'#25434c':'#07151d',sel?sand:c);
  if(i<0)ctx.globalAlpha=.19;
  gearIcon(i<0?gp*6+l:i,a+29,b+29,51);
  if(i<0){ctx.globalAlpha=1;center('+',a+29,b+30,22,'#c5d3d8',false,true)}
  else markSockets(i,a+29,b+57,12,4)
 }
 rule(cx,y+395,246);
 const stats=[['Атака',attackPreview()],['Сила умений',skillPreview()],['Здоровье',hpMax()],['Мана',mpMax()],['Шанс крита',statNumber(critRate())+'%'],['Скорость',statNumber(runSpeed()/10)+' м/с']];
 stats.forEach(([l,q],i)=>{
  const a=L+23,b=y+420+i*29;
  text(l,a,b,16,faint);text(q,L+286,b,17,cream,'right',false,true)
 });
 // Every row is a set. Silhouettes are recipes for missing pieces.
 text('Инвентарь',M+3,y+124,22,cream,'left',true,true);
 text('Собрано   '+P.outfit.filter(Boolean).length+' / 24',M+426,y+125,16,faint,'right');
 for(let r=0;r<4;r++){
  const z=y+164+r*112,q=suits[r],n=P.equip.sets[r];
  diamond(M+9,z,6,q[2]);text(q[0],M+25,z,17,q[2],'left',true,true);
  text('Надето   '+n+' / 6',M+426,z,15,n>=2?mint:faint,'right',false,true);
  for(let l=0;l<6;l++){
   const i=6*r+l,k=P.outfit[i],a=M+l*72,b=z+17,worn=P.attire[l]===i,sel=j===i;
   const over=hot(a,b,66,72,()=>focusArm(i),pieceName(i)+(k?'   ·   '+gearLine(i,k):'   ·   Не найдено'));
   const c=k?jewelColors[gearGrade(k)]:'#3c5059';
   if(sel){glow(a+33,b+35,60,'#ffb34d44');plate(a-3,b-3,72,78,'#ffcf72',sand,9)}
   plate(a,b,66,72,grad(0,b,0,b+72,over?'#314956':k?q[4]:'#14252d','#08151e'),sel?'#281a15':over?cream:c,7);
   if(k){glow(a+33,b+27,33,q[2]+'36');rect(a+10,b+1,46,2,c)}
   else ctx.globalAlpha=.25;
   gearIcon(i,a+33,b+(k?29:35),k?53:48);ctx.globalAlpha=1;
   if(k){
    center('Ур. '+gearLevel(k),a+33,b+58,14,c,false,true);
    if(P.mounts.slice(i*3,i*3+3).some(id=>id>=0))markSockets(i,a+33,b+70,10,3)
   }
   if(worn){
    circle(a+54,b+13,9,'#052923',mint);line(a+49,b+13,a+53,b+17,mint,2);line(a+53,b+17,a+59,b+9,mint,2)
   }
  }
 }
 // Show all gains and losses including any set threshold lost on swap.
 plate(D,y+101,341,495,grad(D,y+105,D,y+597,'#192e38','#091921','#0f202b'),suit[2]+'88',11);
 const dc=D+170;
 glow(D+52,y+154,48,suit[2]+'52');gearIcon(j,D+52,y+154,86);
 text(pieceName(j),D+100,y+139,20,hue,'left',true,true,true,227);
 text(code?gearTier[gearGrade(code)]+'   ·   Ур. '+gearLevel(code):'Не найдено',D+100,y+168,15,code?cream:faint,'left',false,false,true,223);
 center(code?gearLine(j,code):'После ковки    '+gearLine(j,offer.code),dc,y+209,17,code?mint:sand,false,true,313);
 rule(dc,y+232,273);
 const count=P.equip.sets[gp];
 center(suit[0]+'    ·    '+count+' / 6',dc,y+256,18,suit[2],true,true);
 for(let u=0;u<2;u++){
  const n=2+u*2,b=y+286+u*27;
  text(n+' / 6',D+21,b,15,count>=n?mint:faint,'left',false,true);
  text(suit[5+u],D+74,b,15,count>=n?mint:cream,'left',false,false,true,253)
 }
 rule(dc,y+338,273);
 if(armConfirm){
  center(code?'Улучшить предмет?':'Выковать предмет?',dc,y+371,20,sand,true,true);
  center(gearTier[gearGrade(offer.code)]+'   ·   Ур. '+gearLevel(offer.code),dc,y+407,17,jewelColors[gearGrade(offer.code)]);
  center(gearLine(j,offer.code),dc,y+438,18,mint,false,true);
  center('Цена   '+offer.cost+' монет и '+offer.ore+' лома',dc,y+482,16,cream);
  button(D+16,y+517,157,51,'Подтвердить',forgePiece,true);
  button(D+181,y+517,143,51,'Отмена',()=>armConfirm=false)
 }else{
  const cur=P.attire[s];
  if(code){
   center(eq?'При снятии':cur<0?'Если надеть':'Сейчас — '+pieceName(cur),dc,y+361,16,sand,false,true,306);
   const changes=gearCompare(j);
   const socketChange=P.mounts.slice(j*3,j*3+3).some(id=>id>=0)||cur>=0&&P.mounts.slice(cur*3,cur*3+3).some(id=>id>=0);
   if(!changes.length&&!socketChange)center('Характеристики сохранятся',dc,y+403,15,faint);
   if(socketChange&&changes.length<3)center('Бонусы камней   ·   [F]',dc,y+389+changes.length*22,15,sand);
   changes.forEach(([label,value,c],z)=>{
    const b=y+389+z*22;
    text(label,D+24,b,15,cream);text(value,D+316,b,16,c,'right',false,true)
   })
  }else{
   center('Добыча из сундуков и с врагов.',dc,y+378,16,cream);
   center('Или закажите вещь у Торена.',dc,y+406,16,cream);
   center('Тусклые значки — чертежи.',dc,y+435,15,faint)
  }
  button(D+18,y+455,305,44,P.arena?'Бой на арене':eq?'Снять    [E]':'Надеть    [E]',wearPiece,!eq&&!!code&&!P.arena,!code||P.arena);
  const maxed=offer.code===code;
  center(maxed?(gearGrade(code)===4?(P.level>=100?'Максимальный бонус':'Поднимите уровень героя'):'Легендарные вещи ищите в добыче'):offer.blocked?'Ковка в Звонцах и у путевых огней':offer.cost+' монет   ·   '+offer.ore+' лома',dc,y+521,15,offer.can?sand:faint,false,false,316);
  button(D+18,y+540,305,39,maxed?'Предел ковки':code?'Улучшить у Торена':'Выковать у Торена',forgePiece,false,!offer.can)
 }
 button(L,y+610,225,40,'Герой   [U]',()=>openTab('hero'));
 gearSocketRow(x,y,j,code);
 button(x+928,y+610,224,40,'В игру   [I]',closePanel)
}

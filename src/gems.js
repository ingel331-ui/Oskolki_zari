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
 [['Точный глаз','Шанс критического удара 23%'],['Закалка','Входящий урон снижен на 13%'],['Поток','Мана восстанавливается на 4 ед./с быстрее']],
 [['Трофей','Убийство лечит на 4 ед.'],['Мираж','У рывка дольше защита и короче откат'],['Огранщик','За каждый выпавший камень +1 пыль']],
 [['Приговор','Урон +40% по целям со здоровьем ниже 35%'],['Сталь','Сила оружия +14'],['Мастер рун','Урон всех умений +22%']]
];
const extraSkills=[
 [['fault','Разлом земли',20,2.8,'Три удара расходятся по линии перед воином.','Удар'],['tempest','Молотопад',26,4.1,'Восемь огненных молотов летят сквозь врагов.','Пробитие']],
 [['plague','Сад праха',23,4.2,'Ядовитое облако следует за выбранной целью.','Мор'],['requiem','Колокол душ',25,3.7,'От каждого скелета и героя расходится ударная волна.','Призыв']],
 [['flock','Соколиный зов',21,2.2,'Стрелы летят в пять ближайших противников.','Залп'],['sun','Солнечный шип',22,2.6,'Стрела пробивает цель и взрывается при каждом попадании.','Огонь']]
];
professions.forEach((p,i)=>p.skills.push(...extraSkills[i]));
function newJournal(){
 return {grades:Array.from({length:26},(_,i)=>i<18&&i%6<4?0:-1),links:Array(12).fill(-1),talents:[-1,-1,-1],
 dust:0,gemCount:0,pity:0,cycle:0,defeated:0,hunts:[]}
}
function readJournal(n,o){
 if(o.v!==4)return;
 for(let i=0;i<26;i++)if(Number.isInteger(o.grades?.[i]))n.grades[i]=clamp(o.grades[i],n.grades[i],4);
 for(let i=0;i<12;i++){
  let v=o.links?.[i];if(Number.isInteger(v)&&v>=0&&v<8&&n.grades[v+18]>=0&&!n.links.slice(i-i%4,i).includes(v))n.links[i]=v
 }
 n.talents=unlocks.map((lv,i)=>n.level>=lv&&[0,1,2].includes(o.talents?.[i])?o.talents[i]:-1);
 n.cycle=min(6,floor(n.cycle));n.dust=floor(n.dust)
}
function talent(t,n){return P?.level>=unlocks[t]&&P.talents[t]===n}
function supportValue(i){return runestones[i][1]+max(0,P.grades[18+i])*runestones[i][2]}
function gemIndex(slot){return P.job*6+P.loadout[P.job*2+slot]}
function craftRune(slot){
 let link=P.links.slice(4*P.job+slot*2,4*P.job+slot*2+(P.level>=4?2:1));
 let s=runestones.map((_,i)=>link.includes(i)?supportValue(i):0);
 return {s,scale:(1+cuts[P.grades[gemIndex(slot)]]/100)*(1+s[0]/100)*(talent(2,2)?1.22:1)}
}
function equipped(slot){
 let spec=kit().skills[P.loadout[P.job*2+slot]].slice(),{s}=craftRune(slot);
 spec[2]=Math.ceil(spec[2]*(1-s[2]/100));spec[3]=round(spec[3]/(1+s[1]/100)*100)/100;return spec
}
let gemFX=[],recentGem=[],gemSide=0,pickSocket=0,focusStone=-1;
function setStone(i){
 let base=P.job*4,pos=base+gemSide*2+pickSocket;
 if(P.grades[18+i]<0||pickSocket===1&&P.level<4)return;
 let prev=P.links[pos];
 for(let k=base;k<base+4;k++)if(P.links[k]===i)P.links[k]=-1;
 P.links[pos]=prev===i?-1:i;focusStone=i+18;
 
 tone(440,885,.25);save()
}
function polishStone(i){
 let t=P.grades[i];if(t<0||t>=4||P.dust<polish[t])return;
 P.dust-=polish[t];P.grades[i]++;ring();save()
}
function stoneName(i){return i<18?professions[floor(i/6)].skills[i%6][1]:runestones[i-18][0]}
function stoneRoll(e){
 const luck=min(.26,(e.lv||1)*.0028+P.cycle*.019+(e.elite?.055:0)),r=Math.random();
 if(r<.009+luck*.13)return 4;
 if(r<.062+luck*.5)return 3;
 if(r<.23+luck)return 2;
 return r<.57+luck?1:0
}
function gemReward(e){
 P.pity++;
 if(!e.elite&&!e.boss&&P.gemCount>=2&&P.pity<9&&Math.random()>.245)return;
 let extra=[4,5].map(i=>P.job*6+i).filter(i=>P.grades[i]<0);
 let idx=P.gemCount===0?4+18:extra.length&&(P.gemCount===1||P.gemCount===5||e.boss)?extra[0]:
  Math.random()<.54?18+floor(Math.random()*8):P.job*6+floor(Math.random()*6);
 let quality=max(P.gemCount<=1?1:0,stoneRoll(e),e.boss?e.t==='lord'?4:e.hunt!=null||e.id===2?3:2:e.elite?1:0);
 P.gemCount++;P.pity=0;
 let previous=P.grades[idx],dust=(previous>=0?[1,2,4,8,16][min(quality,previous)]:0)+(talent(1,2)?1:0);
 P.grades[idx]=max(quality,previous);P.dust+=dust;
 let col=jewelColors[quality],tag=previous<0?'Новый':previous<quality?'Улучшен':'Повтор';
 recentGem.unshift({idx,quality,dust,tag,life:4.4});recentGem.length=min(3,recentGem.length);
 gemFX.push({x:e.x,y:e.y,life:1.25,quality,idx});effect('wave',e.x,e.y,col,.41,0,33);tone(499+quality*90,910+quality*170,.36,.04)
}
function tickGems(dt){
 for(let r of recentGem)r.life-=dt;
 recentGem=recentGem.filter(r=>r.life>0);for(let q of gemFX)q.life-=dt;gemFX=gemFX.filter(q=>q.life>0);
 for(let e of mobs)if(e.burn>0&&e.health>0){
  e.burn-=dt;if((e.ember-=dt)<=0){e.ember=.5;hurt(e,e.burnPower);blast(e,'#ff6831',3)}
 }
}
function gemHit(e,d,stun=0,m){
 if(!m||e.health<=0)return hurt(e,d,stun);
 let s=m.s;
 if(s[6]){e.burn=2;e.ember=.48;e.burnPower=max(1,s[6]*d/400)}
 hurt(e,d,max(stun,s[7]*.01));
 if(s[4]){
  let q=nearEnemies(e,121).find(v=>v!==e);
  if(q){effect('arc',e.x,e.y,'#71dbff',.19,angle(e,q),dist(e,q));hurt(q,d*s[4]*.01)}
 }
}
function castExtra(id,a,x,y,dmg,rune,victim){
 if(id==='fault'){
  for(let j=0;j<3;j++){
   let d=44+64*j;fields.push({kind:'fault',x:P.x+cos(a)*d,y:P.y+sin(a)*d,r:55,total:.16+j*.2,life:.16+j*.2,c:'#ffad46',dmg:dmg*1.28,rune,pulse:0})
  }
 }else if(id==='tempest'){
  for(let j=0;j<8;j++)projectile(P,a+TAU*j/8,263,dmg*1.46,'#ff8e34',1.08,'hammer',{pierce:true,rune})
 }else if(id==='plague'){
  placeField('plague',x,y,79,3.8,.62,dmg*.48,'#a1ff69');
  let f=fields[fields.length-1];f.follow=victim||nearEnemies({x,y},90)[0];f.rune=rune
 }else if(id==='requiem'){
  for(let s of [P,...allies]){
   effect('wave',s.x,s.y,'#b791ff',.53,0,136);
   for(let e of nearEnemies(s,136))gemHit(e,dmg*(s===P?1.62:.81),.49,rune)
  }
 }else if(id==='flock'){
  let flock=nearEnemies(P,310).slice(0,5);
  for(let e of flock)projectile(P,angle(P,e),389,dmg*1.42,'#a9ffe1',1.45,'arrow',{rune,follow:e})
 }else if(id==='sun')projectile(P,a,410,dmg*1.59,'#ffb553',1.18,'snipe',{pierce:true,splash:74,rune});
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
  facet(marks[id-18],'#fff2be','#a08359')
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
 let base=j*4;
 center('Выберите гнездо под умением и камень справа. Повторный щелчок по нему снимает камень.',W/2,y+103,17,faint);
 text('АКТИВНЫЕ КАМНИ',x+38,y+140,15,sand,'left',false,true);
 text('ПОДДЕРЖКА',x+564,y+140,15,sand,'left',false,true);
 text('Пыль   '+P.dust,x+1092,y+140,17,mint,'right',false,true);
 for(let a=0;a<2;a++){
  let u=x+36,v=y+160+191*a,id=gemIndex(a),q=P.grades[id],c=jewelColors[q],s=equipped(a),r=craftRune(a);
  plate(u,v,496,179,grad(u,v,u+490,v+130,gemSide===a?'#243845':'#1b222a','#0d1017'),a===gemSide?sand:'#4b4751');
  hot(u,v,496,179,()=>{gemSide=a;pickSocket=0;focusStone=id});
  jewel(u+54,v+52,35,id,q);
  text((a?'R':'ПКМ')+'   ·   '+s[1],u+104,v+30,22,c,'left',true,true,true,365);
  text(rarity[q]+'    ·    '+s[2]+' маны    ·    '+s[3]+' с',u+104,v+60,16,cream);
  text('Урон  +'+round(100*(r.scale-1))+'%',u+104,v+86,16,mint);
  for(let i=0;i<2;i++){
   let locked=i>0&&P.level<4,idx=P.links[base+2*a+i],sel=a===gemSide&&i===pickSocket,w=u+24+i*230,z=v+130;
   if(!locked)hot(w,z-22,217,51,()=>{gemSide=a;pickSocket=i;focusStone=idx<0?id:18+idx});
   plate(w,z-22,217,50,sel?'#483524':'#090e15',sel?sand:'#454754');
   if(!locked&&idx>=0)jewel(w+25,z+3,16,idx+18,P.grades[idx+18]);else diamond(w+25,z+3,11,null,locked?faint:sand);
   text(locked?'С уровня 4':idx<0?'Вставить камень':runestones[idx][0],w+50,z+4,16,locked?faint:sel?sand:cream,'left',false,true,true,159)
  }
 }
 for(let i=0;i<8;i++){
  let u=x+560+(i%2)*273,v=y+160+floor(i/2)*95,id=i+18,q=P.grades[id],c=q<0?'#8a8c9a':jewelColors[q];
  let slot=P.links.slice(base,base+4).indexOf(i);
  let over=hot(u,v,261,84,()=>{if(q>=0)setStone(i)},q<0?'Выпадает с противников':rarity[q]+'   ·   '+describeSupport(i));
  plate(u,v,261,84,grad(u,v,u+250,v+55,slot>=0?'#273740':'#1d222a','#0b1016'),over?cream:slot>=0?c:'#514b4c');
  jewel(u+34,v+41,23,id,q);
  text(runestones[i][0],u+69,v+23,17,c,'left',true,true,true,slot>=0?133:171);
  if(slot>=0)text(slot<2?'ПКМ':'R',u+247,v+23,13,sand,'right',false,true);
  text(q<0?'Ещё не найден':describeSupport(i),u+69,v+51,15,q<0?faint:cream,'left',false,false,true,181);
  if(q>=0)for(let k=0;k<=q;k++)diamond(u+71+k*10,v+70,3,c);
 }
 let id=focusStone>=0?focusStone:gemIndex(gemSide),q=P.grades[id];
 plate(x+37,y+541,1056,48,'#100f14','#5f5141');
 text(stoneName(id)+'   ·   '+rarity[q],x+52,y+565,18,jewelColors[q],'left',true,true,true,346);
 text(id<18?'Бонус камня к урону  +'+cuts[q]+'%':describeSupport(id-18),x+429,y+565,16,cream,'left',false,false,true,358);
 polishButton(id,x+823,y+548,254);
 button(x+36,y+605,255,40,'Умения  [B]',()=>beginPicking('play'));
 center('Лучший камень остаётся, лишний даёт пыль.',W/2,y+626,16,faint);
 button(x+840,y+605,253,40,'В бой  [G]',closePanel,true)
}
function describeSupport(i){return (i===7?(supportValue(i)/100).toLocaleString('ru-RU'):'+'+supportValue(i))+runestones[i][4]+' '+runestones[i][3]}
function gemOpen(){gemSide=0;pickSocket=0;focusStone=-1;openTab('gems')}
function talentPage(){
 let [x,y]=panel(1080,586,'Пути героя');
 center('Выберите один талант в каждом ряду. Таланты можно менять бесплатно.',W/2,y+111,18,faint);
 for(let i=0;i<3;i++){
  let l=unlocks[i],enabled=P.level>=l,v=y+149+113*i;
  center('Ур. '+l,x+73,v+46,21,enabled?sand:faint,true,true);
  for(let j=0;j<3;j++){
   let [name,tip]=pathsOfPower[i][j],u=x+128+j*307,sel=P.talents[i]===j;
   let over=enabled&&hot(u,v,293,91,()=>{P.talents[i]=j;save();tone(374,741,.24)});
   plate(u,v,293,91,sel?'#1a3c3c':'#101923',sel?mint:over?sand:'#504954');
   diamond(u+24,v+25,7,sel?mint:null,sel?mint:faint);text(name,u+44,v+26,21,!enabled?faint:sel?mint:cream,'left',true,true);
   center(tip,u+147,v+61,16,enabled?cream:faint,false,false,266)
  }
 }
 button(W/2-145,y+501,290,51,'Вернуться  [T]',closePanel,true)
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
  hot(u,v,299,58,r.idx<18?()=>beginPicking('play'):gemOpen);ctx.globalAlpha=1
 }
}
function drawGemDrops(){
 for(let t of gemFX){
  let q=clamp(1-t.life/.8,0,1)**2,c=jewelColors[t.quality],x=sx(mix(t.x,P.x,q)),y=sy(mix(t.y,P.y,q))-13-26*sin(q*PI);
  if(q===0){for(let i=0;i<4;i++)box(c+'31',x-i,y-56+i*7,2*i+1,53-i*7);ellipse(x,y+11,12,5,null,c)}
  spot(x,y,28,c,.45);poly(c,x-6,y,x,y-12,x+6,y,x,y+8);ln('#fffceb',x-5,y,x,y-10,2);ln('#fffbd7',x,y-9,x,y+4)
 }
}

function unlockAvailable(){return unlocks.some((l,i)=>P.level>=l&&P.talents[i]===-1)}

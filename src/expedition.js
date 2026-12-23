'use strict';
// Generate this ring last so saves from the valley and frontier keep their IDs.
const posts=[
 {x:-4960,y:440,b:9,name:'Нефритовая чаща'},
 {x:5200,y:-1000,b:10,name:'Золотой кряж'},
 {x:-640,y:4540,b:11,name:'Багряный берег'},
 {x:420,y:-4940,b:12,name:'Звёздная тундра'}
];
const monuments=[];
function buildExpedition(){
 WX=6300;WY=5700;
 names.push(...posts.map(h=>h.name));
 props=props.filter(p=>p.label||abs(p.x)<4180&&abs(p.y)<3780);
 grid.clear();
 for(let p of props){
  let key=floor(p.x/160)+100*floor(p.y/160);
  if(!grid.has(key))grid.set(key,[]);grid.get(key).push(p)
 }
 bridges.push(-4620,4600,5420,-5420);
 road([-3490,855],[-4240,805],[-4960,440],[-5490,-620],[-5170,-2000],[-5410,-3520],[-4840,-4510],[-3010,-4260],[-1450,-4900],[420,-4940],[710,-4620],[1410,-4620],[3420,-4730],[4850,-4440],[5260,-3480],[4930,-2240],[5200,-1000],[5470,340],[4920,2010],[5260,3250],[4850,4460],[3360,4200],[1520,4600],[600,4600],[-640,4540],[-2370,4260],[-3880,4750],[-5110,4330],[-5340,3070],[-4930,1790],[-4960,440]);
 road([420,-3240],[-40,-4040],[420,-4940],[540,-5420],[1490,-5420],[3420,-4730]);
 road([-1220,3150],[-1610,3940],[-640,4540],[560,5420],[1570,5420],[3360,4200]);
 road([3520,-1530],[4350,-1430],[5200,-1000]);
 road([-3310,-2110],[-4350,-2580],[-5170,-2000]);
 road([3670,1810],[4400,1530],[4920,2010]);
 road([-2600,2590],[-3810,3240],[-5340,3070]);
 road([3130,-2570],[3790,-3460],[4850,-4440]);
 for(let [x,y,u,v] of [[-4840,-4510,-5840,-5130],[4850,-4440,5980,-5210],[4850,4460,5940,5210],[-5110,4330,-5960,5300]])road([x,y],[u,v]);
 for(let [id,h] of posts.entries()){
  let {x,y,b}=h;
  h.post=id;
  put('fire',x,y,b,0,10,{post:id,label:'Путевой огонь • '+h.name});
  put('tent',x-94,y-99,b,0,41);put('arch',x+68,y-137,b);
  for(let d of [-1,1]){
   put('torch',x+d*63,y-22,b);put('pillar',x+d*126,y+68,b,2,10);
   put('rock',x+d*162,y+66,b,1,10)
  }
 }
 // Each relic has a stable save ID. Place small objects clear of earlier scenery.
 function place(x,y,label,kind='rune'){
  for(let n=0;n<480;n++){
   let r=8*sqrt(n),u=round(x+r*cos(n*2.4)),v=round(y+r*sin(n*2.4)),bad=false;
   if(solid(null,u,v)||abs(u-river(v))<105)continue;
   around(u,v,80,p=>{if(hypot(p.x-u,p.y-v)<(p.label||p.k==='tree'?67:40))bad=true});
   if(bad)continue;
   monuments.push(put('quest',u,v,biome(u,v),0,0,{id:monuments.length,label,kind}));return
  }
  throw Error('Нет места для объекта '+label)
 }
 place(-464,-220,'Забрать первую депешу','letter');place(355,-65,'Забрать вторую депешу','letter');
 place(-1120,-530,'Очистить янтарный обелиск');place(-1510,-30,'Очистить янтарный обелиск');
 place(1420,-600,'Подобрать ключ каравана','letter');
 place(100,1020,'Прочесть записку дозорного','letter');place(-550,1100,'Прочесть записку дозорного','letter');
 place(-193,-1500,'Зажечь сигнальный огонь','brazier');place(50,-1150,'Зажечь сигнальный огонь','brazier');place(385,-1540,'Зажечь сигнальный огонь','brazier');
 place(-2740,-850,'Снять болотную порчу');place(-3290,1560,'Снять болотную порчу');
 place(3130,-2570,'Забрать карту рудника','letter');
 place(-1730,2670,'Ударить в колокол','bell');place(550,3270,'Ударить в колокол','bell');
 place(-1080,-2880,'Зажечь западную жаровню','brazier');place(1910,-3070,'Зажечь восточную жаровню','brazier');
 place(-4930,1790,'Найти семя нефритового древа');place(-5490,-620,'Найти семя нефритового древа');
 place(4930,-2240,'Взять журнал старателя','letter');place(5470,340,'Взять журнал старателя','letter');
 place(-2370,4260,'Зажечь береговой маяк','brazier');place(1520,4600,'Зажечь береговой маяк','brazier');
 place(-1450,-4900,'Настроить звёздный колокол','bell');place(1490,-5420,'Настроить звёздный колокол','bell');
 place(-5840,-5130,'Извлечь печать корней');place(5980,-5210,'Извлечь печать солнца');
 place(5940,5210,'Извлечь печать прилива');place(-5960,5300,'Разжечь огонь рассвета','brazier');
 let r=rng(45867),loc=()=>({x:r(2*WX-210)-WX+105,y:r(2*WY-210)-WY+105});
 function clear(o,pad){
  if(abs(o.x)<4200+pad&&abs(o.y)<3800+pad||abs(o.x-river(o.y))<118||posts.some(s=>dist(o,s)<240))return false;
  let free=true;around(o.x,o.y,90,q=>{if(q.label&&dist(o,q)<85)free=false});return free
 }
 for(let i=0;i<5000&&chests.length<150;i++){
  let p=loc();if(!clear(p,80)||chests.some(q=>dist(p,q)<410))continue;
  let {x,y}=p,b=biome(x,y);
  chests.push(put('chest',x,y,b,0,0,{id:chests.length,label:'Открыть сундук'}));
  put('torch',x-32,y-16,b);put('pillar',x+43,y-29,b,2,10)
 }
 for(let i=0;i<5000&&herbs.length<480;i++){
  let p=loc();if(!clear(p,20)||solid(null,p.x,p.y))continue;
  herbs.push(put('flower',p.x,p.y,biome(p.x,p.y),0,0,{id:herbs.length,label:'Собрать златоцвет'}))
 }
 for(let i=0;i<42000;i++){
  let x=r(2*WX+360)-WX-180,y=r(2*WY+360)-WY-180,b=biome(x,y);
  if(abs(x)<4230&&abs(y)<3830)continue;
  let edge=abs(x)>WX+15||abs(y)>WY+15;
  if(!edge&&(abs(x-river(y))<110||posts.some(h=>hypot(x-h.x,y-h.y)<190)||way(x,y)<55+r(13)))continue;
  let block=false;around(x,y,80,p=>{if(hypot(p.x-x,p.y-y)<(p.label?78:44))block=true});if(block)continue;
  let a=r(),k=edge||a<[.57,.18,.33,.4][b-9]?'tree':a<.62?'bush':a<.9?'rock':'pillar';
  put(k,x,y,b,floor(r(k==='tree'?10:4)),k==='tree'?12:k==='bush'?0:k==='rock'?13:10)
 }
 // Reinforce familiar stretches as well, without moving earlier enemies.
 const roll=rng(1841);
 const bands=['hound knight archer','spider hound shaman','mage guard archer','wisp spider mage','ram guard bomber',
  'fang spider shaman','revenant ram knight','seer archer fang','reaver bomber guard'].map(s=>s.split(' '));
 function patrols(region,cap){
  for(let attempt=0;attempt<7000&&seeds.length<cap;attempt++){
   const p={x:roll(7940)-3970,y:roll(7000)-3500},b=biome(p.x,p.y);
   if(b!==region||dist(camp,p)<470||sites.some(s=>dist(s,p)<485)||way(p.x,p.y)>225||
      abs(p.x-river(p.y))<195||seeds.some(s=>abs(p.x-s.x)<192&&dist(s,p)<192))continue;
   for(let j=0;j<3&&seeds.length<cap;j++){
    const x=p.x+roll(136)-68,y=p.y+roll(136)-68;
    if(solid(null,x,y)||seeds.some(s=>abs(x-s.x)<39&&hypot(s.x-x,s.y-y)<39))continue;
    seeds.push({x,y,id:seeds.length,t:bands[b][j],boss:false,elite:b>0&&j===0&&roll()<.35})
   }
  }
 }
 for(let i=0;i<9;i++)patrols(i,seeds.length+(i===0?8:i<5?12:19));
 const packs=[],pools=[
  'spider fang shaman hound archer wisp fang',
  'guard bomber ram knight reaver archer mage',
  'seer spider shaman guard fang reaver bomber',
  'revenant seer knight wisp mage ram revenant'
 ].map(a=>a.split(' '));
 function pack(o,n,elite){
  if((abs(o.x)<4310&&abs(o.y)<3910)||posts.some(h=>dist(o,h)<400)||abs(o.x-river(o.y))<200||packs.some(h=>dist(h,o)<255))return;
  let b=biome(o.x,o.y),off=floor(r(7));packs.push(o);
  for(let j=0;j<n&&seeds.length<2708;j++){
   for(let i=0;i<40;i++){
    let a=r(TAU),d=30+r(76),x=o.x+cos(a)*d,y=o.y+sin(a)*d;
    if(abs(x)>WX-60||abs(y)>WY-60||solid(null,x,y)||seeds.some(s=>abs(s.x-x)<40&&hypot(s.x-x,s.y-y)<40))continue;
    seeds.push({x,y,id:seeds.length,t:pools[b-9][(off+j*3)%7],boss:false,elite:elite&&j===0});break
   }
  }
 }
 for(let p of monuments.slice(17))pack(p,6,true);
 for(let p of chests.slice(66))pack(p,5,r()<.58);
 for(let i=0;i<10000&&seeds.length<2708;i++){
  let o=loc();if(i>450||way(o.x,o.y)<100)pack(o,4+floor(r(4)),r()<.63)
 }
}
buildExpedition();
function atShelter(radius){
 if(P?.peaks)return peakSafe();
 return (radius===174?insideTown(P):dist(P,camp)<radius)||posts.some(p=>abs(P.x-p.x)<radius&&dist(P,p)<radius)
}
// Distinct silhouettes for messages, bells, beacons and shrines.
function paintMonument(o,x,y,lights){
 const done=P?.visited.includes(o.id),col=done?'#6ef3ce':'#ffd76d',f=sin(tick*2.6+o.id);
 ellipse(x,y,26,11,'#100f1c77',col+'80',1.4);
 for(let d of [-1,1]){
  ln('#76573c',x+d*13,y-5,x+d*7,y-28,4);ln('#b69263',x+d*11,y-6,x+d*6,y-27,2)
 }
 oval('#272635',x,y-3,18,6);oval('#5c5861',x,y-6,17,5);
 if(o.kind==='bell'){
  for(let d of [-1,1]){box('#4e3226',x+d*16-2,y-55,5,51);box('#bc8658',x+d*16-1,y-54,2,45)}
  box('#382516',x-23,y-57,46,7);box('#d0ae73',x-23,y-57,46,2);
  oval('#ffeab8',x,y-20,4,4);oval('#d4a04c',x,y-40,8,10);
  poly('#845024',x-7,y-41,x+7,y-41,x+11,y-24,x-11,y-24);
  poly('#f1bf65',x-6,y-43,x,y-43,x-2,y-23,x-10,y-23);box('#ffdb89',x-12,y-26,24,4)
 }else{
  poly('#353144',x-14,y-35,x+14,y-35,x+9,y-6,x-9,y-6);
  box('#876a50',x-8,y-34,4,26);box('#ceb070',x-19,y-38,38,6);box('#6e4732',x-19,y-33,38,2);
  if(o.kind==='brazier'){
   poly('#703525',x-20,y-47,x+20,y-47,x+12,y-38,x-12,y-38);
   box('#ffa342',x-20,y-48,40,3);
   if(done)flame(x,y-47,x)
  }else if(o.kind==='letter'){
   if(!done){
    box('#90542e',x-12,y-57,24,18);box('#ffedbc',x-11,y-57,22,16);
    ln('#b68b5d',x-10,y-56,x,y-49);ln('#b68b5d',x+10,y-56,x,y-49);oval('#9e2930',x,y-48,3,3)
   }
  }else if(!done)crystal(x,y-43+3*f,23,3)
 }
 if(!done){
  const a=y-80+4*f;
  poly('#3b2430',x,a-11,x+9,a,x,a+11,x-9,a);
  for(let d of [-1,1]){ln(col,x,a-11,x+d*9,a);ln(col,x+d*9,a,x,a+11)}
  box(col,x-1,a-6,3,7);box(col,x-1,a+3,3,3);
  lights.push([x,y-40,58,'#ffbc59',.37+.07*f])
 }else lights.push([x,y-30,40,'#4af8ba',.25])
}

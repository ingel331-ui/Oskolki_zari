'use strict';
// Thin the final forest, after every legacy spawn and treasure has an ID.
// Stratification keeps each biome and the decorative border close to 70%.
function thinForest(){
 const shuffle=rng(462037),trees=props.filter(o=>o.k==='tree');
 const groups=new Map(),removed=new Set();
 for(const p of trees){
  const key=p.b*2+Number(abs(p.x)>WX||abs(p.y)>WY);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(p)
 }
 let count=0;
 for(let group of groups.values()){
  const candidates=group.filter(t=>dist(t,camp)>305);
  for(let i=candidates.length-1;i>0;i--){
   const j=floor(shuffle(i+1));[candidates[j],candidates[i]]=[candidates[i],candidates[j]]
  }
  count+=group.length;
  for(const t of candidates.slice(0,round(count*.30)-removed.size))removed.add(t)
 }
 props=props.filter(o=>!removed.has(o));
 for(const [key,bucket] of grid){
  const live=bucket.filter(o=>!removed.has(o));
  if(live.length)grid.set(key,live);else grid.delete(key)
 }
}
thinForest();

const packTypes={
 frostwolf:['Стылый волк',86,16,98,36,32,'Укус замедляет на 1,4 с. Отскакивайте от пасти.'],
 emberwolf:['Огнегрив',91,18,91,39,35,'После укуса земля вспыхивает. Выйдите из круга.'],
 duskwolf:['Сумеречный волк',83,19,110,143,36,'Бросается по прямой. Шагните в сторону.'],
 stormwolf:['Грозолап',74,15,87,182,33,'Выпускает веер искр. Прячьтесь за укрытием.'],
 alphawolf:['Вожак стаи',142,23,82,43,48,'Воет и ускоряет волков. Убейте вожака первым.']
};
const isWolf=t=>t==='hound'||t==='fang'||Object.hasOwn(packTypes,t);
Object.assign(foes,packTypes);
function scatterWolves(){
 const pick=rng(463578),newDens=[];
 // Place five pairs in each of the thirteen biomes. Keep remote spawns
 // separate from the bosses, active fires and the first few lessons.
 const kinds=['emberwolf','emberwolf','frostwolf','duskwolf','emberwolf','duskwolf','frostwolf',
  'stormwolf','emberwolf','duskwolf','stormwolf','stormwolf','frostwolf'];
 const variants=Object.keys(packTypes);
 for(let b=0;b<13;b++){
  const region=seeds.filter(s=>!s.boss&&biome(s.x,s.y)===b);
  let pairs=0;
  for(let n=0;n<6000&&pairs<5;n++){
   let p=region[floor(pick(region.length))],a=pick(TAU),r=150+pick(305);
   let x=p.x+cos(a)*r,y=p.y+sin(a)*r,o={x,y};
   if(biome(x,y)!==b||abs(x)>WX-140||abs(y)>WY-140||abs(x-river(y))<182||
      dist(o,camp)<595||sites.some(h=>dist(h,o)<469)||posts.some(h=>dist(h,o)<400)||
      newDens.some(h=>dist(h,o)<307)||seeds.some(h=>abs(h.x-x)<139&&dist(h,o)<139))continue;
   let d=pick(TAU),u=x+52*cos(d),v=y+52*sin(d);
   if(solid(null,x,y)||solid(null,u,v)||biome(u,v)!==b||solid(null,(x+u)/2,(y+v)/2))continue;
   const partner=pairs===0?'alphawolf':variants[(b+pairs-1)%4];
   for(const [px,py,t] of [[x,y,kinds[b]],[u,v,partner===kinds[b]?'alphawolf':partner]]){
    seeds.push({x:px,y:py,id:seeds.length,t,boss:false,elite:false})
   }
   newDens.push(o);pairs++
  }
 }
}
scatterWolves();

const wolfCoats={
 fang:['#151720','#464253','#807a83','#b1aea8','#ded9c5','#8ff7ff'],
 frostwolf:['#132141','#24466a','#4b87ab','#91d1e5','#e8f9ff','#60faff'],
 emberwolf:['#241021','#64212b','#ae4026','#fa7627','#ffc953','#ffdc52'],
 duskwolf:['#0e0a20','#2d1b47','#57367a','#9364b7','#d098ff','#fa8cff'],
 stormwolf:['#10172e','#1e3562','#2d69a0','#5ab2cd','#a8fcff','#ffde56'],
 alphawolf:['#211422','#472637','#704134','#c78242','#ffc556','#ffe2a2']
};
function wolfSprite(t,frame,act){
 return sprite('wolf.'+t+'.'+frame+'.'+act,108,100,()=>{
  const p=t==='companion'?['#0d2234','#28576a','#689797','#bcdfcf','#fffbdb','#95fff3']:wolfCoats[t],j=[0,1,0,-1,0][frame],a=t==='alphawolf',y=-19-abs(j)+(act?2:0);
  if(a)g.scale(1.17,1.17);
  // Separate far legs, shifting shoulders, plume and hinged jaw.
  for(let z of [-1,1])for(let d of [-1,1]){
   let x=d*12+z*3,h=x+j*7*z*d;
   ln(p[0],x,y+1,h,-5,5);ln(p[z>0?2:1],x,y,h,-5,3);
   box(p[0],h-1,-5,8,5);box(p[z>0?4:2],h,-4,6,2)
  }
  let end=y-10+j*4;
  poly(p[0],-10,y,-26,y-5,-36,end,-30,y+6,-12,y+10);
  poly(p[2],-12,y,-25,y-3,-34,end+3,-27,y+5,-12,y+7);
  poly(p[4],-34,end+3,-30,y+4,-25,y+4);
  oval(p[0],0,y,20,11);oval(p[2],0,y-1,18,9);oval(p[3],3,y-4,15,5);
  poly(p[1],-14,y+2,1,y+7,12,y,4,y+9,-11,y+8);
  if(newWolves[t])wolfCrest(t,p,y,j);
  else for(let i=0;i<7;i++){
   let x=i*4-13,l=6+((i*7+3)%5);
   if(t==='frostwolf')crystal(x,y-6,l+4,0);
   else if(t==='emberwolf'){
    poly('#d12e18',x-3,y-5,x+j*3,y-9-l,x+4,y-4);
    poly('#ffca33',x-2,y-6,x+j*2,y-6-l,x+2,y-5)
   }else{
    let top=t==='duskwolf'?x-11:x-5;
    poly(p[1],x-3,y-6,top,y-6-l,x+6,y-6);
    ln(p[3],top+2,y-5-l,x+3,y-7,2)
   }
  }
  if(t==='stormwolf')for(let d of [-1,1]){
   ln('#fcd04c',d*7-4,y-16,d*7+2,y-6,2);ln('#ffface',d*7+2,y-6,d*7-3,y-3,2);ln('#ffcd52',d*7-3,y-3,d*7+3,y+4,2)
  }
  if(a)for(let i=0;i<8;i++){
   let x=5+i%3*3,h=y-16+4*i;
   poly(p[1],x,h,x-12,h+8,x+10,h+6);ln(p[4],x-11,h+6,x+4,h,2)
  }
  if(t==='duskwolf')for(let i=0;i<3;i++)ln(p[4],-12+6*i,y-5,-15+6*i,y+2,2);
  g.save();g.translate(act?4:0,y-(a&&act?5:0));
  poly(p[0],9,1,5,-20,15,-12,21,-19,24,-5,32,0,30,6,16,10,8,5);
  poly(p[2],10,-1,8,-16,15,-9,20,-15,22,-3,29,1,17,7,11,5);
  poly(p[4],11,0,17,3,29,1,26,5,16,8);
  ln(p[0],14,-7,22,-6,3);box(p[5],17,-5,5,2);box('#fffce0',20,-5,2,2);
  box(p[0],27,-1,5,4);
  if(act){poly(p[0],16,5,31,3,31,8,26,11,17,8);ln(p[3],17,7,27,10,2)}
  box(bone,25,4,2,act?4:3);
  if(t==='redwolf')for(const x of [20,26])poly('#fff5dc',x,4,x+3,4,x+1,14);
  if(t==='companion'){
   ln('#542917',7,-11,10,9,6);ln('#fbb64b',7,-11,10,9,4);ln('#fff1a0',7,-10,8,1,1);
   poly('#0b303a',10,2,16,7,11,15,6,8);poly('#4ff5d3',10,4,14,7,11,12,8,8);box('#fffaba',10,6,2,3)
  }
  if(t==='moonwolf')box('#7effff',12,-6,3,3);
  if(a){box('#e3a447',10,-8,2,16);box('#ffdd6c',9,6,6,4);box('#ff3525',11,7,3,2)}
  g.restore()
 })
}
function packHowl(e){
 e.shout=2.5;
 effect('wave',e.x,e.y,'#ffd05e',.65,0,205);num(e,'Вой стаи','#ffda82');
 for(let q of nearEnemies(e,205))if(isWolf(q.t)){q.shout=2.5;aggro(q)}
 tone(178,420,.54,.043,'triangle')
}

// Additional dens are appended after 4.6 so that old kill lists remain valid.
const newWolves={
 stonewolf:['Камнеспин',117,21,73,44,44,'Панцирь слабеет при замахе и после укуса.'],
 redwolf:['Кровоклык',95,19,109,39,40,'Лечится, когда укус отнимает здоровье.'],
 briarwolf:['Терновик',81,17,85,186,39,'Зовёт три заросли шипов. Уйдите вбок.'],
 moonwolf:['Лунная волчица',84,14,101,40,43,'Воем лечит раненых волков вокруг себя.'],
 ashwolf:['Пеплохвост',79,16,116,38,37,'После гибели взрывается. Выйдите из круга.'],
 windwolf:['Ветрогон',89,18,117,42,41,'Отбрасывает укусом. Держитесь подальше от ловушек.'],
 bellwolf:['Звонарь',101,20,91,150,45,'Бьёт кольцом. У самой пасти безопасно.']
};
Object.assign(foes,newWolves);Object.assign(packTypes,newWolves);
Object.assign(wolfCoats,{
 stonewolf:['#151820','#343646','#636c75','#97a4a5','#ebe5c9','#ff9345'],
 redwolf:['#230e21','#5f0d31','#9f234b','#de3657','#ff92a3','#ffea83'],
 briarwolf:['#13251d','#264127','#49753b','#91bc47','#d7ff78','#ff80b1'],
 moonwolf:['#201e49','#473c83','#7569bd','#b5a5ed','#f2ebff','#66fff8'],
 ashwolf:['#19131e','#352e3a','#514248','#887260','#ffb05f','#ff5926'],
 windwolf:['#112238','#265064','#338c84','#7bddbf','#d8ffee','#fff997'],
 bellwolf:['#2c142c','#64314d','#934853','#ee9168','#fff291','#fff155']
});
function scatterNewWolves(){
 const pick=rng(47296),types=Object.keys(newWolves);
 for(let b=0;b<13;b++){
  const region=seeds.filter(s=>!s.boss&&biome(s.x,s.y)===b);let n=0;
  for(let k=0;k<5000&&n<7;k++){
   const s=region[floor(pick(region.length))],a=pick(TAU),r=155+pick(340),u=pick(TAU);
   const first={x:s.x+r*cos(a),y:s.y+r*sin(a)},second={x:first.x+55*cos(u),y:first.y+55*sin(u)};
   if([first,second].some(o=>biome(o.x,o.y)!==b||abs(o.x)>WX-130||abs(o.y)>WY-130||
    abs(o.x-river(o.y))<150||solid(null,o.x,o.y)||dist(o,camp)<680||sites.some(h=>dist(h,o)<460)||
    posts.some(h=>dist(h,o)<400)||seeds.some(h=>abs(h.x-o.x)<128&&dist(h,o)<128)))continue;
   if(!clearWay(first,second))continue;
   for(const [o,t] of [[first,types[n]],[second,types[(n+1+b%6)%7]]]){
    seeds.push({...o,t,id:seeds.length,boss:false,elite:false})
   }
   n++
  }
 }
}
scatterNewWolves();

function wolfCrest(t,p,y,j){
 if(t==='stonewolf'){
  for(let i=0;i<4;i++){
   const x=-16+i*8,top=y-16-(i%2)*4;
   poly(p[0],x-6,y-2,x-3,top,x+6,top+3,x+4,y+5);
   poly(p[2],x-4,y-2,x-2,top+2,x+4,top+4,x+2,y+3);
   ln(p[4],x-2,top+2,x+3,top+4,2)
  }
 }else if(t==='redwolf'){
  for(let d of [0,8,16])poly(p[0],d-15,y-9,d-8,y-7,d-14,y+4);
  poly(p[4],3,y-6,-6,y-23,12,y-15,10,y+6);
  poly(p[2],5,y-7,-2,y-19,12,y-13,11,y+3)
 }else if(t==='briarwolf'){
  for(let d of [-14,-6,2,10]){
   const k=y-17+3*sin(d);ln(p[1],d,y,d-4,k,3);
   poly(p[3],d-3,k+8,d+6,k-1,d+3,k+6);poly(p[4],d-4,k+4,d-12,k-3,d-5,k);
   oval('#de4081',d-4,k,3,3);box('#ffe9ae',d-6,k-2,2,2)
  }
 }else if(t==='moonwolf'){
  for(let i=0;i<3;i++)poly(p[3+i%2],-14,y-3+i*5,-39,y-20+10*i+j,-23,y+2+i*5);
  const h=y-21-j;oval(p[4],-6,h,8,8);oval(p[1],-3,h-2,6,6);
  box('#adffff',-2,h-4,3,3)
 }else if(t==='ashwolf'){
  for(let i=0;i<5;i++){
   let u=-25-3*i,k=y+2-i*4+j;oval(i%2?p[3]:p[0],u,k,6-i*.65,6-i*.6);
   box(i%2?'#ff6d29':'#ffce64',u-1,k-1,3,3)
  }
  for(let i=0;i<3;i++)ln('#ff782c',-12+6*i,y-7,-10+6*i,y+2,2)
 }else if(t==='windwolf'){
  for(let i=0;i<4;i++){
   let x=-34+5*i,h=y-24+i*6+j;
   poly(p[1],7,y-6,x,h,x+5,h+9,7,y+6);ln(p[i%2?3:4],x+3,h+3,4,y-2+i*2,3)
  }
 }else if(t==='bellwolf'){
  for(let i=0;i<3;i++){
   let x=1-i*9;ln(p[4],x,y-9,x-2,y+3,2);oval('#843934',x-2,y+5,5,6);
   oval('#efaf36',x-2,y+5,4,4);box(p[4],x-4,y+2,3,3);box(p[1],x-3,y+6,2,4)
  }
  for(let i=0;i<2;i++)ln(p[4],4-i*5,y-8,-5-i*7,y-23+i*5,3)
 }
}
function wolfMagic(e,a,d){
 if(e.t==='moonwolf'&&e.mend<=0&&nearEnemies(e,178).some(q=>isWolf(q.t)&&q.health<q.maxHp*.85&&clearWay(e,q))){
  e.kind='moon';e.wind=e.delay=.83
 }else if(e.t==='bellwolf'&&d<159&&e.serial%2===0){
  e.kind='echo';e.wind=e.delay=.92
 }else if(e.t==='briarwolf'&&d<186){
  e.kind='thorns';e.wind=e.delay=.48
 }else return false;
 e.attack=a;e.tx=P.x;e.ty=P.y;e.serial++;e.walk=0;return true
}
function wolfBite(e,before){
 if(e.t==='stonewolf')e.guardBreak=1.45;
 if(P.hp>=before)return;
 if(e.t==='redwolf'){
  const heal=min(e.maxHp-e.health,round((before-P.hp)*.85));
  if(heal>0){e.health+=heal;num(e,'+'+heal,'#ff92a3');blast(e,'#fb4561',6)}
 }else if(e.t==='windwolf'){
  for(let i=0;i<16;i++){
   const q={x:P.x+4*cos(e.attack),y:P.y+4*sin(e.attack)};
   if(solid(P,q.x,q.y)||!clearWay(P,q))break;
   P.x=q.x;P.y=q.y
  }
  aimAt=null;effect('wave',e.x,e.y,'#9bffcf',.35,0,83)
 }
}
function moonHowl(e){
 e.mend=6;
 for(const q of nearEnemies(e,178))if(isWolf(q.t)&&q.health<q.maxHp&&clearWay(e,q)){
  const n=min(q.maxHp-q.health,round(q.maxHp*.19));q.health+=n;
  num(q,'+'+n,'#95ffda');blast(q,'#bcabff',9)
 }
 effect('wave',e.x,e.y,'#ceabff',.55,0,178);tone(373,697,.38,.05)
}

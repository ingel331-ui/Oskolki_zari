'use strict';
// Generate the original valley first. That preserves every old encounter, chest and herb ID.
const hunts=[
 {name:'Топи Эльна',x:-3490,y:855,t:'mireking',b:5},
 {name:'Белый карст',x:3520,y:-1530,t:'boneking',b:6},
 {name:'Южные утёсы',x:-1220,y:3150,t:'siren',b:7},
 {name:'Пепельный венец',x:420,y:-3240,t:'forge',b:8}
];
function outer(x,y){
 let j=74*sin(x*.006+y*.003)+47*cos(x*.012-y*.007);
 if(abs(y)>2220+j&&abs(y)*1.15+j>abs(x))return y>0?7:8;
 return abs(x)>2450+j||abs(y)>2260+j?x<0?5:6:-1
}
Object.assign(foes,{
 fang:['Ловчий',78,14,115,39,28],seer:['Грозовик',85,18,65,197,36],
 reaver:['Палач',155,24,63,55,41],revenant:['Морозник',100,15,77,174,35],
 mireking:['Ольм, царь топей',860,25,64,54,225],boneking:['Костяной герцог',1180,30,67,62,285],
 siren:['Певчая бездны',1370,26,73,175,345],forge:['Ашер, кузнец пепла',1860,35,83,62,450]
});
const extraGuide=[
 ['fang','Прыгает за спину перед ударом. Смените позицию.'],
 ['seer','Три молнии бьют по линии. Уходите в сторону.'],
 ['reaver','После взмаха наносит второй удар по земле.'],
 ['revenant','Кольцо ледяных осколков замедляет на 1,4 с.']
];
function expandWorld(){
 WX=4200;WY=3800;
 names.push(...hunts.map(s=>s.name));sites.push(...hunts);
 bridges.push(-3070,-2090,2480,3270);
 // Open the former tree wall, keeping interior props and all interactive objects.
 props=props.filter(p=>p.label||abs(p.x)<2400&&abs(p.y)<2180);
 grid.clear();
 for(let p of props){
  let key=floor(p.x/160)+100*floor(p.y/160);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(p)
 }
 road([-2060,-940],[-2740,-850],[-3290,-235],[-3490,855],[-3290,1560],[-2600,2590],[-1220,3150],[-310,2950],[550,3270],[1620,3270],[3000,2860],[3670,1810],[3430,645],[3520,-1530],[3130,-2570],[2080,-3070],[420,-3240],[-1080,-2880],[-2800,-2890],[-3310,-2110],[-3290,-235]);
 road([-1730,430],[-2630,410],[-3490,855]);road([-1430,1290],[-1730,2340],[-1220,3150]);
 road([275,2030],[400,2480],[2220,2480],[3120,1810],[3430,645]);road([1830,129],[2530,465],[3430,645]);
 road([2110,-690],[2790,-1310],[3520,-1530]);road([0,-2050],[40,-2630],[420,-3240]);
 road([-1220,-1230],[-1080,-2880]);road([1730,-825],[1910,-2090],[0,-2090]);
 let r=rng(237890);
 for(let [i,h] of hunts.entries()){
  h.id=i;h.uid=seeds.length;
  seeds.push({id:h.uid,hunt:i,t:h.t,x:h.x,y:h.y+27,boss:true});
  put('altar',h.x,h.y-45,h.b,0,12,{label:'Маяк охоты',hunt:i});
  put('arch',h.x,h.y-131,h.b,1);
  for(let d of [-1,1]){
   put('torch',h.x+d*95,h.y+53,h.b);put('pillar',h.x+d*125,h.y-41,h.b,3,12);
   put('rock',h.x+d*153,h.y+103,h.b,1,10)
  }
 }
 function location(){return {x:r(WX*2-170)-WX+85,y:r(WY*2-170)-WY+85}}
 for(let n=0;n<2000&&chests.length<66;n++){
  let o=location(),{x,y}=o,b=biome(x,y);
  if(b<5||solid(null,x,y)||abs(x-river(y))<115||sites.some(s=>dist(o,s)<245)||chests.some(s=>dist(o,s)<377))continue;
  chests.push(put('chest',x,y,b,0,0,{label:'Открыть сундук',id:chests.length}));
  put('torch',x-30,y-13,b);put('pillar',x+41,y-26,b,2,10)
 }
 for(let i=0;i<238;i++){
  let {x,y}=location(),b=biome(x,y);if(b<5||solid(null,x,y))continue;
  herbs.push(put('flower',x,y,b,0,0,{id:herbs.length,label:'Собрать златоцвет'}))
 }
 for(let i=0;i<21000;i++){
  let x=r(2*WX+360)-WX-180,y=r(2*WY+360)-WY-180,b=biome(x,y);
  let edge=abs(x)>WX+15||abs(y)>WY+15;
  if(b<5||!edge&&(way(x,y)<54+r(12)||abs(x-river(y))<112||hunts.some(h=>hypot(h.x-x,h.y-y)<193)))continue;
  let near=false;around(x,y,62,q=>{if(hypot(q.x-x,q.y-y)<(q.label?57:43))near=true});if(near)continue;
  let a=r(),k=edge?'tree':a<(b===6||b===8?.18:.41)?'tree':a<.57?'bush':a<.9?'rock':'pillar';
  put(k,x,y,b,floor(r(k==='tree'?10:4)),k==='tree'?12:k==='bush'?0:k==='rock'?13:10)
 }
 let groups=[],pool=[
 'hound knight spider archer guard fang mage','fang knight archer bomber reaver hound shaman',
 'revenant guard ram mage knight seer archer','wisp spider shaman fang bomber seer mage',
 'ram bomber reaver guard seer archer shaman','spider fang shaman wisp seer bomber fang',
 'revenant guard ram archer mage reaver knight','seer fang revenant spider shaman archer wisp',
 'reaver seer bomber ram guard shaman mage'
 ].map(p=>p.split(' '));
 function squad(o,n,cap){
  let {x,y}=o,b=biome(x,y);if(sites.some(h=>dist(o,h)<(h===camp?480:290))||groups.some(p=>dist(o,p)<215)||abs(x-river(y))<140)return;
  if(seeds.some(s=>abs(s.x-x)<125&&dist(s,o)<125))return;
  groups.push(o);let q=floor(r(7)),champ=r()<(b<5?.13:.47);
  for(let i=0;i<n&&seeds.length<cap;i++){
   for(let z=0;z<30;z++){
    let a=r(TAU),l=21+r(75),u=x+l*cos(a),v=y+l*sin(a);
    if(solid(null,u,v)||abs(u)>WX-33||abs(v)>WY-33||seeds.some(f=>abs(f.x-u)<37&&hypot(f.x-u,f.y-v)<37))continue;
    seeds.push({x:u,y:v,id:seeds.length,t:pool[b][(q+i*3)%7],elite:champ&&i===0,boss:false});break
   }
  }
 }
 for(let n=0;n<4000&&seeds.length<382;n++){let o=location();if(biome(o.x,o.y)<5)squad(o,3,382)}
 for(let s of chests.slice(22))squad(s,5,1088);
 for(let n=0;n<6500&&seeds.length<1088;n++){
  let o=location();if(biome(o.x,o.y)>=5&&(n>2600||way(o.x,o.y)<214))squad(o,4+floor(r(3)),1088)
 }
}
expandWorld();
// The spawn point fixes an enemy's level even when it chases the hero.
const storyLevels=[20,40,60,80];
function wildLevel(x,y){
 const d=hypot(x-camp.x,y-camp.y);
 return min(100,1+floor(max(0,d-280)/93+clamp(d-1450,0,2150)/158+max(0,d-4800)/700))
}
for(let h of hunts)h.threat=wildLevel(h.x,h.y)+4;
function challenge(s){
 return s.hunt!=null?hunts[s.hunt].threat:s.boss?storyLevels[s.id]:wildLevel(s.sx??s.x,s.sy??s.y)
}
// This curve depends only on the encounter. Changing equipment never
// rerolls enemies or raises a boss's damage in response to a purchase.
function enemyLifeFactor(s,lv){
 if(s.boss)return 1+min(7,3+lv/20)*.01;
 return 1+(s.elite?.06:.04)*clamp((lv-10)/50,0,1)
}
function monsterStats(s){
 if(s.peak)return peakStats(s);
 let lv=challenge(s),cy=P.cycle,base=foes[s.t];
 if(s.boss){
  const optional=s.hunt!=null;
  const hp=optional?round(1.30*(340*lv+4.9*lv*lv)):base[1];
  const hit=optional?round(1.20*(6.05*lv+12)):base[2];
  return {lv,maxHp:round(hp*(1+.10*cy)*enemyLifeFactor(s,lv)),strength:hit/base[2]*(1+.08*cy),speed:1+lv*.003+cy*.014,trait:''}
 }
 const scale=1+(lv-1)*.135;
 return {lv,maxHp:round(base[1]*scale*(s.elite?1.77:1)*(1+.16*cy)*enemyLifeFactor(s,lv)),strength:(1+.105*(lv-1))*(1+.095*cy)*(1+.36*clamp((lv-3)/57,0,1)),
  speed:min(1.39,1+.0048*lv+.026*cy),trait:s.elite?['Взрыв','Панцирь','Стужа'][floor(s.id/7)%3]:''}
}
function rewardXP(e){
 if(e.peak)return peakXP(e);
 if(e.boss)return (e.hunt!=null?50:90)*e.lv;
 const difference=max(0,P.level-e.lv-10);
 const factor=max(.2,1-difference*.042);
 return round(foes[e.t][5]*(e.elite?2:1)*(1+.20*(e.lv-1))*factor)
}
function huntClear(e){
 let h=hunts[e.hunt];P.hunts.push(e.hunt);P.gold+=150;P.potions+=2;P.hp=hpMax();P.mp=mpMax();
 if(mark&&dist(mark,h)<183)mark=null;ring();
 notifyHero('Маяк открыт   •   '+h.name+'   •   '+P.hunts.length+' / 4')
}
function newCycle(){
 if(mode!=='cycle'||P.cycle>=6)return;
 P.history=[...new Set([...P.history,...P.kills])];
 P.cycle++;P.defeated+=P.kills.length;P.kills=[];P.pity=0;respawn();transition('play');rest();notifyHero('Охота '+(P.cycle+1)+'   •   Отряды вернулись, камни стали ценнее')
}
function campMenu(){
 let opts=[camp,...shrines.slice(0,3).filter((s,i)=>P.seals.includes(i)),...hunts.filter(h=>P.hunts.includes(h.id)),...posts.filter(h=>P.posts.includes(h.post))].filter(s=>dist(P,s)>135);
 let [x,y]=panel(1040,566,'Путевые огни'),cx=W/2;
 center('Запас зелий, мана и здоровье восстановлены.',cx,y+112,18,mint);
 text('Путевые огни   ·   '+P.posts.length+' / 4',x+60,y+144,17,faint);button(x+678,y+121,311,42,'Горы   ◆   Ур. 100–250',()=>transition('ascent'),true);
 opts.forEach((s,i)=>button(x+39+i%3*325,y+181+floor(i/3)*52,311,40,s.name,()=>travel(s)));
 if(!opts.length){rule(cx,y+252,366);center('Победите стража, выполните охоту или зажгите путевой огонь [E].',cx,y+292,18,sand)}
 rule(cx,y+393,628);
 button(cx-330,y+420,321,46,'Сменить класс',()=>beginPicking('camp'));
 button(cx+10,y+420,321,46,'Новая охота  ·  '+(P.cycle+1)+' / 7',()=>transition('cycle'),false,P.cycle>=6||!P.kills.length);
 button(cx-330,y+482,321,46,'Мастерская Торена',()=>openMarket(),true);
 button(cx+10,y+482,321,46,'Вернуться',closePanel);
}

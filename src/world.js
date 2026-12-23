'use strict';
let wallBuilt=false;
const YS=.785; let WX=2420,WY=2200;
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const camp={x:0,y:0,name:'Звонцы'}, shrines=[
 {x:-1760,y:-630,name:'Янтарная роща',type:'warden',title:'Хранитель рощи',b:1},
 {x:1730,y:-825,name:'Лазурные скалы',type:'colossus',title:'Ледяной исполин',b:2},
 {x:525,y:1660,name:'Сумеречный дол',type:'queen',title:'Владычица сумерек',b:3},
 {x:0,y:-1910,name:'Врата грозы',type:'lord',title:'Громокрыл, царь гроз',b:4}];
const ruin={x:-1430,y:1290,name:'Забытая часовня'},sites=[camp,...shrines,ruin],bridges=[-1250,-330,720,1580];
function river(y){return 1010+sin(y*.004)*88+sin(y*.009)*16}
function widthAt(y){return 72+sin(y*.011)*9+sin(y*.037)*4}
function water(x,y){return abs(x-river(y))<widthAt(y)&&!bridges.some(v=>abs(y-v)<42)}
function biome(x,y){
 if(WX>4200&&(abs(x)>4200||abs(y)>3800))return abs(x)*3800>abs(y)*4200?(x<0?9:10):(y<0?12:11);
 if(WX>2420){let k=outer(x,y);if(k>0)return k}
 let j=sin(.007*y)*63+sin(.009*x)*45;
 if(y< -1230+j&&abs(x)<-y*.57+j)return 4;
 if(y>690+j&&x<1400)return 3;
 if(x< -785+j)return 1;
 if(x>river(y))return 2;
 return 0
}
const names=['Мшистое редколесье',...shrines.map(o=>o.name)];
function area(o){if(o.peaks)return o.arena?'Костяной престол':'Горы  ·  '+peakNames[peakRegion(o.y)];return o.arena?'Небесная цитадель':insideTown(o)?camp.name:dist(o,ruin)<170?ruin.name:names[biome(o.x,o.y)]}
const roads=[];
function road(...pts){
 for(let i=1;i<pts.length;i++){
 let [x,y]=pts[i-1],dx=pts[i][0]-x,dy=pts[i][1]-y;roads.push({x,y,dx,dy,l:dx*dx+dy*dy})}
}
road([-2060,-940],[-1760,-630],[-1530,-470],[-1120,-530],[-755,-254],[-464,-220],[-250,0],[0,0],[355,-65],[590,-330],[1240,-330],[1430,-600],[1730,-825],[2110,-690]);
road([0,-2050],[0,-1910],[-193,-1500],[53,-1150],[0,-730],[148,-408],[116,-143],[0,0],[-60,291],[152,620],[100,1020],[415,1300],[525,1660],[275,2030]);
road([-1760,-630],[-1510,-30],[-1730,430],[-1430,1290],[-890,1410],[-550,1100],[100,1020]);
road([-1430,1290],[-919,623],[-600,484],[-60,291]);
road([-1530,-470],[-1220,-1230],[-685,-1500],[-193,-1500]);
road([53,-1150],[520,-1250],[1235,-1250],[1730,-825],[1580,-320],[1830,129],[1630,720],[646,720],[152,620]);
road([1630,720],[1790,1360],[1300,1580],[730,1580],[525,1660]);
function way(x,y,segments=roads){
 let r=20000;
 for(let a of segments){let u=x-a.x,v=y-a.y;if(u<min(0,a.dx)-100||u>max(0,a.dx)+100||v<min(0,a.dy)-100||v>max(0,a.dy)+100)continue;let t=clamp((u*a.dx+v*a.dy)/a.l,0,1);r=min(r,(u-t*a.dx)**2+(v-t*a.dy)**2)}
 return sqrt(r)
}
let props=[],grid=new Map(),points=[],seeds=[],chests=[],herbs=[];
function around(x,y,r,fn){
 for(let j=floor((y-r)/160);j<=floor((y+r)/160);j++)for(let i=floor((x-r)/160);i<=floor((x+r)/160);i++){
 let list=grid.get(i+100*j);if(list)for(let o of list)fn(o)}
}
function put(k,x,y,b=biome(x,y),i=0,r=0,more={}){
 let o={k,x,y,b,i,r,...more},key=floor(x/160)+100*floor(y/160);
 if(!grid.has(key))grid.set(key,[]);grid.get(key).push(o);props.push(o);
 if(more.label)points.push(o);
 return o
}
function createWorld(){
 const r=rng(77335);
 put('tent',-116,-109,0,0,43);put('arch',111,-146);put('fire',-54,2,0,0,11,{label:'Отдохнуть у огня'});
 put('sage',65,-49,0,0,10,{label:'Нэрис • хранительница'});put('smith',-110,-31,0,0,10,{label:'Торен • кузнец'});
 put('torch',-69,-78);put('torch',149,-104);put('sign',51,98);
 for(let [x,y,k,b,i] of [[-205,-78,'tree',0,2],[-177,-140,'tree',1,1],[-40,-203,'tree',0,4],[21,-190,'tree',0,3],[191,-131,'tree',0,1],[233,-95,'tree',0,3],[-221,113,'tree',0,1],[-178,196,'tree',0,3],[201,192,'tree',0,1],[265,126,'tree',1,1],[-154,65,'rock',0,2],[174,67,'pillar',0,2],[-157,81,'bush',0,2],[146,75,'rock',0,1],[212,-30,'bush',0,1],[-165,-91,'bush',0,0],[-50,-89,'bush',0,0],[106,95,'bush',0,0],[-97,106,'bush',0,0],[-135,141,'pillar',0,1],[66,-144,'bush',0,2]])put(k,x,y,b,i,k==='tree'?14:k==='rock'?12:0);
 for(let [id,a] of shrines.entries()){
 put('altar',a.x,a.y-44,a.b,0,12,{label:'Камень зари',id});
 put('arch',a.x,a.y-136,a.b,1);
 for(let d of [-1,1]){put('pillar',a.x+d*119,a.y-66,a.b,3,11);put('torch',a.x+d*99,a.y+56,a.b);put('rock',a.x+d*141,a.y+64,a.b,1,13)}
 seeds.push({x:a.x,y:a.y+30,t:a.type,id,boss:true})
 }
 put('arch',ruin.x,ruin.y-75,3);put('relic',ruin.x,ruin.y,3,0,0,{label:'Взять лунную руну'});
 for(let d of [-1,1])put('pillar',ruin.x+d*79,ruin.y+53,3,2,11);
 function chest(x,y){chests.push(put('chest',x,y,biome(x,y),0,0,{label:'Открыть сундук',id:chests.length}))}
 chest(125,40);
 for(let [x,y] of [[-2080,-1030],[-1204,-1180],[-2140,242],[-1530,1270],[1970,127],[1980,-1640],[1850,1500],[10,1170],[342,-1940],[-710,-920],[370,344],[-681,475],[-1567,-482],[-480,1595],[1390,-650],[460,1380],[1910,-830],[-960,1900],[504,-1300],[-1930,-1603],[1840,1960]]){
 chest(x,y);put('torch',x-29,y-10);put('pillar',x+38,y-31,biome(x,y),2,10)}
 for(let i=0;i<90;i++){
 let x=r(4540)-2270,y=r(4140)-2070;if(water(x,y)||hypot(x,y)<280)continue;
 herbs.push(put('flower',x,y,biome(x,y),0,0,{id:herbs.length,label:'Собрать златоцвет'}))}
 for(let i=0;i<6400;i++){
 let x=r(5240)-2620,y=r(4760)-2380,b=biome(x,y),edge=abs(x)>WX+15||abs(y)>WY+15;
 if(!edge&&(way(x,y)<48+r(14)||sites.some(s=>hypot(s.x-x,s.y-y)<(s===camp?260:195))||abs(x-river(y))<widthAt(y)+18))continue;
 let near=false;around(x,y,65,o=>{if(hypot(o.x-x,o.y-y)<(o.label?53:37))near=true});if(near)continue;
 let a=r(),t=edge?'tree':a<.46?'tree':a<.73?'bush':a<.94?'rock':'pillar';
 put(t,x,y,b,floor(r(t==='tree'?7:4)),t==='bush'?0:t==='tree'?13:t==='rock'?12:10)
 }
 function pack(x,y,n){
 let b=biome(x,y);for(let j=0;j<n;j++){
 let u=x+cos(j*2.39)*j*26,v=y+sin(j*2.39)*j*26;
 if(water(u,v)||abs(u)>WX-50||abs(v)>WY-50||hypot(u,v)<315||shrines.some(s=>hypot(u-s.x,v-s.y)<230))continue;
 let t=['hound','knight','wisp','mage'][floor(r(4))];if(j===0)t=['hound','knight','wisp','mage','knight'][b];
 let ok=false;
 for(let n=0;n<49;n++){
 let xx=u+cos(n*2.4)*n*2,yy=v+sin(n*2.4)*n*2;
 if(water(xx,yy))continue;
 ok=true;around(xx,yy,68,o=>{if(o.r&&hypot(xx-o.x,yy-o.y)<o.r+10)ok=false});
 if(ok){u=xx;v=yy;break}
 }
 if(ok)seeds.push({t,x:u,y:v,boss:false,id:seeds.length})
 }}
 for(let [x,y] of [[-356,-112],[378,-69],[20,422],[160,-369],[-1190,920],[-1501,1344],[340,1280],[-1250,-570],[1410,-536],[-115,-1440]])pack(x,y,2);
 for(let j=1;j<chests.length;j++)pack(chests[j].x+20,chests[j].y+18,2);
 for(let i=0;i<63;i++){let x=r(4450)-2225,y=r(4100)-2050;if(hypot(x,y)>590&&seeds.every(s=>hypot(s.x-x,s.y-y)>300))pack(x,y,2+floor(r(2)))}
}
createWorld();
// Tiles are generated lazily. Cache only the landscape around the camera.
const shades=[
 ['#142c32','#193938','#21463c','#295440','#326044','#457249','#70904c'],
 ['#39252c','#4a2f2a','#60392b','#704329','#88572f','#a3672d','#ca8938'],
 ['#162339','#1c3548','#25485a','#2b5763','#396969','#4e8177','#7db39b'],
 ['#211c32','#30263e','#3c314c','#443856','#564165','#715374','#93698c'],
 ['#1c1924','#28222c','#332e35','#443638','#55413e','#735344','#996a49']];
const tileCache=new Map(),TS=256;
function terrain(tx,ty){
 let k=ty*500+tx;if(tileCache.has(k))return tileCache.get(k);
 let im=canvas(TS,TS),a=im.getContext('2d'),r=rng((tx*92821^(ty+100)*71699)+87),ox=tx*TS,oy=ty*TS;
 const fill=(c,x,y,w,h)=>{a.fillStyle=c;a.fillRect(x|0,y|0,w,h)};
 // Reuse the road bounds from way() for all 9,196 samples on this tile.
 const localRoads=roads.filter(a=>a.x+min(0,a.dx)<=ox+TS+100&&a.x+max(0,a.dx)>=ox-100&&
  a.y+min(0,a.dy)<=(oy+TS)/YS+100&&a.y+max(0,a.dy)>=oy/YS-100);
 const courts=[...shrines,...hunts,...posts].filter(q=>abs(q.x-ox)<420&&abs(q.y*YS-oy)<420);
 let paths=['#635540','#786346','#8b714f','#997f55','#a2865c'],flags=['#48474a','#525152','#625c54','#6e6558','#817764'];
 for(let j=0;j<TS;j+=4)for(let i=0;i<TS;i+=4){
 let x=ox+i,y=(oy+j)/YS,b=biome(x,y),p=shades[b];
 let f=sin(x*.036+y*.012)+sin(x*.013-y*.025)+cos(x*.061+y*.059)*.4;
 let v=clamp(floor(2.9+.82*f+r(1.1)),1,5),wayD=way(x,y,localRoads);
 let d=wayD+sin(.079*y+.1*x)*3+sin(x*.027-y*.044)*5+r(9),dd=hypot(x,y);
 let pl=dd<91||courts.some(q=>hypot(q.x-x,q.y-y)<131)||hypot(x-ruin.x,y-ruin.y)<96;
 let ispath=d<32||pl,soil=pl||b===4?flags:paths;
 let c=ispath?soil[clamp(floor(3+r(1.3)-d*.083),0,4)]:p[v];if(pl)c=flags[2+floor(r(2))];
 let wx=x-river(y),w=widthAt(y);
 if(abs(wx)<w+5)c=['#15515b','#1b666c','#246c6c','#3a8c82','#82bda0'][clamp(floor(3.96-(w-abs(wx))/7+r(.7)),0,4)];
 fill(c,i,j,4,4);
 }
 for(let n=0;n<5100;n++){
 let i=r(TS)|0,j=r(TS)|0,x=ox+i,y=(oy+j)/YS,b=biome(x,y),p=shades[b],dd=way(x,y,localRoads);
 let wx=abs(x-river(y)),w=widthAt(y);
 if(wx<w+4){if(r()<.24)fill(wx>w-7?'#9ed7ac':r()<.65?'#236b71':'#2d8387',i,j,2+r(9),1);continue}
 let pl=hypot(x,y)<93||courts.some(q=>hypot(q.x-x,q.y-y)<130)||hypot(x-ruin.x,y-ruin.y)<96;
 if(pl||dd<24+r(12)){
 let c=pl||b===4?flags:paths;
 if(r()<.56){let q=floor(r(4));fill(c[q],i,j,2+r(4),2);fill(c[q+1],i+1,j,2,1)}
 else if(r()<.13){let l=4+r(8);fill('#36323688',i-1,j,l+1,5);fill(c[1],i,j,l,4);fill(c[3],i,j,l-1,2);fill(c[4],i+1,j,l-3,1)}
 continue}
 let q=floor(r(5));fill(p[q],i,j,1+r(6),1+r(2));
 if(n%4===0){
 let len=1+floor(r(4));fill(p[1],i,j,4,1);fill(p[q+1],i+1,j-len,1,len);fill(p[q+2],i+2,j-len-1,1,2);
 if(n%32===0){let col=['#fff0a5','#ffbb42','#90f1da','#f7a6de','#ff7042','#a4f9cf','#f7f3dc','#f7cdb2','#ff8b44','#a2ffac','#ffe984','#ffb988','#aeebff'][b];fill(col,i+1,j-len,2,2);fill(col,i-2,j-len+2,1,1)}
 }
 }

 for(let y of bridges){
 let x=round(river(y))-ox,v=round(y*YS)-oy;
 if(v<-42||v>TS+42||x<-125||x>TS+125)continue;
 for(let i=-116;i<116;i+=8){
 fill('#3b2625',x+i,v-34,8,68);fill('#946040',x+i,v-32,7,64);fill('#ce9054',x+i,v-30,2,58);fill('#70402e',x+i+5,v-31,1,63);
 for(let d of [-1,1]){fill('#4f3025',x+i,v+d*30,8,4);fill('#c18749',x+i,v+d*30,8,1);if((i+116)%32===0){fill('#4a2d29',x+i,v+d*30-8,6,11);fill('#d3985c',x+i,v+d*30-9,6,3)}}
 }}
 if(tileCache.size>42)tileCache.delete(tileCache.keys().next().value);tileCache.set(k,im);return im
}

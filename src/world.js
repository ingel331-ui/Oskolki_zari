'use strict';
const YS=.785, WX=2420,WY=2200;
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const camp={x:0,y:0,name:'Тихий стан'}, shrines=[
 {x:-1760,y:-630,name:'Янтарная роща',type:'warden',title:'Хранитель рощи',b:1},
 {x:1730,y:-825,name:'Лазурные скалы',type:'colossus',title:'Ледяной исполин',b:2},
 {x:525,y:1660,name:'Сумеречный дол',type:'queen',title:'Владычица сумерек',b:3},
 {x:0,y:-1910,name:'Чёрный престол',type:'lord',title:'Король без солнца',b:4}];
const ruin={x:-1430,y:1290,name:'Забытая часовня'},sites=[camp,...shrines,ruin],bridges=[-1250,-330,720,1580];
function river(y){return 1010+sin(y*.004)*88+sin(y*.009)*16}
function widthAt(y){return 72+sin(y*.011)*9+sin(y*.037)*4}
function water(x,y){return abs(x-river(y))<widthAt(y)&&!bridges.some(v=>abs(y-v)<42)}
function biome(x,y){
 let j=sin(.007*y)*63+sin(.009*x)*45;
 if(y< -1230+j&&abs(x)<-y*.57+j)return 4;
 if(y>690+j&&x<1400)return 3;
 if(x< -785+j)return 1;
 if(x>river(y))return 2;
 return 0
}
const names=['Мшистое редколесье',...shrines.map(o=>o.name)];
function area(o){return dist(o,camp)<235?camp.name:dist(o,ruin)<170?ruin.name:names[biome(o.x,o.y)]}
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
function way(x,y){
 let r=20000;
 for(let a of roads){let u=x-a.x,v=y-a.y;if(u<min(0,a.dx)-100||u>max(0,a.dx)+100||v<min(0,a.dy)-100||v>max(0,a.dy)+100)continue;let t=clamp((u*a.dx+v*a.dy)/a.l,0,1);r=min(r,(u-t*a.dx)**2+(v-t*a.dy)**2)}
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
 put('sage',65,-49,0,0,10,{label:'Мира • хранительница'});put('smith',-110,-31,0,0,10,{label:'Торен • кузнец'});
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
 ['#103332','#174533','#205837','#296b37','#357a36','#59943a','#95ba45'],
 ['#412234','#643028','#863724','#9b4823','#b65c25','#da7a22','#ffc52b'],
 ['#142747','#233f69','#2c5983','#3b7299','#5092b3','#77b9d0','#b2e7ed'],
 ['#1e1534','#301c49','#452a60','#543677','#673f84','#90529f','#c36ea8'],
 ['#171226','#23192c','#362436','#482e3c','#5f3540','#8a4036','#ea582d']];
const tileCache=new Map(),TS=256;
function terrain(tx,ty){
 let k=ty*500+tx;if(tileCache.has(k))return tileCache.get(k);
 let im=canvas(TS,TS),a=im.getContext('2d'),r=rng((tx*92821^(ty+100)*71699)+87),ox=tx*TS,oy=ty*TS;
 const fill=(c,x,y,w,h)=>{a.fillStyle=c;a.fillRect(floor(x),floor(y),floor(w),floor(h))};
 let paths=['#462632','#713725','#98532d','#ad6834','#c78043','#ecac5a'],flags=['#302534','#433749','#605264','#776676','#947e82','#baa195'];
 let ground=(x,y)=>hypot(x,y)<98||shrines.some(q=>hypot(q.x-x,q.y-y)<131)||hypot(x-ruin.x,y-ruin.y)<96;
 let areas=new Uint8Array(4096);
 for(let j=0;j<TS;j+=4)for(let i=0;i<TS;i+=4){
  let x=ox+i,y=(oy+j)/YS,b=biome(x,y),p=shades[b];
  let f=sin(x*.047+y*.012)+sin(x*.021-y*.037)+cos(x*.071+y*.082)*.49+sin(.151*x-y*.033)*.23;
  let v=clamp(floor(3.12+.87*f+r(.7)),1,5),d=way(x,y)+sin(.079*y+.1*x)*3+sin(x*.027-y*.044)*5+r(7),pl=ground(x,y);
  let z=pl?2:d<34?1:0,soil=pl||b===4?flags:paths,c=z?soil[clamp(floor(4.45+r(1.3)-d*.125),0,4)]:p[d<39?1:v];
  if(pl)c=flags[1];
  let wx=x-river(y),w=widthAt(y);
  if(abs(wx)<w+6){z=3;c=['#143570','#185592','#1c82b7','#24b4c8','#56ddd7','#bef5df'][clamp(floor(4.7-(w-abs(wx))/8+r(.7)),0,5)]}
  areas[j*16+i/4]=z;
  fill(c,i,j,4,4)
 }
 // Masonry is anchored in world coordinates, also across tile seams.
 for(let j=-16;j<=TS;j+=16)for(let i=-32+(j%32?16:0);i<=TS;i+=32){
  let x=ox+i,y=(oy+j)/YS;if(!ground(x+15,y+9))continue;
  let q=rng(x*3289^(oy+j)*1531),u=2+floor(q(2)),c=flags[u];
  fill(flags[0],i,j,32,16);fill(c,i+1,j+1,30,12);fill(flags[1],i+2,j+13,28,2);
  fill(flags[u+1],i+3,j+1,25,2);fill(flags[u+1],i+1,j+2,2,9);
  fill(flags[2],i+28,j+3,3,9);fill(flags[2],i+7,j+11,21,2);
  if(q()<.4){let m=i+5+q(16);for(let l=0;l<4;l++)fill(flags[1],m+(l<2?l:4-l)*2,j+2*l,3,2)}
  if(q()<.23){fill('#383042',i+25,j+11,7,4);fill('#655467',i+26,j+9,5,2)}
 }
 for(let n=0;n<1740;n++){
  let i=r(TS)|0,j=r(TS)|0,x=ox+i,y=(oy+j)/YS,b=biome(x,y),p=shades[b],z=areas[(j>>2)*64+(i>>2)];
  if(z===3){if(r()<.47)fill(r()<.18?'#84f8ed':r()<.5?'#1351a1':'#1b72ae',i,j,3+r(16),2);continue}
  if(z===2){if(r()<.41)fill(flags[2+floor(r(3))],i,j,2+r(4),2);continue}
  if(z===1){
   let c=b===4?flags:paths;
   if(r()<.7){let q=1+floor(r(4));fill(c[q],i,j,3+r(6),2);fill(c[q+1],i+2,j-1,3,1)}
   else if(r()<.32){let l=5+r(7);fill(c[0],i-1,j+2,l+2,4);fill(c[2],i,j,l,5);fill(c[4],i+1,j,l-2,3);fill(c[5],i+2,j,l-4,1)}
   continue
  }
  let q=1+floor(r(4));fill(p[q],i,j,2+r(6),2);
  if(n%4===0){
   let h=2+floor(r(4));
   fill(p[1],i-1,j,8,2);fill(p[q],i-1,j-2,3,3);fill(p[q+1],i-3,j-4,2,3);
   fill(p[q+1],i+2,j-h,2,h+2);fill(p[q+2],i+3,j-h-2,2,3);fill(p[q+1],i+5,j-2,2,2);
   if(n%56===0){let c=['#ffca31','#ffe689','#e4ffff','#fa97ff','#ff6b2c'][b];fill(p[0],i,j-h,6,3);fill(c,i,j-h-1,4,3);fill('#fffacb',i,j-h-2,2,2);fill(c,i+7,j-h+1,2,2)}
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

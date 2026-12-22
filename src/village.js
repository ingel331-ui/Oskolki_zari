'use strict';
// Replace only the original clearing. Neighbouring trials and all roads stay in place.
const houses=[],cottages=['Кузница','Дом Нэрис','Пекарня','Почта'];
function buildZvoncy(){
 props=props.filter(p=>p.label||hypot(p.x,p.y)>285);
 grid.clear();
 for(const p of props){
  let key=floor(p.x/160)+100*floor(p.y/160);
  if(!grid.has(key))grid.set(key,[]);grid.get(key).push(p)
 }
 function home(x,y,i){
  let h=put('house',x,y,0,i);houses.push(h);
  for(let d of [-32,0,32])put('wall',x+d,y-19,0,0,19)
 }
 home(-131,-79,0);home(184,-77,1);home(-216,128,2);home(200,152,3);
 // A clear north road runs east of the belfry. The bell can be reached from the square.
 put('bell',2,-108,0,0,20,{label:'Дёрнуть за верёвку'});
 put('baker',-132,89,0,0,9,{label:'Яна  •  пекарь',name:'Яна'});
 put('mail',117,135,0,0,9,{label:'Савва  •  почтальон',name:'Савва'});
 put('well',-77,144,0,0,15);
 put('stall',-177,152,0,0,14);
 put('letters',154,158,0,0,8);
 put('sign',64,70);
 for(const [x,y,i] of [[-227,-105,3],[-58,-203,1],[52,-183,4],[243,-143,1],[282,199,1],[-272,213,4],[-252,19,2]])put('tree',x,y,0,i,14);
 for(const [x,y] of [[-185,-52],[-61,-80],[62,-112],[241,-71],[-266,140],[-146,158],[81,160],[251,154]])put('lamp',x,y);
 for(const [x,y] of [[-202,-54],[-93,-66],[138,-66],[174,-61],[220,-63],[-111,143],[-103,167],[97,185],[132,190],[231,169],[-237,160]])put('herbs',x,y);
 for(const [x,y] of [[-196,-131],[-68,-124],[40,-157],[195,201],[121,202],[-141,200],[-212,186],[-249,60]])put('rail',x,y);
 for(const [x,y] of [[-94,74],[-222,-41],[180,45],[50,156]])put('chook',x,y,0,round(x*y)%2);
 for(const [x,y] of [[-217,196],[-104,201],[196,-56],[254,72],[260,95],[67,-165],[-215,-128]])put('bush',x,y,0,1);
}
buildZvoncy();

const oak='#522e28',char='#281f28',oakLight='#c28249',oakMid='#905334';
function timber(x,y,w,h){
 box(char,x-1,y-1,w+2,h+2);box(oak,x,y,w,h);box(oakMid,x,y,w-1,h-1);
 if(w>h){box(oakLight,x,y,w,1);for(let j=0;j<w/10;j++)box(oak,x+R(w-6),y+2,2+R(4),1)}
 else{box(oakLight,x,y,1,h);for(let j=0;j<h/10;j++)box(oak,x+2,y+R(h-5),1,2+R(3))}
}
function brickwork(x,y,w,h){
 const cols=['#564344','#77605a','#937568','#8b7067','#665356'];
 box('#362932',x,y,w,h);
 for(let j=0;j<h-3;j+=5)for(let i=0;i<w-2;){
  let l=min(w-i-1,4+floor(R(8)));box(choose(cols),x+i,y+j,l,4);box('#e0ae8166',x+i,y+j,l,1);i+=l+1
 }
}
const roofs=[
 ['#531f29','#812632','#ad392e','#cf5032','#ed713b','#ffa84c'],
 ['#142d39','#1e4654','#206567','#288579','#43a283','#8fd29a'],
 ['#5c2e2a','#894129','#b2652b','#ce8730','#e6a93e','#ffdb77'],
 ['#24243d','#343357','#3f4a75','#526898','#6189ab','#a4c9cf']];
function tiles(x,y,w,h,i,taper=9){
 const c=roofs[i];poly(char,x-3,y+4,x+taper,y-h-3,x+w-taper,y-h-3,x+w+3,y+4);
 for(let v=0;v<h;v+=6){
  let a=round(taper*(1-v/h)),end=w-a;
  for(let l=a;l<end;){
   let u=min(end-l,l===a&&v%12?5:9+floor(R(4))),b=y-h+v;
   let f=choose([1,2,2,2,3,3]);
   box(c[0],x+l,b,u,8);box(c[f],x+l,b,u-1,6);box(c[f+1],x+l+1,b+1,u-3,4);box(c[f+2],x+l+1,b,u-2,1);
   box(c[0],x+l+1,b+5,1,1);l+=u
  }
 }
 for(let d of [-1,1]){
  let l=x+(d>0?w:0);ln(c[0],l-1,y+2,l-taper*d-1,y-h,3);ln(c[4],l,y,l-taper*d,y-h,1)
 }
 timber(x+taper-2,y-h-3,w-2*taper+4,4)
}
function roses(x,y,width=28){
 timber(x-width/2,y-5,width,5);
 for(let j=0;j<width*1.8;j++){
  let l=x+R(width)-width/2,p=y-6-R(5);
  box(choose(['#24432a','#30683f','#67a043','#9bbd43']),l,p,2,4);
  if(j%4===0){box(choose(['#ffab3d','#ffdf88','#e85047','#f47782','#ff8c35']),l,p-2,2,2);box('#fff7af',l,p-2)}
 }
}
function casement(x,y){
 box(oak,x-10,y-22,21,24);box('#e5a559',x-9,y-21,19,21);box(char,x-8,y-20,17,20);
 for(let i=-7;i<7;i+=8)for(let j=-19;j<-1;j+=10){
  box('#ef8238',x+i,y+j,7,9);box('#ffb639',x+i+1,y+j+1,6,8);box('#ffe78c',x+i+1,y+j+4,5,4)
 }
 timber(x-11,y,23,3)
}
function homeImage(i){
 return sprite('cabin49.'+i,152,142,()=>{
  const c=roofs[i],w=56;
  brickwork(-w,-13,2*w,14);
  box(char,-w,-52,w*2,42);box('#c38454',-w+2,-51,2*w-4,39);
  for(let d of [-1,1]){
   for(let j=0;j<6;j++){box(j%2?'#eabd7b':'#d7a060',d*30-21,-47+6*j,42,5)}
   ln(oak,d*48,-41,d*17,-12,4);ln(oakLight,d*48,-41,d*17,-12,1);
   for(let x of [14,52])timber(x*d-3,-49,6,42);
   if(d===1||i!==0){casement(d*33,-16);if(i===1||i===2)roses(d*33,-8,26)}
  }
  timber(-57,-51,114,6);
  box('#311c2466',-55,-46,110,7);
  // Recessed plank door and stone steps.
  box(oak,-12,-34,25,31);oval(oak,0,-35,12,7);
  for(let d=-9;d<=9;d+=4){
   let h=round(33-abs(d)*.52);box('#532e29',d,-5-h,4,h);box(c[1],d,-5-h,3,h);box(c[2],d,-5-h,1,h)
  }
  box('#3a2830',-10,-30,21,3);box('#3a2830',-10,-14,21,3);
  box('#ffde8e',5,-21,3,3);box('#523739',-16,-6,32,8);box('#b89579',-14,-6,28,3);box('#dab387',-16,-2,32,2);
  if(i===0){
   brickwork(-50,-40,34,34);oval(char,-33,-24,12,10);box(char,-45,-25,24,16);
   for(let j=0;j<12;j++){
    let x=-44+j*2,h=5+R(11);box('#e84611',x,-11-h,2,h);box('#ffac16',x,-10-h*.6,2,h*.6)
   }
   timber(-51,-11,36,4);box('#ffdf72',-46,-12,26,2);
  }
  tiles(-63,-51,126,36,i);
  // Stone chimney, dormer, carved ridge, and a round attic window.
  let p=i%2?34:-44;brickwork(p,-105,15,32);timber(p-3,-108,21,5);box('#301e26',p-1,-109,17,2);
  poly('#3c2026aa',-30,-47,0,-86,36,-48);
  poly(oak,-23,-49,0,-81,23,-49);poly('#dfad72',-19,-52,0,-76,19,-52);
  for(let d of [-1,1]){
   ln(char,-3,-86,d*27-3,-53,7);ln(c[1],-2,-86,d*27-2,-53,5);ln(c[4],-1,-87,d*27-1,-54,2);
   ln('#efb16e',0,-79,d*22,-52,2)
  }
  timber(-20,-53,41,3);
  for(const [r,col] of [[8,oak],[6,'#ff942d'],[4,'#ffe283']])oval(col,0,-62,r,r);
  box(oak,-1,-68,2,13);box(oak,-7,-63,14,2);
  box('#ffa951',-1,-91,3,6);box('#ffe692',0,-92,1,3);
  // Trade signs fitted to the eaves.
  let x=i%2?-57:57;
  timber(x-10,-44,21,3);for(let d of [-1,1])box('#242332',x+d*6,-43,1,8);
  box(char,x-10,-36,21,17);box(oakLight,x-9,-35,19,15);box(c[0],x-8,-34,17,13);
  if(i===0){box('#bfd4e1',x-7,-31,15,3);box('#94a4b3',x-3,-29,6,5);box('#ccd9dc',x-5,-25,10,2)}
  if(i===1){ln('#a5ef9e',x-5,-23,x+5,-32,2);oval('#bff3a0',x-3,-30,2,3);oval('#84df91',x+3,-26,3,1)}
  if(i===2){oval('#ffa432',x,-27,7,4);for(let j=-4;j<=4;j+=4)ln('#fedd86',x+j-1,-29,x+j+1,-27,2)}
  if(i===3){box('#ffdfa3',x-7,-32,15,10);for(let d of [-1,1])ln('#9f6145',x+7*d,-32,x,-26);box('#de5537',x-1,-27,3,3)}
 })
}
function bellImage(){
 return sprite('belfry49',94,131,()=>{
  brickwork(-26,-13,52,14);
  for(let d of [-1,1]){
   timber(d*19-3,-63,7,58);ln(oak,d*17,-31,0,-7,4);ln(oakLight,d*17,-31,0,-7);
   brickwork(d*19-5,-14,12,13)
  }
  timber(-24,-64,49,7);timber(-25,-28,51,4);
  box('#f5cf88',0,-27,2,23);oval('#efb658',1,-5,3,3);
  tiles(-31,-65,62,30,1,24);box('#593122',-1,-108,3,15);
  poly('#cb3b2b',1,-107,19,-108,14,-104,19,-100,1,-100);box('#ffe683',-1,-109,3,3)
 })
}
function bellMetal(x,y){
 for(const [d,c] of [[0,'#673127'],[1,'#b36823'],[3,'#e39726'],[5,'#ffcb49']]){
  poly(c,x-7+d,y-19,x+7-d,y-19,x+11-d,y-5,x+14-d,y-1,x-14+d,y-1,x-11+d,y-5);
  oval(c,x,y-18,7-d,5-d*.5)
 }
 box('#ffea8f',x-4,y-19,2,11);oval('#d4802d',x,y+1,3,3);box('#874322',x-14,y-3,29,4);box('#ffe88a',x-13,y-3,27,2)
}
function localImage(k,f=0){
 const b=k==='baker',c=b?'#b04b36':'#38558a';
 return sprite(k+'49.'+f,90,94,()=>{
  if(b||k==='mail'){
   const s=b?-1:1;
   for(let d of [-1,1]){
    box(oak,d*5-3,-12,6,12);box('#271923',d*5-3,-3,8,3);
    box(c,d*10-3,-26,6,14);box('#ffb579',d*10-2,-15,5,6)
   }
   poly(char,-7,-28,7,-28,12,-5,-12,-5);
   poly(c,-7,-28,7,-28,11,-7,-11,-7);
   if(b){box('#ffe9b9',-6,-26,12,18);box('#d78c50',-5,-16,10,1)}
   else{ln(oakLight,-8,-28,7,-10,3);box(oak,0,-17,12,9);box('#d89148',0,-17,12,4);box('#ffdc91',5,-14,2,2)}
   oval(char,0,-34,11,11);oval(b?'#a84b30':'#5a3832',0,-34,10,10);box('#ffb574',-7+s,-39,15,12);box('#ffd492',-5+s,-38,12,8);
   if(!f)for(let d of [-1,1])box('#322029',d*4+s,-35,2,3);
   box('#aa4f42',s-1,-30,4,1);
   if(b){oval('#fff2cd',0,-42,10,5);oval('#ffe0b1',-7,-41,5,5);oval('#934525',-9,-33,3,6)}
   else{oval('#304675',0,-42,11,6);box('#de8d41',-11,-41,22,3);box('#253452',-13,-39,22,2);box('#ffe8a4',-3,-42,4,4)}
  }else if(k==='rail'){
   for(let j of [-10,-4])timber(-31,j,63,3);
   for(let j of [-27,0,27]){timber(j-2,-16,5,17);box('#e8ac63',j-2,-17,5,2)}
  }else if(k==='lamp'){
   timber(-2,-37,5,37);box(char,-5,-43,11,14);box('#ff963b',-4,-42,9,11);box('#ffed97',-2,-41,5,9);
   poly(oak,-8,-43,0,-50,8,-43);box('#ffb55e',-8,-44,16,2)
  }else if(k==='well'){
   oval('#48383a',0,-6,20,8);box('#8c7865',-20,-15,40,10);
   for(let i=-17;i<18;i+=8)box('#5b504e',i,-14,2,11);
   oval('#c4ac8b',0,-15,21,8);oval('#272933',0,-15,16,6);oval('#2b676d',0,-13,15,4);
   for(let d of [-16,16])timber(d,-40,3,28);timber(-20,-33,42,3);box('#ffc971',2,-30,1,16);
   tiles(-23,-38,46,12,0)
  }else if(k==='herbs')roses(0,0,25);
  else if(k==='letters'||k==='stall'){
   timber(-21,-14,42,14);
   for(let d of [-17,14])timber(d,-13,3,13);
   timber(-22,-17,44,4);
   if(k==='stall'){
    for(let j=0;j<8;j++){let x=j%4*10-15,y=-24+floor(j/4)*6;oval('#ab5025',x,y,6,4);oval('#ffb84b',x,y-1,5,3);box('#ffeb80',x-2,y-3,2,3)}
    for(let d of [-19,19])timber(d,-39,3,21);
    for(let j=0;j<8;j++){
     let x=-24+j*6;box(j%2?'#c25535':'#f2c067',x,-44,6,12);oval(j%2?'#ff8b53':'#ffe5a3',x+3,-32,3,3)
    }
   }else for(let j=-14;j<=12;j+=13){
    let h=6+R(9);box(oakLight,j-5,-17-h,11,h);box('#ffd38c',j-1,-17-h,2,h);box('#ffe7ab',j-5,-17-h,11,2)
   }
  }
 })
}
function drawTown(o,x,y,lights,menu){
 const k=o.k,i=o.i;
 if(k==='wall')return;
 if(k==='pale'||k==='gatepost')return paintStockade(o,x,y,lights,menu);
 if(k==='lamp'){
  drawSprite(localImage(k),x,y);lights.push([x,y-38,50,P?.answer===2?'#56dcef':P?.answer===1?'#ffb34c':'#ff972e',.45+.05*sin(tick*4+x)])
 }else if(k==='house'||k==='bell'){
  const h=k==='house',fade=!menu&&abs(P.x-o.x)<(h?77:44)&&P.y<o.y&&P.y>o.y-140;
  const a=fade?.22:1;
  drawSprite(h?homeImage(i):bellImage(),x,y,1,a);
  if(h){
   for(let d of [-1,1])lights.push([x+d*33,y-25,33,'#ff971f',a*(.4+.075*sin(tick*4+x*d))]);
   lights.push([x,y-62,19,'#ffae29',.38*a]);
   if(!fade){
    if(!i)for(let j=0;j<5;j++){let b=(tick*2+j*.2)%1;box('#fff89d',x-42+j*4+sin(b*8+j)*2,y-14-b*15,2,2)}
    for(let j=0;j<6;j++){let n=(tick*.36+j/6+i*.24)%1;oval('#d9cfc831',x+(i%2?41:-37)+n*19+sin(n*7+tick)*3,y-111-n*47,3+6*n,3+4*n)}
   }
  }else{
   v.save();v.globalAlpha=a;v.translate(x,y-56);v.rotate(sin(tick*2.6)*.07);bellMetal(0,24);v.restore();
   lights.push([x,y-44,47,'#ffb32c',.27*a]);
   if(P?.answer){
    const color=P.answer===1?'#ffdf7c':'#87f6ff';
    for(let j=-2;j<=2;j++){
     let px=x+j*12,py=y-72+2*sin(tick*2+j)+abs(j)*4;
     box(color,px-1,py-3,3,7);box(color,px-3,py-1,7,3);
     lights.push([px,py,12,color,.39])
    }
   }
   for(let j=0;j<3;j++){let q=P?.seals.includes(j);box(q?'#ffeda1':'#4d3943',x-11+j*10,y-25,3,3)}
  }
 }else if(k==='chook'){
  let u=x+8*sin(o.x+tick*.7),w=y-6+round(1.1*sin(tick*5+x)),f=cos(o.x+tick*.7)>0?1:-1,t=sin(tick*3+x)>.55?6:0;
  box('#ffaf22',u-2,w+3,1,3);box('#ffaf22',u+1,w+3,1,3);
  oval('#fff0c5',u,w,5,4);box('#a06536',u-f*5-2,w-4,4,5);box('#fff6db',u+f*4-2,w-6+t,5,6);
  box('#eb4432',u+f*4-2,w-8+t,5,2);box('#472028',u+f*5,w-5+t,1,2);box('#ffbd38',u+f*7-1,w-3+t,3,2)
 }else drawSprite(localImage(k,o.name&&sin(tick*2+o.x)>.99?1:0),x,y)
}
const townKinds=new Set(['pale','gatepost','rail','herbs','lamp','house','bell','well','chook','baker','mail','letters','stall']);
function pavedSquare(){
 return sprite('paving49',354,208,()=>{
  for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){
   let x=i*13+(j%2)*6,y=j*7,d=hypot(x/155,y/79);
   if(d>1+R(.15)||(d>.78&&R()<.32))continue;
   let u=y-92,c=choose(['#766552','#796b5b','#998368','#8a7863','#967e5e','#786452']);
   box('#483c37',x,u,13,7);box(c,x+1,u,12,6);box('#d2ab7659',x+1,u,11,1);
   box('#513a322f',x+2+R(6),u+2+R(3),4,1)
  }
  for(let r of [40,50,54])for(let j=0;j<98;j++){
   let t=j*TAU/98;box(r===50?'#d3ae6a':'#584536',-54+cos(t)*r,-90+sin(t)*r*.7,3,2)
  }
 })
}
function drawSquare(){
 v.save();v.globalAlpha=.82;drawSprite(pavedSquare(),sx(0),sy(0)+92);v.restore()
}

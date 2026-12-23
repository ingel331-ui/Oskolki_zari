'use strict';
// Tiled relief in world coordinates. The route and the ridgelines in the atlas
// use the same functions as the ground and hard collision.
const snowTiles=new Map();
function frostNoise(x,y){
 let v=Math.imul(x,1597334677)^Math.imul(y,381201581);
 v=Math.imul(v^(v>>>16),0x7feb352d);v=Math.imul(v^(v>>>15),0x846ca68b);
 return ((v^(v>>>16))>>>0)/4294967296
}
function crinkle(x,y,s){
 let a=floor(x/s),b=floor(y/s),k=x/s-a,h=y/s-b;
 return mix(mix(frostNoise(a,b),frostNoise(a+1,b),k),mix(frostNoise(a,b+1),frostNoise(a+1,b+1),k),h)
}
const iceStone=[
 [[26,44,62],[42,68,84],[73,102,124],[98,132,153],[141,173,192],[181,205,213]],
 [[24,42,70],[42,73,104],[69,117,148],[87,138,166],[132,179,201],[181,220,233]],
 [[31,28,56],[51,51,82],[77,79,112],[102,107,146],[143,151,182],[182,191,214]],
 [[16,28,50],[32,56,85],[58,92,121],[81,123,153],[118,154,189],[178,207,230]]
];
function snowTile(i,j){
 let id=i*500+j,a=snowTiles.get(id);
 if(a)return a;
 a=canvas(256,256);let c=a.getContext('2d'),im=c.createImageData(256,256),p=im.data;
 const r=rng(id*157+4872);
 for(let y=0;y<256;y++){
  const Y=(j*256+y)/YS,road=peakRoad(Y),w=peakWidth(Y);
  const b=peakRegion(Y),pal=iceStone[b];
  for(let x=0;x<256;x++){
   let X=i*256+x,k=4*(x+y*256),grain=r(),m=crinkle(X,Y,110)*.49+crinkle(X,Y,37)*.24+crinkle(X,Y,12)*.17+crinkle(X,Y,5)*.10;
   let d=abs(X-road)+14*(m-.51),edge=min(w-abs(X-peakBase),3150-abs(Y));
   let z=clamp(floor((m-.255)*10),0,5),colour=pal[z],light=grain*16-9;
   if(d<37&&d>28+2*sin(Y*.1))light-=25;
   if(d<32){
    const u=floor(Y/11),v=floor((X+u%2*12)/24),chip=frostNoise(u,v);
    colour=chip<.17?pal[2]:b===2?[83,78,97]:[77,88,106];light+=chip*21+(m-.5)*52;
    if((floor(Y)+4004)%11===0||(X+u%2*12)%24===0)light-=24;
    if((floor(Y)+4004)%11===1)light+=15;
    if(d>26)light+=13
   }
   if(edge<50)light-=max(0,50-edge)*.7;
   if(edge<0){colour=pal[0];light=m*17-16}
   p[k]=colour[0]+light;p[k+1]=colour[1]+light;p[k+2]=colour[2]+light;p[k+3]=255
  }
 }
 c.putImageData(im,0,0);const old=g;g=c;
 for(let n=0;n<730;n++){
  let x=r(256),y=r(256),l=r(4)+1;
  box('#13283a50',x,y,l,1);if(n%3)box('#d4ffff4d',x-1,y-1,l*.66,1)
 }
 for(let n=0;n<18;n++){
  let x=r(256),y=r(256);if(abs(i*256+x-peakRoad((j*256+y)/YS))<36)continue;
  if(n%2){
   for(let j=0;j<5;j++){let X=x+r(15)-6,Y=y+r(6)-1;ln('#15223777',x,y,X,Y);x=X;y=Y}
  }else for(let j=0;j<7;j++){
   let X=x+r(18)-9,Y=y+r(6),h=r(4)+2;
   ln('#212f45c5',X,Y,X+r(5)-2,Y-h);box(j%2?'#a6e3ef':'#779abb',X,Y-h,2)
  }
 }
 g=old;if(snowTiles.size>42)snowTiles.delete(snowTiles.keys().next().value);snowTiles.set(id,a);return a
}
function mountainSprite(b){
 return sprite('peakstone'+b,194,192,()=>{
  for(let j=0;j<6;j++){
   const x=R(102)-51,y=-R(20),w=19+R(24),h=31+R(55)+(j===2?60:0),top=x+R(19)-11;
   poly('#122641',x-w,y-8,top-4,y-h,top+4,y-h+1,x+w,y-9,x+5,y+4);
   poly('#344969',x-w+2,y-8,top,y-h,x+4,y-4);
   poly('#547294',x-w+4,y-10,top-2,y-h+5,x-5,y-h*.46,x-9,y-12);
   poly('#243955',x+4,y-6,top,y-h,x+w-2,y-11,x+18,y-7);
   poly('#617c99',top,y-h,x+w-4,y-12,x+13,y-h*.4);
   poly('#9bc5e6',top-3,y-h,x-w*.7,y-h*.38,x-w*.17,y-h*.55,x+3,y-h*.3,top+4,y-h*.73,x+w*.58,y-h*.43,top+2,y-h);
   poly('#e2faf8',top-4,y-h+1,x-w*.54,y-h*.51,x-w*.19,y-h*.77,top-2,y-h*.63,top+2,y-h*.92,x+w*.32,y-h*.68,top+2,y-h);
   for(let k=0;k<9;k++)box('#d2ecf16c',x+R(34)-18,y-R(22),2,1)
  }
  for(let i=0;i<19;i++){let x=R(126)-63,y=-R(7),w=R(6)+3;oval('#2d4764',x,y,w,3);oval('#a4c5d6',x-1,y-3,w-1,2)}
 })
}
function iceSkull(x,y,s,c){
 g.save();g.translate(round(x),round(y));g.scale(s,s);
 oval('#17152a',0,-6,9,8);oval('#abaaa8',0,-6,8,7);oval('#fff1ca',-2,-8,6,5);
 box('#574e59',-5,-4,11,7);box('#ede2c4',-4,-5,9,6);
 for(const d of [-1,1]){
  oval('#282239',4*d,-5,3,3);box(c,4*d-1,-6,3,2);box('#fcffff',4*d,-6);
  box('#51485c',d*2,0,1,3)
 }
 box('#1c2734',-1,-3,2,2);box('#ffefce',-4,-1,9,1);g.restore()
}
function cryptSprite(n){
 return sprite('crypt'+n,142,174,()=>{
  if(n===0){
   poly('#122536',-50,-3,-30,-65,4,-90,37,-60,50,-2);
   poly('#27505b',-47,-1,-29,-62,3,-89,20,-17,11,-1);
   poly('#1e3248',11,-1,3,-89,36,-57,47,-1);
   poly('#537385',-45,-5,-3,-80,-14,-11);poly('#cddce3',-42,-45,-36,-64,0,-94,40,-62,44,-49,3,-70,-28,-44,-25,-53);
   ln('#192139',1,-96,10,-1,4);poly('#0c1522',-15,0,-5,-54,13,-54,25,0);
   for(let i=0;i<3;i++){ln('#6a3940',-4,-39+i*8,13,-39+i*8,6);ln('#ffd774',-3,-39+i*8,12,-39+i*8,2)}
   ln('#16263e',-2,-87,-2,-125,4);poly('#963840',1,-123,32,-120,22,-111,36,-103,0,-105);box('#ffc172',5,-119,3,12);box('#ffc172',2,-115,9,3)
  }else{
   for(let d of [-1,1]){
    let x=d*37;box('#0e1829',x-14,-89,29,85);
    for(let j=0;j<6;j++){
     box('#34435f',x-12,-17-13*j,25,12);box('#7685a3',x-12,-17-13*j,6,11);box('#465b7c',x-6,-17-13*j,12,10);
     box('#92b5cc',x-12,-17-13*j,22,1)
    }
    poly('#17283c',x-17,-81,x,-133,x+18,-81);
    poly('#687994',x-14,-84,x,-131,x-2,-85);
    poly('#d3e7ef',x-11,-98,x,-133,x+6,-110,x,-115);
    box('#172136',x-16,-89,33,10);box('#94bad5',x-15,-89,30,4);
    box('#192637',x-16,-12,33,13);box('#87a5b9',x-15,-12,31,3);
    ln('#16232f',x,-78,0,-115,17);ln('#60788b',x,-80,0,-118,10);ln('#d0e1ec',x,-83,0,-121,3);
    ln('#c69e64',x,-51,x,-19,2);box('#f7ca83',x-4,-45,11,2)
   }
   if(n===2){ln('#ae844c',0,-93,0,-71,3);poly('#b5793b',-17,-37,-9,-69,9,-69,17,-37);box('#f9cd79',-18,-39,36,5);oval('#d29451',0,-31,4,5)}
   if(n===3||n===4)iceSkull(0,-89,n===4?2.4:1.5,'#68ffee');
   if(n===1){box('#121f34',-23,-41,46,42);box('#556783',-20,-40,40,38);box('#cedfea',-22,-42,44,5);iceSkull(0,-18,1.45,'#ffa460')}
  }
 })
}
function icePropSprite(b){
 if(b<3)return mountainSprite(b);
 return sprite('frostprop'+b,120,127,()=>{
  if(b===9){
   box('#171d2e',-4,-66,8,65);box('#6d5347',-2,-63,3,61);box('#253547',-8,-10,16,9);
   box('#baa77d',-8,-56,16,3);box('#aa835e',-8,-39,16,3);box('#0c1d2b',-7,-53,14,14);
   box('#69f5ef',-5,-52,10,11);box('#eaf6d5',-3,-51,6,9);
   poly('#17263e',-12,-56,0,-70,12,-56);ln('#d6edf2',-11,-57,0,-68,3);
  }else if(b>=10){
   const h=b===10?87:b===11?67:b===12?39:56;
   box('#202138',-4,-h,8,h);box('#584958',-1,-h,3,h);
   for(let i=0;i<6;i++){
    let y=-15-i*(h-15)/7,w=h*(.37-i*.04);
    for(let d of [-1,1]){
     poly('#12263c',0,y+6,d*w*.55,y,d*w,y+4,d*w*.64,y-6,d*4,y-16);
     poly('#275062',0,y,d*w*.5,y-6,d*w*.91,y+2,d*2,y-19);
     poly('#7ea7bc',d*2,y-20,d*w,y,d*w*.26,y-8,0,y-4);
     poly('#b9dbed',0,y-20,d*w*.73,y-5,d*w*.32,y-8,0,y-10)
    }
   }
  }else if(b===3||b===4){
   for(let i=0;i<=(b===4?2:0);i++){
    const x=(i-1)*16+14,d=R(11),h=18+R(18);
    box('#162334',x-9,-h-d,18,h);box('#65738c',x-7,-h-d,13,h-2);box('#939fac',x-7,-h-d,4,h-1);box('#c4dae1',x-9,-h-d-2,18,4);
    box('#28394d',x-1,-h-d+5,2,12);box('#293950',x-4,-h-d+9,8,2);box('#b3cadd',x-10,-d-4,20,4)
   }
  }else if(b===5){
   for(let d of [-1,1])for(let j=0;j<6;j++){
    const x=j*7-17;ln('#efe4b9',x,-6,x-4,d*8-6,3);ln('#aab5a8',x-4,d*8-6,x-7,d*11-6,2)
   }
   ln('#ccba99',-21,-6,24,-6,4);iceSkull(23,-7,1.22,'#495577')
  }else if(b===6){
   for(let j=0;j<6;j++){let x=R(32)-16,h=12+R(35);poly('#375381',x-7,0,x-5,-h*.8,x+2,-h,x+6,-2);poly('#71cde4',x-6,-1,x+1,-h,x,-5);ln('#e2ffff',x-4,-h*.55,x+1,-h)}
  }else{
   for(let j=0;j<6;j++){
    let d=j%2?1:-1,y=-22-j*9,u=R(23)+9;
    ln('#202a42',-3,y,d*u,y-16,4);ln('#313b53',d*u,y-16,d*(u+5),y-38,2);ln('#323348',d*u,y-16,d*(u+15),y-24,2);
    ln('#bad3dc',d*(u-10),y-14,d*(u+1),y-20,2)
   }
   poly('#18263d',-15,0,-4,-17,-1,-95,4,-72,5,-15,14,0);
   ln('#576280',-3,-4,0,-79,2);box('#abbacc',-11,-3,21,3)
  }
 })
}
function peakObject(o,x,y,lights){
 const landmark=o.k==='peak',open=landmark&&(!o.p||o.p===4&&P.frost.length===3||P.frost.includes(o.p-1));
 const c=open?'#66ffdf':o.p===4?'#ca80ff':'#fe886a';
 if(o.b===9)lights.push([x,y-47,47,'#42efd8',.61]);
 if(landmark){
  ellipse(x,y,74,38,'#10182ecc',c+'cf');ellipse(x,y,64,32,null,'#aecfe478');
  for(let j=0;j<12;j++)box(c,x+69*cos(j*PI/6),y+35*sin(j*PI/6),2,2);
  if(o.p){ellipse(x,y-41,26,54,'#061527df');spot(x,y-42,42,c,.42)}
  if(o.p===4&&open)for(let i=0;i<7;i++){let a=(tick*.35+i/7)%1;ellipse(x,y-40,21*a,46*a,null,'#73ffffb0')}
 }
 const im=landmark?cryptSprite(o.p):icePropSprite(o.b);
 const fade=(o.y>P.y&&o.y-P.y<170&&abs(o.x-P.x)<70)||o.k==='iceprop'&&mobs.some(e=>e.health>0&&(e.locked||e===hover||e===target)&&abs(o.x-e.x)<64&&o.y>e.y&&o.y-e.y<142);
 drawSprite(im,x,y,1,fade?.25:1);
 if(landmark){
  for(let d of [-1,1]){
   let xx=x+51*d;box('#251f37',xx-3,y-34,6,34);box('#c2a170',xx-7,y-31,14,4);
   if(o.p===0)flame(xx,y-33,xx);
   else for(let j=0;j<7;j++){let u=(tick*1.25+j/7)%1;oval(j%2?c:'#fcffda',xx+sin(j*2+tick*7)*3,y-32-17*u,4*(1-u),5*(1-u))}
   lights.push([xx,y-39,49,o.p?c:'#ff9a43',.74])
  }
  lights.push([x,y-30,77,c,.29])
 }
}
function drawMountains(){
 for(let j=floor(oy/256);j<=floor((oy+VH)/256);j++)for(let i=floor(ox/256);i<=floor((ox+VW)/256);i++)v.drawImage(snowTile(i,j),i*256-ox,j*256-oy);
 // Border crags face outwards, away from the playable trail.
 for(let d of [-1,1]){
  for(let j=floor(oy/66);j<(oy+VH+185)/66;j++){
   const Y=j*66/YS,x=sx(peakBase+d*(peakWidth(Y)+57));
   if(x>-110&&x<VW+110)drawSprite(mountainSprite(abs(j)%3),x,sy(Y),d)
  }
  const y=sy(d*3202);
  if(y>-70&&y<VH+190)for(let i=floor(ox/75);i<(ox+VW+110)/75;i++)drawSprite(mountainSprite(abs(i)%3),sx(i*75),y,d)
 }
}
const spectral=['#fb965d','#f5c764','#8af5ff','#ffd7aa','#bc97ff','#73f6b4','#ff7652','#ed8bff','#62ffd5','#73f9ff'];
function deadActor(t,f=0,act=0){
 if(t==='frostwyrm')return wyrmArt(f,act);
 const n=[...peakTypes,...peakLords].indexOf(t),c=spectral[n],boss=n>=6;
 const phantom=n===2||n===7,magic=phantom||n===8||n===4,brute=n===3||n===6;
 return sprite('undead'+t+f+act,132,129,()=>{
  const A='#11162c',B='#c3b7a4',C='#fff4d2',rim='#9aaec8',d=[0,-1,0,1][f],st=act?5:0;
  g.translate(0,magic?d*2:-abs(d));
  if(magic||boss||n===5){
   const shade=['#274769','#8e3651','#453c81','#842e3c','#582e83','#205d65','#952d34','#603279','#15536a'][n];
   for(let i=-2;i<=2;i++){
    let x=i*8;
    poly(A,i*5,-41,x-6,-14,x-8+d*4,-3-R(13),x+2,-10,x+6,-2,x+8,-23,i*5+7,-39);
    poly(shade,i*5,-40,x-4,-17,x-5+d*4,-9,x,-15,x+4,-8,x+6,-26,i*5+5,-38);
    ln(c+'94',x-4,-18,x-2+d*2,-10);
   }
  }else{
   for(let i of [-1,1]){
    let x=i*7+d*5*i;ln(A,i*5,-22,x-3,-4,6);ln(B,i*5,-21,x,-5,3);
    box(A,x-4,-9,11,10);box('#657187',x-3,-8,7,6);box(rim,x-3,-9,7,2)
   }
  }
  if(brute)g.scale(1.24,1.14);
  poly(A,-14,-39,1,-44,16,-39,10,-20,4,-15,-10,-19);
  oval(c,2,-32,6,7);
  for(let i=0;i<4;i++){
   let x=11-i,y=-37+i*5;
   ln(B,-x,y,2,y+3,2);ln(C,3,y+3,x,y,2);box('#635773',-x-1,y,2,2)
  }
  ln(C,0,-38,0,-21,2);box('#392741',-10,-21,22,5);box('#e29f57',-2,-21,6,5);
  for(let i of [-1,1]){
   let a=i*(16+st),y=-23-st;
   ln(A,i*11,-36,a-2,y,6);ln(B,i*11,-35,a,y,3);
   box(C,a-2,y-1,6,5);
   if(!phantom){
    let x=i*13;
    oval(A,x,-39,8,7);oval(n===6?'#ad5438':'#496384',x,-40,7,5);
    ln(boss?'#f7c589':rim,x-6,-41,x+3,-44,2);box(c,x+4,-40,2,3);
    if(brute||n===5)poly(B,x-4,-44,x+6*i,-54,x+3,-44)
   }
  }
  if(magic||n===5||n===1){
   poly(A,-14,-40,-12,-58,-5,-66,7,-64,16,-47,16,-37);
   poly(n===7?'#9058a0':'#3e476e',-13,-44,-9,-58,-4,-64,6,-62,13,-46,2,-57);
   ln(c,-10,-47,-2,-57,1)
  }
  iceSkull(2,-43,1.04,c);
  if(n===0||n===6||n===3){
   poly(A,-11,-51,-7,-60,3,-64,12,-59,14,-50);
   poly('#556587',-9,-52,-6,-60,3,-62,10,-58,12,-51);
   box('#a8b5c2',-11,-53,24,3);box('#455776',-3,-60,6,10);
   box(c,0,-60,2,10)
  }
  if(phantom)for(let k=0;k<5;k++)ln(c+'a3',-7,-50+k*3,-22-R(10),-35+k*4+d*5);
  if(boss){
   for(let i=-2;i<=2;i++){
    let x=i*5;poly('#ca925a',x-4,-57,x+i*2,-72+(abs(i)%2)*6,x+4,-57);box('#fff4ad',x+i*2,-72+(abs(i)%2)*6,2,3)
   }
   box('#fac373',-10,-58,24,3);box(c,-1,-60,5,5);
   if(n===6){for(let d of [-1,1])for(let h=0;h<3;h++){
   let x=d*(13+h*3),y=-48+h*5;
   poly('#9b4631',x,y,x+d*(10+3*h),y-17,x+d*8,y+8,x,y+6);
   ln('#ffcf89',x+d*3,y,x+d*(10+3*h),y-17,2)
   }}
   if(n===7||n===8){
    for(let i of [-1,1])for(let j=0;j<4;j++)poly(c+'a6',i*(12+j*3),-37+j*5,i*(41-j*2),-64+d*4+j*10,i*(25-j),-34+j*6)
   }
  }
  const x=18+st;
  if(n===1){
   ln('#cfab75',x,-49,x+11,-29,2);ln('#cfab75',x+11,-29,x,-6,2);ln(C,x,-49,x-3,-27);ln(C,x,-6,x-3,-28);
   ln(c,x-5,-28,x+21,-28,2);poly(c,x+20,-31,x+29,-28,x+20,-25)
  }else if(magic||n===5){
   ln('#251e3c',x,-9,x+4,-62,4);ln('#c59964',x+1,-10,x+5,-62,2);
   if(n===5){poly(B,x-26,-48,x-11,-60,x+6,-64,x+10,-56,x-8,-56);ln('#e8fcff',x-24,-49,x+5,-62)}
   else{
    oval(A,x+6,-60,8,9);oval(c,x+6,-60,6,7);oval('#ffffff',x+5,-62,2,3);
    ln('#ffd595',x-2,-68,x+4,-48,2);ln('#ffcb85',x+13,-68,x+7,-48,2)
   }
  }else{
   let end=x+(act?26:8),Y=act?-31:-60;
   ln(A,x,-18,end,Y,7);ln('#97b3ce',x+1,-18,end+2,Y,4);ln(C,x,-17,end,Y,2);
   ln('#fcbd6d',x-5,-23,x+10,-20,3);
   if(n===0||n===6){
    poly(A,-25,-34,-12,-39,-2,-32,-5,-13,-14,-6,-23,-13);
    poly('#5c4363',-22,-32,-13,-36,-5,-31,-8,-15,-14,-9,-21,-15);
    ln('#efbb69',-14,-32,-14,-14,2);ln(c,-19,-25,-8,-25,2)
   }
  }
 })
}
function wyrmArt(f=0,act=0){
 const phase=[0,1,0,-1][f],flare=!!act;
 return sprite('morvein'+f+act,414,239,()=>{
  const dark='#0c132c',bone='#dacdac',edge='#fff6cd',violet='#5e5678',glint='#69fffa';
  function boneLine(x,y,u,w,s=5){
   ln(dark,x-s*.5,y-s*.5,u-s*.5,w-s*.5,s+3);ln('#938598',x-s*.5+1,y-s*.5+1,u-s*.5+1,w-s*.5+1,s+1);
   ln(bone,x-s*.5+1,y-s*.5,u-s*.5+1,w-s*.5,s-1);ln(edge,x-1,y-s*.5,u,w-s*.5,max(1,s*.26))
  }
  // Ragged membrane between articulated wing fingers
  for(const d of [-1,1]){
   g.save();g.scale(d,1);let tip=phase*17;
   let root=[18,-79],elbow=[62,-137+tip*.4],claw=[113,-173+tip];
   const fingers=[[186,-104+tip*1.5],[153,-78+tip*1.45],[123,-54+tip],[86,-43+.8*tip],[46,-58]];
   for(let j=0;j<4;j++){
    let q=fingers[j],t=fingers[j+1],m=(q[0]+t[0])/2,n=(q[1]+t[1])/2-24;
    poly(dark,...claw,...q,m+6,n,m+1,n+13,m-4,n+4,...t,54,-105);
    poly(j%2?'#145877':'#214873',...claw,q[0]-5,q[1]-11,m+5,n-6,m-3,n+1,t[0]+2,t[1]-10,55,-109);
    poly('#32a3bc9a',...claw,q[0]-7,q[1]-22,m+4,n-10,t[0]+5,t[1]-27);
    ln('#8dfcef',m+6,n,m-3,n-3,2);
    for(let k=1;k<9;k++){
     let z=.16+R(.56);
     box('#91f8ff',mix(claw[0],m,z)+R(6)-4,mix(claw[1],n,z),2,1)
    }
   }
   poly('#263657',...root,...elbow,...claw,...fingers[4]);
   for(let q of fingers)boneLine(...claw,...q,4);
   boneLine(...root,...elbow,12);boneLine(...elbow,...claw,8);
   poly(edge,104,-172+tip,126,-194+tip,118,-168+tip,119,-161+tip);
   poly(violet,64,-135+tip*.4,65,-162+tip*.4,51,-128+tip*.4);
   oval('#98829a',64,-137+tip*.4,7,8);oval(edge,63,-138+tip*.4,5,4);g.restore()
  }
  for(let i=18;i>=0;i--){
   let x=-i*6.5,y=-41+sin(i*.32)*20+phase*i*.34;
   oval(dark,x,y,15-.49*i,12-.38*i);oval('#807a91',x,y-2,13-.49*i,8-.28*i);
   poly(bone,x+4,y,x-9,y-25+i*.58,x-6,y-8,x-9,y-6);box(glint,x,y-7,2,5)
  }
  for(let d of [-1,1]){
   g.save();g.scale(d,1);
   boneLine(23,-67,60,-38,14);boneLine(59,-39,48,-9,10);
   for(let i=-1;i<=1;i++){
    let x=49+9*i;poly(dark,x-8,-13,x+4,-17,x+11,0,x-4,-3);
    poly(edge,x-5,-13,x+2,-14,x+8,0,x,-5)
   }
   g.restore()
  }
  oval(dark,0,-65,45,48);oval('#17435a',0,-64,34,40);oval('#217b8a',0,-60,24,29);
  for(let d of [-1,1]){
   g.save();g.scale(d,1);
   for(let j=0;j<6;j++){
    let h=-99+j*10,x=43-j*3;
    boneLine(0,h,x,h+6,6);boneLine(x,h+5,x-3,h+17,5);
    poly(bone,x,h+13,x-16,h+29,x-4,h+14)
   }
   g.restore()
  }
  poly('#b3ffff',0,-78,10,-60,0,-37,-10,-60);poly('#2accde',0,-78,10,-60,0,-37);box('#fff',-2,-67,3,11);
  // Skull, lower jaw and two pairs of horns
  g.save();g.translate(5,-96+(flare?-8:phase*2));
  for(let d of [-1,1]){
   g.save();g.scale(d,1);
   poly(dark,12,-9,39,-21,62,-68,58,-31,42,-5,20,2);
   poly('#968394',13,-9,40,-19,62,-65,53,-22,40,-6,20,1);
   poly(edge,16,-9,43,-19,62,-65,45,-14,21,-3);
   poly(bone,5,-22,24,-50,20,-19,15,-10);
   for(let k=0;k<3;k++)poly(k%2?bone:violet,19,k*9,48-k*3,-11+k*14,19,11+k*7);
   g.restore()
  }
  let chin=flare?49:36;
  poly(dark,-20,12,-18,chin-4,-1,chin+7,17,chin,24,7);
  poly('#31586b',-15,12,-11,chin-4,9,chin,17,11);
  poly(glint,-12,18,0,chin+1,13,18);
  poly('#a9a1a0',-20,chin-8,1,chin,19,chin-9,16,chin+1,0,chin+7,-16,chin);
  for(let i=-2;i<=2;i++)poly(edge,i*6-2,22,i*6+2,flare?35:30,i*6+4,20);
  poly(dark,-31,-12,0,-32,31,-14,28,8,17,22,15,29,-13,29,-20,20,-30,7);
  poly('#aa9cac',-28,-12,1,-28,28,-13,25,6,14,19,14,25,-12,26,-14,18,-27,6);
  poly(bone,-27,-11,1,-28,20,-16,4,-7,0,17,-12,24,-20,3);
  poly(edge,-23,-13,1,-27,-3,-19,7,-12,-8,-15);
  for(let d of [-1,1]){
   g.save();g.scale(d,1);
   poly(dark,4,5,29,-10,22,8,10,13);
   poly('#25cee0',6,5,25,-6,19,6,12,9);ln('#dfffff',9,5,21,-1,3);
   ln(edge,3,1,28,-15,3);poly('#211b35',d,19,6,12,9,19);
   poly(edge,16,15,19,28,14,40,11,19);
   g.restore()
  }
  poly('#fff3d7',0,-33,-4,-19,0,2,6,-18);poly(glint,0,-26,3,-18,0,-8,-2,-17);g.restore()
 })
}
function paintDead(o,x,y,lights){
 const dragon=o.t==='frostwyrm',col=spectral[o.boss?o.id+6:peakTypes.indexOf(o.t)];
 const f=dragon?floor(tick*4)%4:o.walk?floor(o.walk)%4:floor(tick*3)%4;
 let frame=deadActor(o.t,f,dragon?+(o.roar>0):+(o.wind>0||o.swing>0));
 const fade=abs(P.x-o.x)<(dragon?146:o.boss?45:23)&&P.y<o.y&&P.y>o.y-(dragon?201:o.boss?105:63);
 const scale=dragon?1:o.boss?1.48:o.elite?1.14:.94;
 if(dragon||o.elite||o.boss||o===target||o===hover)ellipse(x,y,dragon?61:o.boss?33:19,dragon?24:o.boss?15:8,'#10162361',o===target?'#ffaf6d':col,1.5);
 drawSprite(frame,x,y,dragon?1:o.face,fade?.52:1,scale,o.hurt>.08);
 if(o.elite){poly('#ffbf4a',x-8,y-82,x-3,y-79,x,y-86,x+3,y-79,x+8,y-82,x+6,y-74,x-6,y-74)}
 if(o.slow>0)ellipse(x,y,18,7,null,'#7effff');
 if(dragon){
  for(let d of [-1,1])lights.push([x+d*110,y-131,96,'#44eafa',.23]);
  lights.push([x,y-62,53,'#3bffff',o.roar>0?.74:.42]);
  for(let j=0;j<12;j++){const u=(tick*.82+j*.113)%1;box('#8effff',x+8+sin(tick*3+j)*u*27,y-64+u*47,2,3)}
 }else lights.push([x,y-(o.boss?68:45),o.boss?52:26,col,.27])
}
let iceBackdrop=null;
function drawFrostArena(){
 const X=sx(throne.x),Y=sy(throne.y);
 v.fillStyle='#0d1934';v.fillRect(0,0,VW,VH);
 if(!iceBackdrop){
  const saveG=g,saveV=v;
  const c=iceBackdrop=canvas(1620,960),r=rng(9043);
  g=v=c.getContext('2d');g.translate(810,480);
  let sky=g.createLinearGradient(0,-417,0,300);
  sky.addColorStop(0,'#080f2d');sky.addColorStop(.3,'#234767');sky.addColorStop(.5,'#537b96');sky.addColorStop(1,'#10172b');
  box(sky,-810,-480,1620,960);
  for(let i=0;i<1450;i++)box('#c1f1f8ac',r(1620)-810,-480+r(397),1+r(2));
  spot(-283,-249,137,'#73f9ff',.57);oval('#c7fdfb',-283,-249,48,48);oval('#60bac8',-273,-255,41,42);oval('#376686',-268,-256,38,39);
  for(let n=0;n<4;n++){
   for(let x=-860;x<865;x+=73){
    let y=-245+n*75-r(104),w=90+r(92),t=x+r(52)-26;
    poly(['#4a6885','#384969','#232f51','#101d34'][n],x-w,y+200,t,y,x+w,y+200);
    poly(['#86a6bd','#627598','#34496e','#182940'][n],x-w,y+200,t,y,x-w*.4,y+162,x-36,y+134,x,y+200);
    poly(['#aac9d5','#8896b0','#73849c','#3d4f71'][n],t,y,mix(t,x-w,.4),y+80,t-9,y+29,t+7,y+47,t+4,y+23,mix(t,x+w,.24),y+48);
   }
  }
  box('#091726',-810,96,1620,400);
  for(let i=0;i<100;i++){
   let x=r(1620)-810,y=r(629)-84;
   drawSprite(mountainSprite(i%3),x,y,1,.58,1.55)
  }
  for(let j=0;j<36;j++){
   let a=j*TAU/36,x=374*cos(a),y=216*sin(a);
   if(y<0){
    let h=40+r(120);poly('#101e32',x-21,y,x-17,y-h,x,y-h-47,x+15,y-h,x+27,y+13);
    poly('#364768',x-15,y-8,x-14,y-h,x,y-h-47,x-3,y-h,x-4,y);
    box('#a8d4ed',x-17,y-h,33,3);box('#38e3e9',x-6,y-h+12,4,17)
   }
  }
  for(let i=0;i<50;i++){
   let a=i*TAU/50,px=355*cos(a),py=205*sin(a);
   if(py>0){let h=105+r(137);poly('#111e35',px-24,py-6,px+18,py-4,px*.89,py+h);poly('#294166',px-17,py,px,py,px*.9,py+h-45)}
  }
  ellipse(0,0,364,213,'#111a32','#43607e',3);
  g.save();g.scale(1,YS*ringRY/ringRX);
  for(let j=0;j<9;j++){
   let count=6*(j+1),step=TAU/count;
   for(let i=0;i<count;i++){
    let a=(i+(j%2)*.5)*step;
    g.beginPath();g.arc(0,0,(j+1)*39-1,a,a+step-.002);g.arc(0,0,j*39,a+step-.002,a,true);g.closePath();
    g.fillStyle=['#344359','#424f69','#3c4962','#34465f','#394b61'][floor(r(5))];g.fill();
    g.strokeStyle='#1b2845';g.lineWidth=1.6;g.stroke()
   }
  }
  for(let i=0;i<20;i++){
   let x=r(520)-260,y=r(340)-170;
   for(let j=0;j<13;j++){
    let a=x+r(24)-12,b=y+r(30)-13;
    ln('#192b46',x,y,a,b,3);ln('#549aaa',x,y,a,b);x=a;y=b
   }
  }
  for(let radius of [88,97,219,223,293,333,342,348])ellipse(0,0,radius,radius,null,radius===342?'#7effee':'#7ba5b6',radius===342?3:1.4);
  for(let i=0;i<32;i++){
   g.save();g.rotate(i*TAU/32);ln('#68dbd9',0,300,0,325,2);
   ln('#66e7f6',0,305,7,313,2);ln('#6de4f7',0,305,-7,313,2);ln('#6adbff',0,322,i%2?8:-8,314,2);
   if(i%4===0)poly('#83bfca98',0,279,8,218,0,116,-8,218);
   g.restore()
  }
  g.restore();
  iceSkull(0,24,4.4,'#37d9e2');
  for(let d of [-1,1])for(let j=0;j<3;j++){
   const x=d*(374-j*39),y=j===0?0:j===1?-129:164;
   drawSprite(icePropSprite(6),x,y,d,1,1.8);spot(x,y-37,76,'#38eef9',.55)
  }
  g=saveG;v=saveV
 }
 v.drawImage(iceBackdrop,X-810,Y-480);
 for(let j=0;j<12;j++){let a=j*PI/6+tick*.04;spot(X+343*cos(a),Y+194*sin(a),33,'#65fcff',.23)}
}

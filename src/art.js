'use strict';
// All sprites are painted in local coordinates, with their origin at ground contact.
const PI=Math.PI, TAU=2*PI, {sin,cos,floor,round,min,max,abs,sqrt,hypot,atan2}=Math;
const clamp=(v,a,b)=>max(a,min(v,b)), mix=(a,b,k)=>a+(b-a)*k;
function rng(seed){let s=seed|0;return (n=1)=>((s=Math.imul(1664525,s)+1013904223|0)>>>0)/4294967296*n}
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
const AT=new Map(), ink='#101722', gold='#e6a957', bone='#ffe7ac';
let g, R;
function sprite(name,w,h,fn){
 if(!AT.has(name)){
 let a=canvas(w,h),save=g,rr=R; g=a.getContext('2d');g.translate(w>>1,h-10);R=rng([...name].reduce((t,ch)=>Math.imul(t,31)+ch.charCodeAt(0),42));
 fn();AT.set(name,a);g=save;R=rr}
 return AT.get(name)
}
function box(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function oval(c,x,y,rx,ry){
 for(let i=-floor(ry);i<=floor(ry);i++){let w=round(rx*sqrt(1-i*i/(ry+.22)**2));box(c,x-w,y+i,2*w+1)}
}
function ln(c,x,y,X,Y,s=1){
 let n=max(1,abs(X-x),abs(Y-y));for(let i=0;i<=n;i++)box(c,mix(x,X,i/n),mix(y,Y,i/n),s,s)
}
function poly(c,...p){
 let l=999,h=-999;for(let j=1;j<p.length;j+=2){l=min(l,p[j]);h=max(h,p[j])}
 for(let y=round(l);y<=h;y++){
 let xs=[];for(let j=0;j<p.length;j+=2){let k=(j+2)%p.length;if((p[j+1]>y)===(p[k+1]>y))continue;xs.push(mix(p[j],p[k],(y-p[j+1])/(p[k+1]-p[j+1])))}
 xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2)box(c,xs[j],y,round(xs[j+1])-round(xs[j])+1)
 }
}
function choose(a){return a[floor(R(a.length))]}
const foliage=[
 ['#0d2027','#123237','#164440','#215949','#357758','#669662','#a7ba69'],
 ['#311c2c','#502530','#802f30','#af462c','#d8672d','#f59337','#ffca56'],
 ['#0e192e','#162c4a','#1e405e','#295775','#34788a','#52a3a0','#9ecfbb'],
 ['#1d182c','#302443','#443057','#603e70','#855487','#b177a3','#e6a0b7'],
 ['#12171e','#232332','#363848','#4a4b56','#685354','#916a51','#d98145']];
function leaves(x,y,w,h,p,v){
 oval(p[v],x,y,w,h);oval(p[v+1],x-w*.08,y-h*.28,w*.94,h*.73);
 for(let i=0;i<w*h*.87;i++){
 let a=R(TAU),r=sqrt(R()),dx=cos(a)*r,dy=sin(a)*r,px=x+dx*w,py=y+dy*h;
 let k=clamp(v+floor(1.45-dy*1.2-dx*.6+R(1.38)-.7),0,6);
 box(p[k],px,py,1+R(3),1+R(1.4));if(R()<.2)box(p[min(6,k+1)],px,py-2,2)
 }
}
function tree(b,id){
 return sprite('tree'+b+'.'+id,144,176,()=>{
 let p=foliage[b],h=79+R(31),f=id%3===0||(b===2||b===12)&&id%2===0;
 const bark=['#181722','#30232b','#493035','#684133','#89583d','#af7847'];
 for(let i=0;i<12;i++){let x=R(34)-17;ln(bark[0],x,-R(4),-2,-20,4);ln(bark[2+i%3],x,-R(5),-3,-19,2)}
 poly(bark[1],-12,1,-6,-h*.6,-10,-h,3,-h,6,-37,11,0);
 for(let i=0;i<38;i++){let x=R(15)-8;ln(bark[x<0?2+floor(R(3)):1+floor(R(2))],x*1.35,-R(7),x*.6-2,-h+R(60),1+R(2))}
 if(!f)for(let i=0;i<14;i++){let d=i%2?1:-1,x=d*(16+R(27)),y=-h*.5-R(33);ln(bark[1],-3,y+24,x,y,5);ln(bark[3],-3,y+24,x,y,2);ln(bark[1],x,y,x+d*6,y-21,3)}
 if(f){
 for(let j=0;j<7;j++){let y=-h*.45-j*12,w=41-j*5;
 poly(p[0],-w,y+1,0,y-38,w,y+2,0,y+9);
 for(let i=0;i<170;i++){let d=R(2)-1,q=1-abs(d),x=d*w,t=y+R(11)-q*R(22);let v=clamp(floor(1+R(1.9)+(y-t)/11-d+j*.17),0,6);ln(p[v],x,t,x+d*5,t+R(9),1+R(2))}
 }return}
 for(let j=0;j<4;j++)for(let i=0;i<6-j;i++){
 let x=(i-(5-j)/2)*(16+R(2))+R(6)-3,y=-h+32-j*16+R(12)-abs(x)*.14;
 leaves(x,y,16+R(7),11+R(7),p,clamp(j-1+floor(R(1.9)),0,3))}
 for(let i=0;i<14;i++){let x=R(80)-40;leaves(x,-h+R(27)-26,5+R(8),5+R(4),p,2+floor(R(2)))}
 })
}
const stone=['#171d2b','#26303b','#3c4851','#55616a','#79847f','#a4a892'];
function rock(x,y,s,p=stone){
 let w=s,h=s*(.48+R(.67)),j=R(.4);
 poly(p[0],x-w,y,x-w+2,y-h*.63,x-w*.37,y-h,x+w*.45,y-h*.87,x+w,y-3,x+w*.77,y+2,x-w*.6,y+3);
 poly(p[2],x-w+2,y-1,x-w+3,y-h*.6,x-w*.3,y-h,x+w*.45,y-h*.87,x+w*.6,y-3,x-w*.4,y+1);
 poly(p[3],x-w+2,y-1,x-w+2,y-h*.65,x-w*.4,y-h,x+w*.39,y-h*.78,x-w*.33,y-h*.55,x-w*.4,y-3);
 poly(p[4],x-w+2,y-h*.63,x-w*.4,y-h,x+w*.38,y-h*.86,x-w*.37,y-h*.57);
 for(let i=0;i<s*.7;i++)box(p[1+floor(R(4))],x-w*.74+R(w*1.36),y-R(h*.5)-1,1+R(2))
}
function crystal(x,y,h,c=0){
 let p=[['#153f5c','#088c96','#2aeece','#c3fff2'],['#402451','#a03c84','#fc76b1','#ffdbc0'],['#492538','#d4582c','#ffa736','#fff590'],['#29296c','#5545aa','#ad86ff','#ffddff']][c],w=h*.27;
 poly(p[0],x,y,x-w,y-h*.4,x,y-h,x+w,y-h*.4);
 poly(p[1],x,y,x-w,y-h*.4,x,y-h);poly(p[2],x-w,y-h*.4,x,y-h,x+w,y-h*.4,x,y-h*.57);
 ln(p[3],x-w+1,y-h*.4,x,y-h);ln(p[3],x,y-h,x,y-h*.61);box(p[3],x-2,y-h*.71,4,2)
}
function slab(x,y,w,h){
 box(stone[0],x,y,w,h);box(stone[2],x+1,y+1,w-2,h-2);box(stone[3],x+1,y+1,w*.68,h-3);box(stone[4],x+1,y+1,w-3,2);box(stone[5],x+2,y+1,w*.44,1);
 for(let i=0;i<w*h/32;i++)box(choose([stone[1],stone[2],stone[4]]),x+2+R(w-5),y+2+R(h-5),2,1)
}
function pillar(x,y,n=4){
 slab(x-13,y-9,26,10);slab(x-10,y-15,20,8);
 for(let j=0;j<n;j++){slab(x-8,y-26-j*11,16,12);box(stone[1],x-5,y-23-j*11,2,8);box(stone[4],x+1,y-24-j*11,2,10)}
 slab(x-11,y-18-n*11,22,7)
}
function prop(k,b=0,i=0){
 if(k==='tree')return tree(b,i);
 return sprite(k+'_'+b+'_'+i, k==='arch'||k==='tent'?180:98,k==='arch'?156:114,()=>{
 let p=foliage[b]||foliage[0];
 if(k==='bush'){
 for(let j=0;j<6;j++)leaves(R(24)-12,-6-R(7),6+R(5),4+R(3),p,j%3);
 for(let j=0;j<8;j++)box(b===0?'#f68e66':bone,R(26)-13,-10-R(9),2,2)
 }else if(k==='rock'){
 rock(0,0,14+R(10));rock(-14,1,7);if(i%2)rock(10,1,9);
 if(b===2||b===3){crystal(-6,-9,35,b===2?0:3);crystal(5,-7,20,b===2?0:3)}
 else for(let j=0;j<32;j++)box(p[2+floor(R(3))],-19+R(18),-4+R(7),3,2)
 }else if(k==='pillar'){pillar(0,0,i+1);rock(9,0,7);leaves(-10,-4,9,5,p,1)}
 else if(k==='arch'){
 for(let d of [-1,1]){
 pillar(41*d,0,5);
 for(let j=0;j<5;j++){let x=(40-j*j*1.7)*d,y=-82-8*j;slab(x-9,y,18,14)}
 slab(41*d-13,-77,26,7);slab(41*d-12,-14,24,6);
 box('#1b3033',41*d-4,-60,8,40);
 for(let t=0;t<4;t++){let x=41*d,y=-55+t*9;ln('#7bd2ad',x-2,y,x+2,y+3);ln('#3b867f',x+2,y+3,x-1,y+6)}
 rock(42*d+11,1,9);leaves(44*d,-7,15,8,p,1);
 for(let t=0;t<10;t++){let x=d*(25+R(25)),y=-101+R(15),h=15+R(42);ln(p[2],x,y,x,y+h);for(let z=0;z<h;z+=3)box(p[2+floor(R(3))],x+R(4)-2,y+z,3,2)}
 }
 slab(-16,-115,32,17);slab(-10,-123,20,30);slab(-13,-126,26,7);
 crystal(0,-94,27,i===1?1:0);
 for(let j=0;j<12;j++){let x=choose([-1,1])*(18+R(31));leaves(x,-117+abs(x)*.47,8,4,p,1)}
 }else if(k==='tent'){
 for(let d of [-1,1]){ln('#301e20',d*49,0,-2,-78,4);ln('#b77a48',d*49,0,-2,-78)}
 poly('#271e29',-60,-4,-14,-73,29,-79,63,-13,28,-3);
 poly('#7a2831',-21,-70,27,-78,64,-15,25,-4);
 poly('#b34632',-21,-70,30,-77,46,-40,5,-33);
 poly('#91342e',-62,-3,-19,-72,27,-4,-7,-3,-19,-39,-30,-4);
 poly('#d36136',-62,-4,-19,-71,-30,-11);poly('#d7562d',-19,-69,-9,-18,23,-5);
 for(let n=0;n<6;n++){let x=-16+n*8;ln('#732837',x,-68-n,x+42,-6-n*2,2)}
 for(let d of [-1,1]){ln('#ffba58',-19,-70,-19+d*43,-5,2);ln('#ffba58',-19,-42,-19+d*14,-4,2)}
 ln(gold,-18,-70,28,-77,2);ln('#74412a',-19,-61,-19,-92,3);poly('#e39437',-19,-91,-42,-86,-19,-81);
 for(let j=0;j<3;j++){let x=25+j*10;box('#37262a',x,-18,15,19);box('#825034',x+1,-17,12,16);box('#cc8851',x+1,-17,12,2);ln('#59332a',x+1,-15,x+11,-2,2)}
 }else if(k==='chest'||k==='open'){
 box(ink,-13,-15,26,17);box('#773c24',-12,-15,24,15);box('#ba6a31',-12,-14,24,4);
 for(let x of [-10,6]){box('#dda047',x,-15,4,15);box(bone,x,-15,2,6)}
 box('#47242a',-12,-9,24,2);box(gold,-3,-11,6,6);box(ink,-1,-9,2,3);
 if(k==='open'){box('#26171e',-12,-17,24,9);box('#8f4a24',-12,-19,24,2);box('#c58439',-12,-9,24,2)}
 }else if(k==='fire'){
 for(let j=0;j<10;j++)rock(cos(j*.628)*15,sin(j*.628)*6-1,4);
 for(let j=0;j<7;j++)ln(choose(['#4c2924','#b54b21','#f48c2f']),-11,-2-R(5),9,-4-R(5),2)
 }else if(k==='altar'){
 slab(-21,-7,42,8);slab(-16,-13,32,7);slab(-11,-29,22,17);slab(-15,-33,30,6);
 for(let d of [-1,1]){slab(d*12-3,-45,6,16);box(i?'#78ffe0':'#ed936a',d*12-1,-44,2,9)}
 crystal(0,-14,13,i?0:1)
 }else if(k==='torch'){
 box('#221923',-3,-30,6,31);box('#926043',-2,-31,2,28);box('#d28c46',-5,-26,10,3);
 poly('#281d21',-4,-28,-8,-38,8,-38,4,-28);box(gold,-7,-37,14,2)
 }else if(k==='sign'){
 box('#40222a',-2,-36,5,37);box('#966341',-2,-35,2,34);
 for(let d of [1,-1]){let y=-25-d*6;poly('#563129',-d*11,y,d*12,y,d*17,y+5,d*12,y+9,-d*11,y+9);box('#af7342',-10,y+1,22,5);box('#e6ac5f',-10,y,21,1)}
 }else if(k==='flower'){for(let n=0;n<6;n++){let x=R(12)-6;box('#61995a',x,-9,1,9);box('#f9ce54',x-1,-9-R(6),3,3)}}
 })
}
// Character frames. Each stance has a different weapon pose and cloth silhouette.
function wornActor(frame=0,act=0,back=false,view=4){
 return actor(kit().art,frame,act,back,view,P.attire)
}
function actor(t,frame=0,act=0,back=false,view=back?0:4,wear=null){
 if(isWolf(t)&&t!=='hound')return wolfSprite(t,frame,act);
 if(t==='mireking'||t==='boneking'||t==='siren'||t==='forge')return frontierBoss(t,frame,act);
 const gearColor=k=>wear&&wear[k]>=0?suits[family(wear[k])][2]:null;
 const look=wear&&wear.some(i=>i>=0)?'@'+wear.join('.'):'';
 const cacheKey='actor'+t+'.'+frame+'/'+act+back+'.'+view+look;
 if(look&&!AT.has(cacheKey)&&AT.size>640){
  for(const key of AT.keys())if(key.includes('@')&&!key.endsWith(look))AT.delete(key)
 }
 return sprite(cacheKey,108,100,()=>{
 let j=[0,1,0,-1,0][frame],s=abs(j),z=-s;
 if(t==='spider'){webSprite(j,act);return}
 if(t==='hound'){
 let p=['#261d2b','#4a3544','#80505a','#cc7658','#ffc26c'];let y=-17+z;
 for(let d of [-1,1]){ln(p[0],d*11,y,d*11+j*d*6,-3,4);ln(p[2],d*11,y,d*11+j*d*6,-4,2)}
 poly(p[1],-12,y+4,-26,y-9,-22,y+2,-12,y+10);oval(p[0],0,y,17,10);oval(p[2],2,y-2,16,8);
 for(let q=0;q<7;q++){let x=-10+4*q;poly(p[3],x,y-5,x-5,y-12-R(5),x+5,y-6)}
 poly(p[0],8,y-1,7,y-16,14,y-10,19,y-15,20,y-5,27,y,25,y+6,10,y+8);box(p[1],11,y-8,9,11);box('#ffa339',16,y-5,5,2);box('#ffeb88',18,y-5,2);box('#d28d6e',19,y+1,7,2);box(bone,22,y+4,2,3);return
 }
 if(t==='wisp'){
 let y=-22+2*j;for(let a=0;a<6;a++){let x=R(18)-10;ln('#514280',x,y,x-5,y+R(18),3)}
 oval('#221e40',0,y,13,13);oval('#674799',0,y,11,11);oval('#b774d1',0,y,8,8);oval('#f6bdeb',1,y,6,6);oval('#2d2145',1,y,3,5);box('#fff7de',3,y-4,3,2);
 for(let d of [-1,1]){poly('#533164',d*8,y,d*20,y-9,d*11,y+9);ln('#cf9bdd',d*10,y-3,d*19,y-9,2)}return
 }
 if(t==='colossus'||t==='lord'||t==='warden'||t==='queen'){
 let c=t==='colossus'?0:t==='lord'?1:t==='warden'?2:3;
 let p=[['#183c4a','#277787','#7cf7df'],['#41182e','#992646','#ff5783'],['#52292c','#ba5128','#ffb634'],['#32224b','#8155ac','#ce9aff']][c];
 for(let d of [-1,1]){
 if(t==='queen'){
 poly('#1a112e',d*12,-40,d*44,-83,d*38,-42,d*46,-22,d*20,-28);
 poly('#5c3768',d*15,-40,d*42,-78,d*34,-43,d*44,-25);
 for(let n=0;n<4;n++)ln('#ae72bf',d*20,-38,d*(41-1.2*n),-73+n*14,2);
 poly('#442448',0,-24,d*24,-1,0,-6)
 }
 if(t==='warden'){
 ln('#452021',d*10,-58,d*26,-76,5);ln('#b95122',d*10,-60,d*26,-77,3);
 for(let n=0;n<3;n++)ln('#ffaf3c',d*(13+6*n),-61-6*n,d*(12+6*n),-75-6*n,2);
 }
 if(t==='colossus')for(let n=0;n<3;n++)crystal(d*(16+n*7),-36,47-n*9,0);
 if(t==='lord'){
 poly('#4e1530',d*12,-54,d*42,-67,d*32,-31,d*45,-2,d*13,-12);
 ln('#e7424d',d*40,-65,d*33,-34,3);ln('#ffbe76',d*45,-4,d*27,-15,2)
 }
 let x=10*d+j*d*3;box(ink,x-7,-23,15,23);box(stone[2],x-6,-13,12,11);box(p[1],x-6,-11,12,3);box(stone[4],x-5,-5,9,3);
 poly(p[0],d*13,-45,d*28,-2,d*5,-13);ln(p[1],d*13,-45,d*26,-5,2)
 }
 g.translate(0,z*2);
 oval(ink,0,-34,19,18);oval(stone[2],0,-36,16,16);oval(p[0],0,-35,12,14);
 for(let d of [-1,1]){
 let y=act?-53:-33+j*2*d;
 ln(ink,d*14,-44,d*24,y,8);rock(20*d,-40,13);rock(24*d,y+9,12);ln(p[1],d*17,y+3,d*30,y+3,3);
 crystal(21*d,-49,21,c);ln('#d4aa71',d*14,-45,d*4,-36,2);
 poly('#b3926b',d*5,-49,d*14,-57,d*17,-78,d*10,-65,d*4,-61)
 }
 box(ink,-9,-62,18,17);box(stone[2],-8,-65,16,10);box(p[2],-7,-54,14,2);box(stone[3],-1,-58,3,10);crystal(0,-56,20,c);crystal(0,-22,19,c);
 if(t==='lord'){
 box('#f2ae44',-12,-67,25,5);for(let i=-2;i<3;i++)poly('#efb14e',i*6-3,-65,i*6,-86+abs(i)*4,i*6+3,-65);
 crystal(0,-62,15,1)
 }
 if(t==='warden'){ln('#7e4528',30,-7,39,-61,4);poly('#ffac24',24,-49,38,-66,47,-66,43,-40,35,-36);ln('#fff6b4',47,-65,43,-40,2)}
 return
 }
 let bow=t==='ranger'||t==='archer'||t==='revenant',nec=t==='necro',hero=t==='hero'||nec||t==='ranger',npc=t==='smith'||t==='sage',mage=t==='sage'||t==='mage'||t==='shaman'||t==='seer'||nec;
 let p=hero?['#561e32','#a32830','#db3c31','#ff8342']:mage?['#153345','#1c6073','#269da0','#62e2bf']:t==='smith'?['#452326','#894027','#b96b35','#ffbc6e']:['#33223b','#613055','#99365e','#d54e66'];
 if(t==='mage')p=['#271637','#492263','#9250a1','#d991ec'];
 if(bow)p=t==='ranger'?['#123a38','#18624b','#2ca26a','#9af1a6']:['#442837','#7e3b22','#b9572d','#fb9945'];
 if(nec)p=['#2b183e','#512e72','#8a5bc1','#ce98fa'];
 if(t==='skeleton')p=['#143436','#1d5a51','#278574','#93ffbc'];
 if(t==='shaman')p=['#293424','#426127','#8ea934','#cce459'];
 if(t==='guard')p=['#2a263a','#394673','#5a72a3','#b4bed5'];
 if(t==='bomber')p=['#5a1e2b','#ad3922','#d85930','#ffbd58'];
 if(t==='revenant')p=['#102c4d','#185e81','#3b9dbe','#abf7ff'];
 if(t==='seer')p=['#292343','#5637aa','#765be2','#a5f5ff'];
 if(t==='reaver')p=['#301d26','#6b2736','#a83534','#faba50'];
 if(bow)for(let i=0;i<3;i++){
 let x=-19-i*3;ln('#bd7436',x,-34-i*3,-8,-13,2);box(p[3],x-1,-39-i*3,3,7);box(bone,x-2,-40-i*3,3,3)
 }
 let cloak=hero?6:0;
 if(gearColor(2)){const f=suits[family(wear[2])];p=[f[4],f[3],f[2],bone]}
 // Draw weapons before the back of the hood so the bowstring stays behind the cloak.
 if(hero&&back){
  g.save();g.translate(view===0?-2:3,z-5);
  if(bow)bowArt(act,gearColor(0)||p[3]);
  else if(nec){ln('#996c60',12,-1,18,-52,3);skull(19,-47,.86,'#dfd6b5',gearColor(0)||'#5cffa2');crystal(19,-51,14,0);if(gearColor(0))box(gearColor(0),17,-58,5,5)}
  else{let u=act===1?31:24;ln(ink,10,-15,u,-45,5);ln('#9ebfde',11,-14,u+1,-44,3);ln(gearColor(0)||'#aefff6',13,-15,u+2,-44);ln(gold,9,-25,23,-20,2)}
  g.restore()
 }
 poly(ink,-7,-30,-16-cloak-j*3,-4,-1,-6,10,-3,6,-32);
 poly(p[0],-7,-28,-15-cloak-j*3,-5,-2,-8,9,-4,6,-30);
 poly(p[1],-7,-28,-15-cloak-j*3,-6,-9,-9,0,-24);
 ln(p[2],-8,-27,-14-cloak-j*3,-7,2);
 for(let d of [-1,1]){
 let x=d*(5+j*3);box(ink,x-4,-12+z,8,13-s);box('#6e4140',x-3,-9+z,6,8);box(gearColor(4)||'#be8053',x-3,-8+z,6,2);box('#29303c',x-2,-4+z,6,3)
 }
 g.translate(0,z);
 oval(ink,0,-20,10,12);box(mage?p[1]:'#34475a',-8,-25,16,14);
 if(mage)poly(p[1],-8,-24,-11,-4,11,-5,8,-25);
 for(let q=-1;q<=1;q++){box(mage?p[2]:'#7391a4',-6,-26+q*3,12,2);box(mage?p[3]:'#c6d2cb',-5,-26+q*3,5)}
 box('#37212a',-8,-17,17,4);box(gold,0,-17,4,4);box(bone,1,-17,2);
 for(let d of [-1,1]){let x=d*10,y=-20+j*d*2;
 box(ink,x-4,y-6,8,14);box('#5c3b37',x-3,y-3,6,10);box(gearColor(3)||gold,x-3,y,6,gearColor(3)?4:2);
 oval(ink,x,-25,6,5);oval(mage?p[2]:'#6c8493',x,-26,5,4);box('#d2dfd9',x-3,-29,6,2);box(gold,x-4,-24,9,2)}
 if(back){
  let u=view===0?0:-4;
  poly(ink,-10,-29,u-14,-5,u,-2,u+12,-6,9,-29);
  poly(p[1],-9,-28,u-13,-6,u,-3,u+11,-7,8,-28);
  ln(p[2],-6,-25,u-9,-8,2);ln(p[0],6,-24,u+7,-9,2);
  poly(gold,u,-24,u+4,-19,u,-13,u-4,-19);box(bone,u-1,-21,2,4)
 }
 box(p[1],-10,-30,20,5);box(p[3],-8,-30,13,2);
 oval(ink,0,-36,11,10);oval(p[1],0,-36,10,9);oval(p[2],-2,-38,8,7);box(p[3],-5,-44,8,2);
 if(hero&&view===1){box(p[0],6,-38,5,7);box('#85f3ff',9,-35,2,2)}
 if(!back){
 if(hero&&view===2)g.translate(2,0);
 oval(npc?'#91543c':'#151627',2,-34,8,5);
 if(npc){box('#ffc38a',-4,-38,13,7);box('#3a2026',-2,-36,2,2);box('#3a2026',6,-36,2,2);poly(t==='sage'?'#ebdec8':'#512f2e',-5,-33,2,-25,9,-33)}
 else{let c=hero?'#8affec':'#ff8374';box(c,-2,-35,3,2);box(c,6,-35,2,2);box('#fffbd9',-2,-35);box('#fffbd9',6,-35)}
 ln(p[3],-6,-38,2,-41,2);ln(p[3],2,-41,9,-38,2);
 if(hero&&view===2){box(p[1],-6,-38,8,8);g.translate(-2,0)}
 if(hero&&view===3)ln(p[0],-8,-33,-3,-28,2)
 }
 if(nec){
  for(let d of [-1,1]){
   poly('#917998',d*9,-38,d*16,-45,d*13,-55,d*11,-47,d*5,-42);ln('#e5dbb6',d*14,-52,d*12,-43,2);
   skull(d*10,-24,.56,'#d2cba9','#74ffbe')
  }
  if(!back){box('#afffe4',0,-44,4,6);for(let i=0;i<3;i++)box('#c4abbc',-3,-20+i*3,8-i*2,1)}
 }
 if(t==='ranger')for(let d=0;d<3;d++){ln('#9fddd0',-7,-40,-16+d*4,-49-d*3,2);ln('#f4c763',-6,-39,-14+d*4,-48-d*3)}
 if(t==='guard'&&!back){box('#6284a2',-9,-38,20,6);box('#273550',-6,-36,14,2);box('#ff9c4b',-4,-36,8,1)}
 if(t==='ram')for(let d of [-1,1]){ln('#b98c65',d*7,-37,d*18,-42,5);ln(bone,d*18,-42,d*14,-52,3);box('#812d2c',d*9-5,-28,11,8)}
 if(t==='skeleton'&&!back){skull(1,-36,1.13,'#ede2c8','#5cffb9');for(let i=0;i<3;i++)box('#e1e2ba',-5,-25+i*3,11,2)}
 if(t==='shaman'){for(let d of [-1,1])ln('#cbf483',d*5,-40,d*13,-54,3);skull(0,-35,.92,'#acb257','#ff9976')}
 if(hero&&gearColor(1)){
  const a=gearColor(1);
  box('#253142',-10,-43,20,4);box(a,-10,-43,20,2);box(bone,-5,-43,4,1);
  if(!back){box(gold,0,-45,5,6);box(a,1,-44,3,4);box(bone,1,-44,2,1)}
  else box('#456175',-7,-38,14,3)
 }
 if(hero&&gearColor(5)){
  let u=back&&view===1?-4:0;
  ln(gold,-5,-27,u,-22);ln(gold,u,-22,5,-27);poly(ink,u,-25,u+4,-21,u,-17,u-4,-21);
  poly(gearColor(5),u,-24,u+3,-21,u,-18,u-3,-21);box(bone,u-1,-23,2,2)
 }
 if(hero&&back)return;
 if(t==='revenant'){skull(1,-35,1,'#acd5e3','#405cd0');crystal(-10,-27,13,0)}
 if(t==='seer')for(let d of [-1,1])crystal(d*11,-34,16,3);
 if(t==='reaver'){
  for(let d of [-1,1]){ln('#a34535',d*8,-40,d*15,-51,4);box('#fac974',d*15,-51,3,3)}
  ln('#96532e',9,-4,21,-41,4);poly('#c3d2de',14,-36,22,-43,32,-46,31,-29,24,-33);ln('#fc9849',29,-43,29,-32,2);return
 }
 if(bow)bowArt(act,gearColor(0)||p[3]);
 else if(nec){ln('#996c60',12,-1,18,-52,3);ln('#ceab73',13,-2,19,-49);skull(19,-47,.86,'#dfd6b5',gearColor(0)||'#5cffa2');crystal(19,-51,14,0);if(gearColor(0))box(gearColor(0),17,-58,5,5)}
 else if(t==='bomber'){oval('#24172b',16,-21,11,10);oval('#59354c',15,-24,6,5);ln('#fdb940',17,-28,23,-37,2);oval('#fff38b',23,-36,3,3);box('#ff513b',12,-22,10,3)}
 else if(t==='ram'){ln('#a16f44',12,-11,24,-41,4);oval('#293443',23,-39,12,11);oval('#956248',23,-40,8,8);box('#ffad5e',19,-42,10,5)}
 else if(mage){ln('#553231',12,-2,16,-43,3);ln('#c68b4a',12,-3,16,-44);crystal(17,-38,17,t==='sage'?0:3)}
 else if(t==='smith'){box('#5a362f',13,-32,3,25);box('#28343b',7,-38,17,10);box('#ada999',7,-38,16,2)}
 else{
 let a=act===1?-.13:act===2?.67:act===3?-1.55:-1.15,x=13,y=-17,l=hero?29:22;
 let u=cos(a),v=sin(a);
 ln(ink,x-2,y-2,x+l*u-2,y+l*v-2,5);ln('#87aaca',x-1,y-1,x+l*u-1,y+l*v-1,3);
 ln('#ffffef',x-v,y+u,x+l*u,y+l*v,1);ln(hero?(gearColor(0)||'#65fff4'):'#fabe89',x+5*u,y+5*v,x+l*u,y+l*v);
 ln('#74442b',x-4*u,y-4*v,x+5*u,y+5*v,2);ln(gold,x+4*u-6*v,y+4*v+6*u,x+4*u+6*v,y+4*v-6*u,2);
 box(bone,x+3*u,y+3*v,3,2);
 if(t==='guard'){
  let dx=act?-16:3;g.save();g.translate(dx,-18);
  poly('#e6b06c',-13,-8,0,-14,13,-8,11,9,0,17,-11,9);
  poly('#32486a',-10,-7,0,-11,10,-7,9,6,0,13,-9,6);
  box('#89acc8',-2,-10,4,22);crystal(0,7,15,1);g.restore()
 }
 }
 })
}
function icon(id){
 return sprite('icon.'+id,36,42,()=>{
 g.translate(0,-14);
 iconExtra(id);extraIcon(id);
 if(id==='hit'){ln('#406484',-10,7,9,-12,4);ln('#b2e5ef',-8,8,12,-12,3);ln('#fff9d8',-7,5,12,-14,2);ln('#a86d38',-12,11,-6,5,3);ln(gold,-11,0,0,11,3);box(bone,-6,5,3,2)}
 if(id==='fire'){for(let j=0;j<6;j++){let x=R(15)-7;poly(j%2?'#e84622':'#fe932d',x-6,6,x+R(8),-15+R(9),x+6,5)}
 oval('#ff7021',0,5,10,7);oval('#ffc334',0,4,7,7);poly('#fff8a1',-4,8,1,-6,5,8)}
 if(id==='ice'){for(let j=0;j<6;j++){let x=cos(j*PI/3),y=sin(j*PI/3);ln('#5cbdfa',0,0,x*13,y*13,2);ln('#97f4ff',x*6,y*6,x*10-y*4,y*10+x*4,2);ln('#97f4ff',x*6,y*6,x*10+y*4,y*10-x*4,2)}oval('#eefffe',0,0,3,3)}
 if(id==='dash'){for(let j=0;j<3;j++){let x=j*8-12;for(let d of [-1,1])ln(['#357764','#70d3a4','#c7ffe3'][j],x,d*8,x+7,0,3)}}
 if(id==='pot'){box('#ffc68c',-3,-12,7,8);oval('#93b2c6',0,3,9,9);oval('#72263d',0,3,8,8);oval('#e82c4a',0,4,7,6);box('#ff9f9f',-6,0,13,2);box('#fff7c8',-6,1,2,5);box(gold,-5,-9,11,3)}
 if(id==='gem')crystal(0,13,27);
 })
}
function skull(x,y,s=1,c='#ede4ce',eye='#31504b'){
 g.save();g.translate(x,y);g.scale(s,s);oval(ink,0,-2,9,8);oval(c,0,-2,8,7);box(c,-5,1,11,7);
 for(let d of [-1,1]){box(ink,d*4-2,-3,5,4);box(eye,d*4-1,-2,3,2);box(ink,d*2,5,1,3)}
 box(ink,-1,1,2,3);g.restore()
}
function iconExtra(id){
 if(id==='spin'){for(let i=0;i<3;i++)for(let j=0;j<12;j++){let a=i*TAU/3+j*.139,r=6+j*.55;box(j>7?'#ffe2a5':'#fa983e',r*cos(a),r*sin(a),3-j/6,3-j/6)}
 oval('#fffbd0',0,0,4,4)}
 if(id==='ward'){poly('#ffdf90',-12,-9,0,-14,12,-9,10,5,0,14,-10,5);poly('#bd6624',-9,-7,0,-11,9,-7,7,4,0,11,-7,4);box('#fff4bb',-1,-7,3,14);box('#fff4bb',-6,-3,13,3)}
 if(id==='bone'){oval('#2d987c',0,0,12,12);skull(0,0,1,'#caffde','#46f7b9')}
 if(id==='raise'){for(let d of [-1,1])skull(7*d,4,.73,'#a58bdb','#93fedd');skull(0,-4,1,'#f3e3bc','#84ecad')}
 if(id==='siphon'){for(let d of [-1,1]){oval('#eb5877',d*5,-3,6,6);ln('#7dffc5',d*7,-10,d*12,-13,2)}
 poly('#e74670',-11,-2,0,12,11,-2);box('#ffefa9',-1,-6,3,11);box('#ffefa9',-5,-2,11,3)}
 if(id==='hex'){for(let i=0;i<6;i++){let a=i*PI/3;ln('#de9ffa',cos(a)*13,sin(a)*13,cos(a+2*PI/3)*13,sin(a+2*PI/3)*13,2)}oval('#8affce',0,0,3,3)}
 if(id==='lance'){for(let d of [-1,0,1]){let x=d*8;poly('#b78afd',x-3,9,x,-14+abs(x*.5),x+3,9,x,12);ln('#f1faff',x,-12+abs(x*.5),x-2,7,2)}}
 if(id==='bow'){ln('#99f6ae',-12,10,12,-12,2);ln('#e8fbae',6,-12,12,-12,2);ln('#e8fbae',12,-12,12,-6,2);for(let i=0;i<17;i++){let a=i*.1;box(gold,-10+20*cos(a),-10+20*sin(a),3,3)}ln('#fff9c0',-10,10,-10,-10);ln('#fff9c0',-10,10,10,-10)}
 if(id==='rain'||id==='fan'||id==='snipe'){
 for(let d of (id==='snipe'?[0]:[-1,0,1])){
 let x=d*9,y=id==='rain'?9-d*2:-10+abs(d)*2,u=id==='fan'?0:x;
 ln(id==='fan'?'#9fffc1':'#ffdf95',u,-y,x,y,id==='snipe'?4:2);let k=y>0?-1:1;
 poly('#fff8ce',x-4,y+3*k,x,y-4*k,x+4,y+3*k)
 }
 if(id==='snipe')for(let i=0;i<54;i++)box('#f1a435',11*cos(i*.12),11*sin(i*.12),2,2)
 }
 if(id==='trap'){for(let d of [-1,1]){ln('#57bdf6',0,9,d*12,-2,3);for(let i=0;i<3;i++)poly('#defbff',d*(2+4*i),9-i*4,d*(1+4*i),-2-i*4,d*(6+4*i),5-i*4)}}
}
// Authored 16-bit masks. Each character is assembled on a two-pixel grid.

function webSprite(j,act){
 let y=-11-j;
 for(let d of [-1,1])for(let i=0;i<4;i++){
 let x=d*(12+i*4),h=-25+i*4+j*(i%2?1:-1);
 ln(ink,d*5,y,x,h,3);ln(ink,x,h,x+d*5,i-4,3);
 ln('#9760a6',d*5,y,x,h,2);ln('#c590c7',x,h,x+d*4,i-9);
 box('#f3c2fb',x,h,3,2)
 }
 oval(ink,0,y-6,14,14);oval('#673361',0,y-7,12,12);
 poly('#fb639a',-8,y-14,8,y-14,-6,y,6,y);
 oval('#241933',0,y,12,9);
 for(let d of [-1,1]){box('#fb7dce',d*5-2,y-4,5,3);box('#ffc2ae',d*8-1,y-7,3,2);ln('#efe5d2',d*6,y+4,d*4,y+(act?13:9),2)}
}
function bowArt(act,hue){
 let x=act?22:15,y=-19;
 for(let d of [-1,1]){
 ln('#fbf2ce',x-5,y+d*18,act?0:x-8,y);
 ln(ink,x-7,y+d*19,x+4,y+d*10,4);ln(ink,x+4,y+d*10,x+6,y,4);
 ln('#d59642',x-6,y+d*19,x+5,y+d*10,2);ln('#fbd483',x+5,y+d*10,x+7,y,2);
 box(hue,x-7,y+d*19,4,3);box('#fffaea',x+4,y+d*10,2,2)
 }
 ln('#be8954',x-11,y,x+18,y,2);
 poly(hue,x+16,y-3,x+23,y,x+16,y+3);box('#fff6d5',x+17,y,4);
}

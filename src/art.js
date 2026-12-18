'use strict';
// All sprites are painted in local coordinates, with their origin at ground contact.
const PI=Math.PI, TAU=2*PI, {sin,cos,floor,round,min,max,abs,sqrt,hypot,atan2}=Math;
const clamp=(v,a,b)=>max(a,min(v,b)), mix=(a,b,k)=>a+(b-a)*k;
function rng(seed){let s=seed|0;return (n=1)=>((s=Math.imul(1664525,s)+1013904223|0)>>>0)/4294967296*n}
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
const AT=new Map(), ink='#0d0917', gold='#e6a957', bone='#ffe7ac';
let g, R;
function sprite(name,w,h,fn){
 if(!AT.has(name)){
 let a=canvas(w,h),save=g,rr=R; g=a.getContext('2d');g.translate(w>>1,h-10);R=rng([...name].reduce((t,ch)=>Math.imul(t,31)+ch.charCodeAt(0),42));
 fn();
 if(!name.startsWith('icon.')&&!name.startsWith('flat')){
  let b=canvas(w,h),p=b.getContext('2d'),r=name.startsWith('actor')?2:1;
  for(let [dx,dy] of [[-r,0],[r,0],[0,r],[0,-r],[-1,-1],[1,1]])p.drawImage(a,dx,dy);
  p.globalCompositeOperation='source-in';p.fillStyle=name.startsWith('actor')?'#0a0611':'#121122';p.fillRect(0,0,w,h);
  p.globalCompositeOperation='source-over';p.drawImage(a,0,0);a=b
 }
 AT.set(name,a);g=save;R=rr}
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
 ['#0b1a23','#102f2d','#12503a','#17723e','#3c9935','#81bd39','#d4e859'],
 ['#331529','#6c1b2b','#a62724','#d54b15','#f97b13','#ffb927','#ffef76'],
 ['#0d1433','#172855','#254a85','#377dba','#66b9ec','#a6eaff','#f7fff5'],
 ['#190f33','#352058','#592878','#7d38a1','#aa55b6','#ec78bd','#ffbfc2'],
 ['#100f1d','#2e2035','#523141','#803643','#bd3f2b','#ff711d','#ffc94b']];
// Scalloped boughs, with hand-stepped groups of leaves on the sunlit edges.
function leaves(x,y,w,h,p,v){
 x=round(x);y=round(y);w=round(w);h=round(h);
 function lobe(col,x,y,w,h){
  let d=round(w*.32),s=max(1,round(h*.5));
  box(col,x-w+d,y-h,2*(w-d),h*2);
  box(col,x-w+2,y-s-1,w*2-4,(s+1)*2);box(col,x-w,y-s+1,w*2,s*2)
 }
 lobe(p[max(0,v-1)],x,y,w+1,h+2);
 lobe(p[v],x,y-2,w,h);
 for(let j=0;j<6;j++){
  let X=x+(j%3-1)*w*.59+round(R(4))-2,Y=y+(j<3?.27:-.39)*h+R(3)-2;
  let z=clamp(v+(R()>.4||j>=3?1:0)+(j===3?1:0),0,5);
  let a=max(4,round(w*.55)),b=max(3,round(h*.57));
  lobe(p[z],X,Y,a,b);
  if(j>=3||R()<.55){box(p[z+1],X-a+2,Y-b+1,a-1,2);box(p[z+1],X-a,Y-b+3,3,2);box(p[z+1],X+1,Y-b-1,4,2)}
  box(p[max(0,z-1)],X+2,Y+b-3,3,2)
 }
}
function tree(b,id){
 return sprite('tree'+b+'.'+id,156,188,()=>{
 let p=foliage[b],h=80+floor(R(23)),pine=id%3===0||b===2&&id!==1;
 let bark=['#160f21','#341d2a','#5a2c25','#914523','#c67334','#f6b44c'];
 for(let d of [-1,1]){
  for(let j=0;j<3;j++){
   let x=d*(22-j*6),y=-4+j*4;
   ln(bark[0],x,y,d*5,-22,5);ln(bark[2],x+1,y,d*6,-23,3);ln(bark[4],x,y,d*6,-20,2)
  }
 }
 poly(bark[0],-14,0,-8,-36,-14,-h,8,-h,9,-24,14,2);
 for(let [x,w,k] of [[-9,6,3],[-10,2,4],[-4,5,2],[3,4,2],[8,2,1]]){
  ln(bark[k],x-3,-66,x,-16,w);ln(bark[k],x,-16,x*1.3,-3,w)
 }
 ln(bark[1],-7,-27,-5,-9,2);ln(bark[4],-1,-15,1,-9,2);
 for(let d of [-1,1]){
  let y=-39-R(12);
  for(let j=0;j<3;j++){
   let X=d*(pine?10+R(9):17+R(14)),Y=y-j*22+R(6);
   ln(bark[0],-4,Y+10,X,Y-13,7);ln(bark[2],0,Y+9,X+2,Y-14,4);ln(bark[4],0,Y+8,X+1,Y-14,2);
   ln(bark[1],X,Y-12,X+d*6,Y-39,5);ln(bark[3],X+1,Y-12,X+d*6,Y-39,2)
  }
 }
 if(b===4&&id!==3){
  for(let j=0;j<7;j++){let x=R(71)-33,y=-h+R(44)-27;ln('#1d1326',x,y,x-5,y-20,4);ln('#652839',x,y,x+11,y-11,3);leaves(x,y-17,10,7,p,j%3)}
  for(let j=0;j<24;j++)box(choose([p[4],p[5],p[6]]),R(86)-41,-35-R(88),2,3);return
 }
 if(pine){
  for(let j=0;j<5;j++){
   let w=49-j*8,y=-h+54-j*20,t=y-47;
   for(let k=0;k<4;k++){
    let col=p[min(6,k+floor(j*.55))],u=w*(1-k*.1),Y=y-k*4;
    poly(col,-u,Y,0,t-k*2,u,Y,u*.5,Y-5,u*.57,Y+3,4,Y-4,-3,Y+6,-u*.58,Y-1,-u*.51,Y-6)
   }
   for(let d of [-1,1])for(let i=0;i<6;i++){
    let x=d*(R(w*.75)),a=y-5-28*(1-abs(x)/w)*R(),c=p[clamp(floor(2.5+j*.6+R(2)-d*.8),1,6)];
    ln(c,x,a,x+d*7,a+8,3);box(c,x+d*5,a+5,6,2)
   }
  }
 }else{
  for(let j=0;j<4;j++)for(let i=0;i<5-j;i++){
   let x=(i-(4-j)/2)*22+R(9)-5,y=-h+34-j*18+R(8)-abs(x)*.23;
   leaves(x,y,17+R(6),14+R(5),p,clamp(j+(x<0&&R()<.46?1:0),0,3))
  }
  for(let j=0;j<5;j++)leaves(R(60)-32,-h+R(29)-12,8+R(6),6+R(3),p,2+floor(R(2)))
 }
 if(b!==2)leaves(-10,-2,10,5,p,1);
 if(id%2&&b!==4)for(let [x,y] of [[14,-3],[22,2]]){
  box('#713224',x-2,y-7,5,8);box('#ffebbb',x-2,y-7,3,7);
  oval('#671b32',x,y-6,6,3);box('#fa303b',x-5,y-9,11,4);box('#ff7a42',x-3,y-11,7,2);
  box('#ffffe5',x-3,y-10,3,3);box('#ffefbb',x+2,y-7,2,2)
 }
 })
}
const stone=['#171327','#272139','#413951','#645b70','#978e98','#cec5b1'];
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
 return sprite(k+'_'+b+'_'+i, k==='arch'||k==='tent'?180:98,k==='arch'||k==='tent'?156:114,()=>{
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
 // The smith's lodge. Red shingles, pegged timber and a coal-fired chimney.
 let timber=['#180f1a','#3d1d22','#71312a','#a3542a','#e58f41','#ffdf7b'];
 box(timber[0],-58,-58,116,56);
 for(let j=0;j<6;j++){let y=-53+j*8;box(timber[2],-56,y,112,7);box(timber[3],-56,y,106,3)}
 for(let j=0;j<7;j++)slab(-57+j*16,-10,17,11);
 for(let x of [-56,-24,17,48]){box(timber[0],x,-55,10,48);box(timber[1],x+2,-54,6,46);box(timber[3],x+2,-50,3,37);slab(x-1,-15,12,12)}
 for(let x of [-40,36]){
  box(ink,x-12,-42,24,27);box(timber[4],x-10,-40,20,21);box('#ff7c24',x-9,-39,18,19);
  box('#ffd43d',x-9,-33,18,12);box('#fffd99',x-9,-27,18,6);
  box(timber[1],x-2,-40,4,21);box(timber[1],x-10,-31,20,3);
  box(timber[0],x-13,-20,27,5);box(timber[4],x-12,-20,24,2)
 }
 box(ink,-16,-41,33,42);oval(ink,0,-39,16,12);
 for(let i=0;i<5;i++){let x=i*6-14,y=-44+abs(2-i)*2;box(timber[2],x,y,5,-y-4);box(timber[3],x,y,2,-y-4)}
 for(let y of [-34,-12]){box(ink,-14,y,15,5);box(stone[3],-13,y,12,2)}
 box(timber[5],8,-25,4,5);slab(-19,-5,39,7);slab(-22,1,45,6);
 for(let j=0;j<5;j++)slab(24,-104+j*10,18,11);slab(20,-107,26,9);
 poly(ink,-74,-43,-40,-93,40,-93,74,-43,73,-38,-73,-38);
 for(let j=0;j<6;j++){
  let y=-90+8*j,w=38+5*j;
  for(let i=0;i<2*w;i+=10){
   let x=i-w,d=min(10,2*w-i),c=choose(['#cd3426','#a5272d','#d84728','#bf2431']);
   box('#451634',x,y,d+1,11);box('#761b36',x,y+1,d-1,9);box(c,x,y,d-1,7);box('#ff8342',x,y,d-2,2)
  }
 }
 for(let d of [-1,1]){
  ln(ink,0,-92,36*d,-43,8);ln(timber[3],0,-91,36*d,-43,5);ln(timber[5],1,-91,36*d,-43,2)
 }
 poly(timber[0],-35,-42,0,-82,35,-42);poly(timber[2],-26,-45,0,-76,26,-45);
 for(let x=-18;x<=18;x+=6)box(timber[1],x,-73+abs(x),3,28-abs(x));
 oval(ink,0,-58,12,11);oval(timber[4],0,-58,9,8);oval('#ffde4b',0,-58,7,6);
 box(timber[1],-1,-67,3,17);box(timber[1],-10,-59,20,3);
 for(let x of [-69,-55,50]){let y=x===-55?-18:-12;box(ink,x,y,17,18);box(timber[2],x+2,y+2,13,14);ln(timber[4],x+2,y+3,x+13,y+14,2);box(timber[4],x+1,y+2,14,2)}
 }else if(k==='chest'||k==='open'){
 box(ink,-17,-19,34,21);box('#87252b',-15,-18,30,18);box('#c44620',-14,-7,28,4);
 box('#632029',-15,-22,30,13);box('#c34a20',-14,-21,28,9);box('#ff9421',-13,-20,25,3);
 for(let x of [-15,9]){box('#6a2e19',x,-22,6,23);box('#f6a41f',x,-22,5,21);box('#ffec80',x,-21,2,18)}
 box(ink,-16,-13,32,5);box('#ffc929',-16,-13,32,2);box(ink,-6,-15,12,11);box('#ffc52c',-5,-14,10,9);box('#f3344a',-3,-13,6,6);box('#ffffca',-3,-13,3,3);
 if(k==='open'){box(ink,-16,-25,32,18);box('#a75523',-15,-24,30,10);box('#3a1524',-13,-22,26,8);box(gold,-15,-9,30,2)}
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
function actor(t,frame=0,act=0,back=false){
 return sprite('actor'+t+'.'+frame+'/'+act+back,108,100,()=>{
 let j=[0,1,0,-1,0][frame],s=abs(j),z=-s;
 if(t==='spider'){webSprite(j,act);for(let d of [-1,1]){box('#ffd1f9',d*4-1,-16-j,3,3);box('#ff1f75',d*10-1,-20-j,3,2)}return}
 if(t==='hound'){
 let p=['#0f0916','#28203b','#583152','#ff4524','#ffce42'];let y=-17+z;
 for(let d of [-1,1]){ln(p[0],d*11,y,d*11+j*d*6,-3,4);ln(p[2],d*11,y,d*11+j*d*6,-4,2)}
 poly(p[1],-12,y+4,-26,y-9,-22,y+2,-12,y+10);oval(p[0],0,y,17,10);oval(p[2],2,y-2,16,8);
 for(let q=0;q<7;q++){let x=-10+4*q;poly(p[3],x,y-5,x-5,y-12-R(5),x+5,y-6)}
 poly(p[0],8,y-1,7,y-16,14,y-10,19,y-15,20,y-5,27,y,25,y+6,10,y+8);box(p[1],11,y-8,9,11);box('#ffa339',16,y-5,5,2);box('#ffeb88',18,y-5,2);box('#f34934',19,y+1,7,2);for(let d of [-1,1])ln('#f49339',-8+d*6,y-6,-15+d*5,y-14,3);box(bone,22,y+4,2,3);return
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
 g.save();g.translate(0,-38);g.scale(1.65,1.65);
 let helm=maskPalette(t==='lord'?'guard':t==='queen'?'mage':t==='warden'?'smith':'knight');
 helm.e=p[2];helm[3]=p[1];helm[4]=t==='colossus'?'#4dcee3':'#9c6a5b';
 pixelMap(t==='queen'?masks.lich:t==='warden'?masks.bone:masks.helm,-7,-18,helm);
 g.restore();
 if(t==='lord'){
 box('#f2ae44',-12,-67,25,5);for(let i=-2;i<3;i++)poly('#efb14e',i*6-3,-65,i*6,-86+abs(i)*4,i*6+3,-65);
 crystal(0,-62,15,1)
 }
 if(t==='warden'){ln('#7e4528',30,-7,39,-61,4);poly('#ffac24',24,-49,38,-66,47,-66,43,-40,35,-36);ln('#fff6b4',47,-65,43,-40,2)}
 return
 }
 drawAdventurer(t,j,act,back,frame===4)
 })
}
function icon(id){
 return sprite('icon.'+id,36,42,()=>{
 g.translate(0,-14);
 iconExtra(id);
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
const shadesIron=['#0d0917','#211d31','#413956','#645979','#96a0b4','#d6e9e8','#fffce0'];
const pigments={
 hero:['#461225','#901832','#d42730','#ff5f38','#ffb146'],
 necro:['#250f33','#482160','#7734a0','#ac5fe5','#eaacff'],
 ranger:['#092431','#094938','#0f8053','#39bc62','#b1ed68'],
 sage:['#0a273e','#18415a','#187a85','#24c8bc','#91ffcf'],
 smith:['#411f25','#702e1c','#aa481c','#ee7d2e','#ffbd63'],
 shaman:['#1d1f28','#404623','#727f22','#abba32','#e7fd68'],
 mage:['#281336','#4d183e','#76214e','#b73372','#fb71a0'],
 knight:['#221621','#572437','#952a35','#c74e3c','#ff8764'],
 guard:['#191834','#283059','#344782','#586aa8','#a8bae2'],
 bomber:['#331721','#793223','#a74c22','#e68022','#ffd158'],
 archer:['#2b1826','#562838','#7f3933','#c06736','#f1af5c'],
 ram:['#33141e','#782026','#a93421','#db5529','#fe9c45'],
 skeleton:['#0b2326','#0f4036','#146b55','#28aa85','#78ffae']
};
function pixelMap(rows,x,y,p){
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++)if(p[rows[j][i]])box(p[rows[j][i]],x+i,y+j)
}
const masks={
 helm:[
 '....xxxxxxx....',
 '..xx5w55544xx..',
 '.x5ww55444433x.',
 'x5w55544444332x',
 'x55544gga44332x',
 'x44433gag33222x',
 'xgs333gag333sgx',
 'x244445g544432x',
 'x2222223222222x',
 'x2xxeea4aeexx2x',
 'x32xxx343xxx23x',
 'x4332x242x2334x',
 '.x43323232324x.',
 '..x32x323x23x..',
 '...xx.222.xx...'],
 hood:[
 '.....xxxxxx....',
 '...xxhhlmmmxx..',
 '..xhhllmmdddmx.',
 '.xlllmmmdddddxx',
 '.xhllmmhlmdddbx',
 'xlllmhhyyhlmdbx',
 'xlmhyyaaaayhmmbx',
 'xmhyaakkkaaylmxx',
 'xmyakssssfakymmxx',
 'xlaakksffskfaflbx',
 'xlakkxefskexaflbx',
 'xmakkxfsfffxafmbx',
 'xdmakfsssssfamdbx',
 '.xdmkgmmllmgmdxx.',
 '..xxkmdmmmddxx..'],
 lich:[
 '.....xxxxxx.....',
 '...xxmlhlmmxx...',
 '..xllhhlllmddx..',
 '.xlhllmmmmdmddx.',
 '.xllmmmlhlmdddbx',
 'xllmmllyaylmddbx',
 'xllmlayyeeaylmbx',
 'xmlay5533335aybx',
 'xmayw55555444ayx',
 'xmay558888885ayx',
 'xlay51ee45ee13yx',
 'xmay4xeex4eex3ax',
 'xdmay3xx424xxayx',
 '.xdmay455545amx.',
 '..xdm42323234x..',
 '...xx43434343x..'],
 bone:[
 '....xxxxxxxx...',
 '..xxww555555xx.',
 '.xwww555555544x',
 'xww555555444433x',
 'xw5555445544433x',
 'x55555x55554433x',
 'x5555x455544433x',
 'x54111145511113x',
 'x34xxee155eexx2x',
 'x443xx13441xx33x',
 '.x443344114334x.',
 '..x3555511555x..',
 '...x424242424x..',
 '...x434343434x..'],
 beard:[
 '.....xxxxxx....',
 '...xxhhhllllxx.',
 '..xhlmdddmdmlmx',
 '.xhhlllllmmmmdx',
 '.xlmksssssssmdx',
 'xlmkkssffssfkmx',
 'xlmklllmsslllmx',
 'xmaksxxssfsxxfx',
 'xdmkssssksssskx',
 '.xmlllhhlllllmx',
 '.xhllmmddmmlmmx',
 '.xmlhllmlmmmmmx',
 '..xmlmlllmmddx.',
 '...xmdmmmdmdx..',
 '....xxmmdmxx...']
};
function maskPalette(t){
 let [b,d,m,l,h]=pigments[t],fr=t==='necro'||t==='skeleton'?'#61ffb8':t==='hero'?'#7af9ff':'#ff4935';
 return {b,d,m,l,h,x:'#0c0913',1:'#2e1a2a',2:'#45395b',3:'#6e6a83',4:'#a3b0bf',5:'#d7ede7',8:'#c0ab91',w:'#fffce1',g:'#ac5b28',a:'#ffbc49',y:'#ffeb8b',k:'#713121',s:'#ed9c61',f:'#ffe1a1',e:fr}
}
function drawHead(t,p,back){
 let hero=t==='hero',nec=t==='necro',wild=t==='ram',helm=hero||wild||t==='knight'||t==='guard';
 if(hero){
  pixelMap(['..xxxxxx','xxhlllmmxx','xlmmmmlmmx','xmddxxlmmdx','xdxx..xllmx','xx.....xxx'], -10,-30,p)
 }
 if(nec||wild||t==='shaman'||t==='mage'){
  for(let d of [-1,1]){
   poly(p.x,d*4,-17,d*10,-22,d*12,-29,d*8,-26,d*5,-21);
   ln(p[3],d*6,-19,d*10,-23,2);ln(p[5],d*6,-19,d*10,-24);ln(p.w,d*10,-23,d*11,-27);
   box(p.g,d*8,-23,2,2)
  }
 }
 if(t==='ranger'||t==='sage')for(let i=0;i<2;i++){ln(p.x,-6,-18,-12+i*3,-24-i*3,3);ln(i?p.h:p.l,-5,-18,-11+i*3,-23-i*3,2)}
 if(t==='mage'){
  poly(p.x,-10,-18,-5,-28,6,-33,3,-29,11,-19);poly(p.m,-8,-18,-4,-27,4,-31,2,-28,9,-19);ln(p.h,-4,-27,3,-30)
 }
 if(back){
  oval(p.x,0,-17,8,7);oval(helm?p[3]:p.m,0,-17,7,6);oval(helm?p[4]:p.l,-1,-19,6,4);box(helm?p[5]:p.h,-4,-22,5,1);
  box(p.b,-6,-14,13,2);box(p.l,-3,-14,5);return
 }
 if(helm){
  pixelMap(masks.helm,-7,-24,p);
  if(hero||t==='guard')for(let d of [-1,1]){
   for(let i=0;i<3;i++){
    let x=d*7,y=-16-i*2;ln(p.x,x-1,y-1,x-1+d*(2+i),y-3-i,3);
    ln(i===2?p.y:p.a,x,y,x+d*(2+i),y-2-i);box(p.g,x,y+1,1,1)
   }
  }
  if(t==='knight'||wild){box(p.m,-6,-20,13,2);box(p.l,-5,-20,5);box(p.x,0,-20,2,3)}
 }else if(t==='smith')pixelMap(masks.beard,-7,-24,p);
 else if(t==='skeleton')pixelMap(masks.bone,-7,-23,p);
 else if(nec||t==='shaman'||t==='mage'){
  pixelMap(masks.lich,-8,-25,p);
  if(t==='shaman'){ln(p.l,-7,-19,8,-19);box('#f64537',-1,-18,3,2)}
 }else{
  let q={...p};if(t==='sage'){q.a='#f9eae5';q.y='#ffffff';q.k='#8b6772'}
  pixelMap(masks.hood,-8,-24,q);
  if(t==='ranger'||t==='archer'){
   box(p.d,-4,-12,10,2);box(p.m,-3,-12,8,1);
   for(let j=0;j<3;j++){box(q.k,-6,-15+2*j,3,3);box(q.a,-6,-15+2*j,2,2);box(q.y,-6,-15+2*j)}
  }
 }
}
function weapon(t,p,act,j){
 let bow=t==='ranger'||t==='archer',staff=t==='sage'||t==='mage'||t==='shaman'||t==='necro';
 if(bow){
  let x=act?12:9,y=-8;
  for(let d of [-1,1]){
   ln(p.x,x-4,y+10*d,x+2,y+d*5,2);ln(p.x,x+2,y+5*d,x+3,y,2);
   ln(p.g,x-3,y+10*d,x+3,y+5*d);ln(p.a,x-4,y+10*d,x+2,y+5*d);
   ln(p.y,x+2,y+5*d,x+3,y);ln('#ffefc7',x-3,y+10*d,act?1:x-5,y);
   box(p.h,x-4,y+d*10,2,2)
  }
  box(p.a,x-7,y,17,1);poly(p.h,x+6,y-2,x+11,y,x+6,y+2);box(p.w,x+9,y,2)
 }else if(staff){
  let x=act?15:11,y=-21+j;
  ln(p.x,7,-2,x,y,3);ln(p.g,8,-2,x+1,y);ln(p.a,8,-4,x+1,y+2);
  for(let d of [-1,1]){ln(p.g,x+1,y+5,x+1+d*4,y+1,2);ln(p.y,x+1+d*4,y+1,x+1+d*4,y-3)}
  let c=t==='necro'?'#45ffaa':t==='sage'?'#5efffb':t==='mage'?'#ff5d95':'#daff4d';
  if(t==='necro'){oval(p.x,x+1,y+2,4,3);oval(p[5],x+1,y+2,3,2);box(p[4],x-1,y+3,5,2);box(p.x,x-1,y+2,2);box(p.x,x+2,y+2,2)}
  poly(c,x-2,y-2,x+1,y-7,x+4,y-2,x+1,y+1);box(p.w,x,y-5,2,3)
 }else if(t==='bomber'){
  oval(p.x,10,-10,6,6);oval(p[2],10,-10,5,5);oval(p.x,11,-9,4,4);box(p[4],7,-13,3);
  box(p.l,7,-10,7,2);ln(p.g,10,-15,14,-18);box('#ff7725',13,-21,4,5);box(p.y,14,-20,2,3)
 }else if(t==='ram'||t==='smith'){
  ln(p.k,6,-5,13,-19,3);ln(p.a,7,-5,14,-19);
  box(p.x,8,-21,13,9);box(p[3],9,-20,11,7);box(p[5],9,-20,10,2);box(p[2],11,-17,7,4);box(p.g,13,-20,3,7);box(p.y,14,-19,1,4)
 }else{
  let a=[-1.08,-.18,.43,-1.45][act],x=8,y=-7+j,u=cos(a),v=sin(a),s=t==='hero'?16:13;
  let X=k=>x+u*k,Y=k=>y+v*k;
  ln(p.x,x-2,y-2,X(s)-2,Y(s)-2,5);
  ln(p[3],X(2)-1,Y(2)-1,X(s)-1,Y(s)-1,3);ln('#d6edff',X(2),Y(2),X(s+1),Y(s+1),2);
  ln(t==='hero'?'#5ac9ff':'#91a0b4',X(3)-v,Y(3)+u,X(s)-v,Y(s)+u);
  ln(p.w,X(3)+v,Y(3)-u,X(s)+v,Y(s)-u);
  ln(p.g,X(2)-4*v,Y(2)+4*u,X(2)+4*v,Y(2)-4*u,2);ln(p.y,X(2)-4*v,Y(2)+4*u,X(2)+4*v,Y(2)-4*u);
  box(p.l,X(2),Y(2),2,2);
  if(t==='guard'){
   let x=act?-10:1;
   poly(p.x,x-7,-13,x,-17,x+7,-13,x+6,-4,x,1,x-6,-4);
   poly(p.a,x-6,-13,x,-16,x+6,-13,x+5,-4,x,0,x-5,-4);
   poly(p.m,x-5,-12,x,-15,x+5,-12,x+4,-5,x,-1,x-4,-5);
   box(p[4],x-1,-13,3,10);box('#fb5750',x-2,-11,5,4)
  }
 }
}
function drawAdventurer(t,j,act,back,idle=false){
 let p=maskPalette(t);
 g.save();g.scale(2,2);
 for(let d of [-1,1]){
  let x=d*3+d*j*2;box(p.x,x-2,-6,5,7);box(p.k,x-1,-5,3,5);box(p.g,x-1,-5,3,1);box(p[3],x-1,-2,4,2);box(p[5],x,-2,2)
 }
 g.translate(0,-abs(j)-(idle?1:0));
 if(t==='hero'||t==='necro'||t==='ranger'||t==='mage'||t==='sage'){
  poly(p.x,-3,-14,-12-j,-4,-11,-1,0,-3,9,-2,5,-14);poly(p.d,-5,-13,-11-j,-3,0,-5,8,-3,5,-12);
  ln(p.l,-10-j,-4,-5,-11,2)
 }
 box(p.x,-5,-13,11,10);box(p.m,-4,-11,9,7);box(p.l,-3,-11,6,6);
 if(!back){box(p[3],-3,-12,7,6);box(p[5],-2,-10,5,2);box(p[4],0,-9,2,3);box(p[2],-4,-7,9,1)}
 box(p.x,-5,-6,11,2);box(p.a,-1,-6,3,2);box(p.w,-1,-6);
 for(let d of [-1,1]){
  let x=d*6,dy=d*j;
  box(p.x,x-2,-12+dy,5,9);box(p.k,x-1,-9+dy,3,5);box(p.a,x-1,-7+dy,3,1);
  oval(p.x,x,-10+dy,3,3);oval(p[3],x,-10+dy,3,2);box(p[5],x-2,-12+dy,4,1);box(p[4],x-2,-11+dy,2,2);box(p.g,x-2,-9+dy,5)
 }
 if(back){poly(p.m,-4,-11,-7,-4,5,-3,4,-12);ln(p.h,-3,-11,-5,-5)}
 drawHead(t,p,back);
 if(t!=='skeleton'){box(p.d,-5,-11,11,2);box(p.l,-3,-11,7,1);box(p.h,1,-11,2)}
 weapon(t,p,act,j);
 g.restore()
}

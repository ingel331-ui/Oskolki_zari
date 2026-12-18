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
 if(k==='tree')return timber(b,i);
 if(k==='tent')return lodge();
 if(k==='bush')return thicket(b,i);
 return sprite(k+'_'+b+'_'+i, k==='arch'||k==='tent'?180:98,k==='arch'||k==='tent'?156:114,()=>{
 let p=foliage[b]||foliage[0];
 if(k==='rock'){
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
function actor(t,frame=0,act=0){
 if(t==='hero'||t==='necro'||t==='ranger')return heroSprite(t,4,frame===4?1:0,act);
 return figure(t,frame,act,false)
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

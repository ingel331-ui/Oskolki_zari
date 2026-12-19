'use strict';
shades.push(
 ['#13262f','#1f363a','#234a4a','#325c55','#3e7260','#759760','#aac780'],
 ['#252533','#494656','#716461','#81756a','#967f6d','#b39a77','#c9bc8e'],
 ['#121f32','#233442','#284954','#365b5b','#48736a','#67957e','#9db493'],
 ['#191620','#29212e','#382934','#493238','#70463c','#9b5633','#dc7e3a']);
shades.push(
 ['#071e24','#0c332e','#125044','#236b51','#339567','#7ac584','#caf898'],
 ['#2a1a20','#48312b','#705037','#916239','#b88946','#e5b758','#f6d889'],
 ['#251522','#411f32','#5a243d','#803147','#ac4853','#ea7962','#ffd091'],
 ['#0b162f','#192948','#294569','#45658b','#668cad','#99d3e1','#e5f8f9']);
foliage.push(...shades.slice(5));

// Paint the island with a quieter palette and multiscale surface detail.
const lands=[
 ['#0e1d21','#192d27','#2e4030','#465531','#596937','#808348','#b5a865'],
 ['#311c24','#4b2a27','#683a26','#824827','#a05d2e','#c28537','#d9a45a'],
 ['#1a2940','#283e55','#41607b','#5b7a8e','#7396a5','#9cbdca','#cce7ed'],
 ['#19172a','#242037','#3f304e','#4f3c5e','#715171','#896388','#ac87a2'],
 ['#1b1923','#32232d','#453038','#59423b','#754239','#b55e36','#f69747'],
 ...shades.slice(5)
];
const canopies=[
 ['#0a1619','#112421','#223924','#36502c','#506732','#869844','#cabb69'],
 ['#251723','#452027','#702829','#a4421f','#d2651e','#ec942e','#ffda65'],
 ['#0e1726','#15283c','#2a485c','#526d7e','#8aafba','#b6d3df','#f7fff9'],
 ['#17112a','#261a34','#41203f','#673051','#9b4c69','#cb7594','#f8b58b'],
 ...lands.slice(4)];
const pigmentRGB=lands.map(colors=>colors.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))));
for(let i=0;i<lands.length;i++){shades[i]=lands[i];foliage[i]=canopies[i]}
const perlinTable=Float32Array.from({length:65536},rng(7139).bind(null,1));
function noise(x,y){
 let i=floor(x),j=floor(y),p=x-i,q=y-j,a=(j&255)*256,b=((j+1)&255)*256,u=i&255,w=(i+1)&255;
 p=p*p*(3-2*p);q=q*q*(3-2*q);
 return mix(mix(perlinTable[a+u],perlinTable[a+w],p),mix(perlinTable[b+u],perlinTable[b+w],p),q)
}
function paintTile(a,ox,oy){
 const img=a.createImageData(TS,TS),data=img.data,r=rng(ox*31+oy+8233);
 const soil=[[58,42,37],[89,63,46],[117,83,57],[144,108,74],[169,132,90],[194,153,112]];
 let roadGrid=new Float32Array(65*65),typeGrid=new Uint8Array(65*65);
 const arenas=[camp,...shrines,ruin,...hunts,...posts];
 for(let j=0;j<=64;j++)for(let i=0;i<=64;i++){
  let x=ox+i*4,y=(oy+j*4)/YS,k=j*65+i;
  roadGrid[k]=min(104,way(x,y));typeGrid[k]=biome(x,y);
 }
 for(let j=0;j<256;j++){
  let y=(oy+j)/YS,riverX=river(y),bank=widthAt(y),a0=(j>>2)*65;
  for(let i=0;i<256;i++){
   let x=i+ox,k=(j*256+i)*4,n=a0+(i>>2),b=typeGrid[n],f=(i&3)*.25;
   let d=mix(mix(roadGrid[n],roadGrid[n+1],f),mix(roadGrid[n+65],roadGrid[n+66],f),(j&3)*.25);
   let broad=noise(x/61,y/61),middle=noise(x/18,y/18),coarse=noise(x/4,y/4),grain=r()-.5;
   let wd=abs(x-riverX)-bank;
   let v=clamp(1+2.2*broad+middle+coarse*.96+grain*.53,.2,5.99),palette=pigmentRGB[b];
   d+=middle*9+coarse*6+grain*4-8;
   if(d<33){palette=soil;v=clamp(4.3-d*.092+middle*1.2+coarse*.6+grain-.6,.1,4.99)}
   else if(d<36)v*=.68;
   if(wd<8){palette=[[11,35,57],[17,59,79],[35,99,111],[64,136,134],[133,181,156],[112,112,89]];v=clamp(4+wd/8+noise(x/17,y/2)+grain*.45,.3,4.99)}
   let l=floor(v),q=v-l,light=(grain*20+coarse*9-4)+(b===8&&coarse>.73?12:0);
   for(let c=0;c<3;c++)data[k+c]=mix(palette[l][c],palette[l+1][c],q)+light;
   data[k+3]=255
  }
 }
 a.putImageData(img,0,0);
 for(let j=-32;j<256;j+=16)for(let i=-32;i<256;i+=32){
  let u=ox+i+(j%32?16:0),v=oy+j,o={x:u+14,y:(v+7)/YS};
  if(!arenas.some(s=>dist(s,o)<(s===camp||s===ruin?94:128)))continue;
  let h=rng(u*713^v*8471),x=u-ox,y=v-oy;
  for(let m=0;m<2;m++){
   let w=31,hh=15;
   a.beginPath();a.moveTo(x+3,y);a.lineTo(x+w-h(4),y);a.lineTo(x+w,y+2);a.lineTo(x+w,y+hh-h(4));a.lineTo(x+w-3,y+hh);a.lineTo(x+h(3),y+hh);a.lineTo(x,y+hh-2);a.lineTo(x,y+3);a.closePath();
   if(m===0){a.fillStyle='#251f22';a.fill();y-=2;continue}
   let z=a.createLinearGradient(x,y,x+6,y+hh),col=65+floor(h(36));z.addColorStop(0,'#a69881');z.addColorStop(.14,'rgb('+(col+27)+','+(col+20)+','+(col+18)+')');z.addColorStop(1,'#4b4341');
   a.fillStyle=z;a.fill();a.lineWidth=.8;a.strokeStyle='#211f24';a.stroke();
   for(let t=0;t<38;t++){a.fillStyle=h()>.5?'#f3d4ac32':'#180e152d';a.fillRect(x+1+h(28),y+1+h(12),.6+h(2),.5+h(1.2))}
   if(h()<.3){a.beginPath();let l=h(20)+4;a.moveTo(x+l,y);a.lineTo(x+l+4,y+5);a.lineTo(x+l+3,y+6);a.lineTo(x+l+7,y+11);a.strokeStyle='#1e16175e';a.stroke()}
  }
 }
 for(let j=0;j<1590;j++){
  let i=r(256),k=r(256),x=i+ox,y=(k+oy)/YS,b=biome(x,y);
  if(abs(x-river(y))<widthAt(y)+4){a.fillStyle='#b6f3f536';a.fillRect(i,k,r(8)+1,.7);continue}
  if(arenas.some(s=>dist(s,{x,y})<(s===camp||s===ruin?87:120)))continue;
  if(roadGrid[(floor(k)>>2)*65+(floor(i)>>2)]<30){
   a.fillStyle='#30202676';a.fillRect(i,k,2+r(2),1.5);a.fillStyle='#f2cf9799';a.fillRect(i,k-1,2,1);continue
  }
  for(let z=0;z<3;z++){
   let l=r(6)+1;
   a.beginPath();a.moveTo(i+z,k);a.lineTo(i+z*2-1,k-l);a.strokeStyle=lands[b][z===0?1:floor(3+r(4))]+'b0';a.lineWidth=.95;a.stroke()
  }
  if(r()<.024){a.fillStyle=['#ffe4a1','#ffc368','#e1f6ff','#fcb7e1','#ff9552','#a4f9cf','#f7f3dc','#f7cdb2','#ff8b44','#a2ffac','#ffe984','#ffb988','#aeebff'][b];a.fillRect(i,k-5,1.9,1.8);a.fillRect(i+3,k-3,1,1)}
 }
}
function painting(name,w,h,scale,fn){
 if(AT.has(name))return AT.get(name);
 let im=canvas(w*scale,h*scale),a=im.getContext('2d'),r=rng([...name].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),735));
 im.factor=scale;a.scale(scale,scale);a.translate(w/2,h-10);a.lineCap='round';a.lineJoin='round';
 const shape=(c,...p)=>{a.beginPath();for(let j=0;j<p.length;j+=2)a.lineTo(p[j],p[j+1]);a.closePath();a.fillStyle=c;a.fill()};
 const stroke=(c,w,...p)=>{a.beginPath();for(let j=0;j<p.length;j+=2)a.lineTo(p[j],p[j+1]);a.strokeStyle=c;a.lineWidth=w;a.stroke()};
 const oval=(c,x,y,u,v,rotation=0)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,u,v,rotation,0,TAU);a.fill()};
 const linear=(x,y,u,v,...colors)=>{let l=a.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c));return l};
 fn(a,r,shape,stroke,oval,linear);AT.set(name,im);return im
}
function timber(b,id){
 return painting('wood.'+b+'.'+id,176,212,2,(a,r,shape,stroke,oval,lin)=>{
  let p=canopies[b],h=106+r(27),pine=b===2||b===12||id%3===0&&![4,5,6,8].includes(b),bare=b===8||b===4&&id%3===0;
  let dark='#1d161a',bark=lin(-10,0,7,0,'#291d1d','#935c35','#563726','#21191b');
  for(let d of [-1,1])for(let i=0;i<6;i++){
   let X=d*(12+r(14)),Y=r(9)-5;
   shape(bark,d*3,-27,d*11,-6,X,Y,X-d*9,Y-1,d*4,-3);
   stroke('#ae7c4c88',.9,d*4,-19,X*.53,-4,X,Y)
  }
  let twist=r(15)-8;
  shape(bark,-13,0,-6,-33,twist-4,-h*.67,-2,-h-9,3,-h,twist+6,-h*.68,8,-26,13,1,0,-5);
  for(let i=0;i<16;i++){
   let x=r(12)-6;stroke(i%2?'#160e1385':'#d59e5857',.6+r(),x*1.6,-r(9),x,-32,twist+x*.7,-h*.67)
  }
  function leaf(x,y,w,h,k){
   oval(p[k],x,y,w,h);
   for(let m=0;m<48;m++){
    let t=r(TAU),l=Math.sqrt(r()),dx=w*l*cos(t),dy=h*l*sin(t);
    let n=clamp(floor(k+.8+r(1.4)-dy/h-dx/w*.6),0,6);
    oval(p[n],x+dx,y+dy,2+r(4),1+r(3),t*.35);
    for(let z=0;z<3;z++)oval(p[min(6,n+1)]+'bd',x+dx-5+r(7),y+dy-5+r(6),1.6+r(2),.65+r(),r(3))
   }
  }
  if(pine){
   for(let k=0;k<10;k++){
    let w=58-5*k,Y=-h*.36-k*13;
    for(let j=0;j<29;j++){
     let dir=cos(j*2.4),x=dir*w*(.7+r(.43)),y=Y+(1-abs(dir))*r(19)-r(12);
     stroke(p[0],2,0,Y-29,x,y);
     for(let z=0;z<=18;z++){
      let q=z/18,m=x*q,n=mix(Y-35,y,q)+sin(q*PI)*5,c=clamp(floor(1+r(2.4)-dir*.8+k*.18),1,5);
      let d=dir*6,L=5+r(9);
      shape(p[c-1],m-7,n,m+d,n+L,m+7,n-3,m,n-10);
      stroke(p[c],2.2,m,n-5,m+d,n+L-4);
      if(z%3===0||b===2)stroke(p[min(6,c+1)],b===2?2.8:1,m-2,n-6,m+d*.6,n+1)
     }
    }
   }
  }else{
   for(let j=0;j<14;j++){
    let d=j%2?1:-1,x=d*(26+r(32)),y=-h*.45-r(48),X=x*.55;
    stroke(dark,5,2,y+23,X,y,x,y-31);
    stroke('#72513b',2,0,y+21,X-1,y,x-1,y-32);
    for(let i=0;i<4;i++){
     let u=x+d*(r(22)-13),v=y-26-r(28);stroke('#34231f',2,x*.82,y-21,u,v+15,u+3,v);
     stroke('#251a1c',1,u+1,v+12,u+10,v+2)
    }
   }
   if(!bare)for(let k=0;k<4;k++)for(let j=0;j<5-k;j++){
    let x=(j-(4-k)/2)*24+r(10)-5,y=-h+45-k*22-abs(x)*.35+r(11);
    leaf(x,y,22+r(6),15+r(6),max(0,k-(x>6?1:0)));
    if(b===5)for(let q=0;q<7;q++)stroke('#516d50ab',1,x-13+4*q,y,x-12+4*q,y+20+r(36))
   }
   if(bare)for(let j=0;j<15;j++){
    let x=r(97)-47,y=-h+r(42)-18;
    stroke('#d66533',1,x,y,x-5,y+9,x-10,y+11);oval('#e6853a',x,y,1,1)
   }
  }
  for(let j=0;j<40;j++){let u=r(42)-21;stroke(p[floor(r(4)+2)],1.3,u,r(6)-2,u+r(7)-4,-3-r(6))}
 })
}
function castShade(im,x,y,flip=1){
 let shade=im.shadowImage;
 if(!shade){
  let f=im.factor||1;
  shade=canvas(im.width/f,im.height/f);let c=shade.getContext('2d');c.drawImage(im,0,0,shade.width,shade.height);
  c.globalCompositeOperation='source-in';c.fillStyle='#08121d';c.fillRect(0,0,shade.width,shade.height);im.shadowImage=shade
 }
 v.save();v.globalAlpha=.32;v.translate(x,y);v.transform(flip,0,-.59,-.28,0,0);v.drawImage(shade,-shade.width/2,10-shade.height);v.restore()
}
// Layered cloth, plate, leather and weapons, drawn in a separate frame for each pose.
function figure(t,f,act,back){
 const beast=t==='fang'||t==='hound'||t==='spider'||t==='wisp',boss=foes[t]?.[1]>450;
 let knight=['hero','guard','knight','ram','reaver','lord','colossus','forge','boneking'].includes(t);
 let staff=['necro','sage','mage','shaman','seer','queen','siren','mireking'].includes(t);
 let bow=['archer','ranger','revenant'].includes(t);
 let accent={hero:'#ba3024',necro:'#74459b',ranger:'#18714a',sage:'#208983',knight:'#773232',archer:'#76402a',guard:'#992626',shaman:'#4c6c2a',mage:'#693790',ram:'#a45423',bomber:'#b75b20',reaver:'#882b1e',seer:'#196798',revenant:'#1e87a2',smith:'#6e402a',skeleton:'#367062',warden:'#ad5022',lord:'#961d35',queen:'#693889',colossus:'#307299',forge:'#c04b16',siren:'#1d776f',mireking:'#55742c',boneking:'#937d5d'}[t]||'#443530';
 let fire={hero:'#aeedff',necro:'#5affbf',ranger:'#b9f884',sage:'#9fffee',skeleton:'#48e9cb',shaman:'#bfff62',mage:'#ff6aeb',revenant:'#74ecff',seer:'#65d5ff',mireking:'#c2ef4b',boneking:'#ffe9b5',siren:'#80fff8',colossus:'#90eaff',queen:'#dab9ff',lord:'#ff476e'}[t]||'#ff8c3a';
 return painting('person.'+t+'.'+f+'.'+act+'.'+back,108,100,3,(a,r,shape,stroke,oval,lin)=>{
  const dark='#140f18',trim='#bc8a48',bright='#ffe2a1',steel1='#435266',steel2='#d0dbdc',cloth=lin(-17,-8,13,-25,'#180f18',accent,'#201620',accent,'#170e14');
  const iron=(x,y,w)=>lin(x,y,x+w,y+2,'#253341','#879aa3','#e6e4cf','#637888','#333446','#152332');
  let step=[0,1,0,-1,0][f],lift=f===4?.9:abs(step)*1.6;
  function light(x,y,size,col){
   let g=a.createRadialGradient(x,y,0,x,y,size);g.addColorStop(0,col);g.addColorStop(1,col+'00');oval(g,x,y,size,size)
  }
  function jewelAt(x,y,w,c){
   shape('#120f16',x-w-1,y,x,y-w*1.6-1,x+w+1,y,x,y+w*1.6+1);
   shape(c,x-w,y,x,y-w*1.55,x+w,y,x,y+w*1.55);shape('#16203788',x,y-w*1.5,x+w,y,x,y+w*1.5);
   stroke('#fffbe6',.8,x-w*.73,y,x,y-w*1.4);light(x,y,w*2.8,c)
  }
  if(beast){
   let y=-15-lift;
   if(t==='wisp'){
    for(let j=0;j<11;j++)stroke('#b083fa55',2,sin(j)*11,-31,cos(j)*8,-18,sin(j)*7,-6+j*.6);
    light(0,-27,24,'#b085ff');oval('#35243f',0,-27,14,13);oval('#dc92e3',0,-27,11,10);oval('#f4e2bd',1,-27,9,8);oval('#862694',2,-27,6,7);oval(dark,3,-27,2.5,6);oval('#fffef5',5,-30,2,2);
    for(let d of [-1,1])shape('#5d4778',d*8,-19,d*22,-40,d*15,-37,d*8,-46,d*13,-29);return
   }
   if(t==='spider'){
    for(let d of [-1,1])for(let j=0;j<4;j++){
     let u=d*(18+4*j),v=-32+j*5+step*(j%2?1:-1)*3;
     stroke(dark,3,0,y,u,v,u+d*5,-8+j*3);stroke('#c88b83',1,0,y-2,u,v-1,u+d*5,-10+j*3);oval('#844055',u,v,3,3)
    }
    oval(lin(-8,-23,9,-11,'#91465e','#240e25','#130f1b'),0,y-7,14,15);jewelAt(0,y-9,5,'#fb315f');
    oval('#181122',0,y+3,11,8);for(let d of [-1,1]){oval('#ff7337',d*5,y+3,2,2);shape(bone,d*4,y+6,d*8,y+6,d*3,y+14)}return
   }
   let fur=t==='fang'?'#918b80':'#523435';
   for(let d of [-1,1])for(let j of [-1,1]){
    let x=d*11,w=x+j*step*6+d*3;stroke('#231a22',4,x,y,w-3,y+6,w,j===1?1:-4);stroke(fur,2,x,y,w-3,y+6,w,j===1?0:-5)
   }
   shape(fur,-10,y-4,-31,y-14,-26,y-5,-11,y+3);oval(lin(-3,y-10,0,y+8,fur,'#251a23'),0,y,19,10);
   for(let i=0;i<12;i++){let x=i*2.8-12;shape(i%2?fur:trim,x,y-6,x-6,y-14-sin(i)*3,x+6,y-7)}
   shape('#241e28',8,y,7,y-20,15,y-12,21,y-17,22,y-6,31,y-1,29,y+5,17,y+7);
   shape(fur,9,y-10,17,y-11,29,y-1,17,y+1,14,y+5);oval(t==='fang'?'#a4ebff':'#ff6837',19,y-5,3.1,1.3,-.35);shape(bone,23,y+2,26,y+1,23,y+7);return
  }
  if(boss){a.scale(1.27,1.23);if(t==='siren'||t==='queen')for(let d of [-1,1]){
   for(let j=0;j<7;j++){
    shape(cloth,0,-44,39*d,(-64+j*6),30*d,-34+j*4,12*d,-13);
    stroke(accent,1.2,6*d,-39,38*d,-64+j*6,30*d,-34+j*4)
   }
  }}
  let wide=knight?1.13:1,robe=staff||t==='warden',skull=['necro','skeleton','mireking','boneking','revenant'].includes(t);
  let helm=knight||t==='warden',hood=staff||bow;
  // Heavy cloak behind the shoulders, legs alternate between footfall and swing.
  shape(cloth,-10,-45,-16,-32,-21+step*3,-14,-29+step*5,-7,-16,-8,-11,-5,-2,-8,18,-6,11,-42);
  for(let i=-3;i<=2;i++)stroke('#0c121a70',2.2,i*3,-38,i*4-1,-22,i*6-3,-9);
  stroke(trim,.7,-11,-41,-16,-28,-20+step*2,-13,-26+step*4,-8,-15,-10);
  for(let d of [-1,1]){
   let x=d*(7+step*3),y=step*d*2.6,k=6*d;
   stroke(dark,8,k,-23,x,-13+y,x+1,-3+y);
   stroke('#4c3025',6,k,-21,x,-12+y,x+1,-3+y);
   shape(iron(x-4,-8,9),x-4,-14+y,x,-17+y,x+4,-14+y,x+4,-6+y,x+1,-3+y,x-3,-6+y);
   stroke(trim,1,x-3,-13+y,x+2,-12+y,x+4,-14+y);
   oval(dark,x+1,-1+y,5.6,3.1);oval(steel1,x+2,-2+y,4.5,2.2);stroke(steel2,.9,x-1,-3+y,x+3,-4+y,x+5,-3+y)
  }
  a.translate(0,-lift);
  a.scale(wide,1);
  shape(cloth,-8,-31,-13,robe?-5:-14,-4,robe?-3:-12,1,-18,11,robe?-4:-13,8,-33);
  for(let i=-2;i<3;i++)stroke(i===-1?trim:'#130e1680',1.2,i*3,-28,i*4.5,robe?-7:-16);
  shape(dark,-14,-43,-6,-48,7,-47,13,-41,8,-21,-8,-21);
  let mail=knight||t==='skeleton'?iron(-11,-36,25):lin(-12,-35,8,-27,accent,'#482f2e','#21212a');
  shape(mail,-11,-43,-3,-46,9,-43,11,-37,7,-24,-8,-25);
  for(let i=0;i<3;i++){
   let y=-37+i*4;stroke(dark,1.7,-9,y,2,y+5,9,y+1);stroke(i===0?bright:trim,.8,-9,y-.9,2,y+4,9,y)
  }
  stroke('#281d19',5,-8,-25,1,-23,8,-25);stroke(trim,1,-8,-27,1,-25,8,-27);jewelAt(1,-24,2,trim);
  for(let d of [-1,1]){
   let x=d*12,u=d>0?(act?21:16):-15,v=d>0?(act?-33:-26):-24+step*3;
   stroke(dark,7,x,-41,x+d*3,-31,u,v);stroke('#583a30',5,x,-40,x+d*3,-32,u,v);
   stroke(steel1,6,x+d*3,-32,u,v);stroke(steel2,1.3,x-1+d*3,-33,u-1,v);
   oval(dark,u,v,4,4);oval('#795034',u-1,v-1,2.7,2.4);
   for(let j=0;j<2;j++){
    let Y=-43+j*5;
    shape(iron(x-7,Y,14),x-d*6,Y,x,Y-5,x+d*6,Y-2,x+d*8,Y+4,x+d*2,Y+6,x-d*4,Y+3);
    stroke(trim,1.1,x-d*4,Y+3,x+d*2,Y+6,x+d*8,Y+4);
    oval(bright,x+d*3,Y,.8,.8)
   }
   if(boss||t==='reaver')shape(iron(x-4,-50,9),x-d*2,-45,x+d*8,-55,x+d*6,-43);
  }
  if(!back){stroke(accent,3,-10,-44,0,-40,11,-44);stroke(bright,.7,-8,-43,0,-39,10,-43);jewelAt(0,-38,2.5,fire)}
  else shape(cloth,-9,-43,9,-43,12,-16,-12,-14);
  if(hood){
   shape(cloth,-12,-43,-9,-58,-2,-65,7,-62,12,-51,10,-41,2,-43,-6,-40);
   stroke(accent,2.2,-11,-44,-8,-57,-2,-63,5,-61);
   if(!back){oval('#120e19',1,-51,8,9);stroke(trim,1,-9,-44,-6,-55,2,-60,9,-55,11,-45)}
  }
  if(!back){
   if(helm){
    oval(iron(-8,-54,17),1,-53,8.4,10);
    shape('#10131f',-6,-54,2,-52,10,-55,8,-48,3,-44,-4,-47);
    stroke(trim,1.4,-6,-55,2,-53,10,-56);stroke('#e4e4cf',1.1,1,-62,2,-54,3,-46);
    for(let d of [-1,1]){stroke(fire,1.2,3+d,-51,3+d*5,-52);stroke(steel2,1,3+d*5,-50,3+d*3,-45)}
   }else if(skull){
    oval('#a58c6c',2,-51,6.6,6.6);oval('#ebd6af',1,-52,5.8,5.3);oval('#b69d7c',2,-46,4.3,3);
    for(let d of [-1,1]){oval('#10151c',2+d*3,-51,2.4,2.1);oval(fire,2+d*3,-51,1.1,1)}
    stroke('#322527',1,2,-49,1,-47);for(let k=0;k<4;k++)stroke(dark,.5,k*1.4,-46,k*1.4,-44)
   }else{
    oval(lin(-5,-55,8,-49,'#593524','#dfa473','#633929'),2,-51,6,8);
    let hair=t==='ranger'?'#c1632d':t==='smith'?'#91502c':'#392823';
    if(!hood)oval(hair,0,-58,8,4);
    for(let d of [-1,1]){
     stroke(hair,2,2+5*d,-56,2+6*d,-49,2+d*7,-42);
     stroke(dark,1.3,2+1*d,-52,2+4*d,-53);oval(t==='ranger'?'#9cd796':fire,2+3*d,-51,.9,.63)
    }
    stroke('#f5d2a6',.7,3,-51,4,-49,3,-49);
    if(t==='smith')shape(hair,-5,-49,2,-47,8,-49,6,-42,-1,-37);
    else shape(accent,-5,-49,8,-48,5,-43,0,-41,-5,-44)
   }
  }else if(!hood)oval(iron(-9,-56,18),0,-53,9,10);
  if(t==='hero'){
   shape(lin(-3,-70,-4,-55,'#fc8c50','#b3151a','#450e1e'),4,-62,1,-69,-9,-70,-16,-65,-18,-56,-13,-61,-6,-63,0,-59);
   stroke('#ffb572',.8,1,-68,-9,-69,-15,-65)
  }
  if(boss||['shaman','ram','necro','reaver'].includes(t))for(let d of [-1,1]){
   shape(lin(0,-71,0,-50,'#fff1cd','#8b6745','#231b22'),6*d,-51,15*d,-59,17*d,-69,12*d,-61,6*d,-58);
   if(boss)shape(trim,0,-57,d*7,-68,d*8,-57)
  }
  if(boss)jewelAt(1,-61,3,fire);
  if(t==='guard'||t==='hero'){
   let x=-13;
   shape('#12141c',x-10,-34,x,-38,x+9,-34,x+7,-18,x,-12,x-9,-18);
   shape(iron(x-10,-24,22),x-9,-33,x,-37,x+8,-33,x+6,-19,x,-14,x-8,-19);
   shape(accent,x-7,-31,x,-34,x+6,-31,x+4,-20,x,-16,x-6,-20);
   stroke(trim,1,x,-35,x,-17);stroke(trim,1,x-7,-30,x+6,-28);jewelAt(x,-27,2.2,bright)
  }
  a.save();a.translate(act?21:16,act?-33:-26);
  if(bow){
   let bend=act?12:7;for(let d of [-1,1]){
    stroke('#271b15',3,0,0,-2,d*12,-bend,d*20,-bend+1,d*24);
    stroke('#ffd584',1,0,0,-2,d*12,-bend,d*20,-bend+1,d*24);
    stroke('#f1e4be',.6,-bend,d*21,act?-18:-10,0)
   }
   stroke(bright,1.3,-16,0,22,0);shape(fire,23,0,16,-3,17,3)
  }else if(staff){
   a.rotate(act?.54:.14);
   stroke(dark,4,0,20,0,-30);stroke(trim,1.8,-.8,18,-.8,-32);
   for(let d of [-1,1])stroke(bright,1.5,0,-18,d*6,-26,d*6,-34);
   jewelAt(0,-29,4.6,fire)
  }else if(t==='bomber'){
   oval(iron(-8,0,15),0,1,8,8);light(2,-9,8,fire);stroke(bone,1.6,0,-7,3,-13)
  }else{
   a.rotate([.5,1.4,2,-.25][act]);stroke('#41221b',3,0,7,0,-19);
   if(['ram','reaver','smith','forge','warden'].includes(t)){
    shape(iron(-10,-23,20),-11,-26,12,-26,10,-14,-10,-16);stroke(trim,3,0,-25,0,-15);jewelAt(0,-21,2,fire)
   }else{
    shape(iron(-3,0,7),-3,-5,-2,-28,0,-36,3,-29,3,-5);
    stroke('#fffbe2',1.4,-3,-7,0,-35);stroke(fire,.9,1,-9,1,-28);
    stroke('#59351e',4,-7,-8,0,-6,7,-8);stroke(bright,1.5,-7,-9,0,-7,7,-9);jewelAt(0,-7,1.9,fire)
   }
  }
  a.restore()
 })
}
function lodge(){
 return painting('lodge',176,146,2,(a,r,shape,stroke,oval,lin)=>{
  const black='#1d1516',wood=lin(-40,-63,12,-4,'#26161a','#845436','#47271c','#664028');
  function block(x,y,w,h,c){a.fillStyle=c;a.fillRect(x,y,w,h)}
  function beam(x,y,X,Y,w){
   stroke('#201619',w+2,x,y,X,Y);stroke('#653c26',w,x,y,X,Y);stroke('#9e6c40',1,x-1,y-1,X-1,Y-1);
   stroke('#493020',1,x+1,y+1,X+1,Y+1)
  }
  block(-58,-59,116,57,wood);
  for(let j=0;j<8;j++){
   let y=-57+j*6;stroke('#20121188',1,-57,y,56,y);
   for(let k=0;k<20;k++){let u=r(104)-54;stroke('#e6b67736',.7,u,y+r(5),u+9,y+3)}
  }
  for(let i=0;i<9;i++){let x=-58+i*13;block(x,-9,13,10,'#261c1b');block(x+.4,-8,12.4,7+r(2),lin(x,-9,x+1,-1,'#b5a188','#60545a','#332a28'))}
  for(let d of [-1,1]){
   for(let x of [19,55])beam(d*x,-43,d*x,-6,7);
   let x=d*37;
   block(x-12,-39,24,24,black);block(x-10,-37,20,21,lin(x,-39,x,-17,'#c65417','#ffa92f','#ffe491'));
   for(let j of [-1,0,1])stroke('#57291a',1.9,x+j*6,-37,x+j*6,-17);
   for(let j of [-32,-25])stroke('#48211b',1.6,x-11,j,x+11,j);
   beam(x-12,-16,x+12,-16,3);
   for(let j=0;j<3;j++)beam(x-9+j*9,-12,x-5+j*9,-11,1)
  }
  oval(black,0,-33,16,13);block(-16,-35,32,34,black);oval(wood,0,-32,13,11);block(-13,-32,26,30,wood);
  for(let j=-2;j<=2;j++)stroke('#140e1299',1,j*5,-41+abs(j),j*5,-3);
  for(let y of [-29,-11]){
   stroke(black,3,-14,y,3,y);for(let i=0;i<3;i++)oval('#aa8656',-12+i*6,y,1,1)
  }
  oval('#deb569',8,-20,2,2);
  for(let i=0;i<3;i++)block(-18-i*2,-5+i*3,36+i*4,4,lin(0,-5+i*3,0,-1+i*3,'#b1a28a','#423931'));
  block(23,-110,20,31,'#635451');block(21,-112,24,6,'#99867a');block(22,-112,22,2,'#332628');
  for(let j=0;j<5;j++)for(let i=0;i<3;i++)block(23+i*6,-105+j*5,5.3,4,j%2?'#56413c':'#876c5a');
  shape(black,-69,-40,-41,-93,42,-93,70,-40);
  for(let i=0;i<10;i++){
   let w=42+i*2.8,y=-95+5*i;
   for(let j=-w;j<w;j+=7){
    let c=['#83342a','#6d2b29','#9e4027','#9f5235'][floor(r(4))];
    shape(lin(j,y,j+2,y+7,'#4e2323',c,'#bf7349','#311c21'),j,y,j+6.5,y,j+8,y+7,j+1,y+7)
   }
  }
  beam(-69,-42,68,-42,4);beam(-43,-95,43,-95,3);
  shape(wood,-35,-44,0,-87,35,-44);
  for(let d of [-1,1]){
   beam(0,-91,d*39,-42,6);beam(d*15,-61,d*15,-45,3);
   beam(0,-65,d*20,-46,2);
   stroke('#cf9a65',1,0,-95,d*40,-45)
  }
  oval(black,0,-59,11,11);oval('#eba94b',0,-59,8,8);beam(0,-67,0,-51,2);beam(-9,-59,9,-59,2);
  for(let x of [-66,-51,51]){
   let y=x===-51?-18:-12;block(x,y,15,16,wood);
   for(let d of [1,13])beam(x+d,y,x+d,y+15,1);
   beam(x,y+14,x+14,y,1.6);beam(x,y,x+14,y,1.5)
  }
 })
}
function thicket(b,i){
 return painting('thicket.'+b+'.'+i,66,48,2,(a,r,shape,stroke,oval,lin)=>{
  const p=foliage[b];
  oval('#0b1420',0,-5,18,8);
  for(let j=0;j<155;j++){
   let x=r(42)-21,y=-4-(1-abs(x)/26)*r(17);
   oval(p[clamp(floor(-y/5+r(2)-x/12),0,6)],x,y,4,1+r(2),x*.07+r(2))
  }
  for(let j=0;j<14;j++){let x=r(28)-16,y=-6-r(10);oval('#be5136',x,y,1.4,1.5);oval('#ffce81',x-.3,y-.8,.7,.6)}
 })
}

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

// The first five palettes are the original game's. Keep the expansion colours.
const pigmentRGB=shades.map(colors=>colors.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))));
const perlinTable=Float32Array.from({length:65536},rng(7139).bind(null,1));
function noise(x,y){
 let i=floor(x),j=floor(y),p=x-i,q=y-j,a=(j&255)*256,b=((j+1)&255)*256,u=i&255,w=(i+1)&255;
 p=p*p*(3-2*p);q=q*q*(3-2*q);
 return mix(mix(perlinTable[a+u],perlinTable[a+w],p),mix(perlinTable[b+u],perlinTable[b+w],p),q)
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

// Four optional guardians share the proportions of the first three bosses.
function frontierBoss(t,f,act){
 const index=['mireking','boneking','siren','forge'].indexOf(t);
 const model=['warden','colossus','queen','lord'][index],c=['#97e850','#b0ecff','#fc90be','#ff7827'][index];
 return sprite('hunt.'+t+'.'+f+'.'+act,112,106,()=>{
  const base=actor(model,f,act);
  g.drawImage(base,-54,-90);
  g.globalCompositeOperation='source-atop';box(c+'44',-54,-90,108,90);g.globalCompositeOperation='source-over';
  if(index===0||index===1)skull(0,f%2?-57:-55,1.2,index?'#eee4c4':'#779950',index?'#087fb8':'#cfed68');
  for(let d of [-1,1]){
   if(index===0)for(let i=0;i<4;i++)ln(c,d*(9+3*i),-55-i*2,d*(10+i*3),-41+i,2);
   if(index===1)ln('#f6efcf',d*9,-62,d*18,-77,3);
   if(index===2)for(let i=0;i<4;i++)ln(c,d*(19+i*3),-39,d*(36+i*2),-58+i*8,2);
   if(index===3)box(c,d*24-2,-34,5,18)
  }
  if(index===3){ln('#a35a32',21,-8,32,-60,5);box('#392633',20,-65,27,15);box('#feb358',22,-63,24,3);box(c,24,-54,20,2)}
 })
}

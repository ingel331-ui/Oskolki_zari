'use strict';
// Openings are centred on the existing roads. Map, sprites, collision
// tests and route finding all use the same two spans on each side.
const fences=[],townGates=[];
function insideTown(o){return abs(o.x)<320&&abs(o.y)<244}
function buildStockade(){
 const side=(vertical,c,mid,color,dir)=>{
  const span=vertical?244:320,gap=vertical?52:49;
  function at(t){return vertical?{x:c,y:t}:{x:t,y:c}}
  townGates.push({...at(mid),vertical,color,dir});
  for(const sign of [-1,1]){
   const a=at(sign*span),b=at(mid+sign*gap);
   fences.push({a,b,l:min(a.x,b.x)-12,r:max(a.x,b.x)+12,u:min(a.y,b.y)-12,d:max(a.y,b.y)+12});
   const n=Math.ceil(dist(a,b)/(vertical?13:32));
   for(let i=0;i<n;i++){
    const o=at(mix(sign*span,mid+sign*gap,(i+.5)/n));
    put('pale',o.x,o.y,0,(i+dir+5)%5,0,{vertical})
   }
   put('gatepost',b.x,b.y,0,dir,0,{sign,color,vertical})
  }
 };
 // Move the combat circle and the one spider outside. Start the race
 // clear of the southern gate lanterns. Keep all three IDs stable.
 const circle=itinerary[28][0];circle.x=475;circle.y=32;
 Object.assign(itinerary[26][0],{x:-144,y:328});
 const spider=seeds.find(s=>s.id===115);
 if(spider&&insideTown(spider))Object.assign(spider,{x:-405,y:-218});
 props=props.filter(p=>{
  if(p.k==='tree'&&p.x===52&&p.y===-183)p.x=6;
  if(p.k==='tree'&&p.x===-252&&p.y===19)return false;
  if(p.label||abs(p.x)>390||abs(p.y)>295)return true;
  if(['tree','bush','rock','pillar'].includes(p.k)&&
   (abs(p.x)>274||abs(p.y)>206||p.k==='tree'&&p.y<0&&abs(p.x)>225))return false;
  return true
 });
 grid.clear();
 for(const p of props){
  const key=floor(p.x/160)+100*floor(p.y/160);
  if(!grid.has(key))grid.set(key,[]);
  grid.get(key).push(p)
 }
 side(false,-244,128,'#e94a40',0);
 side(true,320,-58,'#44b6eb',1);
 side(false,244,-49,'#c187ef',2);
 side(true,-320,-68,'#ffad38',3);
 for(const x of [-320,320])for(const y of [-244,244])put('gatepost',x,y,0,4,0,{corner:true});
 // Tree and grass details are outside the walking envelope.
 for(const [x,y] of [[-297,109],[257,225],[-201,-220],[193,-221],[-310,-166],[297,-190],[136,223],[-299,201]])put('bush',x,y,0,1);
 wallBuilt=true
}
function onStockade(x,y){
 if(abs(x)>332||abs(y)>256||abs(x)<308&&abs(y)<232)return false;
 for(const f of fences)if(x>=f.l&&x<=f.r&&y>=f.u&&y<=f.d)return true;
 return false
}
// Sweep the complete step, including diagonal dashes and fast projectiles.
function throughStockade(x,y,dx,dy){
 const X=x+dx,Y=y+dy;
 if(min(x,X)>332||max(x,X)<-332||min(y,Y)>256||max(y,Y)<-256||
  max(abs(x),abs(X))<308&&max(abs(y),abs(Y))<232)return false;
 for(const f of fences){
  if(min(x,X)>f.r||max(x,X)<f.l||min(y,Y)>f.d||max(y,Y)<f.u)continue;
  if(!dx||!dy)return true;
  const ax=(f.l-x)/dx,bx=(f.r-x)/dx,ay=(f.u-y)/dy,by=(f.d-y)/dy;
  if(max(0,min(ax,bx),min(ay,by))<=min(1,max(ax,bx),max(ay,by)))return true
 }
 return false
}
function paleImage(row,id){
 return sprite('oak410.'+row+'.'+id,44,59,()=>{
  const wood=['#985332','#ac6139','#935032','#ba7141','#a05836'];
  for(let j=0;j<(row?1:4);j++){
   const x=row?-7:j*8-16,w=row?14:9,h=25+floor(R(6));
   box('#271e25',x-1,-h,w+1,h+2);
   poly('#271e25',x-1,-h,x+4,-h-7,x+w,-h,x+w,-h+4,x-1,-h+4);
   box(choose(wood),x,-h,w-2,h);
   box('#e09554',x,-h,1,h-4);
   box('#613336',x+w-4,-h+1,2,h-1);
   box('#693934',x+2,-h+3,1,3+R(8));
   poly('#f8b961',x,-h,x+4,-h-5,x+w-2,-h,x+1,-h+2);
   poly('#b2653b',x+4,-h-5,x+w-2,-h,x+4,-h+1);
   box('#44272a',x,-6,w-1,7);
   for(let k=0;k<3;k++)box(choose(['#558044','#2b4c36','#749647']),x+R(w),-R(3),2,2)
  }
  if(!row)for(let h of [-19,-8]){
   box('#311f24',-17,h,34,5);box('#744029',-17,h,34,3);box('#d28a4a',-17,h,34,1);
   box('#f3bf78',-8,h+1,2,2);box('#f3bf78',9,h+1,2,2)
  }
  else{box('#46262a',-5,-20,12,4);box('#d6914b',-5,-20,12,1);box('#ffe6a1',0,-19,2,2)}
 })
}
function gatePostImage(i){
 return sprite('lantern410.'+i,50,92,()=>{
  const h=i===4?32:46;
  timber(-7,-h,15,h);
  brickwork(-11,-14,23,16);
  box('#44282a',-12,-16,25,4);box('#cb9560',-11,-16,23,2);
  box('#31232c',-9,-h+2,19,6);box('#a47a4c',-9,-h+3,19,1);
  for(let n of [-5,4])box('#ffe49d',n,-h+4,2,2);
  if(i===4)tiles(-14,-h+5,29,14,1,12);
  else{
   box('#3c2932',-8,-62,17,19);box('#ff9430',-6,-60,13,15);
   box('#ffda67',-5,-58,10,11);box('#fff9c1',-3,-58,6,10);
   box('#512834',-6,-49,13,2);
   tiles(-12,-61,25,10,1,10);box('#ffd47e',-1,-75,3,4);
   box('#ffe594',-3,-28,7,7);box('#70402b',-2,-27,5,5)
  }
 })
}
function paintStockade(o,x,y,lights,menu){
 const post=o.k==='gatepost';
 const fade=!menu&&abs(P.x-o.x)<(post?34:29)&&P.y<o.y&&P.y>o.y-(post?102:53);
 const a=fade?.32:1;
 drawSprite(post?gatePostImage(o.i):paleImage(o.vertical,o.i),x,y,1,a);
 if(!post||o.corner)return;
 const s=o.vertical?(o.x>0?-1:1):o.sign;
 v.save();v.globalAlpha=a;v.translate(x,y);v.scale(s,1);
 box('#402632',4,-43,22,4);box('#e79f53',6,-43,19,1);
 for(let j=0;j<14;j++){
  const h=18+abs(j-7)*.88+sin(tick*3+j*.5+o.i)*1.2;
  box('#352431',9+j,-39,1,h+2);
  box(o.color,9+j,-39,1,h);
  if(j<2||j>11)box('#ffe3a1',9+j,-39,1,h);
  else if(j%6===0)box('#21163040',9+j,-39,2,h)
 }
 poly('#fff1c2',15,-36,19,-30,15,-24,12,-30);
 box(o.color,15,-32,1,5);v.restore();
 lights.push([x,y-54,59,'#ffa22b',a*(.52+.051*sin(4*tick+x))])
}
function drawTownMap(x,y,s){
 if(abs(P.x)>850||abs(P.y)>780)return;
 for(const f of fences){
  line(x+f.a.x*s,y+f.a.y*s,x+f.b.x*s,y+f.b.y*s,'#281f26',4);
  line(x+f.a.x*s,y+f.a.y*s,x+f.b.x*s,y+f.b.y*s,'#cf9f68',2)
 }
 for(const q of townGates)diamond(x+q.x*s,y+q.y*s,4,q.color,'#ffedbb')
}
buildStockade()

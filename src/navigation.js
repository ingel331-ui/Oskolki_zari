'use strict';
// Tests the same cylinders as solid(). A segment, not only its endpoint,
// must fit between the arch supports. Both sides use this for aiming.
function clearWay(from,to){
 if(P?.arena)return true;
 if(P?.peaks)return peakClear(from,to);
 const x=from.x,y=from.y,dx=to.x-x,dy=to.y-y,l2=dx*dx+dy*dy;
 if(!l2)return true;
 if(wallBuilt&&throughStockade(x,y,dx,dy))return false;
 const l=min(x,to.x),r=max(x,to.x),u=min(y,to.y),d=max(y,to.y);
 if(r>806&&l<1214){
  // Test both lips exactly. A long shortcut can otherwise graze the river
  // between samples and keep invalidating the same path at the bridge.
  if(dy!==0)for(const bridge of bridges)for(const edge of [bridge-42,bridge+42]){
   if(edge<u||edge>d)continue;
   const at=x+dx*(edge-y)/dy;
   if(abs(at-river(edge))<widthAt(edge)+.1)return false
  }
  const steps=max(1,Math.ceil(sqrt(l2)/1.5));
  for(let i=0;i<=steps;i++){
   const px=x+dx*i/steps;if(px>806&&px<1214&&water(px,y+dy*i/steps))return false
  }
 }
 function touches(cx,cy,rad){
  const ax=cx-x,ay=cy-y,k=clamp((ax*dx+ay*dy)/l2,0,1);
  return (ax-dx*k)**2+(ay-dy*k)**2<rad*rad
 }
 for(let j=floor((u-62)/160);j<=floor((d+62)/160);j++){
  for(let i=floor((l-62)/160);i<=floor((r+62)/160);i++){
   const cell=grid.get(i+j*100);if(!cell)continue;
   for(const p of cell){
    if(p.r&&touches(p.x,p.y,p.r+7))return false;
    if(p.k==='arch'&&(touches(p.x-41,p.y,16)||touches(p.x+41,p.y,16)))return false
   }
  }
 }
 return true
}
// Reuse the click-to-move search. Cache a route per moving actor, smooth
// corners, and replan only when the quarry moves or a step is blocked.
function chaseStep(e,goal,distance,direct=false,steer=null){
 let path=e.path;
 if(direct)e.path=null;
 else{
  if(!path||dist(goal,path.goal)>32&&time>=path.change){
   let nodes=routeAround(goal,10,e,12,1600);
   if(!nodes.length&&dist(e,goal)<180)nodes=routeAround(goal,6,e,6,1550);
   path=e.path={nodes,goal:{x:goal.x,y:goal.y},change:time+.25,check:0,fail:time+.85}
  }
  while(path.nodes.length&&dist(e,path.nodes[0])<.04)path.nodes.shift();
  if(!path.nodes.length){
   if(time>=path.fail)e.path=null;
   e.walk=0;return false
  }
  if(time>=path.check){
   for(let j=path.nodes.length-1;j>0;j--)if(clearWay(e,path.nodes[j])){path.nodes.splice(0,j);break}
   path.check=time+.14
  }
  goal=path.nodes[0]
 }
 const len=dist(e,goal)||1,step=min(distance,len);
 let dx=(goal.x-e.x)/len,dy=(goal.y-e.y)/len;
 if(direct&&steer){
  const k=hypot(steer.x,steer.y)||1,tx=steer.x/k,ty=steer.y/k;
  if(clearWay(e,{x:e.x+tx*max(step,10),y:e.y+ty*max(step,10)})){
   dx=tx;dy=ty
  }
 }
 const next={x:e.x+dx*step,y:e.y+dy*step};
 if(clearWay(e,next)&&!solid(e,next.x,next.y)){e.x=next.x;e.y=next.y;return true}
 e.path=null;return false
}
function returnHome(e,dt){
 const home={x:e.sx,y:e.sy};
 e.locked=false;e.wind=e.charge=e.channel=0;e.returning=true;
 if(dist(e,home)<=3){
  e.x=e.sx;e.y=e.sy;e.returning=false;e.path=null;e.walk=0;
  return
 }
 e.face=e.sx<e.x?-1:1;
 if(chaseStep(e,home,dt*116,clearWay(e,home)))e.walk+=dt*9
}
// Do not let a player shoot out from inside a safe camp.
function inSanctuary(){return !P.arena&&atShelter(174)}
function accessibleEnemies(o,r){return nearEnemies(o,r).filter(e=>clearWay(o,e))}

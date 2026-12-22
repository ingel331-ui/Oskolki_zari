'use strict';
// Eight bearings, clockwise from north. Keep the last step when the keys are released.
function turnHero(x,y){
 if(!x&&!y)return;
 P.heading=(round(atan2(x,-y)*4/PI)+8)%8;
 P.face=P.heading>4?-1:1
}
function aimHero(a){
 P.a=a;turnHero(cos(a),sin(a));P.attackDir=P.heading
}
function playerPose(){
 const dash=P.step>0,act=dash?0:P.swing>.14?3:P.swing>.07?1:P.swing>0?2:0;
 const heading=act?P.attackDir:P.heading,view=min(heading,8-heading);
 const frame=dash?10:act?0:P.walk?2+floor(P.walk*2)%8:sin(tick*3.3)>.35?1:0;
 return {view,flip:heading>4?-1:1,image:heroSprite(kit().art,view,frame,act)}
}
// Retain eight bearings, with the original four-frame stride.
function heroSprite(type,view,frame,act){
 const walk=frame>=2&&frame<10?floor((frame-2)/2):frame===10?1:0;
 return P&&type===kit().art?wornActor(walk,act,view<2,view):actor(type,walk,act,view<2,view)
}
